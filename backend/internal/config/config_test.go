package config_test

import (
	"strings"
	"testing"

	"plantrip/backend/internal/config"
)

// valid is the smallest environment that loads without problems.
func valid() map[string]string {
	return map[string]string{
		"APP_ENV":      "development",
		"APP_URL":      "http://localhost:3000",
		"API_PORT":     "8081",
		"DATABASE_URL": "postgres://plantrip:plantrip@localhost:5434/plantrip?sslmode=disable",
		"DEV_LOGIN":    "true",
	}
}

func setEnv(t *testing.T, env map[string]string) {
	t.Helper()
	// Clear every variable Load reads so the host environment cannot leak in.
	for _, k := range []string{
		"APP_ENV", "APP_URL", "API_PORT", "DATABASE_URL", "DEV_LOGIN",
		"AI_DAILY_LIMIT", "PLACES_PROVIDER", "PLACES_USER_AGENT",
		"GOOGLE_CLIENT_ID", "GOOGLE_CLIENT_SECRET",
	} {
		t.Setenv(k, "")
	}
	for k, v := range env {
		t.Setenv(k, v)
	}
}

func TestLoadValid(t *testing.T) {
	setEnv(t, valid())

	cfg, err := config.Load()
	if err != nil {
		t.Fatalf("Load() = %v, want no error", err)
	}
	if cfg.APIPort != 8081 {
		t.Errorf("APIPort = %d, want 8081", cfg.APIPort)
	}
	if cfg.Addr() != ":8081" {
		t.Errorf("Addr() = %q, want \":8081\"", cfg.Addr())
	}
	if !cfg.DevLogin {
		t.Error("DevLogin = false, want true")
	}
	if cfg.IsProduction() {
		t.Error("IsProduction() = true, want false")
	}
}

func TestLoadDefaults(t *testing.T) {
	setEnv(t, map[string]string{
		"DATABASE_URL": "postgres://localhost:5434/plantrip",
	})

	cfg, err := config.Load()
	if err != nil {
		t.Fatalf("Load() = %v, want no error", err)
	}
	if cfg.AppEnv != config.EnvDevelopment {
		t.Errorf("AppEnv = %q, want development", cfg.AppEnv)
	}
	if cfg.APIPort != 8081 {
		t.Errorf("APIPort = %d, want 8081", cfg.APIPort)
	}
	if cfg.DevLogin {
		t.Error("DevLogin = true, want false by default")
	}
	if cfg.AIDailyLimit != 10 {
		t.Errorf("AIDailyLimit = %d, want 10", cfg.AIDailyLimit)
	}
	if cfg.PlacesProvider != "nominatim" {
		t.Errorf("PlacesProvider = %q, want nominatim", cfg.PlacesProvider)
	}
}

// A development login in production would hand sessions to anyone, so the
// server must refuse to start.
func TestLoadRejectsDevLoginInProduction(t *testing.T) {
	env := valid()
	env["APP_ENV"] = "production"
	env["DEV_LOGIN"] = "true"
	setEnv(t, env)

	_, err := config.Load()
	if err == nil {
		t.Fatal("Load() = nil, want an error")
	}
	if !strings.Contains(err.Error(), "DEV_LOGIN") {
		t.Errorf("error = %q, want it to name DEV_LOGIN", err)
	}
}

// Each of these would leave a public server open or unusable.
func TestLoadProductionNeedsHTTPSAndGoogle(t *testing.T) {
	good := map[string]string{
		"APP_ENV": "production", "APP_URL": "https://plantrip.example",
		"DATABASE_URL":     "postgres://db/plantrip",
		"GOOGLE_CLIENT_ID": "id", "GOOGLE_CLIENT_SECRET": "secret",
	}
	setEnv(t, good)
	if _, err := config.Load(); err != nil {
		t.Fatalf("Load() = %v, want no error", err)
	}

	for key, bad := range map[string]string{
		"APP_URL": "http://plantrip.example", "GOOGLE_CLIENT_ID": "", "GOOGLE_CLIENT_SECRET": "",
	} {
		t.Run(key, func(t *testing.T) {
			setEnv(t, good)
			t.Setenv(key, bad)
			if _, err := config.Load(); err == nil || !strings.Contains(err.Error(), key) {
				t.Errorf("Load() = %v, want an error naming %s", err, key)
			}
		})
	}
}

func TestLoadInvalid(t *testing.T) {
	tests := []struct {
		name     string
		mutate   func(map[string]string)
		wantName string
	}{
		{
			name:     "missing database url",
			mutate:   func(e map[string]string) { delete(e, "DATABASE_URL") },
			wantName: "DATABASE_URL",
		},
		{
			name:     "port not a number",
			mutate:   func(e map[string]string) { e["API_PORT"] = "eighty" },
			wantName: "API_PORT",
		},
		{
			name:     "port out of range",
			mutate:   func(e map[string]string) { e["API_PORT"] = "70000" },
			wantName: "API_PORT",
		},
		{
			name:     "unknown environment",
			mutate:   func(e map[string]string) { e["APP_ENV"] = "staging-2" },
			wantName: "APP_ENV",
		},
		{
			name:     "app url not absolute",
			mutate:   func(e map[string]string) { e["APP_URL"] = "localhost:3000" },
			wantName: "APP_URL",
		},
		{
			name:     "dev login not a bool",
			mutate:   func(e map[string]string) { e["DEV_LOGIN"] = "yes please" },
			wantName: "DEV_LOGIN",
		},
		{
			name:     "negative ai limit",
			mutate:   func(e map[string]string) { e["AI_DAILY_LIMIT"] = "-1" },
			wantName: "AI_DAILY_LIMIT",
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			env := valid()
			tt.mutate(env)
			setEnv(t, env)

			_, err := config.Load()
			if err == nil {
				t.Fatal("Load() = nil, want an error")
			}
			// The error must name the offending variable so the fix is obvious.
			if !strings.Contains(err.Error(), tt.wantName) {
				t.Errorf("error = %q, want it to name %s", err, tt.wantName)
			}
		})
	}
}

func TestLoadDotenvMissingFileIsNotAnError(t *testing.T) {
	if err := config.LoadDotenv(t.TempDir() + "/nope.env"); err != nil {
		t.Errorf("LoadDotenv() = %v, want no error for a missing file", err)
	}
}
