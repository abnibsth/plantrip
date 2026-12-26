package httpapi

import (
	"context"
	"errors"
	"net/http"
	"time"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5/pgtype"
	"github.com/oapi-codegen/nullable"
	openapi_types "github.com/oapi-codegen/runtime/types"

	"plantrip/backend/internal/httpapi/apigen"
	"plantrip/backend/internal/itinerary"
	"plantrip/backend/internal/store"
	"plantrip/backend/internal/trip"
)

// ListTrips lists the trips the person is in.
func (s *Server) ListTrips(ctx context.Context, _ apigen.ListTripsRequestObject) (apigen.ListTripsResponseObject, error) {
	out, p, ok, err := signedIn(ctx, func(user store.User) ([]trip.Trip, error) {
		return s.trips.List(ctx, user.ID)
	})
	if !ok {
		return p, err
	}
	return apigen.ListTrips200JSONResponse(mapAll(out, toAPITrip)), nil
}

// CreateTrip makes a trip owned by the person.
func (s *Server) CreateTrip(ctx context.Context, request apigen.CreateTripRequestObject) (apigen.CreateTripResponseObject, error) {
	out, p, ok, err := signedIn(ctx, func(user store.User) (trip.Trip, error) {
		return s.trips.Create(ctx, user.ID, trip.Details{
			Name: request.Body.Name, Destination: request.Body.Destination,
			StartDate: request.Body.StartDate.Time, EndDate: request.Body.EndDate.Time,
			Timezone: string(deref(request.Body.Timezone)), CoverURL: pointer(request.Body.CoverUrl),
		})
	})
	if !ok {
		return p, err
	}
	return apigen.CreateTrip201JSONResponse(toAPITrip(out)), nil
}

// GetTrip returns one trip with its members.
func (s *Server) GetTrip(ctx context.Context, request apigen.GetTripRequestObject) (apigen.GetTripResponseObject, error) {
	out, p, ok, err := signedIn(ctx, func(user store.User) (trip.Trip, error) {
		return s.trips.Get(ctx, pgID(request.TripId), user.ID)
	})
	if !ok {
		return p, err
	}
	return apigen.GetTrip200JSONResponse(toAPITrip(out)), nil
}

// UpdateTrip changes a trip.
func (s *Server) UpdateTrip(ctx context.Context, request apigen.UpdateTripRequestObject) (apigen.UpdateTripResponseObject, error) {
	out, p, ok, err := signedIn(ctx, func(user store.User) (trip.Trip, error) {
		return s.trips.Update(ctx, pgID(request.TripId), user.ID, trip.Patch{
			Version: version(request.Body.Version),
			Name:    request.Body.Name, Destination: request.Body.Destination,
			StartDate: dateTime(request.Body.StartDate), EndDate: dateTime(request.Body.EndDate),
			Timezone: (*string)(request.Body.Timezone), CoverURL: patch(request.Body.CoverUrl),
		})
	})
	if !ok {
		return p, err
	}
	return apigen.UpdateTrip200JSONResponse(toAPITrip(out)), nil
}

// DeleteTrip removes a trip.
func (s *Server) DeleteTrip(ctx context.Context, request apigen.DeleteTripRequestObject) (apigen.DeleteTripResponseObject, error) {
	_, p, ok, err := signedIn(ctx, func(user store.User) (struct{}, error) {
		return struct{}{}, s.trips.Delete(ctx, pgID(request.TripId), user.ID)
	})
	if !ok {
		return p, err
	}
	return apigen.DeleteTrip204Response{}, nil
}

// ListInvites lists the links that still work.
func (s *Server) ListInvites(ctx context.Context, request apigen.ListInvitesRequestObject) (apigen.ListInvitesResponseObject, error) {
	out, p, ok, err := signedIn(ctx, func(user store.User) ([]store.TripInvite, error) {
		return s.trips.Invites(ctx, pgID(request.TripId), user.ID)
	})
	if !ok {
		return p, err
	}
	return apigen.ListInvites200JSONResponse(mapAll(out, toAPIInvite)), nil
}

// CreateInvite makes an invite link.
func (s *Server) CreateInvite(ctx context.Context, request apigen.CreateInviteRequestObject) (apigen.CreateInviteResponseObject, error) {
	var token string
	out, p, ok, err := signedIn(ctx, func(user store.User) (store.TripInvite, error) {
		inv, tok, err := s.trips.CreateInvite(ctx, pgID(request.TripId), user.ID, trip.Role(request.Body.Role))
		token = tok
		return inv, err
	})
	if !ok {
		return p, err
	}
	inv := toAPIInvite(out)
	return apigen.CreateInvite201JSONResponse{
		Id: inv.Id, Role: inv.Role, CreatedAt: inv.CreatedAt, ExpiresAt: inv.ExpiresAt, Token: token,
	}, nil
}

// RevokeInvite stops a link from working.
func (s *Server) RevokeInvite(ctx context.Context, request apigen.RevokeInviteRequestObject) (apigen.RevokeInviteResponseObject, error) {
	_, p, ok, err := signedIn(ctx, func(user store.User) (struct{}, error) {
		return struct{}{}, s.trips.RevokeInvite(ctx, pgID(request.TripId), user.ID, pgID(request.InviteId))
	})
	if !ok {
		return p, err
	}
	return apigen.RevokeInvite204Response{}, nil
}

// deadInvite is the one answer for every link that does not work.
func deadInvite() problem {
	return newProblem(http.StatusNotFound, "not_found",
		"Link undangan ini sudah kedaluwarsa atau dicabut. Minta link baru ke yang mengajak, ya.")
}

// PreviewInvite tells anyone holding a working link what it leads to.
func (s *Server) PreviewInvite(ctx context.Context, request apigen.PreviewInviteRequestObject) (apigen.PreviewInviteResponseObject, error) {
	out, err := s.trips.PreviewInvite(ctx, request.Body.Token)
	if errors.Is(err, trip.ErrNotFound) {
		return deadInvite(), nil
	}
	if err != nil {
		return nil, err
	}
	return apigen.PreviewInvite200JSONResponse{
		TripName: out.TripName, InviterName: out.InviterName,
		Role: apigen.InviteRole(out.TripInvite.Role), ExpiresAt: out.TripInvite.ExpiresAt.Time,
	}, nil
}

// AcceptInvite joins a trip.
func (s *Server) AcceptInvite(ctx context.Context, request apigen.AcceptInviteRequestObject) (apigen.AcceptInviteResponseObject, error) {
	out, p, ok, err := signedIn(ctx, func(user store.User) (trip.Trip, error) {
		return s.trips.AcceptInvite(ctx, user.ID, request.Body.Token)
	})
	if !ok {
		if p.status == http.StatusNotFound {
			return deadInvite(), nil
		}
		return p, err
	}
	return apigen.AcceptInvite200JSONResponse(toAPITrip(out)), nil
}

// UpdateMember changes what a member may do.
func (s *Server) UpdateMember(ctx context.Context, request apigen.UpdateMemberRequestObject) (apigen.UpdateMemberResponseObject, error) {
	out, p, ok, err := signedIn(ctx, func(user store.User) (trip.Trip, error) {
		return s.trips.SetRole(ctx, pgID(request.TripId), user.ID, pgID(request.UserId), trip.Role(request.Body.Role))
	})
	if !ok {
		return p, err
	}
	return apigen.UpdateMember200JSONResponse(toAPITrip(out)), nil
}

// RemoveMember removes a member, or lets one leave.
func (s *Server) RemoveMember(ctx context.Context, request apigen.RemoveMemberRequestObject) (apigen.RemoveMemberResponseObject, error) {
	_, p, ok, err := signedIn(ctx, func(user store.User) (struct{}, error) {
		return struct{}{}, s.trips.Remove(ctx, pgID(request.TripId), user.ID, pgID(request.UserId))
	})
	if !ok {
		return p, err
	}
	return apigen.RemoveMember204Response{}, nil
}

// TransferTrip hands the trip to another member.
func (s *Server) TransferTrip(ctx context.Context, request apigen.TransferTripRequestObject) (apigen.TransferTripResponseObject, error) {
	out, p, ok, err := signedIn(ctx, func(user store.User) (trip.Trip, error) {
		return s.trips.Transfer(ctx, pgID(request.TripId), user.ID, pgID(request.Body.UserId))
	})
	if !ok {
		return p, err
	}
	return apigen.TransferTrip200JSONResponse(toAPITrip(out)), nil
}

// ListItinerary lists the whole plan of a trip.
func (s *Server) ListItinerary(ctx context.Context, request apigen.ListItineraryRequestObject) (apigen.ListItineraryResponseObject, error) {
	out, p, ok, err := signedIn(ctx, func(user store.User) ([]store.ItineraryItem, error) {
		return s.itinerary.List(ctx, pgID(request.TripId), user.ID)
	})
	if !ok {
		return p, err
	}
	return apigen.ListItinerary200JSONResponse(mapAll(out, toAPIItem)), nil
}

// CreateItineraryItem adds an item.
func (s *Server) CreateItineraryItem(ctx context.Context, request apigen.CreateItineraryItemRequestObject) (apigen.CreateItineraryItemResponseObject, error) {
	out, p, ok, err := signedIn(ctx, func(user store.User) (store.ItineraryItem, error) {
		return s.itinerary.Create(ctx, pgID(request.TripId), user.ID, itinerary.Content{
			Title: request.Body.Title, PlaceID: optionalID(request.Body.PlaceId),
			Day:       dateTime(pointer(request.Body.Day)),
			StartTime: pointer(request.Body.StartTime), EndTime: pointer(request.Body.EndTime),
			Note: deref(request.Body.Note), Category: string(deref(request.Body.Category)),
			EstimatedCost: deref(request.Body.EstimatedCost),
		})
	})
	if !ok {
		return p, err
	}
	return apigen.CreateItineraryItem201JSONResponse(toAPIItem(out)), nil
}

// UpdateItineraryItem edits an item.
func (s *Server) UpdateItineraryItem(ctx context.Context, request apigen.UpdateItineraryItemRequestObject) (apigen.UpdateItineraryItemResponseObject, error) {
	var day **time.Time
	if request.Body.Day.IsSpecified() {
		d := dateTime(pointer(request.Body.Day))
		day = &d
	}
	var placeID *pgtype.UUID
	if request.Body.PlaceId.IsSpecified() {
		id := optionalID(request.Body.PlaceId)
		placeID = &id
	}
	out, p, ok, err := signedIn(ctx, func(user store.User) (store.ItineraryItem, error) {
		return s.itinerary.Update(ctx, pgID(request.TripId), user.ID, pgID(request.ItemId), itinerary.Patch{
			Version: version(request.Body.Version),
			Title:   request.Body.Title, PlaceID: placeID, Day: day,
			StartTime: patch(request.Body.StartTime), EndTime: patch(request.Body.EndTime),
			Note: request.Body.Note, Category: (*string)(request.Body.Category),
			EstimatedCost: request.Body.EstimatedCost,
		})
	})
	if !ok {
		return p, err
	}
	return apigen.UpdateItineraryItem200JSONResponse(toAPIItem(out)), nil
}

// DeleteItineraryItem removes an item.
func (s *Server) DeleteItineraryItem(ctx context.Context, request apigen.DeleteItineraryItemRequestObject) (apigen.DeleteItineraryItemResponseObject, error) {
	_, p, ok, err := signedIn(ctx, func(user store.User) (struct{}, error) {
		return struct{}{}, s.itinerary.Delete(ctx, pgID(request.TripId), user.ID, pgID(request.ItemId))
	})
	if !ok {
		return p, err
	}
	return apigen.DeleteItineraryItem204Response{}, nil
}

// --- conversions ---

func toAPITrip(t trip.Trip) apigen.Trip {
	return apigen.Trip{
		Id: uuid.UUID(t.Trip.ID.Bytes), Name: t.Trip.Name, Destination: t.Trip.Destination,
		StartDate: openapi_types.Date{Time: t.Trip.StartDate.Time},
		EndDate:   openapi_types.Date{Time: t.Trip.EndDate.Time},
		Timezone:  apigen.Timezone(t.Trip.Timezone), CoverUrl: orNull(t.Trip.CoverUrl),
		Version: int(t.Trip.Version), Role: apigen.TripRole(t.Role),
		ItemCount: int(t.ItemCount), PlannedDays: int(t.PlannedDays), EstimatedCost: t.EstimatedCost,
		Members: mapAll(t.Members, func(m store.ListMembersRow) apigen.Member {
			return apigen.Member{
				UserId: uuid.UUID(m.UserID.Bytes), Name: m.Name, AvatarUrl: orNull(m.AvatarUrl),
				Role: apigen.TripRole(m.Role), JoinedAt: m.JoinedAt.Time,
			}
		}),
	}
}

func toAPIInvite(i store.TripInvite) apigen.Invite {
	return apigen.Invite{
		Id: uuid.UUID(i.ID.Bytes), Role: apigen.InviteRole(i.Role),
		CreatedAt: i.CreatedAt.Time, ExpiresAt: i.ExpiresAt.Time,
	}
}

func toAPIItem(i store.ItineraryItem) apigen.ItineraryItem {
	var day *openapi_types.Date
	if i.Day.Valid {
		day = &openapi_types.Date{Time: i.Day.Time}
	}
	var placeID *uuid.UUID
	if i.PlaceID.Valid {
		id := uuid.UUID(i.PlaceID.Bytes)
		placeID = &id
	}
	return apigen.ItineraryItem{
		Id: uuid.UUID(i.ID.Bytes), Title: i.Title, PlaceId: orNull(placeID), Day: orNull(day),
		StartTime: orNull(itinerary.Clock(i.StartTime)), EndTime: orNull(itinerary.Clock(i.EndTime)),
		Note: i.Note, Category: apigen.Category(i.Category), EstimatedCost: i.EstimatedCost,
		Version: int(i.Version),
	}
}

func pgID(id uuid.UUID) pgtype.UUID { return pgtype.UUID{Bytes: id, Valid: true} }

// optionalID reads a nullable id. Missing and null both become an invalid one.
func optionalID(n nullable.Nullable[uuid.UUID]) pgtype.UUID {
	if id := pointer(n); id != nil {
		return pgID(*id)
	}
	return pgtype.UUID{}
}

// version narrows a client's version to the column's type. One that does not
// fit cannot be current either, so it becomes a value no row ever has.
func version(v int) int32 {
	if v < 1 || v > 1<<31-1 {
		return 0
	}
	return int32(v)
}

func mapAll[A, B any](in []A, fn func(A) B) []B {
	// Never nil: an empty list has to reach the browser as [], not null.
	out := make([]B, 0, len(in))
	for _, v := range in {
		out = append(out, fn(v))
	}
	return out
}

func deref[T any](p *T) T {
	if p == nil {
		var zero T
		return zero
	}
	return *p
}

func dateTime(d *openapi_types.Date) *time.Time {
	if d == nil {
		return nil
	}
	return &d.Time
}

// orNull spells out null. Leaving a required Nullable unset would encode the
// type's zero value instead.
func orNull[T any](p *T) nullable.Nullable[T] {
	if p == nil {
		return nullable.NewNullNullable[T]()
	}
	return nullable.NewNullableWithValue(*p)
}

// pointer reads a nullable field where missing and null mean the same.
func pointer[T any](n nullable.Nullable[T]) *T {
	v, err := n.Get()
	if err != nil {
		return nil
	}
	return &v
}

// patch reads a nullable field where they differ: nil for missing, a pointer to
// nil for an explicit null.
func patch[T any](n nullable.Nullable[T]) **T {
	if !n.IsSpecified() {
		return nil
	}
	p := pointer(n)
	return &p
}
