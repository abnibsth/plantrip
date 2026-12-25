package httpapi_test

import (
	"context"
	"encoding/binary"
	"encoding/hex"
	"encoding/json"
	"errors"
	"io"
	"log/slog"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgtype"

	"plantrip/backend/internal/auth"
	"plantrip/backend/internal/config"
	"plantrip/backend/internal/httpapi"
	"plantrip/backend/internal/store"
)

// webOrigin is where the browser runs. It has to match APP_URL, or the origin
// check refuses every POST.
const webOrigin = "http://localhost:3000"

// memStore is a minimal in-memory auth.Store. These tests are about HTTP
// behaviour -- statuses, cookies, redirects -- so the database only has to be
// consistent, not real. The Google paths are covered in internal/auth.
type memStore struct {
	users    map[string]store.User
	sessions map[string]pgtype.UUID
	nextID   uint64
	// broken makes every call fail, to test what the API does when the
	// database is unreachable.
	broken bool
}

func newMemStore() *memStore {
	return &memStore{users: map[string]store.User{}, sessions: map[string]pgtype.UUID{}}
}

var errBroken = errors.New("database is down")

func (m *memStore) UpsertDevUser(_ context.Context, arg store.UpsertDevUserParams) (store.User, error) {
	if m.broken {
		return store.User{}, errBroken
	}
	key := strings.ToLower(arg.Email)
	if u, ok := m.users[key]; ok {
		return u, nil
	}
	m.nextID++
	var id pgtype.UUID
	binary.BigEndian.PutUint64(id.Bytes[8:], m.nextID)
	id.Valid = true

	u := store.User{ID: id, Email: arg.Email, Name: arg.Name}
	m.users[key] = u
	return u, nil
}

func (m *memStore) CreateSession(_ context.Context, arg store.CreateSessionParams) (store.Session, error) {
	if m.broken {
		return store.Session{}, errBroken
	}
	m.sessions[hex.EncodeToString(arg.TokenHash)] = arg.UserID
	return store.Session{TokenHash: arg.TokenHash, UserID: arg.UserID, ExpiresAt: arg.ExpiresAt}, nil
}

func (m *memStore) GetSessionUser(_ context.Context, tokenHash []byte) (store.GetSessionUserRow, error) {
	if m.broken {
		return store.GetSessionUserRow{}, errBroken
	}
	userID, ok := m.sessions[hex.EncodeToString(tokenHash)]
	if !ok {
		return store.GetSessionUserRow{}, pgx.ErrNoRows
	}
	for _, u := range m.users {
		if u.ID == userID {
			return store.GetSessionUserRow{User: u}, nil
		}
	}
	return store.GetSessionUserRow{}, pgx.ErrNoRows
}

func (m *memStore) DeleteSession(_ context.Context, tokenHash []byte) error {
	if m.broken {
		return errBroken
	}
	delete(m.sessions, hex.EncodeToString(tokenHash))
	return nil
}

// The Google sign-in paths never reach these in this package's tests.
func (m *memStore) UpsertUserByGoogleSub(context.Context, store.UpsertUserByGoogleSubParams) (store.User, error) {
	return store.User{}, errors.New("not used in these tests")
}

func (m *memStore) LinkGoogleSubByEmail(context.Context, store.LinkGoogleSubByEmailParams) (store.User, error) {
	return store.User{}, errors.New("not used in these tests")
}

// serverOptions are the knobs these tests turn.
type serverOptions struct {
	devLogin     bool
	googleClient string
	googleSecret string
}

func newServerWith(opts serverOptions) (*httpapi.Server, *memStore) {
	cfg := config.Config{
		AppEnv:             config.EnvDevelopment,
		AppURL:             webOrigin,
		APIPort:            8081,
		DatabaseURL:        "postgres://localhost:5434/plantrip",
		DevLogin:           opts.devLogin,
		GoogleClientID:     opts.googleClient,
		GoogleClientSecret: opts.googleSecret,
	}
	st := newMemStore()
	authSvc := auth.New(st, auth.Options{
		AppURL:       cfg.AppURL,
		ClientID:     cfg.GoogleClientID,
		ClientSecret: cfg.GoogleClientSecret,
		DevLogin:     cfg.DevLogin,
	})
	// Discard logs so test output stays readable.
	log := slog.New(slog.NewTextHandler(io.Discard, nil))
	return httpapi.New(cfg, log, authSvc, httpapi.Services{}), st
}

func newServer() *httpapi.Server {
	srv, _ := newServerWith(serverOptions{})
	return srv
}

// post builds a request that passes the origin check.
func post(path string, body string) *http.Request {
	var r *http.Request
	if body == "" {
		r = httptest.NewRequest(http.MethodPost, path, nil)
	} else {
		r = httptest.NewRequest(http.MethodPost, path, strings.NewReader(body))
		r.Header.Set("Content-Type", "application/json")
	}
	r.Header.Set("Origin", webOrigin)
	return r
}

// errorCode reads error.code out of a response body.
func errorCode(t *testing.T, rec *httptest.ResponseRecorder) string {
	t.Helper()
	var body struct {
		Error struct {
			Code   string            `json:"code"`
			Fields map[string]string `json:"fields"`
		} `json:"error"`
	}
	if err := json.Unmarshal(rec.Body.Bytes(), &body); err != nil {
		t.Fatalf("decode error body: %v (body: %s)", err, rec.Body.String())
	}
	return body.Error.Code
}

// cookieNamed finds a Set-Cookie from a response.
func cookieNamed(rec *httptest.ResponseRecorder, name string) *http.Cookie {
	for _, c := range (&http.Response{Header: rec.Header()}).Cookies() {
		if c.Name == name {
			return c
		}
	}
	return nil
}

func TestHealth(t *testing.T) {
	rec := httptest.NewRecorder()
	req := httptest.NewRequest(http.MethodGet, "/api/v1/health", nil)

	newServer().ServeHTTP(rec, req)

	if rec.Code != http.StatusOK {
		t.Fatalf("status = %d, want %d", rec.Code, http.StatusOK)
	}
	if ct := rec.Header().Get("Content-Type"); ct != "application/json" {
		t.Errorf("Content-Type = %q, want application/json", ct)
	}

	var body struct {
		Status string `json:"status"`
		Env    string `json:"env"`
	}
	if err := json.Unmarshal(rec.Body.Bytes(), &body); err != nil {
		t.Fatalf("decode body: %v", err)
	}
	if body.Status != "ok" {
		t.Errorf("status = %q, want \"ok\"", body.Status)
	}
	if body.Env != "development" {
		t.Errorf("env = %q, want \"development\"", body.Env)
	}
}

func TestUnknownPathReturns404JSON(t *testing.T) {
	rec := httptest.NewRecorder()
	req := httptest.NewRequest(http.MethodGet, "/api/v1/nope", nil)

	newServer().ServeHTTP(rec, req)

	if rec.Code != http.StatusNotFound {
		t.Fatalf("status = %d, want %d", rec.Code, http.StatusNotFound)
	}
	if got := errorCode(t, rec); got != "not_found" {
		t.Errorf("error.code = %q, want \"not_found\"", got)
	}
}

func TestHealthRejectsPost(t *testing.T) {
	rec := httptest.NewRecorder()

	newServer().ServeHTTP(rec, post("/api/v1/health", ""))

	if rec.Code != http.StatusMethodNotAllowed {
		t.Fatalf("status = %d, want %d", rec.Code, http.StatusMethodNotAllowed)
	}
}
