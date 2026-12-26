package httpapi

import (
	"context"

	"github.com/google/uuid"

	"plantrip/backend/internal/httpapi/apigen"
	"plantrip/backend/internal/place"
	"plantrip/backend/internal/store"
)

// ListPlaces lists the places saved in a trip.
func (s *Server) ListPlaces(ctx context.Context, request apigen.ListPlacesRequestObject) (apigen.ListPlacesResponseObject, error) {
	out, p, ok, err := signedIn(ctx, func(user store.User) ([]store.Place, error) {
		return s.places.List(ctx, pgID(request.TripId), user.ID)
	})
	if !ok {
		return p, err
	}
	return apigen.ListPlaces200JSONResponse(mapAll(out, toAPIPlace)), nil
}

// CreatePlace saves a place, or answers with the one already saved.
func (s *Server) CreatePlace(ctx context.Context, request apigen.CreatePlaceRequestObject) (apigen.CreatePlaceResponseObject, error) {
	created := false
	out, p, ok, err := signedIn(ctx, func(user store.User) (saved store.Place, err error) {
		saved, created, err = s.places.Create(ctx, pgID(request.TripId), user.ID, place.Content{
			Name: request.Body.Name, Address: pointer(request.Body.Address),
			Lat: request.Body.Lat, Lng: request.Body.Lng,
			Provider: pointer(request.Body.Provider), ProviderID: pointer(request.Body.ProviderId),
			Note: deref(request.Body.Note),
		})
		return saved, err
	})
	if !ok {
		return p, err
	}
	if !created {
		return apigen.CreatePlace200JSONResponse(toAPIPlace(out)), nil
	}
	return apigen.CreatePlace201JSONResponse(toAPIPlace(out)), nil
}

// SearchPlaces looks for places that are not saved yet.
func (s *Server) SearchPlaces(ctx context.Context, request apigen.SearchPlacesRequestObject) (apigen.SearchPlacesResponseObject, error) {
	out, p, ok, err := signedIn(ctx, func(user store.User) ([]place.Result, error) {
		found, err := s.places.Search(ctx, pgID(request.TripId), user.ID, request.Params.Q)
		if err != nil {
			// The person only hears that it failed, so the reason goes here.
			s.log.WarnContext(ctx, "place search failed", "error", err)
		}
		return found, err
	})
	if !ok {
		return p, err
	}
	return apigen.SearchPlaces200JSONResponse(mapAll(out, func(r place.Result) apigen.PlaceResult {
		return apigen.PlaceResult{
			Name: r.Name, Address: r.Address, Lat: r.Lat, Lng: r.Lng,
			Provider: r.Provider, ProviderId: r.ProviderID,
		}
	})), nil
}

// UpdatePlace edits a place.
func (s *Server) UpdatePlace(ctx context.Context, request apigen.UpdatePlaceRequestObject) (apigen.UpdatePlaceResponseObject, error) {
	out, p, ok, err := signedIn(ctx, func(user store.User) (store.Place, error) {
		return s.places.Update(ctx, pgID(request.TripId), user.ID, pgID(request.PlaceId), place.Patch{
			Version: version(request.Body.Version), Name: request.Body.Name,
			Address: patch(request.Body.Address), Lat: request.Body.Lat, Lng: request.Body.Lng,
			Note: request.Body.Note,
		})
	})
	if !ok {
		return p, err
	}
	return apigen.UpdatePlace200JSONResponse(toAPIPlace(out)), nil
}

// DeletePlace removes a place.
func (s *Server) DeletePlace(ctx context.Context, request apigen.DeletePlaceRequestObject) (apigen.DeletePlaceResponseObject, error) {
	_, p, ok, err := signedIn(ctx, func(user store.User) (struct{}, error) {
		return struct{}{}, s.places.Delete(ctx, pgID(request.TripId), user.ID, pgID(request.PlaceId))
	})
	if !ok {
		return p, err
	}
	return apigen.DeletePlace204Response{}, nil
}

func toAPIPlace(p store.Place) apigen.Place {
	return apigen.Place{
		Id: uuid.UUID(p.ID.Bytes), Name: p.Name, Address: orNull(p.Address), Lat: p.Lat, Lng: p.Lng,
		Provider: orNull(p.Provider), ProviderId: orNull(p.ProviderID), Note: p.Note, Version: int(p.Version),
	}
}
