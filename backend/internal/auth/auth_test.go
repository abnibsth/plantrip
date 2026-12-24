package auth

import (
	"context"
	"crypto/sha256"
	"encoding/hex"
	"errors"
	"strings"
	"testing"
)

func newService(t *testing.T, opts Options) (*Service, *fakeStore) {
	t.Helper()
	st := newFakeStore()
	if opts.AppURL == "" {
		opts.AppURL = "http://localhost:3000"
	}
	return New(st, opts), st
}

func TestSafeNextOnlyAllowsInternalPaths(t *testing.T) {
	cases := []struct {
		name string
		next string
		want string
	}{
		{"empty falls back", "", DefaultNext},
		{"plain path", "/trips", "/trips"},
		{"path with query", "/trips/abc?tab=biaya", "/trips/abc?tab=biaya"},
		{"path with fragment", "/trips#hari-2", "/trips#hari-2"},
		{"absolute url", "https://evil.example/pay", DefaultNext},
		{"scheme relative", "//evil.example/pay", DefaultNext},
		{"backslash authority", "/\\evil.example/pay", DefaultNext},
		{"backslash anywhere", "/trips\\..\\evil", DefaultNext},
		{"bare host", "evil.example", DefaultNext},
		{"header injection", "/trips\r\nSet-Cookie: a=b", DefaultNext},
		{"opaque scheme", "mailto:someone@example.com", DefaultNext},
		{"javascript url", "javascript:alert(1)", DefaultNext},
	}

	for _, c := range cases {
		t.Run(c.name, func(t *testing.T) {
			if got := SafeNext(c.next); got != c.want {
				t.Errorf("SafeNext(%q) = %q, want %q", c.next, got, c.want)
			}
		})
	}
}

func TestDevLoginIssuesAWorkingSession(t *testing.T) {
	svc, _ := newService(t, Options{DevLogin: true})
	ctx := context.Background()

	user, sess, err := svc.DevLogin(ctx, "", "")
	if err != nil {
		t.Fatalf("DevLogin: %v", err)
	}
	if user.Email != DevEmail || user.Name != DevName {
		t.Errorf("sample user = %q <%s>, want %q <%s>", user.Name, user.Email, DevName, DevEmail)
	}
	if sess.Token == "" {
		t.Fatal("no session token issued")
	}

	got, err := svc.UserFromToken(ctx, sess.Token)
	if err != nil {
		t.Fatalf("UserFromToken: %v", err)
	}
	if got.ID != user.ID {
		t.Errorf("session resolved to a different user")
	}
}

func TestDevLoginIsOffByDefault(t *testing.T) {
	svc, _ := newService(t, Options{})

	if _, _, err := svc.DevLogin(context.Background(), "", ""); !errors.Is(err, ErrDevDisabled) {
		t.Fatalf("err = %v, want ErrDevDisabled", err)
	}
}

func TestDevLoginSignsInAsDifferentPeople(t *testing.T) {
	svc, _ := newService(t, Options{DevLogin: true})
	ctx := context.Background()

	// Several sample accounts is the point: a trip needs more than one member
	// before splitting a bill means anything.
	first, _, err := svc.DevLogin(ctx, "citra.dewi@contoh.test", "")
	if err != nil {
		t.Fatalf("DevLogin: %v", err)
	}
	second, _, err := svc.DevLogin(ctx, "eka@contoh.test", "Eka Putri")
	if err != nil {
		t.Fatalf("DevLogin: %v", err)
	}

	if first.ID == second.ID {
		t.Fatal("two emails became one account")
	}
	// No name was given for the first, so it is read off the address.
	if first.Name != "Citra Dewi" {
		t.Errorf("derived name = %q, want %q", first.Name, "Citra Dewi")
	}
	if second.Name != "Eka Putri" {
		t.Errorf("name = %q, want %q", second.Name, "Eka Putri")
	}
}

func TestDevLoginReusesTheSameAccount(t *testing.T) {
	svc, st := newService(t, Options{DevLogin: true})
	ctx := context.Background()

	a, _, err := svc.DevLogin(ctx, "Budi@Contoh.Test", "Budi")
	if err != nil {
		t.Fatalf("DevLogin: %v", err)
	}
	// Different capitalisation, same person: users_email_idx is on lower(email).
	b, _, err := svc.DevLogin(ctx, "budi@contoh.test", "Budi")
	if err != nil {
		t.Fatalf("DevLogin: %v", err)
	}

	if a.ID != b.ID {
		t.Error("signing in twice created two accounts")
	}
	if len(st.users) != 1 {
		t.Errorf("stored %d users, want 1", len(st.users))
	}
}

func TestOnlyTheTokenHashIsStored(t *testing.T) {
	svc, st := newService(t, Options{DevLogin: true})

	_, sess, err := svc.DevLogin(context.Background(), "", "")
	if err != nil {
		t.Fatalf("DevLogin: %v", err)
	}

	sum := sha256.Sum256([]byte(sess.Token))
	if _, ok := st.sessions[hex.EncodeToString(sum[:])]; !ok {
		t.Fatal("no session stored under the SHA-256 of the token")
	}
	for key, row := range st.sessions {
		if key == sess.Token {
			t.Fatal("the raw token is a key in the sessions table")
		}
		if strings.Contains(string(row.TokenHash), sess.Token) {
			t.Fatal("the raw token was written into token_hash")
		}
	}
}

func TestUserFromTokenRejectsWhatItShould(t *testing.T) {
	svc, _ := newService(t, Options{DevLogin: true})
	ctx := context.Background()

	if _, err := svc.UserFromToken(ctx, ""); !errors.Is(err, ErrNoSession) {
		t.Errorf("empty token: err = %v, want ErrNoSession", err)
	}
	if _, err := svc.UserFromToken(ctx, "tidak-pernah-ada"); !errors.Is(err, ErrNoSession) {
		t.Errorf("unknown token: err = %v, want ErrNoSession", err)
	}
}

func TestLogoutEndsTheSession(t *testing.T) {
	svc, _ := newService(t, Options{DevLogin: true})
	ctx := context.Background()

	_, sess, err := svc.DevLogin(ctx, "", "")
	if err != nil {
		t.Fatalf("DevLogin: %v", err)
	}
	if err := svc.Logout(ctx, sess.Token); err != nil {
		t.Fatalf("Logout: %v", err)
	}
	if _, err := svc.UserFromToken(ctx, sess.Token); !errors.Is(err, ErrNoSession) {
		t.Fatalf("token still works after logout: err = %v", err)
	}

	// Signing out twice, or with a token nobody recognises, is not an error:
	// the caller asked to be signed out and they are.
	if err := svc.Logout(ctx, sess.Token); err != nil {
		t.Errorf("second logout: %v", err)
	}
	if err := svc.Logout(ctx, ""); err != nil {
		t.Errorf("logout without a token: %v", err)
	}
}

func TestEveryTokenIsDifferent(t *testing.T) {
	svc, _ := newService(t, Options{DevLogin: true})
	ctx := context.Background()

	seen := map[string]bool{}
	for range 50 {
		_, sess, err := svc.DevLogin(ctx, "", "")
		if err != nil {
			t.Fatalf("DevLogin: %v", err)
		}
		if seen[sess.Token] {
			t.Fatal("the same session token was issued twice")
		}
		seen[sess.Token] = true
	}
}

func TestSessionCookieAttributes(t *testing.T) {
	svc, _ := newService(t, Options{DevLogin: true, Secure: true})

	_, sess, err := svc.DevLogin(context.Background(), "", "")
	if err != nil {
		t.Fatalf("DevLogin: %v", err)
	}

	c := svc.SessionCookieFor(sess)
	if c.Name != SessionCookie {
		t.Errorf("name = %q, want %q", c.Name, SessionCookie)
	}
	if !c.HttpOnly {
		t.Error("cookie is not HttpOnly, so page scripts could read the token")
	}
	if !c.Secure {
		t.Error("cookie is not Secure even though the app is served over HTTPS")
	}
	if c.SameSite != 2 { // http.SameSiteLaxMode
		t.Errorf("SameSite = %v, want Lax", c.SameSite)
	}
	if c.Path != "/" {
		t.Errorf("path = %q, want /", c.Path)
	}
	if c.MaxAge != int(SessionTTL.Seconds()) {
		t.Errorf("MaxAge = %d, want %d", c.MaxAge, int(SessionTTL.Seconds()))
	}

	cleared := svc.ClearSessionCookie()
	if cleared.MaxAge >= 0 || cleared.Value != "" {
		t.Error("ClearSessionCookie does not actually remove the cookie")
	}
	// A clearing cookie only replaces the original if its attributes match.
	if cleared.Path != c.Path || cleared.Secure != c.Secure || cleared.SameSite != c.SameSite {
		t.Error("ClearSessionCookie does not match the cookie it replaces")
	}
}

func TestDevLoginCookieIsPlainInDevelopment(t *testing.T) {
	// Over plain HTTP a Secure cookie is simply dropped by the browser, which
	// would make local sign-in fail in a way that is hard to see.
	svc, _ := newService(t, Options{DevLogin: true, Secure: false})

	_, sess, err := svc.DevLogin(context.Background(), "", "")
	if err != nil {
		t.Fatalf("DevLogin: %v", err)
	}
	if svc.SessionCookieFor(sess).Secure {
		t.Error("cookie is Secure in a plain-HTTP deployment")
	}
}
