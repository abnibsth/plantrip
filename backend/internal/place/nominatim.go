package place

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net/http"
	"net/url"
	"strconv"
	"strings"
	"sync"
	"time"
	"unicode/utf8"
)

// Nominatim is the provider name of results found through OpenStreetMap.
const Nominatim = "nominatim"

// Errors a search can end with. The HTTP layer maps them to status codes.
var (
	// ErrBusy means too many searches are already waiting for their turn.
	ErrBusy = errors.New("place: search is busy")

	// ErrUnavailable means the provider did not give a usable answer.
	ErrUnavailable = errors.New("place: search is unavailable")
)

// Point is a spot on the map.
type Point struct{ Lat, Lng float64 }

// Result is one place a search found, not saved anywhere yet.
type Result struct {
	Name, Address        string
	Lat, Lng             float64
	Provider, ProviderID string
}

// Searcher finds places by name. near is a hint, not a limit.
type Searcher interface {
	Search(ctx context.Context, query string, near *Point) ([]Result, error)
}

// The usage policy of the public server allows one request a second and asks
// for results to be cached: https://operations.osmfoundation.org/policies/nominatim/
const (
	interval    = time.Second
	maxWait     = 4 * time.Second
	callTimeout = 8 * time.Second
	cacheFor    = 24 * time.Hour
	cacheSize   = 1000
	maxResults  = 8
	maxResponse = 1 << 20
	// biasDegrees is how far around a trip's places results are favoured: about
	// 110 km each way.
	biasDegrees = 1.0
)

// NominatimClient searches OpenStreetMap through a Nominatim server.
type NominatimClient struct {
	base, userAgent string
	http            *http.Client
	interval        time.Duration

	mu    sync.Mutex
	next  time.Time
	cache map[string]cached
}

type cached struct {
	results []Result
	until   time.Time
}

// NewNominatim builds a client for the server at base. The policy asks for a
// User-Agent that names the application.
func NewNominatim(base, userAgent string) *NominatimClient {
	return &NominatimClient{
		base: strings.TrimSuffix(base, "/"), userAgent: userAgent,
		http: &http.Client{Timeout: callTimeout}, interval: interval,
		cache: map[string]cached{},
	}
}

// Search implements Searcher.
func (c *NominatimClient) Search(ctx context.Context, query string, near *Point) ([]Result, error) {
	params := url.Values{
		"q": {query}, "format": {"jsonv2"}, "limit": {strconv.Itoa(maxResults)},
		// Trips only know Indonesian time zones, so nothing abroad fits one.
		"countrycodes": {"id"}, "accept-language": {"id"},
	}
	if near != nil {
		// Rounded, so trips to the same area share their cached answers.
		lat, lng := float64(int(near.Lat)), float64(int(near.Lng))
		params.Set("viewbox", fmt.Sprintf("%g,%g,%g,%g",
			lng-biasDegrees, lat+biasDegrees, lng+biasDegrees, lat-biasDegrees))
	}
	key := strings.ToLower(params.Encode())

	if results, ok := c.remembered(key); ok {
		return results, nil
	}
	if err := c.turn(ctx); err != nil {
		return nil, err
	}
	results, err := c.fetch(ctx, params)
	if err != nil {
		return nil, err
	}
	c.remember(key, results)
	return results, nil
}

func (c *NominatimClient) remembered(key string) ([]Result, bool) {
	c.mu.Lock()
	defer c.mu.Unlock()
	hit, ok := c.cache[key]
	if !ok || time.Now().After(hit.until) {
		return nil, false
	}
	return hit.results, true
}

func (c *NominatimClient) remember(key string, results []Result) {
	c.mu.Lock()
	defer c.mu.Unlock()
	if len(c.cache) >= cacheSize {
		// Starting over is rare and costs a few repeated searches.
		clear(c.cache)
	}
	c.cache[key] = cached{results: results, until: time.Now().Add(cacheFor)}
}

// turn waits until this process may send its next request. A long queue is
// refused at once instead of leaving people waiting.
func (c *NominatimClient) turn(ctx context.Context) error {
	c.mu.Lock()
	now := time.Now()
	at := c.next
	if at.Before(now) {
		at = now
	}
	if at.Sub(now) > maxWait {
		c.mu.Unlock()
		return ErrBusy
	}
	c.next = at.Add(c.interval)
	c.mu.Unlock()

	timer := time.NewTimer(at.Sub(now))
	defer timer.Stop()
	select {
	case <-timer.C:
		return nil
	case <-ctx.Done():
		return ctx.Err()
	}
}

func (c *NominatimClient) fetch(ctx context.Context, params url.Values) ([]Result, error) {
	req, err := http.NewRequestWithContext(ctx, http.MethodGet, c.base+"/search?"+params.Encode(), nil)
	if err != nil {
		return nil, fmt.Errorf("place: build search request: %w", err)
	}
	req.Header.Set("User-Agent", c.userAgent)
	res, err := c.http.Do(req)
	if err != nil {
		return nil, fmt.Errorf("%w: %w", ErrUnavailable, err)
	}
	defer func() { _ = res.Body.Close() }()
	if res.StatusCode == http.StatusTooManyRequests {
		return nil, ErrBusy
	}
	if res.StatusCode != http.StatusOK {
		return nil, fmt.Errorf("%w: status %d", ErrUnavailable, res.StatusCode)
	}

	var found []struct {
		OSMType     string `json:"osm_type"`
		OSMID       int64  `json:"osm_id"`
		Lat         string `json:"lat"`
		Lon         string `json:"lon"`
		Name        string `json:"name"`
		DisplayName string `json:"display_name"`
	}
	if err := json.NewDecoder(io.LimitReader(res.Body, maxResponse)).Decode(&found); err != nil {
		return nil, fmt.Errorf("%w: %w", ErrUnavailable, err)
	}

	results := make([]Result, 0, len(found))
	for _, f := range found {
		lat, errLat := strconv.ParseFloat(f.Lat, 64)
		lng, errLng := strconv.ParseFloat(f.Lon, 64)
		first, rest, _ := strings.Cut(f.DisplayName, ", ")
		name := f.Name
		if name == "" {
			// A street address has no name of its own.
			name = first
		} else if name != first {
			rest = f.DisplayName
		}
		if errLat != nil || errLng != nil || !within(lat, 90) || !within(lng, 180) || name == "" || f.OSMType == "" {
			continue
		}
		// OpenStreetMap's own id. The place_id beside it differs per server.
		results = append(results, Result{
			Name: cut(name, maxName), Address: cut(rest, maxAddress), Lat: lat, Lng: lng,
			Provider: Nominatim, ProviderID: fmt.Sprintf("%s/%d", f.OSMType, f.OSMID),
		})
	}
	return results, nil
}

// cut shortens s to n characters, so whatever was found can also be saved.
func cut(s string, n int) string {
	if utf8.RuneCountInString(s) <= n {
		return s
	}
	return string([]rune(s)[:n])
}
