import type { components } from "./schema.gen";

/** Every type here comes from backend/openapi.yaml via `make gen`. */
export type User = components["schemas"]["User"];
export type Health = components["schemas"]["Health"];
export type Trip = components["schemas"]["Trip"];
export type TripCreate = components["schemas"]["TripCreate"];
export type TripUpdate = components["schemas"]["TripUpdate"];
export type TripRole = components["schemas"]["TripRole"];
export type Timezone = components["schemas"]["Timezone"];
export type Member = components["schemas"]["Member"];
export type Invite = components["schemas"]["Invite"];
export type InviteRole = components["schemas"]["InviteRole"];
export type InviteCreated = components["schemas"]["InviteCreated"];
export type InvitePreview = components["schemas"]["InvitePreview"];
export type Category = components["schemas"]["Category"];
export type ItineraryItem = components["schemas"]["ItineraryItem"];
export type ItineraryItemCreate = components["schemas"]["ItineraryItemCreate"];
export type ItineraryItemUpdate = components["schemas"]["ItineraryItemUpdate"];
export type Place = components["schemas"]["Place"];
export type PlaceCreate = components["schemas"]["PlaceCreate"];
export type PlaceUpdate = components["schemas"]["PlaceUpdate"];
export type PlaceResult = components["schemas"]["PlaceResult"];
export type ErrorCode = components["schemas"]["ErrorCode"];

/**
 * A failed API call, carrying the documented error envelope.
 *
 * `code` is what callers branch on. A request that never reached the server --
 * no network, server down -- gets the synthetic code "jaringan", so a caller
 * can tell "you are signed out" from "we could not ask".
 */
export class ApiProblem extends Error {
  readonly status: number;
  readonly code: ErrorCode | "jaringan";
  readonly fields: Readonly<Record<string, string>>;
  /** The latest data, sent with a version_conflict. */
  readonly current: unknown;

  constructor(
    status: number,
    code: ErrorCode | "jaringan",
    message: string,
    fields: Record<string, string> = {},
    current?: unknown,
  ) {
    super(message);
    this.name = "ApiProblem";
    this.status = status;
    this.code = code;
    this.fields = fields;
    this.current = current;
  }

  /** True when the session is missing or has expired. */
  get needsLogin(): boolean {
    return this.code === "unauthenticated";
  }
}

const BASE = "/api/v1";

/**
 * Calls the Go API through the Next.js /api/* rewrite, so the browser sees one
 * origin and the session cookie stays simple. See docs/ARCHITECTURE.md
 * section 5.
 *
 * The browser attaches Origin to every non-GET request by itself, which is what
 * the server checks, so nothing here has to set it -- and nothing could: Origin
 * is a forbidden header name that fetch refuses to let a page override.
 */
async function call<T>(path: string, init: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(BASE + path, {
      ...init,
      // Explicit rather than relying on the default, so moving the API to
      // another host later fails loudly instead of silently dropping cookies.
      credentials: "same-origin",
      headers: { Accept: "application/json", ...init.headers },
    });
  } catch (cause) {
    // An aborted request is the caller unmounting, not a problem to report.
    if (cause instanceof DOMException && cause.name === "AbortError") throw cause;
    throw new ApiProblem(0, "jaringan", "Nggak bisa menghubungi server.");
  }

  if (!response.ok) throw await readProblem(response);

  // 204, and any other empty body, has nothing to parse.
  if (response.status === 204 || response.headers.get("Content-Length") === "0") {
    return undefined as T;
  }
  return (await response.json()) as T;
}

/**
 * Turns a failed response into an ApiProblem.
 *
 * A body that is not our error envelope -- a proxy's HTML error page, say --
 * still has to produce something readable, so the status is the fallback.
 */
async function readProblem(response: Response): Promise<ApiProblem> {
  let code: ErrorCode | "jaringan" = "jaringan";
  let message = `Server menjawab ${response.status}.`;
  let fields: Record<string, string> = {};
  let current: unknown;

  try {
    const body = (await response.json()) as components["schemas"]["Error"];
    if (body.error?.code) code = body.error.code;
    if (body.error?.message) message = body.error.message;
    if (body.error.fields) fields = body.error.fields;
    current = body.error.current;
  } catch {
    // Keep the fallbacks above.
  }
  return new ApiProblem(response.status, code, message, fields, current);
}

export function apiGet<T>(path: string, init: RequestInit = {}): Promise<T> {
  return call<T>(path, { ...init, method: "GET" });
}

export function apiPost<T>(path: string, body?: unknown, init?: RequestInit): Promise<T> {
  return send<T>("POST", path, body, init);
}

export function apiPatch<T>(path: string, body: unknown): Promise<T> {
  return send<T>("PATCH", path, body);
}

export function apiDelete(path: string): Promise<void> {
  return send<void>("DELETE", path);
}

function send<T>(
  method: string,
  path: string,
  body?: unknown,
  init: RequestInit = {},
): Promise<T> {
  return call<T>(path, {
    ...init,
    method,
    ...(body === undefined
      ? {}
      : {
          body: JSON.stringify(body),
          headers: { "Content-Type": "application/json", ...init.headers },
        }),
  });
}

/**
 * What the API says about itself. Public, and the only way the browser can
 * learn which environment the server behind the rewrite is actually running
 * in -- the frontend's own NODE_ENV describes the build, not the API.
 */
export function fetchHealth(init?: RequestInit): Promise<Health> {
  return apiGet<Health>("/health", init);
}

/** The signed-in person, or an ApiProblem with code "unauthenticated". */
export function fetchMe(init?: RequestInit): Promise<User> {
  return apiGet<User>("/me", init);
}

/** Signs in as a sample account. Only answers while DEV_LOGIN is on. */
export function devLogin(body?: { email?: string; name?: string }): Promise<User> {
  return apiPost<User>("/auth/dev/login", body ?? {});
}

/** Ends the session on the server and clears the cookie. */
export function logout(): Promise<void> {
  return apiPost<void>("/auth/logout");
}

/**
 * Where to send the browser to start Google sign-in. It is a plain link, not a
 * fetch: the flow is a chain of redirects the browser has to follow itself.
 */
export function googleLoginHref(next?: string): string {
  const query = next ? `?next=${encodeURIComponent(next)}` : "";
  return `${BASE}/auth/google/start${query}`;
}
