-- name: CreateTrip :one
INSERT INTO trips (name, destination, start_date, end_date, timezone, cover_url)
VALUES ($1, $2, $3, $4, $5, $6)
RETURNING *;

-- Every change to a trip or anything inside it takes this lock first, so
-- concurrent edits of one trip run one after another.
-- name: LockTrip :one
SELECT * FROM trips WHERE id = $1 FOR UPDATE;

-- name: UpdateTrip :exec
UPDATE trips
SET name = $2, destination = $3, start_date = $4, end_date = $5,
    timezone = $6, cover_url = $7, version = version + 1, updated_at = now()
WHERE id = $1;

-- name: DeleteTrip :exec
DELETE FROM trips WHERE id = $1;

-- The trips a person is an active member of, or just one of them when trip_id
-- is given. Joining through trip_members is what keeps everyone else's trips
-- out: a non-member gets no row, the same as for a trip that does not exist.
-- name: ListTripsForUser :many
SELECT sqlc.embed(t), m.role,
    (SELECT count(*) FROM itinerary_items i WHERE i.trip_id = t.id)::int AS item_count,
    (SELECT count(DISTINCT i.day) FROM itinerary_items i WHERE i.trip_id = t.id)::int AS planned_days,
    (SELECT coalesce(sum(i.estimated_cost), 0) FROM itinerary_items i WHERE i.trip_id = t.id)::bigint AS estimated_cost
FROM trips t
JOIN trip_members m ON m.trip_id = t.id
WHERE m.user_id = sqlc.arg(user_id)
  AND m.left_at IS NULL
  AND (sqlc.narg(trip_id)::uuid IS NULL OR t.id = sqlc.narg(trip_id)::uuid)
ORDER BY t.start_date, t.created_at;

-- name: GetMemberRole :one
SELECT role FROM trip_members
WHERE trip_id = $1 AND user_id = $2 AND left_at IS NULL;

-- name: ListMembers :many
SELECT m.trip_id, m.user_id, m.role, m.joined_at, u.name, u.avatar_url
FROM trip_members m
JOIN users u ON u.id = m.user_id
WHERE m.trip_id = ANY(sqlc.arg(trip_ids)::uuid[]) AND m.left_at IS NULL
ORDER BY m.joined_at, m.user_id;

-- Someone who left and comes back gets their old row again, because their
-- expense history hangs off it.
-- name: AddMember :exec
INSERT INTO trip_members (trip_id, user_id, role)
VALUES ($1, $2, $3)
ON CONFLICT (trip_id, user_id) DO UPDATE
SET role = EXCLUDED.role, joined_at = now(), left_at = NULL
WHERE trip_members.left_at IS NOT NULL;

-- name: SetMemberRole :execrows
UPDATE trip_members SET role = $3
WHERE trip_id = $1 AND user_id = $2 AND left_at IS NULL;

-- name: RemoveMember :execrows
UPDATE trip_members SET left_at = now()
WHERE trip_id = $1 AND user_id = $2 AND left_at IS NULL;

-- Only the hash of an invite token is stored, like session tokens.
-- name: CreateInvite :one
INSERT INTO trip_invites (trip_id, token_hash, role, created_by, expires_at)
VALUES ($1, $2, $3, $4, $5)
RETURNING *;

-- name: ListActiveInvites :many
SELECT * FROM trip_invites
WHERE trip_id = $1 AND revoked_at IS NULL AND expires_at > now()
ORDER BY created_at DESC;

-- name: RevokeInvite :execrows
UPDATE trip_invites SET revoked_at = now()
WHERE trip_id = $1 AND id = $2 AND revoked_at IS NULL;

-- name: GetActiveInvite :one
SELECT sqlc.embed(i), t.name AS trip_name, u.name AS inviter_name
FROM trip_invites i
JOIN trips t ON t.id = i.trip_id
JOIN users u ON u.id = i.created_by
WHERE i.token_hash = $1 AND i.revoked_at IS NULL AND i.expires_at > now();
