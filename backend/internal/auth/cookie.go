package auth

import (
	"net/http"
	"time"
)

// Cookie names. SessionCookie is also declared in openapi.yaml under
// securitySchemes.sessionCookie; the two must stay in step.
const (
	SessionCookie = "plantrip_session"
	OAuthCookie   = "plantrip_oauth"
)

// oauthTTL is how long a half-finished sign-in stays valid. Long enough to read
// Google's consent screen, short enough that an abandoned attempt leaves
// nothing useful behind.
const oauthTTL = 10 * time.Minute

// oauthPath scopes the sign-in cookie to the endpoints that need it, so it is
// not attached to every API call for the rest of the attempt.
const oauthPath = "/api/v1/auth"

// newCookie builds a cookie with the attributes every PlanTrip cookie shares,
// which are the ones docs/ARCHITECTURE.md section 5 asks for.
//
// HttpOnly keeps page scripts away from the value, so an XSS bug cannot read a
// session token. SameSite=Lax stops another site from making authenticated
// requests while still allowing an ordinary link into the app; it is not
// Strict because the Google callback arrives as a top-level navigation from
// accounts.google.com, and Strict would not send the cookie with it.
//
// Secure comes from the deployment rather than being hard-coded, because over
// plain HTTP -- which is how the app runs locally -- a Secure cookie is never
// stored at all. cmd/server/main.go sets it from whether APP_URL is https.
func (s *Service) newCookie(name, value, path string, maxAge int) *http.Cookie {
	return &http.Cookie{
		Name:     name,
		Value:    value,
		Path:     path,
		MaxAge:   maxAge,
		HttpOnly: true,
		Secure:   s.opts.Secure,
		SameSite: http.SameSiteLaxMode,
	}
}

// SessionCookieFor returns the cookie that keeps someone signed in.
func (s *Service) SessionCookieFor(sess Session) *http.Cookie {
	c := s.newCookie(SessionCookie, sess.Token, "/", int(SessionTTL/time.Second))
	// Expires as well as Max-Age: they agree, and the pair covers proxies and
	// older clients that only honour one of them.
	c.Expires = sess.ExpiresAt
	return c
}

// ClearSessionCookie returns a cookie that removes the session cookie.
//
// Its attributes have to match the one being replaced, or the browser treats it
// as a different cookie and keeps the original. Building both through
// newCookie is what keeps them matching.
func (s *Service) ClearSessionCookie() *http.Cookie {
	return s.newCookie(SessionCookie, "", "/", -1)
}

// OAuthCookieFor returns the short-lived cookie carrying the state and PKCE
// verifier of one sign-in attempt.
func (s *Service) OAuthCookieFor(value string) *http.Cookie {
	return s.newCookie(OAuthCookie, value, oauthPath, int(oauthTTL/time.Second))
}

// ClearOAuthCookie removes the sign-in cookie once the attempt is over, whether
// it succeeded or not.
func (s *Service) ClearOAuthCookie() *http.Cookie {
	return s.newCookie(OAuthCookie, "", oauthPath, -1)
}
