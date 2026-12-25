-- +goose Up
-- Trips, membership, invites, places, and the itinerary: the rest of the phase 1
-- schema in docs/DATABASE.md. places has no endpoints until task 1.9, but
-- itinerary_items points at it, so it has to exist from the start.

CREATE TABLE trips (
    id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name           TEXT NOT NULL CHECK (char_length(name) BETWEEN 1 AND 100),
    destination    TEXT NOT NULL,
    start_date     DATE NOT NULL,
    end_date       DATE NOT NULL,
    timezone       TEXT NOT NULL DEFAULT 'Asia/Jakarta'
                   CHECK (timezone IN ('Asia/Jakarta', 'Asia/Makassar', 'Asia/Jayapura')),
    cover_url      TEXT,
    budget_target  BIGINT CHECK (budget_target >= 0),
    version        INTEGER NOT NULL DEFAULT 1,
    created_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
    CHECK (end_date >= start_date),
    CHECK (end_date - start_date <= 60)
);

CREATE TABLE trip_members (
    trip_id    UUID NOT NULL REFERENCES trips (id) ON DELETE CASCADE,
    user_id    UUID NOT NULL REFERENCES users (id),
    role       TEXT NOT NULL CHECK (role IN ('owner', 'editor', 'viewer')),
    joined_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
    left_at    TIMESTAMPTZ,
    PRIMARY KEY (trip_id, user_id),
    CHECK (role <> 'owner' OR left_at IS NULL)
);
CREATE UNIQUE INDEX trip_members_one_owner_idx ON trip_members (trip_id) WHERE role = 'owner';
CREATE INDEX trip_members_user_idx ON trip_members (user_id) WHERE left_at IS NULL;

CREATE TABLE trip_invites (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    trip_id     UUID NOT NULL REFERENCES trips (id) ON DELETE CASCADE,
    token_hash  BYTEA NOT NULL UNIQUE,
    role        TEXT NOT NULL CHECK (role IN ('editor', 'viewer')),
    created_by  UUID NOT NULL REFERENCES users (id),
    expires_at  TIMESTAMPTZ NOT NULL,
    revoked_at  TIMESTAMPTZ,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX trip_invites_trip_idx ON trip_invites (trip_id);

CREATE TABLE places (
    id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    trip_id      UUID NOT NULL REFERENCES trips (id) ON DELETE CASCADE,
    name         TEXT NOT NULL,
    address      TEXT,
    lat          DOUBLE PRECISION NOT NULL CHECK (lat BETWEEN -90 AND 90),
    lng          DOUBLE PRECISION NOT NULL CHECK (lng BETWEEN -180 AND 180),
    provider     TEXT,
    provider_id  TEXT,
    note         TEXT NOT NULL DEFAULT '',
    created_by   UUID NOT NULL REFERENCES users (id),
    version      INTEGER NOT NULL DEFAULT 1,
    created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (trip_id, id)
);

CREATE TABLE itinerary_items (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    trip_id         UUID NOT NULL REFERENCES trips (id) ON DELETE CASCADE,
    place_id        UUID,
    day             DATE,
    position        INTEGER NOT NULL,
    title           TEXT NOT NULL,
    start_time      TIME,
    end_time        TIME,
    note            TEXT NOT NULL DEFAULT '',
    category        TEXT NOT NULL DEFAULT 'wisata'
                    CHECK (category IN ('transportasi', 'penginapan', 'makan', 'wisata', 'belanja', 'lainnya')),
    estimated_cost  BIGINT NOT NULL DEFAULT 0 CHECK (estimated_cost >= 0),
    created_by      UUID NOT NULL REFERENCES users (id),
    version         INTEGER NOT NULL DEFAULT 1,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (trip_id, id),
    UNIQUE NULLS NOT DISTINCT (trip_id, day, position) DEFERRABLE INITIALLY DEFERRED,
    FOREIGN KEY (trip_id, place_id) REFERENCES places (trip_id, id) ON DELETE SET NULL (place_id)
);

-- +goose Down
DROP TABLE itinerary_items;
DROP TABLE places;
DROP TABLE trip_invites;
DROP TABLE trip_members;
DROP TABLE trips;
