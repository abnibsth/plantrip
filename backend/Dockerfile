# The API and the migration tool, in one small image.
FROM golang:1.27-alpine AS build
WORKDIR /src
# No `go mod download`: go.mod also lists the linters and generators, and those
# are hundreds of megabytes the server never needs. Building fetches the rest.
COPY . .
RUN --mount=type=cache,target=/go/pkg/mod --mount=type=cache,target=/root/.cache/go-build \
    CGO_ENABLED=0 go build -trimpath -ldflags="-s -w" -o /out/server ./cmd/server
# Goose ships a driver for every database it knows. Ours is PostgreSQL.
RUN --mount=type=cache,target=/go/pkg/mod --mount=type=cache,target=/root/.cache/go-build \
    CGO_ENABLED=0 go build -trimpath -ldflags="-s -w" \
    -tags="no_clickhouse no_libsql no_mssql no_mysql no_sqlite3 no_vertica no_ydb" \
    -o /out/goose github.com/pressly/goose/v3/cmd/goose

FROM alpine:3.23
RUN apk add --no-cache ca-certificates tzdata
COPY --from=build /out/ /usr/local/bin/
COPY db/migrations /migrations
USER nobody
EXPOSE 8081
HEALTHCHECK --interval=15s --timeout=3s --start-period=10s \
    CMD wget -q -O /dev/null "http://127.0.0.1:${API_PORT:-8081}/api/v1/health"
CMD ["server"]
