package place

import (
	"context"
	"errors"
	"net/http"
	"net/http/httptest"
	"sync/atomic"
	"testing"
	"time"
)

const answer = `[
 {"osm_type":"way","osm_id":12,"lat":"-7.166","lon":"107.402","name":"Kawah Putih","display_name":"Kawah Putih, Ciwidey, Jawa Barat"},
 {"osm_type":"node","osm_id":3,"lat":"-6.9","lon":"107.6","name":"","display_name":"Jalan Braga 5, Bandung"},
 {"osm_type":"node","osm_id":4,"lat":"bukan angka","lon":"107.6","name":"Rusak","display_name":"Rusak"}
]`

func server(t *testing.T, status int, body string, calls *atomic.Int32) *NominatimClient {
	t.Helper()
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		calls.Add(1)
		if r.UserAgent() != "tes/1.0" || r.URL.Query().Get("countrycodes") != "id" {
			t.Errorf("request = %s, user agent %q", r.URL, r.UserAgent())
		}
		w.WriteHeader(status)
		_, _ = w.Write([]byte(body))
	}))
	t.Cleanup(srv.Close)
	return NewNominatim(srv.URL+"/", "tes/1.0")
}

func TestSearchReadsAndCachesResults(t *testing.T) {
	t.Parallel()
	var calls atomic.Int32
	c := server(t, 200, answer, &calls)
	for _, q := range []string{"Kawah Putih", "kawah putih"} {
		got, err := c.Search(context.Background(), q, nil)
		if err != nil {
			t.Fatal(err)
		}
		want := []Result{
			{Name: "Kawah Putih", Address: "Ciwidey, Jawa Barat", Lat: -7.166, Lng: 107.402, Provider: "nominatim", ProviderID: "way/12"},
			{Name: "Jalan Braga 5", Address: "Bandung", Lat: -6.9, Lng: 107.6, Provider: "nominatim", ProviderID: "node/3"},
		}
		if len(got) != 2 || got[0] != want[0] || got[1] != want[1] {
			t.Fatalf("results = %+v", got)
		}
	}
	if n := calls.Load(); n != 1 {
		t.Errorf("the provider was asked %d times, want 1", n)
	}
}

func TestSearchFailures(t *testing.T) {
	t.Parallel()
	for _, c := range []struct {
		status int
		body   string
		want   error
	}{
		{500, "", ErrUnavailable},
		{429, "", ErrBusy},
		{200, "<html>", ErrUnavailable},
	} {
		var calls atomic.Int32
		client := server(t, c.status, c.body, &calls)
		client.interval = 0
		for range 2 {
			if _, err := client.Search(context.Background(), "Dago", nil); !errors.Is(err, c.want) {
				t.Errorf("%d: err = %v, want %v", c.status, err, c.want)
			}
		}
		if calls.Load() != 2 {
			t.Errorf("%d: a failure was cached", c.status)
		}
	}
}

// At one request a second a long queue is refused at once, and a short one waits.
func TestSearchesTakeTurns(t *testing.T) {
	t.Parallel()
	c := NewNominatim("http://127.0.0.1:0", "tes/1.0")
	c.next = time.Now().Add(maxWait + time.Second)
	if err := c.turn(context.Background()); !errors.Is(err, ErrBusy) {
		t.Errorf("a full queue answered %v", err)
	}

	c.next = time.Time{}
	c.interval = 50 * time.Millisecond
	start := time.Now()
	for range 3 {
		if err := c.turn(context.Background()); err != nil {
			t.Fatal(err)
		}
	}
	if took := time.Since(start); took < 100*time.Millisecond {
		t.Errorf("three turns took %v, want at least 100ms", took)
	}
}
