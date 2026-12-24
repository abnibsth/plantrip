package auth

import (
	"context"
	"encoding/base64"
	"encoding/json"
	"errors"
	"net/http"
	"net/http/httptest"
	"net/url"
	"testing"
)

const (
	testClientID     = "client-123.apps.googleusercontent.com"
	testClientSecret = "secret-456"
	testAccessToken  = "ya29.test-access-token"
)

// googleSays stands in for Google's token and userinfo endpoints and records
// what we sent them, so the tests can check the PKCE verifier really travels
// with the code exchange.
type googleSays struct {
	profile profile

	// tokenStatus lets a test make the exchange fail.
	tokenStatus int

	gotForm       url.Values
	gotAuthHeader string
}

func (g *googleSays) start(t *testing.T, svc *Service) {
	t.Helper()

	mux := http.NewServeMux()
	mux.HandleFunc("/token", func(w http.ResponseWriter, r *http.Request) {
		if err := r.ParseForm(); err != nil {
			t.Errorf("token request body: %v", err)
		}
		g.gotForm = r.PostForm

		if g.tokenStatus != 0 && g.tokenStatus != http.StatusOK {
			w.WriteHeader(g.tokenStatus)
			_, _ = w.Write([]byte(`{"error":"invalid_grant"}`))
			return
		}
		w.Header().Set("Content-Type", "application/json")
		_, _ = w.Write([]byte(`{"access_token":"` + testAccessToken + `","token_type":"Bearer"}`))
	})
	mux.HandleFunc("/userinfo", func(w http.ResponseWriter, r *http.Request) {
		g.gotAuthHeader = r.Header.Get("Authorization")
		w.Header().Set("Content-Type", "application/json")
		_ = json.NewEncoder(w).Encode(g.profile)
	})

	srv := httptest.NewServer(mux)
	t.Cleanup(srv.Close)

	svc.google = endpoints{
		authURL:     srv.URL + "/auth",
		tokenURL:    srv.URL + "/token",
		userinfoURL: srv.URL + "/userinfo",
	}
	svc.client = srv.Client()
}

func googleOptions() Options {
	return Options{
		AppURL:       "https://plantrip.example",
		Secure:       true,
		ClientID:     testClientID,
		ClientSecret: testClientSecret,
	}
}

func verifiedProfile() profile {
	return profile{
		Sub:           "google-sub-789",
		Email:         "citra@contoh.test",
		EmailVerified: true,
		Name:          "Citra Dewi",
		Picture:       "https://lh3.example/foto.jpg",
	}
}

func TestStartGoogleNeedsCredentials(t *testing.T) {
	svc, _ := newService(t, Options{})

	if _, err := svc.StartGoogle("/trips"); !errors.Is(err, ErrNotConfigured) {
		t.Fatalf("err = %v, want ErrNotConfigured", err)
	}
	if svc.GoogleReady() {
		t.Error("GoogleReady is true without a client id or secret")
	}
}

func TestStartGoogleBuildsAConsentURL(t *testing.T) {
	svc, _ := newService(t, googleOptions())

	start, err := svc.StartGoogle("/trips/abc")
	if err != nil {
		t.Fatalf("StartGoogle: %v", err)
	}

	u, err := url.Parse(start.AuthURL)
	if err != nil {
		t.Fatalf("parse auth url: %v", err)
	}
	q := u.Query()

	want := map[string]string{
		"client_id":             testClientID,
		"response_type":         "code",
		"scope":                 "openid email profile",
		"code_challenge_method": "S256",
		"redirect_uri":          "https://plantrip.example/api/v1/auth/google/callback",
	}
	for k, v := range want {
		if got := q.Get(k); got != v {
			t.Errorf("%s = %q, want %q", k, got, v)
		}
	}
	if q.Get("state") == "" {
		t.Error("no state in the consent url")
	}

	saved, err := unpackState(start.Cookie)
	if err != nil {
		t.Fatalf("unpack cookie: %v", err)
	}
	if saved.State != q.Get("state") {
		t.Error("the state in the cookie is not the state sent to Google")
	}
	if saved.Next != "/trips/abc" {
		t.Errorf("next = %q, want /trips/abc", saved.Next)
	}

	// The whole point of PKCE: what Google is shown is the hash, and the
	// verifier behind it never leaves this server until the code exchange.
	if q.Get("code_challenge") != challenge(saved.Verifier) {
		t.Error("code_challenge is not the S256 hash of the verifier in the cookie")
	}
	if q.Get("code_challenge") == saved.Verifier {
		t.Error("the verifier itself was sent as the challenge")
	}
	if len(saved.Verifier) < 43 || len(saved.Verifier) > 128 {
		t.Errorf("verifier is %d characters, RFC 7636 allows 43-128", len(saved.Verifier))
	}
}

func TestStartGoogleNarrowsNextBeforeStoringIt(t *testing.T) {
	svc, _ := newService(t, googleOptions())

	start, err := svc.StartGoogle("//evil.example/pay")
	if err != nil {
		t.Fatalf("StartGoogle: %v", err)
	}
	saved, err := unpackState(start.Cookie)
	if err != nil {
		t.Fatalf("unpack cookie: %v", err)
	}
	if saved.Next != DefaultNext {
		t.Errorf("next = %q, want %q", saved.Next, DefaultNext)
	}
}

func TestStartGoogleUsesFreshValuesEveryTime(t *testing.T) {
	svc, _ := newService(t, googleOptions())

	first, err := svc.StartGoogle("/trips")
	if err != nil {
		t.Fatalf("StartGoogle: %v", err)
	}
	second, err := svc.StartGoogle("/trips")
	if err != nil {
		t.Fatalf("StartGoogle: %v", err)
	}
	if first.Cookie == second.Cookie {
		t.Fatal("two sign-in attempts share one state and verifier")
	}
}

func TestFinishGoogleSignsIn(t *testing.T) {
	svc, _ := newService(t, googleOptions())
	google := &googleSays{profile: verifiedProfile()}
	google.start(t, svc)
	ctx := context.Background()

	start, err := svc.StartGoogle("/trips/abc")
	if err != nil {
		t.Fatalf("StartGoogle: %v", err)
	}
	saved, err := unpackState(start.Cookie)
	if err != nil {
		t.Fatalf("unpack cookie: %v", err)
	}

	user, sess, next, err := svc.FinishGoogle(ctx, "auth-code-1", saved.State, start.Cookie)
	if err != nil {
		t.Fatalf("FinishGoogle: %v", err)
	}

	if user.Email != "citra@contoh.test" || user.Name != "Citra Dewi" {
		t.Errorf("user = %q <%s>", user.Name, user.Email)
	}
	if user.GoogleSub == nil || *user.GoogleSub != "google-sub-789" {
		t.Error("google_sub was not recorded")
	}
	if user.AvatarUrl == nil || *user.AvatarUrl != "https://lh3.example/foto.jpg" {
		t.Error("avatar_url was not recorded")
	}
	if next != "/trips/abc" {
		t.Errorf("next = %q, want /trips/abc", next)
	}

	// The session has to be usable straight away.
	if _, err := svc.UserFromToken(ctx, sess.Token); err != nil {
		t.Errorf("session does not resolve: %v", err)
	}

	// What we sent Google.
	if got := google.gotForm.Get("code_verifier"); got != saved.Verifier {
		t.Error("the code exchange did not carry the PKCE verifier from the cookie")
	}
	if got := google.gotForm.Get("grant_type"); got != "authorization_code" {
		t.Errorf("grant_type = %q", got)
	}
	if got := google.gotForm.Get("client_secret"); got != testClientSecret {
		t.Error("the client secret was not sent to the token endpoint")
	}
	if google.gotAuthHeader != "Bearer "+testAccessToken {
		t.Errorf("userinfo Authorization = %q", google.gotAuthHeader)
	}
}

func TestFinishGoogleRejectsAForgedCallback(t *testing.T) {
	svc, _ := newService(t, googleOptions())
	google := &googleSays{profile: verifiedProfile()}
	google.start(t, svc)
	ctx := context.Background()

	start, err := svc.StartGoogle("/trips")
	if err != nil {
		t.Fatalf("StartGoogle: %v", err)
	}
	saved, err := unpackState(start.Cookie)
	if err != nil {
		t.Fatalf("unpack cookie: %v", err)
	}

	cases := []struct {
		name   string
		code   string
		state  string
		cookie string
	}{
		{"state does not match the cookie", "code-1", "state-yang-lain", start.Cookie},
		{"no state at all", "code-1", "", start.Cookie},
		{"no cookie", "code-1", saved.State, ""},
		{"cookie is not base64", "code-1", saved.State, "!!!"},
		{"cookie is not our json", "code-1", saved.State, base64.RawURLEncoding.EncodeToString([]byte(`{"x":1}`))},
		{"no code", "", saved.State, start.Cookie},
	}

	for _, c := range cases {
		t.Run(c.name, func(t *testing.T) {
			_, _, _, err := svc.FinishGoogle(ctx, c.code, c.state, c.cookie)
			if !errors.Is(err, ErrBadState) {
				t.Fatalf("err = %v, want ErrBadState", err)
			}
			if google.gotForm != nil {
				t.Fatal("a rejected callback still reached Google")
			}
		})
	}
}

func TestFinishGoogleRejectsAnUnverifiedEmail(t *testing.T) {
	svc, st := newService(t, googleOptions())
	p := verifiedProfile()
	p.EmailVerified = false
	google := &googleSays{profile: p}
	google.start(t, svc)

	start, saved := beginSignIn(t, svc)
	_, _, _, err := svc.FinishGoogle(context.Background(), "code-1", saved.State, start.Cookie)
	if !errors.Is(err, ErrEmailUnverified) {
		t.Fatalf("err = %v, want ErrEmailUnverified", err)
	}
	// An unverified address proves nothing about who is signing in, so no
	// account may be created from it.
	if len(st.users) != 0 {
		t.Errorf("created %d users from an unverified email", len(st.users))
	}
}

func TestFinishGoogleReportsAFailedExchange(t *testing.T) {
	svc, _ := newService(t, googleOptions())
	google := &googleSays{profile: verifiedProfile(), tokenStatus: http.StatusBadRequest}
	google.start(t, svc)

	start, saved := beginSignIn(t, svc)
	_, _, _, err := svc.FinishGoogle(context.Background(), "code-sudah-dipakai", saved.State, start.Cookie)
	if err == nil {
		t.Fatal("a rejected code exchange looked like a success")
	}
	// A reused or expired code must not be reported as a state mismatch: the
	// HTTP layer tells those apart to decide what the person is shown.
	if errors.Is(err, ErrBadState) {
		t.Errorf("err = %v, want something other than ErrBadState", err)
	}
}

func TestFinishGoogleLinksAnAccountThatAlreadyHasTheEmail(t *testing.T) {
	svc, st := newService(t, Options{
		AppURL:       "https://plantrip.example",
		ClientID:     testClientID,
		ClientSecret: testClientSecret,
		DevLogin:     true,
	})
	google := &googleSays{profile: verifiedProfile()}
	google.start(t, svc)
	ctx := context.Background()

	// Someone used the development login first, which makes a row with no
	// google_sub. Signing in with Google under the same address must land on
	// that same account, not fail and not fork into a second one.
	existing, _, err := svc.DevLogin(ctx, "citra@contoh.test", "Citra")
	if err != nil {
		t.Fatalf("DevLogin: %v", err)
	}

	start, saved := beginSignIn(t, svc)
	user, _, _, err := svc.FinishGoogle(ctx, "code-1", saved.State, start.Cookie)
	if err != nil {
		t.Fatalf("FinishGoogle: %v", err)
	}

	if user.ID != existing.ID {
		t.Error("google sign-in forked a second account for the same email")
	}
	if user.GoogleSub == nil || *user.GoogleSub != "google-sub-789" {
		t.Error("the existing account was not linked to the google account")
	}
	if len(st.users) != 1 {
		t.Errorf("stored %d users, want 1", len(st.users))
	}
}

func TestFinishGoogleSignsInTwiceWithoutDuplicating(t *testing.T) {
	svc, st := newService(t, googleOptions())
	google := &googleSays{profile: verifiedProfile()}
	google.start(t, svc)
	ctx := context.Background()

	first, saved := beginSignIn(t, svc)
	a, sessA, _, err := svc.FinishGoogle(ctx, "code-1", saved.State, first.Cookie)
	if err != nil {
		t.Fatalf("first sign-in: %v", err)
	}

	second, saved2 := beginSignIn(t, svc)
	b, sessB, _, err := svc.FinishGoogle(ctx, "code-2", saved2.State, second.Cookie)
	if err != nil {
		t.Fatalf("second sign-in: %v", err)
	}

	if a.ID != b.ID {
		t.Error("the same Google account became two users")
	}
	if len(st.users) != 1 {
		t.Errorf("stored %d users, want 1", len(st.users))
	}
	// Signing in on a second device must not invalidate the first.
	if sessA.Token == sessB.Token {
		t.Error("both sign-ins got the same session token")
	}
	if _, err := svc.UserFromToken(ctx, sessA.Token); err != nil {
		t.Errorf("the first session stopped working: %v", err)
	}
}

// beginSignIn runs StartGoogle and unpacks the cookie it produced.
func beginSignIn(t *testing.T, svc *Service) (Start, oauthState) {
	t.Helper()
	start, err := svc.StartGoogle("/trips")
	if err != nil {
		t.Fatalf("StartGoogle: %v", err)
	}
	saved, err := unpackState(start.Cookie)
	if err != nil {
		t.Fatalf("unpack cookie: %v", err)
	}
	return start, saved
}
