-- name: ListItinerary :many
SELECT * FROM itinerary_items
WHERE trip_id = $1
ORDER BY day NULLS LAST, position;

-- name: GetItineraryItem :one
SELECT * FROM itinerary_items WHERE trip_id = $1 AND id = $2;

-- One day's items in order. A null day is the unscheduled list.
-- name: ListItineraryDay :many
SELECT * FROM itinerary_items
WHERE trip_id = $1 AND day IS NOT DISTINCT FROM sqlc.narg(day)::date
ORDER BY position;

-- name: CreateItineraryItem :one
INSERT INTO itinerary_items
    (trip_id, day, position, title, start_time, end_time, note, category, estimated_cost, created_by, place_id)
VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
RETURNING *;

-- name: UpdateItineraryItem :one
UPDATE itinerary_items
SET day = $3, position = $4, title = $5, start_time = $6, end_time = $7, note = $8,
    category = $9, estimated_cost = $10, place_id = $11, version = version + 1, updated_at = now()
WHERE trip_id = $1 AND id = $2
RETURNING *;

-- Moving a neighbour is not an edit of its content, so version stays put.
-- name: SetItineraryPosition :exec
UPDATE itinerary_items SET position = $3 WHERE trip_id = $1 AND id = $2;

-- name: DeleteItineraryItem :execrows
DELETE FROM itinerary_items WHERE trip_id = $1 AND id = $2;

-- After the trip dates change, anything on a day that no longer exists goes to
-- the end of the unscheduled list, keeping its order (docs/PRD.md 4.2).
-- name: UnscheduleOutside :exec
UPDATE itinerary_items i
SET day = NULL, position = x.new_position, version = i.version + 1, updated_at = now()
FROM (
    SELECT o.id,
        (SELECT coalesce(max(u.position), -1) FROM itinerary_items u
         WHERE u.trip_id = sqlc.arg(trip_id) AND u.day IS NULL)
        + (row_number() OVER (ORDER BY o.day, o.position))::int AS new_position
    FROM itinerary_items o
    WHERE o.trip_id = sqlc.arg(trip_id)
      AND (o.day < sqlc.arg(start_date)::date OR o.day > sqlc.arg(end_date)::date)
) x
WHERE i.id = x.id;
