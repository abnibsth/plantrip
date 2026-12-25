/** Where sign-in lands when no safe destination was asked for. */
export const DEFAULT_NEXT = "/beranda";

/**
 * Narrows a post-sign-in destination down to a path inside this app.
 *
 * This mirrors SafeNext in backend/internal/auth/auth.go, and both have to
 * exist. The server guards the redirect it issues; this guards the `next` the
 * page puts into a link href before the server ever sees it, so a crafted
 * /masuk?next=... cannot turn our own sign-in button into a link off-site.
 *
 * Anything unsafe falls back to DEFAULT_NEXT rather than throwing: a bad `next`
 * is not worth blocking a sign-in over.
 */
export function safeNext(next: string | string[] | undefined): string {
  // A repeated query parameter arrives as an array. There is no way to tell
  // which one was meant, so none of them is used.
  if (typeof next !== "string" || next === "") return DEFAULT_NEXT;

  // It has to be a path on this site, so exactly one leading slash.
  // "//evil.example" and "/\evil.example" are protocol-relative URLs that
  // browsers follow off-site, and several normalise a backslash to a slash.
  if (!next.startsWith("/") || next.startsWith("//")) return DEFAULT_NEXT;
  if (/[\\\r\n]/.test(next)) return DEFAULT_NEXT;

  // Parse last: a value that survives the checks above can still carry a
  // scheme or an authority in disguise.
  try {
    const url = new URL(next, "https://plantrip.invalid");
    if (url.origin !== "https://plantrip.invalid") return DEFAULT_NEXT;
  } catch {
    return DEFAULT_NEXT;
  }
  return next;
}
