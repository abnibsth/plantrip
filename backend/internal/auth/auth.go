// Package auth signs people in and keeps them signed in.
//
// Two ways in, one way to stay in. Google OAuth is the real door (see
// google.go); DEV_LOGIN is a side door that only exists while developing. Both
// end in the same place: a session row and a cookie.
//
// The session token is 32 random bytes handed to the browser, and only its
// SHA-256 hash is written to the database. A stolen database dump therefore
// contains nothing that can be replayed as a login, because the hash is what
// the lookup compares and the token cannot be derived from it.
// See docs/ARCHITECTURE.md section 5.
package auth

import (
	"context"
	"crypto/rand"
	"crypto/sha256"
	"encoding/base64"
	"errors"
	"fmt"
	"net/http"
	"net/url"
	"strings"
	"time"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgtype"

	"plantrip/backend/internal/store"
)

// SessionTTL is how long a session lasts, per docs/ARCHITECTURE.md section 5.
const SessionTTL = 30 * 24 * time.Hour

// tokenBytes is the size of a session token before encoding. 32 bytes is 256
// bits of entropy, far past guessing range.
const tokenBytes = 32

// The sample account DEV_LOGIN signs in as. ".test" is reserved by RFC 2606, so
// this address can never belong to a real person.
const (
	DevEmail = "budi@contoh.test"
	DevName  = "Budi Santoso"
)

// DefaultNext is where a sign-in lands when no safe destination was asked for.
const DefaultNext = "/beranda"

// Errors the HTTP layer maps to status codes.
var (
	// ErrNoSession means the caller is not signed in: no cookie, an unknown
	// token, or one whose session has expired. All three are the same answer to
	// the client, so they are deliberately not told apart.
	ErrNoSession = errors.New("auth: no valid session")

	// ErrNotConfigured means Google sign-in is wired up in code but has no
	// client credentials on this server.
	ErrNotConfigured = errors.New("auth: google sign-in is not configured")

	// ErrDevDisabled means the development login was called with DEV_LOGIN off.
	ErrDevDisabled = errors.New("auth: development login is off")

	// ErrBadState means the state or PKCE material did not survive the round
	// trip to Google: a forged callback, a stale tab, or a lost cookie.
	ErrBadState = errors.New("auth: state did not match")

	// ErrEmailUnverified means Google knows the address but has not confirmed
	// the person owns it, so it cannot be used as an identity.
	ErrEmailUnverified = errors.New("auth: google has not verified this email")
)

// Store is the slice of the database this package touches. It is an interface
// so the service can be tested without a running PostgreSQL.
type Store interface {
	UpsertUserByGoogleSub(ctx context.Context, arg store.UpsertUserByGoogleSubParams) (store.User, error)
	LinkGoogleSubByEmail(ctx context.Context, arg store.LinkGoogleSubByEmailParams) (store.User, error)
	UpsertDevUser(ctx context.Context, arg store.UpsertDevUserParams) (store.User, error)
	CreateSession(ctx context.Context, arg store.CreateSessionParams) (store.Session, error)
	GetSessionUser(ctx context.Context, tokenHash []byte) (store.GetSessionUserRow, error)
	DeleteSession(ctx context.Context, tokenHash []byte) error
}

// Options is the configuration this package needs, pulled out of config.Config
// so the service does not depend on settings it never reads.
type Options struct {
	// AppURL is the public origin of the web app. It decides the OAuth redirect
	// URI, so it has to match what is registered in the Google console.
	AppURL string
	// Secure marks cookies HTTPS-only. False in local development, where there
	// is no TLS and a Secure cookie would simply never be stored.
	Secure bool

	ClientID     string
	ClientSecret string
	DevLogin     bool
}

// Service carries out sign-in, sign-out, and session lookup.
type Service struct {
	store Store
	opts  Options

	// now and client are fields, not package calls, so tests can freeze time
	// and answer Google's endpoints themselves.
	now    func() time.Time
	client *http.Client
	google endpoints
}

// New builds the auth service.
func New(st Store, opts Options) *Service {
	return &Service{
		store: st,
		opts:  opts,
		now:   time.Now,
		// A hung Google endpoint must not hold a request open forever.
		client: &http.Client{Timeout: 10 * time.Second},
		google: googleEndpoints,
	}
}

// GoogleReady reports whether Google sign-in has credentials on this server.
func (s *Service) GoogleReady() bool {
	return s.opts.ClientID != "" && s.opts.ClientSecret != ""
}

// DevLoginEnabled reports whether the development login is open.
func (s *Service) DevLoginEnabled() bool { return s.opts.DevLogin }

// Secure reports whether cookies should be marked HTTPS-only.
func (s *Service) Secure() bool { return s.opts.Secure }

// Session is a freshly issued session: the token for the cookie and when it
// stops working.
type Session struct {
	Token     string
	ExpiresAt time.Time
}

// UserFromToken resolves a session cookie value to the person it belongs to.
// It returns ErrNoSession for an empty, unknown, or expired token.
func (s *Service) UserFromToken(ctx context.Context, token string) (store.User, error) {
	if token == "" {
		return store.User{}, ErrNoSession
	}
	row, err := s.store.GetSessionUser(ctx, hashToken(token))
	if errors.Is(err, pgx.ErrNoRows) {
		// The query already filters on expires_at > now(), so an expired
		// session arrives here as "no rows" and is reported the same way.
		return store.User{}, ErrNoSession
	}
	if err != nil {
		return store.User{}, fmt.Errorf("auth: look up session: %w", err)
	}
	return row.User, nil
}

// Logout deletes the session behind this token. An unknown token is not an
// error: the caller wanted to be signed out, and they are.
func (s *Service) Logout(ctx context.Context, token string) error {
	if token == "" {
		return nil
	}
	if err := s.store.DeleteSession(ctx, hashToken(token)); err != nil {
		return fmt.Errorf("auth: delete session: %w", err)
	}
	return nil
}

// DevLogin signs in as a sample account without touching Google. It refuses
// unless DEV_LOGIN is on, and config.Load refuses to start the server at all
// when DEV_LOGIN is on in production, so there are two locks on this door.
func (s *Service) DevLogin(ctx context.Context, email, name string) (store.User, Session, error) {
	if !s.opts.DevLogin {
		return store.User{}, Session{}, ErrDevDisabled
	}

	email = strings.TrimSpace(email)
	if email == "" {
		email = DevEmail
		if name == "" {
			name = DevName
		}
	}
	if name == "" {
		name = nameFromEmail(email)
	}

	user, err := s.store.UpsertDevUser(ctx, store.UpsertDevUserParams{Email: email, Name: name})
	if err != nil {
		return store.User{}, Session{}, fmt.Errorf("auth: dev login: %w", err)
	}

	sess, err := s.createSession(ctx, user.ID)
	if err != nil {
		return store.User{}, Session{}, err
	}
	return user, sess, nil
}

// createSession issues a token and records its hash.
func (s *Service) createSession(ctx context.Context, userID pgtype.UUID) (Session, error) {
	token, err := newToken()
	if err != nil {
		return Session{}, err
	}
	expires := s.now().Add(SessionTTL)

	if _, err := s.store.CreateSession(ctx, store.CreateSessionParams{
		TokenHash: hashToken(token),
		UserID:    userID,
		ExpiresAt: pgtype.Timestamptz{Time: expires, Valid: true},
	}); err != nil {
		return Session{}, fmt.Errorf("auth: create session: %w", err)
	}
	return Session{Token: token, ExpiresAt: expires}, nil
}

// newToken returns a URL-safe session token.
func newToken() (string, error) {
	b := make([]byte, tokenBytes)
	if _, err := rand.Read(b); err != nil {
		return "", fmt.Errorf("auth: read random: %w", err)
	}
	return base64.RawURLEncoding.EncodeToString(b), nil
}

// hashToken returns what the database stores for a token. Plain SHA-256 is
// right here and a password hash would be wrong: the input is already 256 bits
// of randomness, so there is no weak secret to slow an attacker down over, and
// this runs on every single authenticated request.
func hashToken(token string) []byte {
	sum := sha256.Sum256([]byte(token))
	return sum[:]
}

// nameFromEmail makes a readable display name out of an address, for the
// development login where nobody typed one.
func nameFromEmail(email string) string {
	local, _, _ := strings.Cut(email, "@")
	local = strings.NewReplacer(".", " ", "_", " ", "-", " ").Replace(local)
	fields := strings.Fields(local)
	for i, f := range fields {
		fields[i] = strings.ToUpper(f[:1]) + f[1:]
	}
	if len(fields) == 0 {
		return DevName
	}
	return strings.Join(fields, " ")
}

// SafeNext narrows a post-sign-in destination down to somewhere inside this
// app. Anything else falls back to DefaultNext rather than being rejected,
// because a bad `next` is not worth failing a sign-in over.
//
// This is the open-redirect guard docs/ARCHITECTURE.md section 5 asks for.
// Letting it through would turn our own domain into a convincing launch pad for
// a phishing page: the victim really did start at plantrip, really did sign in,
// and only then gets thrown somewhere else.
func SafeNext(next string) string {
	if next == "" {
		return DefaultNext
	}

	// A destination must be a path on this site, so it starts with exactly one
	// slash. "//evil.com" and "/\evil.com" are protocol-relative URLs that
	// browsers happily follow off-site, and a backslash is normalised to a
	// slash by several of them.
	if !strings.HasPrefix(next, "/") || strings.HasPrefix(next, "//") {
		return DefaultNext
	}
	if strings.ContainsAny(next, "\\\r\n") {
		return DefaultNext
	}

	// Parse last: a value that survives the checks above can still be a scheme
	// or an authority in disguise.
	u, err := url.Parse(next)
	if err != nil || u.Scheme != "" || u.Host != "" || u.Opaque != "" {
		return DefaultNext
	}
	return next
}
