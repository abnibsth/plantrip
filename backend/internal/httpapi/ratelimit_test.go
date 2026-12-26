package httpapi

import (
	"net/http"
	"net/http/httptest"
	"testing"
	"time"
)

func TestLimiterRefillsOverTime(t *testing.T) {
	now := time.Date(2026, 12, 26, 9, 0, 0, 0, time.UTC)
	l := newLimiter(0.5, 3)
	l.now = func() time.Time { return now }

	for i := range 3 {
		if _, ok := l.allow("a"); !ok {
			t.Fatalf("request %d refused, want the first three allowed", i+1)
		}
	}
	wait, ok := l.allow("a")
	if ok || wait != 2*time.Second {
		t.Fatalf("fourth request = (%v, %v), want refused with a 2s wait", wait, ok)
	}
	if _, ok := l.allow("b"); !ok {
		t.Error("someone else was refused for what a did")
	}
	now = now.Add(2 * time.Second)
	if _, ok := l.allow("a"); !ok {
		t.Error("still refused after the wait it was given")
	}
}

func TestLimiterForgetsQuietVisitors(t *testing.T) {
	now := time.Date(2026, 12, 26, 9, 0, 0, 0, time.UTC)
	l := newLimiter(1, 10)
	l.now = func() time.Time { return now }
	l.allow("a")
	now = now.Add(2 * time.Minute)
	l.allow("b")
	if _, there := l.buckets["a"]; there || len(l.buckets) != 1 {
		t.Errorf("buckets = %v, want only b", l.buckets)
	}
}

func TestRateLimitAnswer(t *testing.T) {
	limits := newRateLimits()
	h := limits.middleware(http.HandlerFunc(func(w http.ResponseWriter, _ *http.Request) { w.WriteHeader(http.StatusOK) }))
	hit := func(path, forwarded string) *httptest.ResponseRecorder {
		r := httptest.NewRequest(http.MethodGet, path, nil)
		r.RemoteAddr = "172.18.0.5:4000"
		r.Header.Set("X-Forwarded-For", forwarded)
		rec := httptest.NewRecorder()
		h.ServeHTTP(rec, r)
		return rec
	}

	for range 30 {
		if rec := hit("/api/v1/invites/tebakan", "203.0.113.7"); rec.Code != http.StatusOK {
			t.Fatalf("status = %d within the budget, want 200", rec.Code)
		}
	}
	rec := hit("/api/v1/invites/tebakan", "203.0.113.7")
	if rec.Code != http.StatusTooManyRequests || rec.Header().Get("Retry-After") == "" {
		t.Fatalf("status = %d, Retry-After = %q, want 429 with a wait", rec.Code, rec.Header().Get("Retry-After"))
	}
	// A made-up address in front of the real one must not buy a new budget.
	if rec := hit("/api/v1/invites/tebakan", "198.51.100.1, 203.0.113.7"); rec.Code != http.StatusTooManyRequests {
		t.Errorf("status = %d with a forged address, want 429", rec.Code)
	}
	if rec := hit("/api/v1/trips", "203.0.113.7"); rec.Code != http.StatusOK {
		t.Errorf("status = %d on the rest of the app, want 200", rec.Code)
	}
	if rec := hit("/api/v1/invites/tebakan", "203.0.113.8"); rec.Code != http.StatusOK {
		t.Errorf("status = %d for another visitor, want 200", rec.Code)
	}
}

func TestClientKey(t *testing.T) {
	tests := []struct{ name, remote, forwarded, want string }{
		{"no proxy", "203.0.113.7:55", "", "203.0.113.7"},
		{"header from the open internet is ignored", "203.0.113.7:55", "198.51.100.1", "203.0.113.7"},
		{"through our proxy", "172.18.0.5:55", "203.0.113.7", "203.0.113.7"},
		{"last entry wins", "172.18.0.5:55", "1.2.3.4, 203.0.113.7", "203.0.113.7"},
		{"nonsense in the header", "172.18.0.5:55", "halo", "172.18.0.5"},
		{"an IPv6 household is one visitor", "[::1]:55", "2001:db8:1:2:aaaa::9", "2001:db8:1:2::/64"},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			r := httptest.NewRequest(http.MethodGet, "/", nil)
			r.RemoteAddr = tt.remote
			if tt.forwarded != "" {
				r.Header.Set("X-Forwarded-For", tt.forwarded)
			}
			if got := clientKey(r); got != tt.want {
				t.Errorf("clientKey() = %q, want %q", got, tt.want)
			}
		})
	}
}
