package auth

import (
	"context"
	"encoding/binary"
	"encoding/hex"
	"strings"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgconn"
	"github.com/jackc/pgx/v5/pgtype"

	"plantrip/backend/internal/store"
)

// fakeStore is an in-memory stand-in for the database. It exists so these
// tests can check what actually gets written -- above all that a session token
// is never stored in the clear -- without a running PostgreSQL.
type fakeStore struct {
	// users is keyed by lower(email), matching the users_email_idx index.
	users map[string]store.User
	// sessions is keyed by the hex of the hash, because a []byte cannot be a
	// map key.
	sessions map[string]store.Session

	nextID uint64
}

func newFakeStore() *fakeStore {
	return &fakeStore{
		users:    map[string]store.User{},
		sessions: map[string]store.Session{},
	}
}

func (f *fakeStore) newID() pgtype.UUID {
	f.nextID++
	var id pgtype.UUID
	binary.BigEndian.PutUint64(id.Bytes[8:], f.nextID)
	id.Valid = true
	return id
}

func (f *fakeStore) UpsertUserByGoogleSub(_ context.Context, arg store.UpsertUserByGoogleSubParams) (store.User, error) {
	for key, u := range f.users {
		if u.GoogleSub != nil && arg.GoogleSub != nil && *u.GoogleSub == *arg.GoogleSub {
			u.Email, u.Name, u.AvatarUrl = arg.Email, arg.Name, arg.AvatarUrl
			delete(f.users, key)
			f.users[strings.ToLower(u.Email)] = u
			return u, nil
		}
	}

	// No google_sub match. A row already holding this email makes the insert
	// fail on users_email_idx, exactly as PostgreSQL would.
	key := strings.ToLower(arg.Email)
	if _, taken := f.users[key]; taken {
		return store.User{}, &pgconn.PgError{Code: "23505", ConstraintName: "users_email_idx"}
	}

	u := store.User{
		ID:        f.newID(),
		GoogleSub: arg.GoogleSub,
		Email:     arg.Email,
		Name:      arg.Name,
		AvatarUrl: arg.AvatarUrl,
	}
	f.users[key] = u
	return u, nil
}

func (f *fakeStore) LinkGoogleSubByEmail(_ context.Context, arg store.LinkGoogleSubByEmailParams) (store.User, error) {
	key := strings.ToLower(arg.Email)
	u, ok := f.users[key]
	if !ok {
		return store.User{}, pgx.ErrNoRows
	}
	u.GoogleSub, u.Name, u.AvatarUrl = arg.GoogleSub, arg.Name, arg.AvatarUrl
	f.users[key] = u
	return u, nil
}

func (f *fakeStore) UpsertDevUser(_ context.Context, arg store.UpsertDevUserParams) (store.User, error) {
	key := strings.ToLower(arg.Email)
	if u, ok := f.users[key]; ok {
		u.Name = arg.Name
		f.users[key] = u
		return u, nil
	}
	u := store.User{ID: f.newID(), Email: arg.Email, Name: arg.Name}
	f.users[key] = u
	return u, nil
}

func (f *fakeStore) CreateSession(_ context.Context, arg store.CreateSessionParams) (store.Session, error) {
	s := store.Session{TokenHash: arg.TokenHash, UserID: arg.UserID, ExpiresAt: arg.ExpiresAt}
	f.sessions[hex.EncodeToString(arg.TokenHash)] = s
	return s, nil
}

func (f *fakeStore) GetSessionUser(_ context.Context, tokenHash []byte) (store.GetSessionUserRow, error) {
	s, ok := f.sessions[hex.EncodeToString(tokenHash)]
	if !ok {
		return store.GetSessionUserRow{}, pgx.ErrNoRows
	}
	for _, u := range f.users {
		if u.ID == s.UserID {
			return store.GetSessionUserRow{User: u}, nil
		}
	}
	return store.GetSessionUserRow{}, pgx.ErrNoRows
}

func (f *fakeStore) DeleteSession(_ context.Context, tokenHash []byte) error {
	delete(f.sessions, hex.EncodeToString(tokenHash))
	return nil
}
