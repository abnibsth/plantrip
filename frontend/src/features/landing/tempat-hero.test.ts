import { existsSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { TEMPAT_HERO, urutanHariIni } from "./tempat-hero";

describe("urutanHariIni", () => {
  it("changes at midnight in Jakarta, not at midnight UTC", () => {
    const sebelum = urutanHariIni(Date.parse("2026-12-26T23:59:59+07:00"), 10);
    const sesudah = urutanHariIni(Date.parse("2026-12-27T00:00:00+07:00"), 10);
    expect(sesudah).toBe((sebelum + 1) % 10);
    expect(urutanHariIni(Date.parse("2026-12-27T23:59:59+07:00"), 10)).toBe(sesudah);
  });

  it("shows every place once in as many days as there are places", () => {
    const n = TEMPAT_HERO.length;
    const mulai = Date.parse("2026-12-26T09:00:00+07:00");
    const hasil = TEMPAT_HERO.map((_, i) => urutanHariIni(mulai + i * 86_400_000, n));
    expect(new Set(hasil).size).toBe(n);
  });
});

describe("TEMPAT_HERO", () => {
  it.each(TEMPAT_HERO)("$nama has its photo and a full credit", (t) => {
    expect(existsSync(join(process.cwd(), "public", t.foto))).toBe(true);
    expect(t.oleh && t.daerah).toBeTruthy();
    expect(t.lisensi).toMatch(/^CC BY/);
    expect(t.sumber).toMatch(/^https:\/\/commons\.wikimedia\.org\/.*curid=\d+$/);
  });
});
