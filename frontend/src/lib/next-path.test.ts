import { describe, expect, it } from "vitest";

import { DEFAULT_NEXT, safeNext } from "./next-path";

describe("safeNext", () => {
  it("keeps a path inside the app", () => {
    expect(safeNext("/trips")).toBe("/trips");
    expect(safeNext("/trips/abc?tab=biaya")).toBe("/trips/abc?tab=biaya");
    expect(safeNext("/trips#hari-2")).toBe("/trips#hari-2");
  });

  it("falls back when there is nothing usable", () => {
    expect(safeNext(undefined)).toBe(DEFAULT_NEXT);
    expect(safeNext("")).toBe(DEFAULT_NEXT);
    // A repeated ?next= arrives as an array and there is no way to pick one.
    expect(safeNext(["/trips", "//evil.example"])).toBe(DEFAULT_NEXT);
  });

  it.each([
    ["an absolute url", "https://evil.example/pay"],
    ["a protocol-relative url", "//evil.example/pay"],
    ["a backslash authority", "/\\evil.example/pay"],
    ["a backslash anywhere", "/trips\\..\\evil"],
    ["a bare host", "evil.example"],
    ["a newline", "/trips\r\nSet-Cookie: a=b"],
    ["a javascript url", "javascript:alert(1)"],
    ["a data url", "data:text/html,<script>"],
  ])("refuses %s", (_name, value) => {
    // These are the open-redirect cases: our own domain would otherwise be a
    // convincing launch pad, because the victim really did start here and
    // really did sign in.
    expect(safeNext(value)).toBe(DEFAULT_NEXT);
  });
});
