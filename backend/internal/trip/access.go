// Package trip holds the rules for trips, their members, and invite links.
//
// It also owns the access check that everything inside a trip goes through
// (docs/PRD.md section 2): View for reads and Change for writes. Neither can be
// used without naming the person asking and the role they need.
package trip

import (
	"context"
	"errors"
	"fmt"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgtype"
	"github.com/jackc/pgx/v5/pgxpool"

	"plantrip/backend/internal/store"
)

// Role is what a member may do, ordered from least to most.
type Role string

// The three roles of docs/PRD.md section 2.
const (
	Viewer Role = "viewer"
	Editor Role = "editor"
	Owner  Role = "owner"
)

func (r Role) rank() int {
	switch r {
	case Owner:
		return 3
	case Editor:
		return 2
	case Viewer:
		return 1
	default:
		return 0
	}
}

// Errors the HTTP layer maps to status codes.
var (
	// ErrNotFound covers both "does not exist" and "you are not a member". They
	// are the same answer on purpose, so nobody can probe for other people's
	// trips.
	ErrNotFound = errors.New("trip: not found")

	// ErrForbidden means a member whose role is too low.
	ErrForbidden = errors.New("trip: role is too low")
)

// InvalidError is input the person can fix. Fields holds ready-to-show
// Indonesian messages by JSON field name; Message replaces the generic headline
// when the problem is not about one field.
type InvalidError struct {
	Message string
	Fields  map[string]string
}

func (e *InvalidError) Error() string { return "trip: invalid input" }

// ConflictError means the version sent is stale. Current is the latest data.
type ConflictError struct{ Current any }

func (e *ConflictError) Error() string { return "trip: version conflict" }

// View checks that a person may see a trip.
func View(ctx context.Context, q *store.Queries, tripID, userID pgtype.UUID) error {
	return authorize(ctx, q, tripID, userID, Viewer)
}

// Edit checks that a person may change a trip, for work that writes nothing and
// so needs no lock. Anything that writes goes through Change.
func Edit(ctx context.Context, q *store.Queries, tripID, userID pgtype.UUID) error {
	return authorize(ctx, q, tripID, userID, Editor)
}

// Change runs fn in a transaction that holds the trip's row lock, after
// checking the person's role.
//
// The role is read after the lock is taken, not before: otherwise an owner
// could demote someone while that person's edit was waiting for the lock, and
// the edit would still go through on the old role.
func Change(ctx context.Context, pool *pgxpool.Pool, tripID, userID pgtype.UUID, need Role,
	fn func(q *store.Queries, t store.Trip) error,
) error {
	return pgx.BeginFunc(ctx, pool, func(tx pgx.Tx) error {
		q := store.New(tx)
		t, err := q.LockTrip(ctx, tripID)
		if errors.Is(err, pgx.ErrNoRows) {
			return ErrNotFound
		}
		if err != nil {
			return fmt.Errorf("trip: lock: %w", err)
		}
		if err := authorize(ctx, q, tripID, userID, need); err != nil {
			return err
		}
		return fn(q, t)
	})
}

func authorize(ctx context.Context, q *store.Queries, tripID, userID pgtype.UUID, need Role) error {
	role, err := q.GetMemberRole(ctx, store.GetMemberRoleParams{TripID: tripID, UserID: userID})
	if errors.Is(err, pgx.ErrNoRows) {
		return ErrNotFound
	}
	if err != nil {
		return fmt.Errorf("trip: read role: %w", err)
	}
	if Role(role).rank() < need.rank() {
		return ErrForbidden
	}
	return nil
}
