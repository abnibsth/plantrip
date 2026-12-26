// Package place holds the rules for places saved in a trip and the search that
// finds new ones.
package place

import (
	"context"
	"errors"
	"fmt"
	"math"
	"strings"
	"unicode/utf8"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgtype"
	"github.com/jackc/pgx/v5/pgxpool"

	"plantrip/backend/internal/store"
	"plantrip/backend/internal/trip"
)

const (
	maxName       = 120
	maxAddress    = 300
	maxNote       = 2000
	maxProviderID = 100
	minQuery      = 2
	maxQuery      = 100
)

// Catalogue is the provider of places from the Jelajah section of our own site.
const Catalogue = "plantrip"

// Service carries out everything about the places of a trip.
type Service struct {
	pool   *pgxpool.Pool
	search Searcher
}

// New builds the place service.
func New(pool *pgxpool.Pool, search Searcher) *Service {
	return &Service{pool: pool, search: search}
}

// Content describes one place. A nil Provider means a pin somebody put down by
// hand.
type Content struct {
	Name       string
	Address    *string
	Lat, Lng   float64
	Provider   *string
	ProviderID *string
	Note       string
}

// Patch changes a place. A nil field keeps its value; a pointer to nil clears
// the address. Where a place came from never changes.
type Patch struct {
	Version  int32
	Name     *string
	Address  **string
	Lat, Lng *float64
	Note     *string
}

func (c Content) check() (Content, error) {
	c.Name = strings.TrimSpace(c.Name)
	c.Note = strings.TrimSpace(c.Note)
	c.Address = trimmed(c.Address)
	c.Provider = trimmed(c.Provider)
	c.ProviderID = trimmed(c.ProviderID)

	fields := map[string]string{}
	if n := utf8.RuneCountInString(c.Name); n == 0 {
		fields["name"] = "Isi nama tempatnya."
	} else if n > maxName {
		fields["name"] = fmt.Sprintf("Nama maksimal %d huruf.", maxName)
	}
	if c.Address != nil && utf8.RuneCountInString(*c.Address) > maxAddress {
		fields["address"] = fmt.Sprintf("Alamat maksimal %d huruf.", maxAddress)
	}
	if utf8.RuneCountInString(c.Note) > maxNote {
		fields["note"] = fmt.Sprintf("Catatan maksimal %d huruf.", maxNote)
	}
	if !within(c.Lat, 90) {
		fields["lat"] = "Letaknya di luar peta."
	}
	if !within(c.Lng, 180) {
		fields["lng"] = "Letaknya di luar peta."
	}
	switch {
	case (c.Provider == nil) != (c.ProviderID == nil):
		fields["provider"] = "Asal tempatnya tidak lengkap."
	case c.Provider != nil && *c.Provider != Catalogue && *c.Provider != Nominatim:
		fields["provider"] = "Asal tempat ini tidak dikenal."
	case c.ProviderID != nil && utf8.RuneCountInString(*c.ProviderID) > maxProviderID:
		fields["provider_id"] = "Asal tempat ini tidak dikenal."
	}
	if len(fields) > 0 {
		return Content{}, &trip.InvalidError{Fields: fields}
	}
	return c, nil
}

func within(v, limit float64) bool { return !math.IsNaN(v) && math.Abs(v) <= limit }

// trimmed treats an empty text as no text at all.
func trimmed(s *string) *string {
	if s == nil {
		return nil
	}
	v := strings.TrimSpace(*s)
	if v == "" {
		return nil
	}
	return &v
}

// List returns the places of a trip, oldest first.
func (s *Service) List(ctx context.Context, tripID, userID pgtype.UUID) ([]store.Place, error) {
	q := store.New(s.pool)
	if err := trip.View(ctx, q, tripID, userID); err != nil {
		return nil, err
	}
	places, err := q.ListPlaces(ctx, tripID)
	if err != nil {
		return nil, fmt.Errorf("place: list: %w", err)
	}
	return places, nil
}

// Create saves a place. created is false when the trip already had this very
// place, which is then returned untouched: two people saving the same waterfall
// should not end up with two of them.
func (s *Service) Create(ctx context.Context, tripID, userID pgtype.UUID, c Content) (out store.Place, created bool, err error) {
	err = trip.Change(ctx, s.pool, tripID, userID, trip.Editor, func(q *store.Queries, _ store.Trip) error {
		c, err := c.check()
		if err != nil {
			return err
		}
		if c.Provider != nil {
			// Safe without a unique index: Change holds the lock on the trip.
			out, err = q.GetPlaceByProvider(ctx, store.GetPlaceByProviderParams{
				TripID: tripID, Provider: *c.Provider, ProviderID: *c.ProviderID,
			})
			if err == nil {
				return nil
			}
			if !errors.Is(err, pgx.ErrNoRows) {
				return fmt.Errorf("place: look for a duplicate: %w", err)
			}
		}
		out, err = q.CreatePlace(ctx, store.CreatePlaceParams{
			TripID: tripID, Name: c.Name, Address: c.Address, Lat: c.Lat, Lng: c.Lng,
			Provider: c.Provider, ProviderID: c.ProviderID, Note: c.Note, CreatedBy: userID,
		})
		if err != nil {
			return fmt.Errorf("place: create: %w", err)
		}
		created = true
		return nil
	})
	return out, created, err
}

// Update edits a place.
func (s *Service) Update(ctx context.Context, tripID, userID, placeID pgtype.UUID, p Patch) (store.Place, error) {
	var out store.Place
	err := trip.Change(ctx, s.pool, tripID, userID, trip.Editor, func(q *store.Queries, _ store.Trip) error {
		old, err := q.GetPlace(ctx, store.GetPlaceParams{TripID: tripID, ID: placeID})
		if errors.Is(err, pgx.ErrNoRows) {
			return trip.ErrNotFound
		}
		if err != nil {
			return fmt.Errorf("place: get: %w", err)
		}
		if p.Version != old.Version {
			return &trip.ConflictError{Current: old}
		}
		c, err := Content{
			Name: or(p.Name, old.Name), Address: or(p.Address, old.Address),
			Lat: or(p.Lat, old.Lat), Lng: or(p.Lng, old.Lng), Note: or(p.Note, old.Note),
		}.check()
		if err != nil {
			return err
		}
		out, err = q.UpdatePlace(ctx, store.UpdatePlaceParams{
			TripID: tripID, ID: placeID, Name: c.Name, Address: c.Address, Lat: c.Lat, Lng: c.Lng, Note: c.Note,
		})
		if err != nil {
			return fmt.Errorf("place: update: %w", err)
		}
		return nil
	})
	return out, err
}

// Delete removes a place. Itinerary items that used it stay, without a place.
func (s *Service) Delete(ctx context.Context, tripID, userID, placeID pgtype.UUID) error {
	return trip.Change(ctx, s.pool, tripID, userID, trip.Editor, func(q *store.Queries, _ store.Trip) error {
		n, err := q.DeletePlace(ctx, store.DeletePlaceParams{TripID: tripID, ID: placeID})
		if err != nil {
			return fmt.Errorf("place: delete: %w", err)
		}
		if n == 0 {
			return trip.ErrNotFound
		}
		return nil
	})
}

// Search looks a place up at the provider, favouring results near what the trip
// already has. No lock is held while the outside world takes its time.
func (s *Service) Search(ctx context.Context, tripID, userID pgtype.UUID, query string) ([]Result, error) {
	q := store.New(s.pool)
	if err := trip.Edit(ctx, q, tripID, userID); err != nil {
		return nil, err
	}
	query = strings.Join(strings.Fields(query), " ")
	if n := utf8.RuneCountInString(query); n < minQuery || n > maxQuery {
		return nil, &trip.InvalidError{Fields: map[string]string{
			"q": fmt.Sprintf("Ketik %d sampai %d huruf.", minQuery, maxQuery),
		}}
	}
	places, err := q.ListPlaces(ctx, tripID)
	if err != nil {
		return nil, fmt.Errorf("place: list: %w", err)
	}
	var near *Point
	if len(places) > 0 {
		near = &Point{Lat: places[0].Lat, Lng: places[0].Lng}
	}
	return s.search.Search(ctx, query, near)
}

func or[T any](p *T, fallback T) T {
	if p == nil {
		return fallback
	}
	return *p
}
