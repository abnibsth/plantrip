// Command server runs the PlanTrip HTTP API.
package main

import (
	"context"
	"errors"
	"fmt"
	"log/slog"
	"net"
	"net/http"
	"os"
	"os/signal"
	"strings"
	"syscall"
	"time"

	"github.com/jackc/pgx/v5/pgxpool"

	"plantrip/backend/internal/auth"
	"plantrip/backend/internal/config"
	"plantrip/backend/internal/httpapi"
	"plantrip/backend/internal/itinerary"
	"plantrip/backend/internal/place"
	"plantrip/backend/internal/store"
	"plantrip/backend/internal/trip"
)

// dbConnectTimeout bounds the first connection attempt, so a database that is
// not listening fails the start-up with a clear message instead of hanging.
const dbConnectTimeout = 10 * time.Second

// shutdownTimeout is how long in-flight requests get to finish after a stop
// signal before the process exits anyway.
const shutdownTimeout = 15 * time.Second

// nominatimURL is the public OpenStreetMap search. Fine for development; task
// 4.3 picks the provider for production.
const nominatimURL = "https://nominatim.openstreetmap.org"

func main() {
	if err := run(); err != nil {
		// The logger may not exist yet when configuration fails, so report on
		// stderr directly and exit non-zero.
		slog.New(slog.NewTextHandler(os.Stderr, nil)).Error("server stopped", "error", err)
		os.Exit(1)
	}
}

func run() error {
	// Developers keep their settings in .env; real deployments set real
	// environment variables, which always win.
	if err := config.LoadDotenv(".env"); err != nil {
		return err
	}
	if err := config.LoadDotenv("../.env"); err != nil {
		return err
	}

	cfg, err := config.Load()
	if err != nil {
		return err
	}

	log := newLogger(cfg)
	log.Info("starting server",
		"env", string(cfg.AppEnv),
		"addr", cfg.Addr(),
		"app_url", cfg.AppURL,
		"dev_login", cfg.DevLogin,
	)
	if cfg.DevLogin {
		log.Warn("DEV_LOGIN is on: anyone can sign in as the sample user")
	}

	// Stop on Ctrl+C or a container stop signal.
	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()

	pool, err := openDatabase(ctx, cfg.DatabaseURL)
	if err != nil {
		return err
	}
	defer pool.Close()

	authSvc := auth.New(store.New(pool), auth.Options{
		AppURL: cfg.AppURL,
		// Derived from the address the app is actually served on, not from
		// APP_ENV: a Secure cookie is never stored over plain HTTP, so marking
		// one in local development would break sign-in instead of hardening it.
		Secure:       strings.HasPrefix(cfg.AppURL, "https://"),
		ClientID:     cfg.GoogleClientID,
		ClientSecret: cfg.GoogleClientSecret,
		DevLogin:     cfg.DevLogin,
	})
	if !authSvc.GoogleReady() {
		log.Warn("GOOGLE_CLIENT_ID or GOOGLE_CLIENT_SECRET is empty: Google sign-in will answer 503")
	}

	srv := &http.Server{
		Addr: cfg.Addr(),
		Handler: httpapi.New(cfg, log, authSvc, httpapi.Services{
			Trips:     trip.New(pool),
			Itinerary: itinerary.New(pool),
			Places:    place.New(pool, place.NewNominatim(nominatimURL, cfg.PlacesUserAgent)),
		}),
		ReadHeaderTimeout: 10 * time.Second,
		ReadTimeout:       30 * time.Second,
		WriteTimeout:      60 * time.Second,
		IdleTimeout:       120 * time.Second,
		BaseContext:       func(net.Listener) context.Context { return ctx },
	}

	serverErr := make(chan error, 1)
	go func() {
		if err := srv.ListenAndServe(); err != nil && !errors.Is(err, http.ErrServerClosed) {
			serverErr <- err
			return
		}
		serverErr <- nil
	}()

	select {
	case err := <-serverErr:
		return err
	case <-ctx.Done():
		log.Info("shutting down", "timeout", shutdownTimeout.String())
	}

	// Stop listening, then let in-flight requests finish.
	shutdownCtx, cancel := context.WithTimeout(context.Background(), shutdownTimeout)
	defer cancel()

	if err := srv.Shutdown(shutdownCtx); err != nil {
		log.Error("graceful shutdown failed, closing connections", "error", err)
		if closeErr := srv.Close(); closeErr != nil {
			return closeErr
		}
		return err
	}

	log.Info("stopped cleanly")
	return nil
}

// openDatabase opens the connection pool and proves it works before the server
// starts listening.
func openDatabase(ctx context.Context, dsn string) (*pgxpool.Pool, error) {
	pool, err := pgxpool.New(ctx, dsn)
	if err != nil {
		// Only the DSN was rejected here, and it holds the password, so it is
		// never put in the message.
		return nil, fmt.Errorf("open database: %w", err)
	}

	pingCtx, cancel := context.WithTimeout(ctx, dbConnectTimeout)
	defer cancel()

	if err := pool.Ping(pingCtx); err != nil {
		pool.Close()
		return nil, fmt.Errorf("reach database: %w", err)
	}
	return pool, nil
}

// newLogger returns JSON logs in production for machine parsing, and text logs
// in development because a human reads them.
func newLogger(cfg config.Config) *slog.Logger {
	opts := &slog.HandlerOptions{Level: slog.LevelInfo}
	if !cfg.IsProduction() {
		opts.Level = slog.LevelDebug
	}

	var handler slog.Handler
	if cfg.IsProduction() {
		handler = slog.NewJSONHandler(os.Stdout, opts)
	} else {
		handler = slog.NewTextHandler(os.Stdout, opts)
	}
	return slog.New(handler)
}
