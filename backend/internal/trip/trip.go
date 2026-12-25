package trip

import (
	"context"
	"fmt"
	"regexp"
	"strings"
	"time"
	"unicode/utf8"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgtype"
	"github.com/jackc/pgx/v5/pgxpool"

	"plantrip/backend/internal/store"
)

const (
	maxName        = 100
	maxDestination = 100
	// maxNights matches the CHECK on trips: at most 61 days, first to last.
	maxNights = 60
)

// coverPath only admits the pictures shipped with the web app. Accepting any
// URL would let one member make every other member's browser call a server of
// their choosing.
var coverPath = regexp.MustCompile(`^/foto/[a-z0-9-]+\.jpg$`)

// Service carries out everything about trips, members, and invites.
type Service struct {
	pool *pgxpool.Pool
	now  func() time.Time
}

// New builds the trip service.
func New(pool *pgxpool.Pool) *Service {
	return &Service{pool: pool, now: time.Now}
}

// Trip is a trip as one of its members sees it.
type Trip struct {
	store.ListTripsForUserRow
	Members []store.ListMembersRow
}

// Details is what an owner fills in.
type Details struct {
	Name        string
	Destination string
	StartDate   time.Time
	EndDate     time.Time
	Timezone    string
	CoverURL    *string
}

// Patch changes a trip. A nil field keeps its value. CoverURL is doubly
// optional: nil keeps the cover, a pointer to nil removes it.
type Patch struct {
	Version     int32
	Name        *string
	Destination *string
	StartDate   *time.Time
	EndDate     *time.Time
	Timezone    *string
	CoverURL    **string
}

func (d *Details) check() error {
	d.Name = strings.TrimSpace(d.Name)
	d.Destination = strings.TrimSpace(d.Destination)

	fields := map[string]string{}
	if n := utf8.RuneCountInString(d.Name); n == 0 {
		fields["name"] = "Kasih nama dulu buat trip ini."
	} else if n > maxName {
		fields["name"] = fmt.Sprintf("Nama maksimal %d huruf.", maxName)
	}
	if n := utf8.RuneCountInString(d.Destination); n == 0 {
		fields["destination"] = "Isi tujuannya ke mana."
	} else if n > maxDestination {
		fields["destination"] = fmt.Sprintf("Tujuan maksimal %d huruf.", maxDestination)
	}

	nights := int(d.EndDate.Sub(d.StartDate).Hours() / 24)
	switch {
	case d.StartDate.Year() < 2000 || d.StartDate.Year() > 2100:
		fields["start_date"] = "Cek lagi tahunnya."
	case nights < 0:
		fields["end_date"] = "Tanggal selesai tidak boleh sebelum tanggal mulai."
	case nights > maxNights:
		fields["end_date"] = fmt.Sprintf("Satu trip maksimal %d hari.", maxNights+1)
	}

	switch d.Timezone {
	case "":
		d.Timezone = "Asia/Jakarta"
	case "Asia/Jakarta", "Asia/Makassar", "Asia/Jayapura":
	default:
		fields["timezone"] = "Pilih WIB, WITA, atau WIT."
	}
	if d.CoverURL != nil && !coverPath.MatchString(*d.CoverURL) {
		fields["cover_url"] = "Pilih sampul dari yang tersedia."
	}

	if len(fields) > 0 {
		return &InvalidError{Fields: fields}
	}
	return nil
}

func date(t time.Time) pgtype.Date { return pgtype.Date{Time: t, Valid: true} }

// List returns every trip a person is an active member of.
func (s *Service) List(ctx context.Context, userID pgtype.UUID) ([]Trip, error) {
	return load(ctx, store.New(s.pool), userID, pgtype.UUID{})
}

// Get returns one trip, or ErrNotFound for anyone who is not a member.
func (s *Service) Get(ctx context.Context, tripID, userID pgtype.UUID) (Trip, error) {
	return loadOne(ctx, store.New(s.pool), tripID, userID)
}

func loadOne(ctx context.Context, q *store.Queries, tripID, userID pgtype.UUID) (Trip, error) {
	trips, err := load(ctx, q, userID, tripID)
	if err != nil {
		return Trip{}, err
	}
	if len(trips) == 0 {
		return Trip{}, ErrNotFound
	}
	return trips[0], nil
}

// load reads trips and their members in two queries, however many trips there
// are. A zero tripID means all of them.
func load(ctx context.Context, q *store.Queries, userID, tripID pgtype.UUID) ([]Trip, error) {
	rows, err := q.ListTripsForUser(ctx, store.ListTripsForUserParams{UserID: userID, TripID: tripID})
	if err != nil {
		return nil, fmt.Errorf("trip: list: %w", err)
	}

	trips := make([]Trip, len(rows))
	ids := make([]pgtype.UUID, len(rows))
	at := make(map[pgtype.UUID]int, len(rows))
	for i, r := range rows {
		trips[i] = Trip{ListTripsForUserRow: r}
		ids[i] = r.Trip.ID
		at[r.Trip.ID] = i
	}

	members, err := q.ListMembers(ctx, ids)
	if err != nil {
		return nil, fmt.Errorf("trip: list members: %w", err)
	}
	for _, m := range members {
		i := at[m.TripID]
		trips[i].Members = append(trips[i].Members, m)
	}
	return trips, nil
}

// Create makes a trip and its owner together, so a trip without an owner can
// never exist.
func (s *Service) Create(ctx context.Context, userID pgtype.UUID, d Details) (Trip, error) {
	if err := d.check(); err != nil {
		return Trip{}, err
	}

	var out Trip
	err := pgx.BeginFunc(ctx, s.pool, func(tx pgx.Tx) error {
		q := store.New(tx)
		t, err := q.CreateTrip(ctx, store.CreateTripParams{
			Name: d.Name, Destination: d.Destination,
			StartDate: date(d.StartDate), EndDate: date(d.EndDate),
			Timezone: d.Timezone, CoverUrl: d.CoverURL,
		})
		if err != nil {
			return fmt.Errorf("trip: create: %w", err)
		}
		if err := q.AddMember(ctx, store.AddMemberParams{
			TripID: t.ID, UserID: userID, Role: string(Owner),
		}); err != nil {
			return fmt.Errorf("trip: add owner: %w", err)
		}
		out, err = loadOne(ctx, q, t.ID, userID)
		return err
	})
	return out, err
}

// Update changes a trip's details. Items on days that no longer exist move to
// the unscheduled list instead of disappearing (docs/PRD.md 4.2).
func (s *Service) Update(ctx context.Context, tripID, userID pgtype.UUID, p Patch) (Trip, error) {
	var out Trip
	err := Change(ctx, s.pool, tripID, userID, Owner, func(q *store.Queries, t store.Trip) error {
		if p.Version != t.Version {
			current, err := loadOne(ctx, q, tripID, userID)
			if err != nil {
				return err
			}
			return &ConflictError{Current: current}
		}

		d := Details{
			Name: or(p.Name, t.Name), Destination: or(p.Destination, t.Destination),
			StartDate: or(p.StartDate, t.StartDate.Time), EndDate: or(p.EndDate, t.EndDate.Time),
			Timezone: or(p.Timezone, t.Timezone), CoverURL: or(p.CoverURL, t.CoverUrl),
		}
		if err := d.check(); err != nil {
			return err
		}

		if err := q.UpdateTrip(ctx, store.UpdateTripParams{
			ID: tripID, Name: d.Name, Destination: d.Destination,
			StartDate: date(d.StartDate), EndDate: date(d.EndDate),
			Timezone: d.Timezone, CoverUrl: d.CoverURL,
		}); err != nil {
			return fmt.Errorf("trip: update: %w", err)
		}
		if err := q.UnscheduleOutside(ctx, store.UnscheduleOutsideParams{
			TripID: tripID, StartDate: date(d.StartDate), EndDate: date(d.EndDate),
		}); err != nil {
			return fmt.Errorf("trip: unschedule: %w", err)
		}

		var err error
		out, err = loadOne(ctx, q, tripID, userID)
		return err
	})
	return out, err
}

// Delete removes a trip and everything in it.
func (s *Service) Delete(ctx context.Context, tripID, userID pgtype.UUID) error {
	return Change(ctx, s.pool, tripID, userID, Owner, func(q *store.Queries, _ store.Trip) error {
		if err := q.DeleteTrip(ctx, tripID); err != nil {
			return fmt.Errorf("trip: delete: %w", err)
		}
		return nil
	})
}

func or[T any](p *T, fallback T) T {
	if p == nil {
		return fallback
	}
	return *p
}
