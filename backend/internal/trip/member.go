package trip

import (
	"context"
	"crypto/rand"
	"crypto/sha256"
	"encoding/base64"
	"errors"
	"fmt"
	"time"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgtype"

	"plantrip/backend/internal/store"
)

// InviteTTL is how long an invite link works, per docs/PRD.md 4.1.
const InviteTTL = 7 * 24 * time.Hour

// SetRole changes a member between editor and viewer. Ownership only ever moves
// through Transfer, so a trip cannot end up with no owner.
func (s *Service) SetRole(ctx context.Context, tripID, userID, memberID pgtype.UUID, role Role) (Trip, error) {
	if role != Editor && role != Viewer {
		return Trip{}, &InvalidError{Fields: map[string]string{"role": "Pilih editor atau viewer."}}
	}
	var out Trip
	err := Change(ctx, s.pool, tripID, userID, Owner, func(q *store.Queries, _ store.Trip) error {
		if memberID == userID {
			return &InvalidError{Message: "Peran owner tidak bisa diubah. Pindahkan dulu kepemilikannya."}
		}
		if err := setRole(ctx, q, tripID, memberID, role); err != nil {
			return err
		}
		var err error
		out, err = loadOne(ctx, q, tripID, userID)
		return err
	})
	return out, err
}

// Transfer hands the trip to another member and leaves the old owner an editor.
func (s *Service) Transfer(ctx context.Context, tripID, userID, newOwner pgtype.UUID) (Trip, error) {
	var out Trip
	err := Change(ctx, s.pool, tripID, userID, Owner, func(q *store.Queries, _ store.Trip) error {
		if newOwner == userID {
			return &InvalidError{Fields: map[string]string{"user_id": "Kamu sudah jadi owner."}}
		}
		// The old owner steps down first: the index allowing one owner per trip
		// is checked on every statement.
		if err := setRole(ctx, q, tripID, userID, Editor); err != nil {
			return err
		}
		if err := setRole(ctx, q, tripID, newOwner, Owner); err != nil {
			return err
		}
		var err error
		out, err = loadOne(ctx, q, tripID, userID)
		return err
	})
	return out, err
}

func setRole(ctx context.Context, q *store.Queries, tripID, memberID pgtype.UUID, role Role) error {
	n, err := q.SetMemberRole(ctx, store.SetMemberRoleParams{
		TripID: tripID, UserID: memberID, Role: string(role),
	})
	if err != nil {
		return fmt.Errorf("trip: set role: %w", err)
	}
	if n == 0 {
		return ErrNotFound
	}
	return nil
}

// Remove takes a member out of the trip. An owner may remove anyone else, and
// everyone else may only remove themselves.
func (s *Service) Remove(ctx context.Context, tripID, userID, memberID pgtype.UUID) error {
	need := Owner
	if memberID == userID {
		need = Viewer
	}
	return Change(ctx, s.pool, tripID, userID, need, func(q *store.Queries, _ store.Trip) error {
		role, err := q.GetMemberRole(ctx, store.GetMemberRoleParams{TripID: tripID, UserID: memberID})
		if errors.Is(err, pgx.ErrNoRows) {
			return ErrNotFound
		}
		if err != nil {
			return fmt.Errorf("trip: read role: %w", err)
		}
		if Role(role) == Owner {
			return &InvalidError{Message: "Kamu owner trip ini. Pindahkan dulu kepemilikannya, baru bisa keluar."}
		}
		if _, err := q.RemoveMember(ctx, store.RemoveMemberParams{TripID: tripID, UserID: memberID}); err != nil {
			return fmt.Errorf("trip: remove member: %w", err)
		}
		return nil
	})
}

// CreateInvite makes a link and returns its token. This is the only time the
// token exists outside the link itself: the database keeps a hash.
func (s *Service) CreateInvite(ctx context.Context, tripID, userID pgtype.UUID, role Role) (store.TripInvite, string, error) {
	if role != Editor && role != Viewer {
		return store.TripInvite{}, "", &InvalidError{Fields: map[string]string{"role": "Pilih editor atau viewer."}}
	}
	raw := make([]byte, 32)
	if _, err := rand.Read(raw); err != nil {
		return store.TripInvite{}, "", fmt.Errorf("trip: read random: %w", err)
	}
	token := base64.RawURLEncoding.EncodeToString(raw)

	var inv store.TripInvite
	err := Change(ctx, s.pool, tripID, userID, Owner, func(q *store.Queries, _ store.Trip) error {
		var err error
		inv, err = q.CreateInvite(ctx, store.CreateInviteParams{
			TripID: tripID, TokenHash: hashToken(token), Role: string(role), CreatedBy: userID,
			ExpiresAt: pgtype.Timestamptz{Time: s.now().Add(InviteTTL), Valid: true},
		})
		if err != nil {
			return fmt.Errorf("trip: create invite: %w", err)
		}
		return nil
	})
	return inv, token, err
}

// Invites lists the links that still work.
func (s *Service) Invites(ctx context.Context, tripID, userID pgtype.UUID) ([]store.TripInvite, error) {
	q := store.New(s.pool)
	if err := authorize(ctx, q, tripID, userID, Owner); err != nil {
		return nil, err
	}
	out, err := q.ListActiveInvites(ctx, tripID)
	if err != nil {
		return nil, fmt.Errorf("trip: list invites: %w", err)
	}
	return out, nil
}

// RevokeInvite stops a link from working.
func (s *Service) RevokeInvite(ctx context.Context, tripID, userID, inviteID pgtype.UUID) error {
	return Change(ctx, s.pool, tripID, userID, Owner, func(q *store.Queries, _ store.Trip) error {
		n, err := q.RevokeInvite(ctx, store.RevokeInviteParams{TripID: tripID, ID: inviteID})
		if err != nil {
			return fmt.Errorf("trip: revoke invite: %w", err)
		}
		if n == 0 {
			return ErrNotFound
		}
		return nil
	})
}

// PreviewInvite says what a link leads to. Expired, revoked, and made-up links
// are all ErrNotFound, so a dead link reveals nothing about the trip.
func (s *Service) PreviewInvite(ctx context.Context, token string) (store.GetActiveInviteRow, error) {
	return findInvite(ctx, store.New(s.pool), token)
}

func findInvite(ctx context.Context, q *store.Queries, token string) (store.GetActiveInviteRow, error) {
	row, err := q.GetActiveInvite(ctx, hashToken(token))
	if errors.Is(err, pgx.ErrNoRows) {
		return row, ErrNotFound
	}
	if err != nil {
		return row, fmt.Errorf("trip: find invite: %w", err)
	}
	return row, nil
}

// AcceptInvite joins the trip behind a link. Someone already in it keeps the
// role they have, so opening an old viewer link cannot demote an owner.
func (s *Service) AcceptInvite(ctx context.Context, userID pgtype.UUID, token string) (Trip, error) {
	var out Trip
	err := pgx.BeginFunc(ctx, s.pool, func(tx pgx.Tx) error {
		q := store.New(tx)
		found, err := findInvite(ctx, q, token)
		if err != nil {
			return err
		}
		tripID := found.TripInvite.TripID
		if _, err := q.LockTrip(ctx, tripID); err != nil {
			if errors.Is(err, pgx.ErrNoRows) {
				return ErrNotFound
			}
			return fmt.Errorf("trip: lock: %w", err)
		}
		// Looked up again under the lock: a revoke may have won the race.
		if found, err = findInvite(ctx, q, token); err != nil {
			return err
		}
		if err := q.AddMember(ctx, store.AddMemberParams{
			TripID: tripID, UserID: userID, Role: found.TripInvite.Role,
		}); err != nil {
			return fmt.Errorf("trip: join: %w", err)
		}
		out, err = loadOne(ctx, q, tripID, userID)
		return err
	})
	return out, err
}

func hashToken(token string) []byte {
	sum := sha256.Sum256([]byte(token))
	return sum[:]
}
