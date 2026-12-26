-- name: ListPlaces :many
SELECT * FROM places
WHERE trip_id = $1
ORDER BY created_at, id;

-- name: GetPlace :one
SELECT * FROM places WHERE trip_id = $1 AND id = $2;

-- The same place from the same source, saved earlier.
-- name: GetPlaceByProvider :one
SELECT * FROM places
WHERE trip_id = $1 AND provider = sqlc.arg(provider)::text AND provider_id = sqlc.arg(provider_id)::text
LIMIT 1;

-- name: CreatePlace :one
INSERT INTO places (trip_id, name, address, lat, lng, provider, provider_id, note, created_by)
VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
RETURNING *;

-- name: UpdatePlace :one
UPDATE places
SET name = $3, address = $4, lat = $5, lng = $6, note = $7, version = version + 1, updated_at = now()
WHERE trip_id = $1 AND id = $2
RETURNING *;

-- Itinerary items at this place stay, without it: see the foreign key.
-- name: DeletePlace :execrows
DELETE FROM places WHERE trip_id = $1 AND id = $2;
