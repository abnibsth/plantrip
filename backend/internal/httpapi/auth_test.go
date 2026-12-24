package httpapi_test

import (
	"encoding/base64"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"net/url"
	"strings"
	"testing"

	"plantrip/backend/internal/auth"
)

// signIn goes through the development login and returns the session cookie.
func signIn(t *testing.T, srv http.Handler, body string) *http.Cookie {
	t.Helper()

	rec := httptest.NewRecorder()
	srv.ServeHTTP(rec, post("/api/v1/auth/dev/login", body))
	if rec.Code != http.StatusOK {
		t.Fatalf("dev login: status = %d, body = %s", rec.Code, rec.Body.String())
	}

	c := cookieNamed(rec, auth.SessionCookie)
	if c == nil {
		t.Fatal("dev login did not set a session cookie")
	}
	return c
}

func TestStateChangingRequestsNeedOurOrigin(t *testing.T) {
	srv, _ := newServerWith(serverOptions{devLogin: true})

	cases := []struct {
		name   string
		origin string
	}{
		{"no origin at all", ""},
		{"another site", "https://evil.example"},
		{"our host on another scheme", "https://localhost:3000"},
		{"our host on another port", "http://localhost:3001"},
		{"a prefix of our origin", "http://localhost"},
	}

	for _, c := range cases {
		t.Run(c.name, func(t *testing.T) {
			rec := httptest.NewRecorder()
			req := httptest.NewRequest(http.MethodPost, "/api/v1/auth/dev/login", nil)
			if c.origin != "" {
				req.Header.Set("Origin", c.origin)
			}

			srv.ServeHTTP(rec, req)

			if rec.Code != http.StatusForbidden {
				t.Fatalf("status = %d, want %d", rec.Code, http.StatusForbidden)
			}
			if got := errorCode(t, rec); got != "forbidden" {
				t.Errorf("error.code = %q, want \"forbidden\"", got)
			}
			if cookieNamed(rec, auth.SessionCookie) != nil {
				t.Error("a cross-origin request was still handed a session")
			}
		})
	}
}

func TestReadsDoNotNeedAnOrigin(t *testing.T) {
	// A plain GET changes nothing, and demanding an Origin on reads would break
	// opening the app from a bookmark or a link.
	srv, _ := newServerWith(serverOptions{})

	rec := httptest.NewRecorder()
	srv.ServeHTTP(rec, httptest.NewRequest(http.MethodGet, "/api/v1/me", nil))

	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("status = %d, want %d", rec.Code, http.StatusUnauthorized)
	}
}

func TestGetMeWithoutASession(t *testing.T) {
	srv, _ := newServerWith(serverOptions{})

	rec := httptest.NewRecorder()
	srv.ServeHTTP(rec, httptest.NewRequest(http.MethodGet, "/api/v1/me", nil))

	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("status = %d, want %d", rec.Code, http.StatusUnauthorized)
	}
	if got := errorCode(t, rec); got != "unauthenticated" {
		t.Errorf("error.code = %q, want \"unauthenticated\"", got)
	}
}

func TestDevLoginThenGetMe(t *testing.T) {
	srv, _ := newServerWith(serverOptions{devLogin: true})

	cookie := signIn(t, srv, "")
	if !cookie.HttpOnly {
		t.Error("session cookie is not HttpOnly")
	}
	if cookie.Value == "" {
		t.Fatal("session cookie is empty")
	}

	rec := httptest.NewRecorder()
	req := httptest.NewRequest(http.MethodGet, "/api/v1/me", nil)
	req.AddCookie(cookie)
	srv.ServeHTTP(rec, req)

	if rec.Code != http.StatusOK {
		t.Fatalf("status = %d, body = %s", rec.Code, rec.Body.String())
	}

	var me struct {
		ID    string `json:"id"`
		Email string `json:"email"`
		Name  string `json:"name"`
	}
	if err := json.Unmarshal(rec.Body.Bytes(), &me); err != nil {
		t.Fatalf("decode /me: %v", err)
	}
	if me.Email != auth.DevEmail {
		t.Errorf("email = %q, want %q", me.Email, auth.DevEmail)
	}
	if me.Name != auth.DevName {
		t.Errorf("name = %q, want %q", me.Name, auth.DevName)
	}
	// The id must be a real UUID, not the zero value: the frontend keys on it.
	if me.ID == "" || me.ID == "00000000-0000-0000-0000-000000000000" {
		t.Errorf("id = %q", me.ID)
	}
}

func TestDevLoginIsInvisibleWhenOff(t *testing.T) {
	srv, _ := newServerWith(serverOptions{devLogin: false})

	rec := httptest.NewRecorder()
	srv.ServeHTTP(rec, post("/api/v1/auth/dev/login", ""))

	// 404 rather than 403, so a probe cannot tell this build from one without
	// the endpoint at all.
	if rec.Code != http.StatusNotFound {
		t.Fatalf("status = %d, want %d", rec.Code, http.StatusNotFound)
	}
	if got := errorCode(t, rec); got != "not_found" {
		t.Errorf("error.code = %q, want \"not_found\"", got)
	}
	if cookieNamed(rec, auth.SessionCookie) != nil {
		t.Fatal("a session was issued with DEV_LOGIN off")
	}
}

func TestDevLoginChecksTheEmail(t *testing.T) {
	srv, _ := newServerWith(serverOptions{devLogin: true})

	rec := httptest.NewRecorder()
	srv.ServeHTTP(rec, post("/api/v1/auth/dev/login", `{"email":"bukan-email"}`))

	if rec.Code != http.StatusUnprocessableEntity {
		t.Fatalf("status = %d, want %d", rec.Code, http.StatusUnprocessableEntity)
	}

	var body struct {
		Error struct {
			Code   string            `json:"code"`
			Fields map[string]string `json:"fields"`
		} `json:"error"`
	}
	if err := json.Unmarshal(rec.Body.Bytes(), &body); err != nil {
		t.Fatalf("decode body: %v", err)
	}
	if body.Error.Code != "validation_failed" {
		t.Errorf("error.code = %q, want \"validation_failed\"", body.Error.Code)
	}
	if body.Error.Fields["email"] == "" {
		t.Error("no message under error.fields.email")
	}
}

func TestDevLoginAcceptsAChosenAccount(t *testing.T) {
	srv, _ := newServerWith(serverOptions{devLogin: true})

	cookie := signIn(t, srv, `{"email":"eka@contoh.test","name":"Eka Putri"}`)

	rec := httptest.NewRecorder()
	req := httptest.NewRequest(http.MethodGet, "/api/v1/me", nil)
	req.AddCookie(cookie)
	srv.ServeHTTP(rec, req)

	var me struct {
		Email string `json:"email"`
		Name  string `json:"name"`
	}
	if err := json.Unmarshal(rec.Body.Bytes(), &me); err != nil {
		t.Fatalf("decode /me: %v", err)
	}
	if me.Email != "eka@contoh.test" || me.Name != "Eka Putri" {
		t.Errorf("me = %q <%s>", me.Name, me.Email)
	}
}

func TestLogoutEndsTheSessionAndClearsTheCookie(t *testing.T) {
	srv, _ := newServerWith(serverOptions{devLogin: true})
	cookie := signIn(t, srv, "")

	rec := httptest.NewRecorder()
	req := post("/api/v1/auth/logout", "")
	req.AddCookie(cookie)
	srv.ServeHTTP(rec, req)

	if rec.Code != http.StatusNoContent {
		t.Fatalf("status = %d, want %d", rec.Code, http.StatusNoContent)
	}
	cleared := cookieNamed(rec, auth.SessionCookie)
	if cleared == nil {
		t.Fatal("logout did not send a replacement cookie")
	}
	if cleared.Value != "" || cleared.MaxAge >= 0 {
		t.Errorf("cookie not cleared: value = %q, MaxAge = %d", cleared.Value, cleared.MaxAge)
	}

	// The token itself must stop working, not just leave the browser: a copy
	// taken before sign-out would otherwise still be a valid login.
	rec = httptest.NewRecorder()
	after := httptest.NewRequest(http.MethodGet, "/api/v1/me", nil)
	after.AddCookie(cookie)
	srv.ServeHTTP(rec, after)

	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("the old token still works: status = %d", rec.Code)
	}
}

func TestLogoutWithoutASessionStillSucceeds(t *testing.T) {
	srv, _ := newServerWith(serverOptions{devLogin: true})

	rec := httptest.NewRecorder()
	srv.ServeHTTP(rec, post("/api/v1/auth/logout", ""))

	if rec.Code != http.StatusNoContent {
		t.Fatalf("status = %d, want %d", rec.Code, http.StatusNoContent)
	}
}

func TestAStaleSessionCookieIsThrownAway(t *testing.T) {
	srv, _ := newServerWith(serverOptions{})

	rec := httptest.NewRecorder()
	req := httptest.NewRequest(http.MethodGet, "/api/v1/me", nil)
	req.AddCookie(&http.Cookie{Name: auth.SessionCookie, Value: "token-yang-sudah-mati"})
	srv.ServeHTTP(rec, req)

	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("status = %d, want %d", rec.Code, http.StatusUnauthorized)
	}
	// Otherwise the browser keeps sending a dead token on every request for the
	// next 30 days.
	cleared := cookieNamed(rec, auth.SessionCookie)
	if cleared == nil || cleared.MaxAge >= 0 {
		t.Error("a dead session cookie was left in place")
	}
}

func TestADatabaseFailureIsNotReportedAsSignedOut(t *testing.T) {
	srv, st := newServerWith(serverOptions{devLogin: true})
	cookie := signIn(t, srv, "")

	// Losing the database must not look like being signed out: the app would
	// show an empty trip list as if nothing had ever been planned.
	st.broken = true

	rec := httptest.NewRecorder()
	req := httptest.NewRequest(http.MethodGet, "/api/v1/me", nil)
	req.AddCookie(cookie)
	srv.ServeHTTP(rec, req)

	if rec.Code != http.StatusInternalServerError {
		t.Fatalf("status = %d, want %d", rec.Code, http.StatusInternalServerError)
	}
}

func TestStartGoogleLoginWithoutCredentials(t *testing.T) {
	srv, _ := newServerWith(serverOptions{})

	rec := httptest.NewRecorder()
	srv.ServeHTTP(rec, httptest.NewRequest(http.MethodGet, "/api/v1/auth/google/start", nil))

	if rec.Code != http.StatusServiceUnavailable {
		t.Fatalf("status = %d, want %d", rec.Code, http.StatusServiceUnavailable)
	}
	if got := errorCode(t, rec); got != "not_configured" {
		t.Errorf("error.code = %q, want \"not_configured\"", got)
	}
}

func TestStartGoogleLoginRedirectsToGoogle(t *testing.T) {
	srv, _ := newServerWith(serverOptions{
		googleClient: "client-123.apps.googleusercontent.com",
		googleSecret: "secret-456",
	})

	rec := httptest.NewRecorder()
	srv.ServeHTTP(rec, httptest.NewRequest(
		http.MethodGet, "/api/v1/auth/google/start?next=%2Ftrips%2Fabc", nil))

	if rec.Code != http.StatusFound {
		t.Fatalf("status = %d, want %d", rec.Code, http.StatusFound)
	}

	loc, err := url.Parse(rec.Header().Get("Location"))
	if err != nil {
		t.Fatalf("parse Location: %v", err)
	}
	if loc.Host != "accounts.google.com" {
		t.Errorf("redirected to %q, want accounts.google.com", loc.Host)
	}

	c := cookieNamed(rec, auth.OAuthCookie)
	if c == nil {
		t.Fatal("no sign-in cookie was set, so the callback could never be verified")
	}
	if !c.HttpOnly {
		t.Error("the sign-in cookie is readable by page scripts")
	}
	if c.MaxAge <= 0 || c.MaxAge > 3600 {
		t.Errorf("sign-in cookie MaxAge = %d, want a short positive lifetime", c.MaxAge)
	}
	// The state has to be on both sides of the round trip for the check on the
	// way back to mean anything: in the URL Google echoes, and in a cookie only
	// this browser has.
	state := loc.Query().Get("state")
	if state == "" {
		t.Fatal("no state in the redirect to Google")
	}
	raw, err := base64.RawURLEncoding.DecodeString(c.Value)
	if err != nil {
		t.Fatalf("decode sign-in cookie: %v", err)
	}
	var saved struct {
		State    string `json:"s"`
		Verifier string `json:"v"`
		Next     string `json:"n"`
	}
	if err := json.Unmarshal(raw, &saved); err != nil {
		t.Fatalf("parse sign-in cookie: %v", err)
	}
	if saved.State != state {
		t.Error("the state in the cookie is not the state sent to Google")
	}
	if saved.Next != "/trips/abc" {
		t.Errorf("next = %q, want /trips/abc", saved.Next)
	}
	// Google is shown the hash, never the verifier. Sending the verifier would
	// leave PKCE protecting nothing.
	if saved.Verifier == "" {
		t.Fatal("no PKCE verifier in the sign-in cookie")
	}
	if strings.Contains(rec.Header().Get("Location"), saved.Verifier) {
		t.Error("the PKCE verifier leaked into the redirect to Google")
	}
}

func TestGoogleCallbackAlwaysSendsTheBrowserSomewhere(t *testing.T) {
	srv, _ := newServerWith(serverOptions{
		googleClient: "client-123.apps.googleusercontent.com",
		googleSecret: "secret-456",
	})

	cases := []struct {
		name  string
		query string
		want  string
	}{
		{"the person said no", "?error=access_denied", "ditolak"},
		{"nothing at all", "", "kedaluwarsa"},
		{"a code with no attempt behind it", "?code=abc&state=xyz", "kedaluwarsa"},
	}

	for _, c := range cases {
		t.Run(c.name, func(t *testing.T) {
			rec := httptest.NewRecorder()
			srv.ServeHTTP(rec, httptest.NewRequest(
				http.MethodGet, "/api/v1/auth/google/callback"+c.query, nil))

			// A browser is mid-navigation here, so every outcome is a redirect
			// to a page it can render.
			if rec.Code != http.StatusFound {
				t.Fatalf("status = %d, want %d", rec.Code, http.StatusFound)
			}
			loc, err := url.Parse(rec.Header().Get("Location"))
			if err != nil {
				t.Fatalf("parse Location: %v", err)
			}
			if loc.Path != "/masuk" {
				t.Errorf("Location path = %q, want /masuk", loc.Path)
			}
			if got := loc.Query().Get("gagal"); got != c.want {
				t.Errorf("gagal = %q, want %q", got, c.want)
			}
			if cookieNamed(rec, auth.SessionCookie) != nil {
				t.Error("a failed callback still issued a session")
			}
			// The half-finished attempt is cleaned up either way.
			if oc := cookieNamed(rec, auth.OAuthCookie); oc == nil || oc.MaxAge >= 0 {
				t.Error("the sign-in cookie was left behind")
			}
		})
	}
}
