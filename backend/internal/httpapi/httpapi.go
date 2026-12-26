// Package httpapi wires the HTTP router, middleware, and handlers.
// Handlers stay thin: they decode input, call a service, and encode output.
//
// Routes are not written by hand. They come from openapi.yaml via
// apigen.HandlerWithOptions, so a path that is not in the contract cannot be
// served, and a contract operation without a handler will not compile.
package httpapi

import (
	"context"
	"encoding/json"
	"log/slog"
	"net/http"
	"time"

	"github.com/go-chi/chi/v5"
	"github.com/go-chi/chi/v5/middleware"

	"plantrip/backend/internal/auth"
	"plantrip/backend/internal/config"
	"plantrip/backend/internal/httpapi/apigen"
	"plantrip/backend/internal/itinerary"
	"plantrip/backend/internal/place"
	"plantrip/backend/internal/trip"
)

// Server implements the generated StrictServerInterface and holds the
// dependencies every handler needs.
type Server struct {
	cfg       config.Config
	log       *slog.Logger
	auth      *auth.Service
	trips     *trip.Service
	itinerary *itinerary.Service
	places    *place.Service
	handler   http.Handler
}

// maxRequestBody is far above the largest form in the app. Uploads (task 4.1)
// will go straight to storage, not through here.
const maxRequestBody = 1 << 20

// Compile-time proof that every operation in openapi.yaml has a handler.
var _ apigen.StrictServerInterface = (*Server)(nil)

// New builds a Server with the routes from openapi.yaml registered.
func New(cfg config.Config, log *slog.Logger, authSvc *auth.Service, svc Services) *Server {
	s := &Server{cfg: cfg, log: log, auth: authSvc, trips: svc.Trips, itinerary: svc.Itinerary, places: svc.Places}

	r := chi.NewRouter()
	r.Use(middleware.RequestID)
	// No middleware.RealIP: it trusts X-Forwarded-For and friends blindly, so
	// any client can forge its address. See clientKey in ratelimit.go.
	r.Use(requestLogger(log))
	r.Use(middleware.Recoverer)
	r.Use(middleware.RequestSize(maxRequestBody))
	// Answers are about one person. No cache on the way may keep them.
	r.Use(middleware.SetHeader("Cache-Control", "no-store"))
	// Off in development, where the browser checks sign in again and again.
	if cfg.AppEnv != config.EnvDevelopment {
		r.Use(newRateLimits().middleware)
	}
	// Before any handler runs: refuse state-changing requests from other
	// origins, then resolve the session once for whoever needs it.
	r.Use(s.checkOrigin)
	r.Use(s.withRequestState)

	r.NotFound(func(w http.ResponseWriter, _ *http.Request) {
		writeError(w, http.StatusNotFound, "not_found", "Alamat tidak ditemukan.")
	})
	r.MethodNotAllowed(func(w http.ResponseWriter, _ *http.Request) {
		writeError(w, http.StatusMethodNotAllowed, "method_not_allowed", "Metode tidak didukung.")
	})

	strict := apigen.NewStrictHandlerWithOptions(s, nil, apigen.StrictHTTPServerOptions{
		RequestErrorHandlerFunc:  s.handleRequestError,
		ResponseErrorHandlerFunc: s.handleResponseError,
	})

	s.handler = apigen.HandlerWithOptions(strict, apigen.ChiServerOptions{
		// Matches the `servers` entry in openapi.yaml.
		BaseURL:          "/api/v1",
		BaseRouter:       r,
		ErrorHandlerFunc: s.handleRequestError,
	})
	return s
}

// ServeHTTP lets Server act as the http.Handler for the whole API.
func (s *Server) ServeHTTP(w http.ResponseWriter, r *http.Request) {
	s.handler.ServeHTTP(w, r)
}

// GetHealth reports that the API process is up. It deliberately does not touch
// the database: this endpoint answers "is this process serving?", so a slow
// database must not make the process look dead to a load balancer.
func (s *Server) GetHealth(_ context.Context, _ apigen.GetHealthRequestObject) (apigen.GetHealthResponseObject, error) {
	return apigen.GetHealth200JSONResponse{
		Status: "ok",
		Env:    apigen.HealthEnv(s.cfg.AppEnv),
	}, nil
}

// handleRequestError turns a malformed request into the documented error shape
// instead of oapi-codegen's default plain-text 400.
func (s *Server) handleRequestError(w http.ResponseWriter, r *http.Request, err error) {
	s.log.WarnContext(r.Context(), "bad request", "path", r.URL.Path, "error", err)
	writeError(w, http.StatusBadRequest, "bad_request", "Permintaan tidak bisa dibaca.")
}

// handleResponseError runs when a handler itself failed. The status line may
// already be sent, so this only records what happened.
func (s *Server) handleResponseError(w http.ResponseWriter, r *http.Request, err error) {
	s.log.ErrorContext(r.Context(), "handler failed", "path", r.URL.Path, "error", err)
	writeError(w, http.StatusInternalServerError, "bad_request", "Terjadi kesalahan di server.")
}

func writeJSON(w http.ResponseWriter, status int, body any) {
	// Matches the generated handlers. RFC 8259 already mandates UTF-8 for
	// application/json, so no charset parameter is needed.
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	// The status line is already sent, so an encode failure can only be logged
	// by the caller's middleware; there is nothing useful left to send.
	_ = json.NewEncoder(w).Encode(body)
}

type errorResponse struct {
	Error struct {
		Code    string `json:"code"`
		Message string `json:"message"`
	} `json:"error"`
}

func writeError(w http.ResponseWriter, status int, code, message string) {
	var body errorResponse
	body.Error.Code = code
	body.Error.Message = message
	writeJSON(w, status, body)
}

// requestLogger logs one line per request with its method, path, status,
// duration, and request id.
func requestLogger(log *slog.Logger) func(http.Handler) http.Handler {
	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			ww := middleware.NewWrapResponseWriter(w, r.ProtoMajor)
			start := time.Now()

			next.ServeHTTP(ww, r)

			log.LogAttrs(r.Context(), slog.LevelInfo, "http request",
				slog.String("method", r.Method),
				slog.String("path", r.URL.Path),
				slog.Int("status", ww.Status()),
				slog.Int("bytes", ww.BytesWritten()),
				slog.Duration("duration", time.Since(start)),
				slog.String("request_id", middleware.GetReqID(r.Context())),
			)
		})
	}
}
