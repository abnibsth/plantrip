package httpapi

import (
	"math"
	"net"
	"net/http"
	"net/netip"
	"strconv"
	"strings"
	"sync"
	"time"
)

// limiter is a token bucket per key, kept in memory. One API process serves the
// whole app, so nothing has to be shared between machines.
type limiter struct {
	perSecond float64
	burst     float64
	now       func() time.Time

	mu      sync.Mutex
	buckets map[string]bucket
	swept   time.Time
}

type bucket struct {
	tokens float64
	at     time.Time
}

func newLimiter(perSecond, burst float64) *limiter {
	return &limiter{perSecond: perSecond, burst: burst, now: time.Now, buckets: map[string]bucket{}}
}

// allow takes one token. When there is none left it returns how long until the
// next one.
func (l *limiter) allow(key string) (wait time.Duration, ok bool) {
	l.mu.Lock()
	defer l.mu.Unlock()
	now := l.now()
	l.sweep(now)

	b, known := l.buckets[key]
	if !known {
		b = bucket{tokens: l.burst, at: now}
	}
	b.tokens = l.filled(b, now)
	b.at = now
	if b.tokens < 1 {
		l.buckets[key] = b
		return time.Duration((1 - b.tokens) / l.perSecond * float64(time.Second)), false
	}
	b.tokens--
	l.buckets[key] = b
	return 0, true
}

func (l *limiter) filled(b bucket, now time.Time) float64 {
	return math.Min(l.burst, b.tokens+now.Sub(b.at).Seconds()*l.perSecond)
}

// sweep forgets everyone whose bucket is full again, so the map stays as small
// as the number of recent visitors.
func (l *limiter) sweep(now time.Time) {
	if now.Sub(l.swept) < time.Minute {
		return
	}
	l.swept = now
	for key, b := range l.buckets {
		if l.filled(b, now) >= l.burst {
			delete(l.buckets, key)
		}
	}
}

// rateLimits holds the budgets of one address. They are generous on purpose:
// Indonesian mobile networks put many people behind one address, and a group
// planning a trip often shares one Wi-Fi.
type rateLimits struct {
	general, signIn, search *limiter
}

func newRateLimits() *rateLimits {
	return &rateLimits{
		general: newLimiter(20, 200),
		// Sign-in and invite links are where guessing would pay off.
		signIn: newLimiter(0.5, 30),
		// The place search has one queue for everybody (place.NominatimClient).
		search: newLimiter(0.5, 20),
	}
}

func (l *rateLimits) forPath(path string) *limiter {
	switch {
	case strings.HasPrefix(path, "/api/v1/auth/"), strings.HasPrefix(path, "/api/v1/invites/"):
		return l.signIn
	case strings.HasSuffix(path, "/places/search"):
		return l.search
	default:
		return l.general
	}
}

func (l *rateLimits) middleware(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		// Health checks come from inside the server and must never be refused.
		if r.URL.Path == "/api/v1/health" {
			next.ServeHTTP(w, r)
			return
		}
		if wait, ok := l.forPath(r.URL.Path).allow(clientKey(r)); !ok {
			w.Header().Set("Retry-After", strconv.Itoa(int(math.Ceil(wait.Seconds()))))
			writeError(w, http.StatusTooManyRequests, "rate_limited", "Terlalu sering. Tunggu sebentar, lalu coba lagi.")
			return
		}
		next.ServeHTTP(w, r)
	})
}

// clientKey names the visitor. X-Forwarded-For counts only when the request
// comes from a private address, which is our own reverse proxy, and only its
// last entry, which that proxy wrote itself. Everything before it is whatever
// the visitor typed.
func clientKey(r *http.Request) string {
	host, _, err := net.SplitHostPort(r.RemoteAddr)
	if err != nil {
		host = r.RemoteAddr
	}
	addr, err := netip.ParseAddr(host)
	if err != nil {
		return host
	}
	if addr.Unmap().IsPrivate() || addr.Unmap().IsLoopback() {
		if chain := r.Header.Values("X-Forwarded-For"); len(chain) > 0 {
			all := strings.Split(chain[len(chain)-1], ",")
			if visitor, err := netip.ParseAddr(strings.TrimSpace(all[len(all)-1])); err == nil {
				addr = visitor
			}
		}
	}
	addr = addr.Unmap()
	if addr.Is6() {
		// One household gets a whole /64 and could pick a new address at will.
		if p, err := addr.WithZone("").Prefix(64); err == nil {
			return p.String()
		}
	}
	return addr.String()
}
