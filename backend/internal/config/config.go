// Package config loads and validates the server configuration from the
// environment. Loading fails loudly at startup and names every variable that
// is missing or wrong, so a misconfigured server never starts half-working.
package config

import (
	"errors"
	"fmt"
	"net/url"
	"os"
	"strconv"
	"strings"

	"github.com/joho/godotenv"
)

// Environment names the deployment this process runs in.
type Environment string

// The deployments the server recognises.
const (
	EnvDevelopment Environment = "development"
	EnvStaging     Environment = "staging"
	EnvProduction  Environment = "production"
)

// Config holds every setting the server needs. Fields for features that are
// not built yet may be empty; Validate only requires what is actually used.
type Config struct {
	AppEnv      Environment
	AppURL      string
	APIPort     int
	DatabaseURL string
	DevLogin    bool

	GoogleClientID     string
	GoogleClientSecret string

	S3Endpoint        string
	S3Region          string
	S3Bucket          string
	S3AccessKeyID     string
	S3SecretAccessKey string

	PlacesProvider  string
	PlacesAPIKey    string
	PlacesUserAgent string

	AIProvider   string
	AIAPIKey     string
	AIModel      string
	AIDailyLimit int
}

// IsProduction reports whether this process runs in production.
func (c Config) IsProduction() bool { return c.AppEnv == EnvProduction }

// Addr is the TCP address the HTTP server listens on.
func (c Config) Addr() string { return fmt.Sprintf(":%d", c.APIPort) }

// Load reads the configuration from the environment and validates it.
func Load() (Config, error) {
	var problems []string

	cfg := Config{
		AppEnv:             Environment(lookup("APP_ENV", string(EnvDevelopment))),
		AppURL:             lookup("APP_URL", "http://localhost:3000"),
		DatabaseURL:        lookup("DATABASE_URL", ""),
		GoogleClientID:     lookup("GOOGLE_CLIENT_ID", ""),
		GoogleClientSecret: lookup("GOOGLE_CLIENT_SECRET", ""),
		S3Endpoint:         lookup("S3_ENDPOINT", ""),
		S3Region:           lookup("S3_REGION", ""),
		S3Bucket:           lookup("S3_BUCKET", ""),
		S3AccessKeyID:      lookup("S3_ACCESS_KEY_ID", ""),
		S3SecretAccessKey:  lookup("S3_SECRET_ACCESS_KEY", ""),
		PlacesProvider:     lookup("PLACES_PROVIDER", "nominatim"),
		PlacesAPIKey:       lookup("PLACES_API_KEY", ""),
		PlacesUserAgent:    lookup("PLACES_USER_AGENT", "trip-planner-dev/1.0"),
		AIProvider:         lookup("AI_PROVIDER", ""),
		AIAPIKey:           lookup("AI_API_KEY", ""),
		AIModel:            lookup("AI_MODEL", ""),
	}

	switch cfg.AppEnv {
	case EnvDevelopment, EnvStaging, EnvProduction:
	default:
		problems = append(problems, fmt.Sprintf(
			"APP_ENV is %q, want one of development, staging, production", cfg.AppEnv))
	}

	if cfg.PlacesProvider != "nominatim" {
		problems = append(problems, fmt.Sprintf(
			"PLACES_PROVIDER is %q, want nominatim", cfg.PlacesProvider))
	}

	port, err := intVar("API_PORT", 8081)
	if err != nil {
		problems = append(problems, err.Error())
	} else if port < 1 || port > 65535 {
		problems = append(problems, fmt.Sprintf("API_PORT is %d, want 1-65535", port))
	}
	cfg.APIPort = port

	limit, err := intVar("AI_DAILY_LIMIT", 10)
	if err != nil {
		problems = append(problems, err.Error())
	} else if limit < 0 {
		problems = append(problems, fmt.Sprintf("AI_DAILY_LIMIT is %d, want 0 or more", limit))
	}
	cfg.AIDailyLimit = limit

	devLogin, err := boolVar("DEV_LOGIN", false)
	if err != nil {
		problems = append(problems, err.Error())
	}
	cfg.DevLogin = devLogin

	if cfg.DatabaseURL == "" {
		problems = append(problems, "DATABASE_URL is required")
	}

	if cfg.AppURL == "" {
		problems = append(problems, "APP_URL is required")
	} else if u, err := url.Parse(cfg.AppURL); err != nil || u.Scheme == "" || u.Host == "" {
		problems = append(problems, fmt.Sprintf(
			"APP_URL is %q, want an absolute URL such as http://localhost:3000", cfg.AppURL))
	}

	// A development login in production would hand out sessions to anyone.
	if cfg.DevLogin && cfg.AppEnv == EnvProduction {
		problems = append(problems, "DEV_LOGIN must be false when APP_ENV=production")
	}

	// Without these a public server would start and nobody could sign in, or
	// their session cookie would travel unencrypted.
	if cfg.AppEnv == EnvProduction {
		if !strings.HasPrefix(cfg.AppURL, "https://") {
			problems = append(problems, "APP_URL must start with https:// when APP_ENV=production")
		}
		if cfg.GoogleClientID == "" {
			problems = append(problems, "GOOGLE_CLIENT_ID is required when APP_ENV=production")
		}
		if cfg.GoogleClientSecret == "" {
			problems = append(problems, "GOOGLE_CLIENT_SECRET is required when APP_ENV=production")
		}
	}

	if len(problems) > 0 {
		return Config{}, fmt.Errorf("invalid configuration:\n  - %s",
			strings.Join(problems, "\n  - "))
	}
	return cfg, nil
}

// LoadDotenv reads a .env file into the environment if one exists. Variables
// already set in the environment win, so real deployments are unaffected.
// A missing file is not an error.
func LoadDotenv(path string) error {
	if _, err := os.Stat(path); errors.Is(err, os.ErrNotExist) {
		return nil
	}
	return godotenv.Load(path)
}

func lookup(key, fallback string) string {
	if v, ok := os.LookupEnv(key); ok && strings.TrimSpace(v) != "" {
		return strings.TrimSpace(v)
	}
	return fallback
}

func intVar(key string, fallback int) (int, error) {
	raw := lookup(key, "")
	if raw == "" {
		return fallback, nil
	}
	v, err := strconv.Atoi(raw)
	if err != nil {
		return fallback, fmt.Errorf("%s is %q, want a whole number", key, raw)
	}
	return v, nil
}

func boolVar(key string, fallback bool) (bool, error) {
	raw := lookup(key, "")
	if raw == "" {
		return fallback, nil
	}
	v, err := strconv.ParseBool(raw)
	if err != nil {
		return fallback, fmt.Errorf("%s is %q, want true or false", key, raw)
	}
	return v, nil
}
