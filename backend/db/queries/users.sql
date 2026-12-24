-- name: GetUserByID :one
SELECT * FROM users WHERE id = $1;

-- name: GetUserByGoogleSub :one
SELECT * FROM users WHERE google_sub = $1;

-- name: GetUserByEmail :one
SELECT * FROM users WHERE lower(email) = lower(sqlc.arg(email)::text);

-- Called on every Google sign-in: creates the account the first time and
-- refreshes the profile after that, in one round trip.
-- name: UpsertUserByGoogleSub :one
INSERT INTO users (google_sub, email, name, avatar_url)
VALUES ($1, $2, $3, $4)
ON CONFLICT (google_sub) DO UPDATE
SET email      = EXCLUDED.email,
    name       = EXCLUDED.name,
    avatar_url = EXCLUDED.avatar_url
RETURNING *;

-- Recovery path for UpsertUserByGoogleSub. That insert only knows how to
-- resolve a clash on google_sub, so an account that already exists under the
-- same email without a google_sub -- one made by DEV_LOGIN, say -- makes it
-- fail on users_email_idx instead. Linking is the right answer there: it is the
-- same person, proven by a verified Google email, so they keep their trips.
-- name: LinkGoogleSubByEmail :one
UPDATE users
SET google_sub = sqlc.arg(google_sub),
    name       = sqlc.arg(name),
    avatar_url = sqlc.arg(avatar_url)
WHERE lower(email) = lower(sqlc.arg(email)::text)
RETURNING *;

-- Development-only sign-in. There is no Google account behind it, so the email
-- is the identity, and the conflict target is the lower(email) index.
-- name: UpsertDevUser :one
INSERT INTO users (email, name)
VALUES (sqlc.arg(email)::text, sqlc.arg(name))
ON CONFLICT ((lower(email))) DO UPDATE
SET name = EXCLUDED.name
RETURNING *;
