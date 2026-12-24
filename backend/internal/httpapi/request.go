package httpapi

import (
	"context"
	"errors"
	"net/http"
	"strings"

	"plantrip/backend/internal/auth"
	"plantrip/backend/internal/store"
)

// requestState is what the middleware pulls off the raw request so the
// generated strict handlers can reach it.
//
// The strict server hands a handler only a context and a decoded request, never
// the *http.Request, which is what makes the handlers easy to test. Cookies and
// the signed-in user still have to get through, so they travel in the context.
type requestState struct {
	// sessionToken is the raw cookie value, kept for sign-out, which has to
	// delete the row this token hashes to.
	sessionToken string
	// oauthCookie carries the state and PKCE verifier of a sign-in in progress.
	oauthCookie string
	// user is the signed-in person, or nil. Resolving it here rather than in
	// each handler means one database round trip per request at most.
	user *store.User
}

type contextKey int

const requestStateKey contextKey = iota

// withRequestState reads the cookies and resolves the session once per request.
//
// It never rejects anything. Whether an endpoint needs a signed-in user is
// decided by openapi.yaml and enforced in the handler, so this middleware's job
// is only to make the answer available.
func (s *Server) withRequestState(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		st := requestState{}
		if c, err := r.Cookie(auth.SessionCookie); err == nil {
			st.sessionToken = c.Value
		}
		if c, err := r.Cookie(auth.OAuthCookie); err == nil {
			st.oauthCookie = c.Value
		}

		if st.sessionToken != "" {
			user, err := s.auth.UserFromToken(r.Context(), st.sessionToken)
			switch {
			case err == nil:
				st.user = &user
			case errors.Is(err, auth.ErrNoSession):
				// Expired or unknown. Treated as signed out, and the stale
				// cookie is cleared so the browser stops sending it.
				http.SetCookie(w, s.auth.ClearSessionCookie())
			default:
				// The database is unreachable or broken. Carrying on as signed
				// out would quietly show an empty app instead of an error, so
				// this stops here.
				s.log.ErrorContext(r.Context(), "could not resolve session", "error", err)
				writeError(w, http.StatusInternalServerError, "bad_request",
					"Terjadi kesalahan di server.")
				return
			}
		}

		ctx := context.WithValue(r.Context(), requestStateKey, st)
		next.ServeHTTP(w, r.WithContext(ctx))
	})
}

// stateFrom returns what withRequestState recorded. A zero value means the
// middleware did not run, which can only happen for a route registered outside
// the generated router.
func stateFrom(ctx context.Context) requestState {
	st, _ := ctx.Value(requestStateKey).(requestState)
	return st
}

// currentUser returns the signed-in person. The second value is false when
// nobody is signed in, which handlers turn into a 401.
func currentUser(ctx context.Context) (store.User, bool) {
	st := stateFrom(ctx)
	if st.user == nil {
		return store.User{}, false
	}
	return *st.user, true
}

// checkOrigin rejects state-changing requests that do not come from our own
// web app.
//
// The session cookie is SameSite=Lax, which already blocks cross-site POSTs
// from a plain form or fetch. This is the second lock asked for by
// docs/ARCHITECTURE.md section 5: Lax is enforced by the browser, and browsers
// have disagreed about it before, so the server checks for itself rather than
// trusting the client to have.
//
// GET and HEAD are exempt because they must not change anything in the first
// place. OPTIONS is exempt so a preflight can be answered at all.
func (s *Server) checkOrigin(next http.Handler) http.Handler {
	want := strings.TrimSuffix(s.cfg.AppURL, "/")

	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		switch r.Method {
		case http.MethodGet, http.MethodHead, http.MethodOptions:
			next.ServeHTTP(w, r)
			return
		}

		origin := strings.TrimSuffix(r.Header.Get("Origin"), "/")
		if origin != want {
			s.log.WarnContext(r.Context(), "blocked a request from another origin",
				"path", r.URL.Path, "origin", origin)
			writeError(w, http.StatusForbidden, "forbidden",
				"Permintaan ini tidak datang dari aplikasi PlanTrip.")
			return
		}
		next.ServeHTTP(w, r)
	})
}
