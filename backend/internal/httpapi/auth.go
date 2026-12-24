package httpapi

import (
	"context"
	"encoding/json"
	"errors"
	"net/http"
	"net/mail"
	"net/url"
	"strings"

	"github.com/google/uuid"
	openapi_types "github.com/oapi-codegen/runtime/types"

	"plantrip/backend/internal/auth"
	"plantrip/backend/internal/httpapi/apigen"
	"plantrip/backend/internal/store"
)

// loginPath is where a failed sign-in lands. Web and API share one origin, so a
// bare path is enough and nothing has to be resolved against APP_URL.
const loginPath = "/masuk"

// cookieResponse is a strict-server response that also sets cookies.
//
// The generated response types cover what openapi.yaml describes: a status and
// the headers declared with it. Set-Cookie is not part of the contract -- it is
// per-request state -- so sign-in and sign-out return this instead. The Visit
// methods are the generated interfaces, so the contract still decides which
// operations may answer this way.
type cookieResponse struct {
	status   int
	location string
	cookies  []*http.Cookie
	// body, when set, is encoded as JSON. A redirect or a 204 leaves it nil.
	body any
}

func (r cookieResponse) write(w http.ResponseWriter) error {
	for _, c := range r.cookies {
		http.SetCookie(w, c)
	}
	if r.location != "" {
		w.Header().Set("Location", r.location)
	}
	if r.body == nil {
		w.WriteHeader(r.status)
		return nil
	}
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(r.status)
	return json.NewEncoder(w).Encode(r.body)
}

func (r cookieResponse) VisitStartGoogleLoginResponse(w http.ResponseWriter) error {
	return r.write(w)
}

func (r cookieResponse) VisitFinishGoogleLoginResponse(w http.ResponseWriter) error {
	return r.write(w)
}

func (r cookieResponse) VisitDevLoginResponse(w http.ResponseWriter) error { return r.write(w) }

func (r cookieResponse) VisitLogoutResponse(w http.ResponseWriter) error { return r.write(w) }

// StartGoogleLogin sends the browser to Google's consent screen.
func (s *Server) StartGoogleLogin(_ context.Context, request apigen.StartGoogleLoginRequestObject) (apigen.StartGoogleLoginResponseObject, error) {
	var next string
	if request.Params.Next != nil {
		next = *request.Params.Next
	}

	start, err := s.auth.StartGoogle(next)
	if errors.Is(err, auth.ErrNotConfigured) {
		return apigen.StartGoogleLogin503JSONResponse{
			NotConfiguredJSONResponse: apigen.NotConfiguredJSONResponse(errorBody(
				"not_configured", "Login Google belum dipasang di server ini.")),
		}, nil
	}
	if err != nil {
		return nil, err
	}

	return cookieResponse{
		status:   http.StatusFound,
		location: start.AuthURL,
		cookies:  []*http.Cookie{s.auth.OAuthCookieFor(start.Cookie)},
	}, nil
}

// FinishGoogleLogin completes a sign-in and sends the browser into the app.
//
// Every outcome is a 302, including the failures. Whoever opened this URL is a
// browser mid-navigation, so an error page it can read beats a JSON body it
// would render as text.
func (s *Server) FinishGoogleLogin(ctx context.Context, request apigen.FinishGoogleLoginRequestObject) (apigen.FinishGoogleLoginResponseObject, error) {
	// The attempt ends here either way, so its cookie goes on every answer.
	done := []*http.Cookie{s.auth.ClearOAuthCookie()}

	fail := func(reason string) apigen.FinishGoogleLoginResponseObject {
		return cookieResponse{
			status:   http.StatusFound,
			location: loginPath + "?gagal=" + url.QueryEscape(reason),
			cookies:  done,
		}
	}

	if request.Params.Error != nil && *request.Params.Error != "" {
		// Google's own wording is not shown: the only one that happens in
		// practice is access_denied, and the rest are configuration faults the
		// person reading the screen cannot act on.
		s.log.InfoContext(ctx, "google declined the sign-in", "reason", *request.Params.Error)
		return fail("ditolak"), nil
	}

	var code, state string
	if request.Params.Code != nil {
		code = *request.Params.Code
	}
	if request.Params.State != nil {
		state = *request.Params.State
	}

	user, sess, next, err := s.auth.FinishGoogle(ctx, code, state, stateFrom(ctx).oauthCookie)
	switch {
	case err == nil:
	case errors.Is(err, auth.ErrBadState):
		// A stale tab, a cookie that was cleared mid-flow, or a forged
		// callback. They look the same from here and the fix is the same:
		// start again.
		s.log.WarnContext(ctx, "google callback did not match a sign-in attempt")
		return fail("kedaluwarsa"), nil
	case errors.Is(err, auth.ErrEmailUnverified):
		return fail("email"), nil
	case errors.Is(err, auth.ErrNotConfigured):
		return fail("belum-siap"), nil
	default:
		s.log.ErrorContext(ctx, "google sign-in failed", "error", err)
		return fail("gagal"), nil
	}

	s.log.InfoContext(ctx, "signed in with google", "user_id", user.ID.String())
	return cookieResponse{
		status:   http.StatusFound,
		location: next,
		cookies:  append(done, s.auth.SessionCookieFor(sess)),
	}, nil
}

// DevLogin signs in as a sample account while developing.
func (s *Server) DevLogin(ctx context.Context, request apigen.DevLoginRequestObject) (apigen.DevLoginResponseObject, error) {
	if !s.auth.DevLoginEnabled() {
		// 404, not 403: with DEV_LOGIN off this endpoint should look like it
		// was never built, so a probe learns nothing about the deployment.
		return apigen.DevLogin404JSONResponse{
			NotFoundJSONResponse: apigen.NotFoundJSONResponse(errorBody(
				"not_found", "Alamat tidak ditemukan.")),
		}, nil
	}

	var email, name string
	if request.Body != nil {
		if request.Body.Email != nil {
			email = strings.TrimSpace(*request.Body.Email)
		}
		if request.Body.Name != nil {
			name = strings.TrimSpace(*request.Body.Name)
		}
	}

	if email != "" && !looksLikeEmail(email) {
		return apigen.DevLogin422JSONResponse{
			ValidationFailedJSONResponse: apigen.ValidationFailedJSONResponse(
				fieldErrorBody("email", "Isi alamat email yang benar.")),
		}, nil
	}

	user, sess, err := s.auth.DevLogin(ctx, email, name)
	if errors.Is(err, auth.ErrDevDisabled) {
		return apigen.DevLogin404JSONResponse{
			NotFoundJSONResponse: apigen.NotFoundJSONResponse(errorBody(
				"not_found", "Alamat tidak ditemukan.")),
		}, nil
	}
	if err != nil {
		return nil, err
	}

	s.log.WarnContext(ctx, "development login used", "email", user.Email)
	body := toAPIUser(user)
	return cookieResponse{
		status:  http.StatusOK,
		cookies: []*http.Cookie{s.auth.SessionCookieFor(sess)},
		body:    body,
	}, nil
}

// Logout ends the session and clears the cookie.
func (s *Server) Logout(ctx context.Context, _ apigen.LogoutRequestObject) (apigen.LogoutResponseObject, error) {
	if err := s.auth.Logout(ctx, stateFrom(ctx).sessionToken); err != nil {
		return nil, err
	}
	// The cookie is cleared even when there was no session to delete, so a
	// browser holding a token we have never heard of still stops sending it.
	return cookieResponse{
		status:  http.StatusNoContent,
		cookies: []*http.Cookie{s.auth.ClearSessionCookie()},
	}, nil
}

// GetMe returns the signed-in person.
func (s *Server) GetMe(ctx context.Context, _ apigen.GetMeRequestObject) (apigen.GetMeResponseObject, error) {
	user, ok := currentUser(ctx)
	if !ok {
		return apigen.GetMe401JSONResponse{
			UnauthenticatedJSONResponse: apigen.UnauthenticatedJSONResponse(errorBody(
				"unauthenticated", "Silakan masuk dulu.")),
		}, nil
	}
	return apigen.GetMe200JSONResponse(toAPIUser(user)), nil
}

// toAPIUser converts a database row into the shape openapi.yaml promises.
func toAPIUser(u store.User) apigen.User {
	out := apigen.User{
		// Both are 16 raw bytes; pgtype and google/uuid only disagree about
		// how to print them.
		Id:    uuid.UUID(u.ID.Bytes),
		Email: openapi_types.Email(u.Email),
		Name:  u.Name,
	}
	if u.AvatarUrl != nil {
		out.AvatarUrl.Set(*u.AvatarUrl)
	}
	return out
}

// looksLikeEmail reports whether a string is a single plain address.
//
// mail.ParseAddress also accepts the display form, `Budi <budi@x.test>`, which
// would be stored verbatim as an email column, so the parsed address has to
// come back equal to what was typed.
func looksLikeEmail(s string) bool {
	addr, err := mail.ParseAddress(s)
	return err == nil && addr.Address == s && addr.Name == ""
}

// errorBody builds the documented error shape.
func errorBody(code apigen.ErrorCode, message string) apigen.Error {
	var e apigen.Error
	e.Error.Code = code
	e.Error.Message = message
	return e
}

// fieldErrorBody builds a validation_failed body with one field named.
func fieldErrorBody(field, message string) apigen.Error {
	e := errorBody("validation_failed", "Ada isian yang perlu diperbaiki.")
	e.Error.Fields = &map[string]string{field: message}
	return e
}
