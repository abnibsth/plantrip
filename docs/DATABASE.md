# Database PlanTrip

PostgreSQL. Migration memakai goose, query memakai sqlc.

## Aturan

- ID memakai UUID.
- Waktu memakai `TIMESTAMPTZ` dalam UTC. Tanggal trip memakai `DATE`.
- Uang memakai `BIGINT` dalam rupiah.
- `trip_id` ada di tabel anak. Foreign key gabungan mencegah data dari trip lain tersambung.
- Foreign key ke `trip_members` dicek saat commit (`DEFERRABLE INITIALLY DEFERRED`). Tanpa ini, trip yang punya catatan patungan tidak bisa dihapus.
- `version` bertambah 1 setiap kali baris diubah lewat PATCH.
- Anggota yang keluar tidak dihapus. Kolom `left_at` diisi supaya riwayat uang tetap utuh.

## Skema

Buat tabel bertahap sesuai fase di `TASKS.md`, tidak perlu sekaligus.

### Fase 1: akun, trip, itinerary

```sql
CREATE TABLE users (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    google_sub  TEXT UNIQUE,
    email       TEXT NOT NULL,
    name        TEXT NOT NULL,
    avatar_url  TEXT,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX users_email_idx ON users (lower(email));

CREATE TABLE sessions (
    token_hash  BYTEA PRIMARY KEY,
    user_id     UUID NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    expires_at  TIMESTAMPTZ NOT NULL,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX sessions_user_idx ON sessions (user_id);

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
```

`day` kosong berarti "Belum dijadwalkan".

### Fase 2: voting, biaya, checklist

```sql
CREATE TABLE polls (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    trip_id     UUID NOT NULL REFERENCES trips (id) ON DELETE CASCADE,
    title       TEXT NOT NULL,
    closes_at   TIMESTAMPTZ,
    closed_at   TIMESTAMPTZ,
    created_by  UUID NOT NULL REFERENCES users (id),
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (trip_id, id)
);

CREATE TABLE poll_options (
    id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    trip_id            UUID NOT NULL,
    poll_id            UUID NOT NULL,
    place_id           UUID NOT NULL,
    estimated_cost     BIGINT NOT NULL DEFAULT 0 CHECK (estimated_cost >= 0),
    itinerary_item_id  UUID,
    UNIQUE (poll_id, place_id),
    UNIQUE (trip_id, id),
    FOREIGN KEY (trip_id, poll_id) REFERENCES polls (trip_id, id) ON DELETE CASCADE,
    FOREIGN KEY (trip_id, place_id) REFERENCES places (trip_id, id) ON DELETE CASCADE,
    FOREIGN KEY (trip_id, itinerary_item_id) REFERENCES itinerary_items (trip_id, id)
        ON DELETE SET NULL (itinerary_item_id)
);

CREATE TABLE poll_votes (
    trip_id     UUID NOT NULL,
    option_id   UUID NOT NULL,
    user_id     UUID NOT NULL,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
    PRIMARY KEY (option_id, user_id),
    FOREIGN KEY (trip_id, option_id) REFERENCES poll_options (trip_id, id) ON DELETE CASCADE,
    FOREIGN KEY (trip_id, user_id) REFERENCES trip_members (trip_id, user_id) DEFERRABLE INITIALLY DEFERRED
);

CREATE TABLE planned_costs (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    trip_id     UUID NOT NULL REFERENCES trips (id) ON DELETE CASCADE,
    title       TEXT NOT NULL,
    category    TEXT NOT NULL
                CHECK (category IN ('transportasi', 'penginapan', 'makan', 'wisata', 'belanja', 'lainnya')),
    amount      BIGINT NOT NULL CHECK (amount > 0),
    version     INTEGER NOT NULL DEFAULT 1,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX planned_costs_trip_idx ON planned_costs (trip_id);

CREATE TABLE expenses (
    id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    trip_id            UUID NOT NULL REFERENCES trips (id) ON DELETE CASCADE,
    itinerary_item_id  UUID,
    title              TEXT NOT NULL,
    category           TEXT NOT NULL
                       CHECK (category IN ('transportasi', 'penginapan', 'makan', 'wisata', 'belanja', 'lainnya')),
    amount             BIGINT NOT NULL CHECK (amount > 0),
    paid_by            UUID NOT NULL,
    split_type         TEXT NOT NULL CHECK (split_type IN ('equal', 'custom')),
    spent_on           DATE NOT NULL,
    created_by         UUID NOT NULL REFERENCES users (id),
    version            INTEGER NOT NULL DEFAULT 1,
    created_at         TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at         TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (trip_id, id),
    FOREIGN KEY (trip_id, paid_by) REFERENCES trip_members (trip_id, user_id) DEFERRABLE INITIALLY DEFERRED,
    FOREIGN KEY (trip_id, itinerary_item_id) REFERENCES itinerary_items (trip_id, id)
        ON DELETE SET NULL (itinerary_item_id)
);
CREATE INDEX expenses_trip_idx ON expenses (trip_id, spent_on);

CREATE TABLE expense_splits (
    trip_id     UUID NOT NULL,
    expense_id  UUID NOT NULL,
    user_id     UUID NOT NULL,
    amount      BIGINT NOT NULL CHECK (amount >= 0),
    PRIMARY KEY (expense_id, user_id),
    FOREIGN KEY (trip_id, expense_id) REFERENCES expenses (trip_id, id) ON DELETE CASCADE,
    FOREIGN KEY (trip_id, user_id) REFERENCES trip_members (trip_id, user_id) DEFERRABLE INITIALLY DEFERRED
);

CREATE TABLE settlements (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    trip_id     UUID NOT NULL REFERENCES trips (id) ON DELETE CASCADE,
    from_user   UUID NOT NULL,
    to_user     UUID NOT NULL,
    amount      BIGINT NOT NULL CHECK (amount > 0),
    created_by  UUID NOT NULL REFERENCES users (id),
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
    CHECK (from_user <> to_user),
    FOREIGN KEY (trip_id, from_user) REFERENCES trip_members (trip_id, user_id) DEFERRABLE INITIALLY DEFERRED,
    FOREIGN KEY (trip_id, to_user) REFERENCES trip_members (trip_id, user_id) DEFERRABLE INITIALLY DEFERRED
);
CREATE INDEX settlements_trip_idx ON settlements (trip_id);

CREATE TABLE checklist_items (
    id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    trip_id      UUID NOT NULL REFERENCES trips (id) ON DELETE CASCADE,
    title        TEXT NOT NULL,
    scope        TEXT NOT NULL CHECK (scope IN ('shared', 'personal')),
    created_by   UUID NOT NULL REFERENCES users (id),
    assigned_to  UUID,
    is_done      BOOLEAN NOT NULL DEFAULT false,
    created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
    CHECK (scope = 'shared' OR assigned_to IS NULL),
    FOREIGN KEY (trip_id, assigned_to) REFERENCES trip_members (trip_id, user_id) DEFERRABLE INITIALLY DEFERRED
);
CREATE INDEX checklist_items_trip_idx ON checklist_items (trip_id);
```

### Fase 4: dokumen dan AI

```sql
CREATE TABLE documents (
    id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    trip_id            UUID NOT NULL REFERENCES trips (id) ON DELETE CASCADE,
    itinerary_item_id  UUID,
    file_name          TEXT NOT NULL,
    object_key         TEXT NOT NULL UNIQUE,
    content_type       TEXT NOT NULL,
    size_bytes         BIGINT NOT NULL CHECK (size_bytes BETWEEN 1 AND 10485760),
    visibility         TEXT NOT NULL DEFAULT 'trip' CHECK (visibility IN ('trip', 'private')),
    uploaded_by        UUID NOT NULL REFERENCES users (id),
    created_at         TIMESTAMPTZ NOT NULL DEFAULT now(),
    FOREIGN KEY (trip_id, itinerary_item_id) REFERENCES itinerary_items (trip_id, id)
        ON DELETE SET NULL (itinerary_item_id)
);
CREATE INDEX documents_trip_idx ON documents (trip_id);

CREATE TABLE ai_usage (
    user_id  UUID NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    day      DATE NOT NULL,
    count    INTEGER NOT NULL DEFAULT 0,
    PRIMARY KEY (user_id, day)
);
```

## Yang dijaga di service, bukan di skema

- Jumlah `expense_splits` sama dengan `expenses.amount`.
- Setiap trip punya owner. Skema hanya menjamin maksimal satu.
- `day` berada di antara tanggal mulai dan selesai trip.
- Suara hanya dari anggota aktif berperan owner atau editor, selama voting masih buka.
- Pengeluaran baru hanya melibatkan anggota aktif. Yang lama boleh berisi anggota yang sudah keluar.

## Memindahkan urutan itinerary

Dalam satu transaksi:

1. Kunci baris trip: `SELECT id FROM trips WHERE id = $1 FOR UPDATE`.
2. Ambil urutan item di hari asal dan tujuan.
3. Susun ulang, lalu nomori lagi mulai dari 0.
4. Commit, kemudian siarkan `itinerary.reordered`.

Menambah dan menghapus item juga mengunci baris trip supaya nomor tidak bentrok. Batasan unik pada `position` baru dicek saat commit, jadi penomoran ulang di tengah transaksi aman.
