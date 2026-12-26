import { describe, expect, it } from "vitest";

import { TEMPAT } from "@/features/jelajah/tempat";
import { ULASAN } from "@/features/jelajah/ulasan";

import { proyeksi } from "./peta";
import { MIN_ULASAN, palingRamai, ratingTertinggi } from "./peringkat";

describe("peta Indonesia", () => {
  it("shows every place of the catalogue inside the frame", () => {
    for (const t of TEMPAT) {
      const { x, y } = proyeksi(t.lat, t.lng);
      expect(Math.abs(x), t.nama).toBeLessThan(0.5);
      expect(Math.abs(y), t.nama).toBeLessThan(0.25);
    }
  });

  it("has north on top and east on the right", () => {
    const [medan, papua] = [proyeksi(3.6, 98.7), proyeksi(-0.6, 130.3)];
    expect(medan.y).toBeLessThan(papua.y);
    expect(medan.x).toBeLessThan(papua.x);
  });
});

describe("peringkat", () => {
  it("only rates places that are in the catalogue", () => {
    const slug = new Set(TEMPAT.map((t) => t.slug));
    for (const [s, { rating, ulasan }] of Object.entries(ULASAN)) {
      expect(slug.has(s), s).toBe(true);
      expect(rating).toBeGreaterThan(1);
      expect(rating).toBeLessThanOrEqual(5);
      expect(Number.isInteger(ulasan)).toBe(true);
    }
  });

  it("puts the most reviewed place first", () => {
    const jumlah = palingRamai().map((t) => ULASAN[t.slug]!.ulasan);
    expect(jumlah).toEqual([...jumlah].sort((a, b) => b - a));
    expect(Math.max(...Object.values(ULASAN).map((u) => u.ulasan))).toBe(jumlah[0]);
  });

  it("puts the best rated first, and leaves out places hardly anyone rated", () => {
    const nilai = ratingTertinggi().map((t) => ULASAN[t.slug]!);
    expect(nilai.every((u) => u.ulasan >= MIN_ULASAN)).toBe(true);
    for (const [i, u] of nilai.entries()) if (i > 0) expect(u.rating).toBeLessThanOrEqual(nilai[i - 1]!.rating);
  });
});
