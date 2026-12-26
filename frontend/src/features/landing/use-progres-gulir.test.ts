import { describe, expect, it } from "vitest";

import { majuHero } from "./use-progres-gulir";

/**
 * These two replaced Motion's `offset` strings, so they are worth pinning: a
 * sign error here is a parallax that runs backwards, and nothing else in the
 * suite would notice.
 *
 * The hooks themselves are checked in a real browser by
 * scripts/check-gerak.mjs, which is where scroll behaviour can actually be
 * observed. jsdom has no layout, so a test here could only re-assert the
 * arithmetic below against a fake DOMRect.
 */
function rect(top: number, height: number): DOMRect {
  return { top, height, bottom: top + height } as DOMRect;
}

describe("majuHero", () => {
  const H = 800;

  // toBeCloseTo, not toBe: these divisions produce -0 at the zero point, and
  // toBe uses Object.is, where -0 and 0 differ. Nothing downstream can tell
  // them apart — String(-0) is "0" — so the distinction is not worth encoding.
  it("is 0 while the hero fills the screen", () => {
    expect(majuHero(rect(0, H))).toBeCloseTo(0);
  });

  it("is 1 once a full hero has scrolled past", () => {
    expect(majuHero(rect(-H, H))).toBe(1);
  });

  it("grows as the hero leaves, never shrinks", () => {
    expect(majuHero(rect(-200, H))).toBeCloseTo(0.25);
    expect(majuHero(rect(-400, H))).toBeCloseTo(0.5);
  });

  it("goes negative above the top, for the caller to clamp", () => {
    // Overscroll on iOS pushes the hero down. The hook clamps to 0..1; what
    // matters here is that the sign is right and it does not wrap around.
    expect(majuHero(rect(80, H))).toBeLessThan(0);
  });

  it("does not divide by zero before layout", () => {
    expect(majuHero(rect(0, 0))).toBe(0);
  });
});
