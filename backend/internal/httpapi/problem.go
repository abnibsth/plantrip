package httpapi

import (
	"context"
	"encoding/json"
	"errors"
	"net/http"

	"plantrip/backend/internal/httpapi/apigen"
	"plantrip/backend/internal/itinerary"
	"plantrip/backend/internal/place"
	"plantrip/backend/internal/store"
	"plantrip/backend/internal/trip"
)

// problem is an error answer that fits any operation inside a trip.
//
// The generated code has one response type per operation and status, which would
// mean some fifty near-identical literals. One type implementing the generated
// Visit interfaces keeps the mapping from service errors to statuses in a
// single place, problemFor.
type problem struct {
	status int
	body   apigen.Error
}

func (p problem) write(w http.ResponseWriter) error {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(p.status)
	return json.NewEncoder(w).Encode(p.body)
}

func (p problem) VisitListTripsResponse(w http.ResponseWriter) error { return p.write(w) }

func (p problem) VisitCreateTripResponse(w http.ResponseWriter) error { return p.write(w) }

func (p problem) VisitGetTripResponse(w http.ResponseWriter) error { return p.write(w) }

func (p problem) VisitUpdateTripResponse(w http.ResponseWriter) error { return p.write(w) }

func (p problem) VisitDeleteTripResponse(w http.ResponseWriter) error { return p.write(w) }

func (p problem) VisitListInvitesResponse(w http.ResponseWriter) error { return p.write(w) }

func (p problem) VisitCreateInviteResponse(w http.ResponseWriter) error { return p.write(w) }

func (p problem) VisitRevokeInviteResponse(w http.ResponseWriter) error { return p.write(w) }

func (p problem) VisitPreviewInviteResponse(w http.ResponseWriter) error { return p.write(w) }

func (p problem) VisitAcceptInviteResponse(w http.ResponseWriter) error { return p.write(w) }

func (p problem) VisitUpdateMemberResponse(w http.ResponseWriter) error { return p.write(w) }

func (p problem) VisitRemoveMemberResponse(w http.ResponseWriter) error { return p.write(w) }

func (p problem) VisitTransferTripResponse(w http.ResponseWriter) error { return p.write(w) }

func (p problem) VisitListItineraryResponse(w http.ResponseWriter) error { return p.write(w) }

func (p problem) VisitCreateItineraryItemResponse(w http.ResponseWriter) error { return p.write(w) }

func (p problem) VisitUpdateItineraryItemResponse(w http.ResponseWriter) error { return p.write(w) }

func (p problem) VisitDeleteItineraryItemResponse(w http.ResponseWriter) error { return p.write(w) }

func (p problem) VisitListPlacesResponse(w http.ResponseWriter) error { return p.write(w) }

func (p problem) VisitCreatePlaceResponse(w http.ResponseWriter) error { return p.write(w) }

func (p problem) VisitSearchPlacesResponse(w http.ResponseWriter) error { return p.write(w) }

func (p problem) VisitUpdatePlaceResponse(w http.ResponseWriter) error { return p.write(w) }

func (p problem) VisitDeletePlaceResponse(w http.ResponseWriter) error { return p.write(w) }

func newProblem(status int, code apigen.ErrorCode, message string) problem {
	return problem{status: status, body: errorBody(code, message)}
}

func unauthenticated() problem {
	return newProblem(http.StatusUnauthorized, "unauthenticated", "Silakan masuk dulu.")
}

// problemFor turns a service error into an answer. Anything it does not
// recognise is returned as an error, which becomes a logged 500.
func problemFor(err error) (problem, error) {
	var invalid *trip.InvalidError
	var conflict *trip.ConflictError
	switch {
	case errors.Is(err, trip.ErrNotFound):
		return newProblem(http.StatusNotFound, "not_found", "Tidak ketemu, atau kamu bukan anggotanya."), nil
	case errors.Is(err, trip.ErrForbidden):
		return newProblem(http.StatusForbidden, "forbidden", "Peran kamu di trip ini belum bisa melakukan itu."), nil
	case errors.Is(err, place.ErrBusy):
		return newProblem(http.StatusTooManyRequests, "rate_limited", "Pencariannya lagi ramai. Coba lagi sebentar lagi."), nil
	case errors.Is(err, place.ErrUnavailable):
		return newProblem(http.StatusServiceUnavailable, "service_unavailable", "Pencarian lagi nggak bisa dipakai. Coba lagi nanti."), nil
	case errors.As(err, &invalid):
		message := invalid.Message
		if message == "" {
			message = "Ada isian yang perlu diperbaiki."
		}
		p := newProblem(http.StatusUnprocessableEntity, "validation_failed", message)
		if invalid.Fields != nil {
			p.body.Error.Fields = &invalid.Fields
		}
		return p, nil
	case errors.As(err, &conflict):
		p := newProblem(http.StatusConflict, "version_conflict", "Data ini baru saja diubah orang lain.")
		current, convErr := currentBody(conflict.Current)
		if convErr != nil {
			return problem{}, convErr
		}
		p.body.Error.Current = &current
		return p, nil
	default:
		return problem{}, err
	}
}

// currentBody puts the latest data into the untyped `current` field, in the
// same shape the operation itself answers with.
func currentBody(v any) (map[string]any, error) {
	switch t := v.(type) {
	case trip.Trip:
		v = toAPITrip(t)
	case store.ItineraryItem:
		v = toAPIItem(t)
	case store.Place:
		v = toAPIPlace(t)
	}
	raw, err := json.Marshal(v)
	if err != nil {
		return nil, err
	}
	out := map[string]any{}
	return out, json.Unmarshal(raw, &out)
}

// Services are the features behind the API besides sign-in.
type Services struct {
	Trips     *trip.Service
	Itinerary *itinerary.Service
	Places    *place.Service
}

// signedIn runs fn for the signed-in person and maps whatever goes wrong. ok is
// false when p, or err for a 500, is the answer.
func signedIn[T any](ctx context.Context, fn func(user store.User) (T, error)) (out T, p problem, ok bool, err error) {
	user, in := currentUser(ctx)
	if !in {
		return out, unauthenticated(), false, nil
	}
	out, err = fn(user)
	if err != nil {
		p, err = problemFor(err)
		return out, p, false, err
	}
	return out, problem{}, true, nil
}
