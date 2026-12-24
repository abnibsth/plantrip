package auth

import (
	"context"
	"crypto/rand"
	"crypto/sha256"
	"crypto/subtle"
	"encoding/base64"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net/http"
	"net/url"
	"strings"

	"github.com/jackc/pgx/v5/pgconn"

	"plantrip/backend/internal/store"
)

// endpoints are the three Google URLs this flow talks to. They are a struct
// rather than constants so a test can point them at its own server.
type endpoints struct {
	authURL     string
	tokenURL    string
	userinfoURL string
}

var googleEndpoints = endpoints{
	authURL:     "https://accounts.google.com/o/oauth2/v2/auth",
	tokenURL:    "https://oauth2.googleapis.com/token",
	userinfoURL: "https://openidconnect.googleapis.com/v1/userinfo",
}

// callbackPath is where Google sends the browser back. It includes the API
// prefix because Google is given an absolute URL, and that URL must match the
// one registered in the Google console exactly.
const callbackPath = "/api/v1/auth/google/callback"

// oauthState is what travels in the short-lived cookie during a sign-in: the
// CSRF token, the PKCE verifier, and where the person was heading.
//
// Keeping it in a cookie instead of a server-side table is deliberate. The
// cookie is HttpOnly, so page scripts cannot read or write it, and the state in
// it is compared against the state Google echoes back in the URL. An attacker
// who cannot set our cookie cannot make a callback we will accept, which is
// exactly the property a state table would buy -- without a table to create,
// index, and sweep.
type oauthState struct {
	State    string `json:"s"`
	Verifier string `json:"v"`
	Next     string `json:"n"`
}

// Start is everything the HTTP layer needs to begin a sign-in.
type Start struct {
	// AuthURL is Google's consent screen, with our parameters attached.
	AuthURL string
	// Cookie is the opaque value to store in the short-lived OAuth cookie.
	Cookie string
}

// StartGoogle builds the consent-screen URL and the cookie that will prove, on
// the way back, that the callback belongs to this attempt.
func (s *Service) StartGoogle(next string) (Start, error) {
	if !s.GoogleReady() {
		return Start{}, ErrNotConfigured
	}

	state, err := randomString()
	if err != nil {
		return Start{}, err
	}
	verifier, err := randomString()
	if err != nil {
		return Start{}, err
	}

	packed, err := packState(oauthState{
		State:    state,
		Verifier: verifier,
		// Narrowed now rather than on the way back, so a hostile `next` never
		// reaches the cookie at all.
		Next: SafeNext(next),
	})
	if err != nil {
		return Start{}, err
	}

	q := url.Values{
		"client_id":             {s.opts.ClientID},
		"redirect_uri":          {s.redirectURI()},
		"response_type":         {"code"},
		"scope":                 {"openid email profile"},
		"state":                 {state},
		"code_challenge":        {challenge(verifier)},
		"code_challenge_method": {"S256"},
		// No refresh token: we never call Google again on the person's behalf,
		// so asking for offline access would store a credential for nothing.
		"access_type": {"online"},
		// Someone signing in to plan a trip with friends is often on a shared
		// machine, so let them pick which account rather than silently reusing
		// whoever is already signed in to the browser.
		"prompt": {"select_account"},
	}
	return Start{
		AuthURL: s.google.authURL + "?" + q.Encode(),
		Cookie:  packed,
	}, nil
}

// FinishGoogle completes a sign-in: it checks the callback really belongs to
// the attempt recorded in the cookie, trades the code for tokens, reads the
// profile, and issues a session. The returned path is where to send the browser.
func (s *Service) FinishGoogle(ctx context.Context, code, state, cookie string) (store.User, Session, string, error) {
	if !s.GoogleReady() {
		return store.User{}, Session{}, "", ErrNotConfigured
	}

	saved, err := unpackState(cookie)
	if err != nil {
		return store.User{}, Session{}, "", ErrBadState
	}
	// Constant time, so the comparison cannot be turned into an oracle that
	// reveals the expected state one byte at a time.
	if subtle.ConstantTimeCompare([]byte(state), []byte(saved.State)) != 1 {
		return store.User{}, Session{}, "", ErrBadState
	}
	if code == "" {
		return store.User{}, Session{}, "", ErrBadState
	}

	accessToken, err := s.exchangeCode(ctx, code, saved.Verifier)
	if err != nil {
		return store.User{}, Session{}, "", err
	}

	profile, err := s.fetchProfile(ctx, accessToken)
	if err != nil {
		return store.User{}, Session{}, "", err
	}
	if !profile.EmailVerified {
		return store.User{}, Session{}, "", ErrEmailUnverified
	}
	if profile.Sub == "" || profile.Email == "" {
		return store.User{}, Session{}, "", errors.New("auth: google profile has no subject or email")
	}

	user, err := s.saveGoogleUser(ctx, profile)
	if err != nil {
		return store.User{}, Session{}, "", err
	}

	sess, err := s.createSession(ctx, user.ID)
	if err != nil {
		return store.User{}, Session{}, "", err
	}
	// Narrowed again on the way out. The cookie was written by us and is
	// HttpOnly, but a guard that only runs on the way in is one refactor away
	// from not running at all.
	return user, sess, SafeNext(saved.Next), nil
}

// saveGoogleUser creates or refreshes the account behind a Google profile.
func (s *Service) saveGoogleUser(ctx context.Context, p profile) (store.User, error) {
	name := strings.TrimSpace(p.Name)
	if name == "" {
		name = nameFromEmail(p.Email)
	}
	var avatar *string
	if p.Picture != "" {
		avatar = &p.Picture
	}

	user, err := s.store.UpsertUserByGoogleSub(ctx, store.UpsertUserByGoogleSubParams{
		GoogleSub: &p.Sub,
		Email:     p.Email,
		Name:      name,
		AvatarUrl: avatar,
	})
	if err == nil {
		return user, nil
	}

	// The insert can only resolve a clash on google_sub. An account already
	// holding this email without a google_sub -- one made by DEV_LOGIN, or by a
	// future invite flow -- trips users_email_idx instead, and the right answer
	// is to link the two: Google has verified the address, so it is the same
	// person, and they should keep their trips.
	if !isUniqueViolation(err, "users_email_idx") {
		return store.User{}, fmt.Errorf("auth: save google user: %w", err)
	}

	user, err = s.store.LinkGoogleSubByEmail(ctx, store.LinkGoogleSubByEmailParams{
		GoogleSub: &p.Sub,
		Name:      name,
		AvatarUrl: avatar,
		Email:     p.Email,
	})
	if err != nil {
		return store.User{}, fmt.Errorf("auth: link google account to existing email: %w", err)
	}
	return user, nil
}

// isUniqueViolation reports whether err is PostgreSQL 23505 on a named index.
func isUniqueViolation(err error, constraint string) bool {
	var pgErr *pgconn.PgError
	if !errors.As(err, &pgErr) {
		return false
	}
	return pgErr.Code == "23505" && pgErr.ConstraintName == constraint
}

// exchangeCode trades the authorization code for an access token, proving with
// the PKCE verifier that this is the same client that started the flow.
func (s *Service) exchangeCode(ctx context.Context, code, verifier string) (string, error) {
	form := url.Values{
		"code":          {code},
		"client_id":     {s.opts.ClientID},
		"client_secret": {s.opts.ClientSecret},
		"redirect_uri":  {s.redirectURI()},
		"grant_type":    {"authorization_code"},
		"code_verifier": {verifier},
	}

	req, err := http.NewRequestWithContext(ctx, http.MethodPost, s.google.tokenURL,
		strings.NewReader(form.Encode()))
	if err != nil {
		return "", fmt.Errorf("auth: build token request: %w", err)
	}
	req.Header.Set("Content-Type", "application/x-www-form-urlencoded")
	req.Header.Set("Accept", "application/json")

	var out struct {
		AccessToken string `json:"access_token"`
		TokenType   string `json:"token_type"`
	}
	if err := s.doJSON(req, &out); err != nil {
		return "", err
	}
	if out.AccessToken == "" {
		return "", errors.New("auth: google returned no access token")
	}
	return out.AccessToken, nil
}

// profile is the slice of Google's OpenID userinfo response we use.
type profile struct {
	Sub           string `json:"sub"`
	Email         string `json:"email"`
	EmailVerified bool   `json:"email_verified"`
	Name          string `json:"name"`
	Picture       string `json:"picture"`
}

// fetchProfile reads the signed-in person's profile from Google.
//
// This asks the userinfo endpoint rather than decoding the id_token. Both are
// valid, but verifying an ID token properly means fetching Google's JWKS,
// caching it, honouring key rotation, and checking the signature, issuer,
// audience, and expiry -- a lot of code whose only reward is saving one HTTPS
// round trip on sign-in. Nothing here is reused later, so the round trip is
// cheaper than the correctness risk.
func (s *Service) fetchProfile(ctx context.Context, accessToken string) (profile, error) {
	req, err := http.NewRequestWithContext(ctx, http.MethodGet, s.google.userinfoURL, nil)
	if err != nil {
		return profile{}, fmt.Errorf("auth: build userinfo request: %w", err)
	}
	req.Header.Set("Authorization", "Bearer "+accessToken)
	req.Header.Set("Accept", "application/json")

	var p profile
	if err := s.doJSON(req, &p); err != nil {
		return profile{}, err
	}
	return p, nil
}

// maxGoogleBody caps how much we will read from Google, so a misbehaving or
// impersonated endpoint cannot exhaust memory.
const maxGoogleBody = 1 << 20

// doJSON sends a request to Google and decodes a JSON response.
func (s *Service) doJSON(req *http.Request, out any) error {
	resp, err := s.client.Do(req)
	if err != nil {
		return fmt.Errorf("auth: call google: %w", err)
	}
	defer func() { _ = resp.Body.Close() }()

	body, err := io.ReadAll(io.LimitReader(resp.Body, maxGoogleBody))
	if err != nil {
		return fmt.Errorf("auth: read google response: %w", err)
	}
	if resp.StatusCode != http.StatusOK {
		// The body can carry the person's code or token, so it is summarised by
		// status only and never logged verbatim.
		return fmt.Errorf("auth: google answered %d", resp.StatusCode)
	}
	if err := json.Unmarshal(body, out); err != nil {
		return fmt.Errorf("auth: decode google response: %w", err)
	}
	return nil
}

// redirectURI is the callback address registered with Google.
func (s *Service) redirectURI() string {
	return strings.TrimSuffix(s.opts.AppURL, "/") + callbackPath
}

// randomString returns 32 random bytes in URL-safe base64. It is both the state
// token and the PKCE verifier: 43 characters, inside the 43-128 that RFC 7636
// allows, and unreserved throughout.
func randomString() (string, error) {
	b := make([]byte, 32)
	if _, err := rand.Read(b); err != nil {
		return "", fmt.Errorf("auth: read random: %w", err)
	}
	return base64.RawURLEncoding.EncodeToString(b), nil
}

// challenge is the S256 PKCE challenge for a verifier.
func challenge(verifier string) string {
	sum := sha256.Sum256([]byte(verifier))
	return base64.RawURLEncoding.EncodeToString(sum[:])
}

func packState(st oauthState) (string, error) {
	raw, err := json.Marshal(st)
	if err != nil {
		return "", fmt.Errorf("auth: pack oauth state: %w", err)
	}
	return base64.RawURLEncoding.EncodeToString(raw), nil
}

func unpackState(value string) (oauthState, error) {
	if value == "" {
		return oauthState{}, errors.New("auth: no oauth cookie")
	}
	raw, err := base64.RawURLEncoding.DecodeString(value)
	if err != nil {
		return oauthState{}, fmt.Errorf("auth: decode oauth cookie: %w", err)
	}
	var st oauthState
	if err := json.Unmarshal(raw, &st); err != nil {
		return oauthState{}, fmt.Errorf("auth: parse oauth cookie: %w", err)
	}
	if st.State == "" || st.Verifier == "" {
		return oauthState{}, errors.New("auth: oauth cookie is incomplete")
	}
	return st, nil
}
