// Package itinerary holds the rules for the day-by-day plan of a trip.
package itinerary

import (
	"context"
	"errors"
	"fmt"
	"slices"
	"strings"
	"time"
	"unicode/utf8"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgtype"
	"github.com/jackc/pgx/v5/pgxpool"

	"plantrip/backend/internal/store"
	"plantrip/backend/internal/trip"
)

const (
	maxTitle = 120
	maxNote  = 2000
	// maxCost keeps a slipped extra zero from producing absurd totals, and every
	// sum far inside what both int64 and a JavaScript number hold exactly.
	maxCost = 10_000_000_000
)

var categories = []string{"transportasi", "penginapan", "makan", "wisata", "belanja", "lainnya"}

// Service carries out everything about itinerary items.
type Service struct{ pool *pgxpool.Pool }

// New builds the itinerary service.
func New(pool *pgxpool.Pool) *Service { return &Service{pool: pool} }

// Content is what a person fills in for one item. A nil Day means not yet
// scheduled. Times are "HH:MM".
type Content struct {
	Title         string
	PlaceID       pgtype.UUID // invalid means no place
	Day           *time.Time
	StartTime     *string
	EndTime       *string
	Note          string
	Category      string
	EstimatedCost int64
}

// Patch changes an item. A nil field keeps its value; for the doubly optional
// ones, a pointer to nil clears it.
type Patch struct {
	Version       int32
	Title         *string
	PlaceID       *pgtype.UUID
	Day           **time.Time
	StartTime     **string
	EndTime       **string
	Note          *string
	Category      *string
	EstimatedCost *int64
}

// row is a checked Content in database types.
type row struct {
	Content
	day        pgtype.Date
	start, end pgtype.Time
}

func (c Content) check(t store.Trip) (row, error) {
	c.Title = strings.TrimSpace(c.Title)
	c.Note = strings.TrimSpace(c.Note)
	if c.Category == "" {
		c.Category = "wisata"
	}
	r := row{Content: c}

	fields := map[string]string{}
	if n := utf8.RuneCountInString(c.Title); n == 0 {
		fields["title"] = "Isi dulu mau ngapain."
	} else if n > maxTitle {
		fields["title"] = fmt.Sprintf("Judul maksimal %d huruf.", maxTitle)
	}
	if utf8.RuneCountInString(c.Note) > maxNote {
		fields["note"] = fmt.Sprintf("Catatan maksimal %d huruf.", maxNote)
	}
	if !slices.Contains(categories, c.Category) {
		fields["category"] = "Pilih kategori yang tersedia."
	}
	if c.EstimatedCost < 0 || c.EstimatedCost > maxCost {
		fields["estimated_cost"] = "Isi biaya antara Rp0 dan Rp10.000.000.000."
	}
	if c.Day != nil {
		if c.Day.Before(t.StartDate.Time) || c.Day.After(t.EndDate.Time) {
			fields["day"] = "Harinya di luar tanggal trip."
		}
		r.day = pgtype.Date{Time: *c.Day, Valid: true}
	}

	var ok bool
	if r.start, ok = clock(c.StartTime); !ok {
		fields["start_time"] = "Tulis jamnya seperti 08:30."
	}
	if r.end, ok = clock(c.EndTime); !ok {
		fields["end_time"] = "Tulis jamnya seperti 08:30."
	}
	switch {
	case r.end.Valid && !r.start.Valid && fields["start_time"] == "":
		fields["start_time"] = "Isi jam mulainya juga."
	case r.end.Valid && r.end.Microseconds < r.start.Microseconds:
		fields["end_time"] = "Jam selesai tidak boleh sebelum jam mulai."
	}

	if len(fields) > 0 {
		return row{}, &trip.InvalidError{Fields: fields}
	}
	return r, nil
}

// clock parses an optional "HH:MM". No time at all is valid.
func clock(s *string) (pgtype.Time, bool) {
	if s == nil {
		return pgtype.Time{}, true
	}
	t, err := time.Parse("15:04", *s)
	if err != nil {
		return pgtype.Time{}, false
	}
	minutes := int64(t.Hour()*60 + t.Minute())
	return pgtype.Time{Microseconds: minutes * 60_000_000, Valid: true}, true
}

// Clock writes a stored time as "HH:MM", or nil when there is none.
func Clock(t pgtype.Time) *string {
	if !t.Valid {
		return nil
	}
	minutes := t.Microseconds / 60_000_000
	s := fmt.Sprintf("%02d:%02d", minutes/60, minutes%60)
	return &s
}

// checkPlace refuses a place that is not saved in this trip, whether it was
// deleted meanwhile or belongs to somebody else.
func checkPlace(ctx context.Context, q *store.Queries, tripID, placeID pgtype.UUID) error {
	if !placeID.Valid {
		return nil
	}
	_, err := q.GetPlace(ctx, store.GetPlaceParams{TripID: tripID, ID: placeID})
	if errors.Is(err, pgx.ErrNoRows) {
		return &trip.InvalidError{Fields: map[string]string{"place_id": "Tempat ini sudah tidak ada di trip."}}
	}
	if err != nil {
		return fmt.Errorf("itinerary: get place: %w", err)
	}
	return nil
}

// List returns every item in day order, unscheduled ones last.
func (s *Service) List(ctx context.Context, tripID, userID pgtype.UUID) ([]store.ItineraryItem, error) {
	q := store.New(s.pool)
	if err := trip.View(ctx, q, tripID, userID); err != nil {
		return nil, err
	}
	items, err := q.ListItinerary(ctx, tripID)
	if err != nil {
		return nil, fmt.Errorf("itinerary: list: %w", err)
	}
	return items, nil
}

// Create adds an item to its day.
func (s *Service) Create(ctx context.Context, tripID, userID pgtype.UUID, c Content) (store.ItineraryItem, error) {
	var out store.ItineraryItem
	err := trip.Change(ctx, s.pool, tripID, userID, trip.Editor, func(q *store.Queries, t store.Trip) error {
		r, err := c.check(t)
		if err != nil {
			return err
		}
		if err := checkPlace(ctx, q, tripID, r.PlaceID); err != nil {
			return err
		}
		position, err := makeRoom(ctx, q, tripID, pgtype.UUID{}, r.day, r.start)
		if err != nil {
			return err
		}
		out, err = q.CreateItineraryItem(ctx, store.CreateItineraryItemParams{
			TripID: tripID, Day: r.day, Position: position, Title: r.Title,
			StartTime: r.start, EndTime: r.end, Note: r.Note, Category: r.Category,
			EstimatedCost: r.EstimatedCost, CreatedBy: userID, PlaceID: r.PlaceID,
		})
		if err != nil {
			return fmt.Errorf("itinerary: create: %w", err)
		}
		return nil
	})
	return out, err
}

// Update edits an item. It only changes place in the list when its day or start
// time changed, so fixing a typo never reorders anything.
func (s *Service) Update(ctx context.Context, tripID, userID, itemID pgtype.UUID, p Patch) (store.ItineraryItem, error) {
	var out store.ItineraryItem
	err := trip.Change(ctx, s.pool, tripID, userID, trip.Editor, func(q *store.Queries, t store.Trip) error {
		old, err := q.GetItineraryItem(ctx, store.GetItineraryItemParams{TripID: tripID, ID: itemID})
		if errors.Is(err, pgx.ErrNoRows) {
			return trip.ErrNotFound
		}
		if err != nil {
			return fmt.Errorf("itinerary: get: %w", err)
		}
		if p.Version != old.Version {
			return &trip.ConflictError{Current: old}
		}

		var oldDay *time.Time
		if old.Day.Valid {
			oldDay = &old.Day.Time
		}
		r, err := Content{
			Title: or(p.Title, old.Title), PlaceID: or(p.PlaceID, old.PlaceID), Day: or(p.Day, oldDay),
			StartTime: or(p.StartTime, Clock(old.StartTime)), EndTime: or(p.EndTime, Clock(old.EndTime)),
			Note: or(p.Note, old.Note), Category: or(p.Category, old.Category),
			EstimatedCost: or(p.EstimatedCost, old.EstimatedCost),
		}.check(t)
		if err != nil {
			return err
		}

		if err := checkPlace(ctx, q, tripID, r.PlaceID); err != nil {
			return err
		}

		position := old.Position
		sameDay := r.day.Valid == old.Day.Valid && r.day.Time.Equal(old.Day.Time)
		if !sameDay || r.start != old.StartTime {
			if position, err = makeRoom(ctx, q, tripID, itemID, r.day, r.start); err != nil {
				return err
			}
		}
		out, err = q.UpdateItineraryItem(ctx, store.UpdateItineraryItemParams{
			TripID: tripID, ID: itemID, Day: r.day, Position: position, Title: r.Title,
			StartTime: r.start, EndTime: r.end, Note: r.Note, Category: r.Category,
			EstimatedCost: r.EstimatedCost, PlaceID: r.PlaceID,
		})
		if err != nil {
			return fmt.Errorf("itinerary: update: %w", err)
		}
		return nil
	})
	return out, err
}

// Delete removes an item. The gap it leaves in the numbering is harmless, since
// position is only ever used to sort.
func (s *Service) Delete(ctx context.Context, tripID, userID, itemID pgtype.UUID) error {
	return trip.Change(ctx, s.pool, tripID, userID, trip.Editor, func(q *store.Queries, _ store.Trip) error {
		n, err := q.DeleteItineraryItem(ctx, store.DeleteItineraryItemParams{TripID: tripID, ID: itemID})
		if err != nil {
			return fmt.Errorf("itinerary: delete: %w", err)
		}
		if n == 0 {
			return trip.ErrNotFound
		}
		return nil
	})
}

// makeRoom renumbers a day around a free slot and returns the slot: before the
// first item that starts later, or at the end for an item without a time.
// Duplicate positions in between are fine, because the unique constraint is
// only checked at commit.
func makeRoom(ctx context.Context, q *store.Queries, tripID, itemID pgtype.UUID, day pgtype.Date, start pgtype.Time) (int32, error) {
	items, err := q.ListItineraryDay(ctx, store.ListItineraryDayParams{TripID: tripID, Day: day})
	if err != nil {
		return 0, fmt.Errorf("itinerary: list day: %w", err)
	}

	slot, next := int32(-1), int32(0)
	for _, item := range items {
		if item.ID == itemID {
			continue
		}
		if slot < 0 && start.Valid && item.StartTime.Valid && item.StartTime.Microseconds > start.Microseconds {
			slot = next
			next++
		}
		if item.Position != next {
			if err := q.SetItineraryPosition(ctx, store.SetItineraryPositionParams{
				TripID: tripID, ID: item.ID, Position: next,
			}); err != nil {
				return 0, fmt.Errorf("itinerary: renumber: %w", err)
			}
		}
		next++
	}
	if slot < 0 {
		slot = next
	}
	return slot, nil
}

func or[T any](p *T, fallback T) T {
	if p == nil {
		return fallback
	}
	return *p
}
