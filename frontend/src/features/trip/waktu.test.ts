import { describe, expect, it } from "vitest";

import type { Trip } from "@/lib/api/client";
import { formatRentang } from "@/lib/format";

import { daftarHari, geserBulan, hariIni, hitungMundur, kisiBulan, salam, selisihHari, tahap, tripTerdekat } from "./waktu";

const trip = (start_date: string, end_date: string, timezone: Trip["timezone"] = "Asia/Jakarta") =>
  ({ start_date, end_date, timezone }) as Trip;

/** Noon in Jakarta on the given date. */
const siang = (tanggal: string) => new Date(`${tanggal}T05:00:00Z`);

describe("waktu trip", () => {
  it("lists every day, across a month boundary", () => {
    expect(daftarHari(trip("2026-02-27", "2026-03-01"))).toEqual([
      "2026-02-27",
      "2026-02-28",
      "2026-03-01",
    ]);
    expect(daftarHari(trip("2026-03-14", "2026-03-14"))).toHaveLength(1);
    expect(selisihHari("2026-12-30", "2027-01-02")).toBe(3);
  });

  it("uses the date at the destination", () => {
    // 22.30 in Jakarta is already past midnight in Jayapura.
    const malam = new Date("2026-03-13T15:30:00Z");
    expect(hariIni("Asia/Jakarta", malam)).toBe("2026-03-13");
    expect(hariIni("Asia/Jayapura", malam)).toBe("2026-03-14");
    expect(tahap(trip("2026-03-14", "2026-03-16", "Asia/Jayapura"), malam)).toBe("jalan");
  });

  it("counts down, through, and out", () => {
    const t = trip("2026-03-14", "2026-03-16");
    expect(hitungMundur(t, siang("2026-03-02"))).toBe("12 hari lagi");
    expect(hitungMundur(t, siang("2026-03-13"))).toBe("Besok berangkat");
    expect(hitungMundur(t, siang("2026-03-14"))).toBe("Hari ke-1 dari 3");
    expect(hitungMundur(t, siang("2026-03-16"))).toBe("Hari ke-3 dari 3");
    expect(hitungMundur(t, siang("2026-03-17"))).toBe("Sudah selesai");
  });

  it("puts a trip under way before one that is coming", () => {
    const lewat = trip("2026-01-01", "2026-01-02");
    const jalan = trip("2026-03-10", "2026-03-20");
    const dekat = trip("2026-04-01", "2026-04-02");
    const jauh = trip("2026-05-01", "2026-05-02");
    const kini = siang("2026-03-14");
    expect(tripTerdekat([lewat, jauh, dekat, jalan], kini)).toBe(jalan);
    expect(tripTerdekat([lewat, jauh, dekat], kini)).toBe(dekat);
    expect(tripTerdekat([lewat], kini)).toBeUndefined();
  });

  it("lays a month out from Monday", () => {
    // 1 December 2026 is a Tuesday; 1 February 2027 is a Monday; 1 August 2027 is a Sunday.
    expect(kisiBulan("2026-12").slice(0, 2)).toEqual([null, "2026-12-01"]);
    expect(kisiBulan("2026-12")).toHaveLength(1 + 31);
    expect(kisiBulan("2027-02")).toHaveLength(28);
    expect(kisiBulan("2027-08").indexOf("2027-08-01")).toBe(6);
    expect(geserBulan("2026-12", 1)).toBe("2027-01");
    expect(geserBulan("2027-01", -1)).toBe("2026-12");
  });

  it("greets by the hour", () => {
    expect([3, 4, 11, 15, 18].map(salam)).toEqual([
      "Selamat malam", "Selamat pagi", "Selamat siang", "Selamat sore", "Selamat malam",
    ]);
  });

  it("writes a date range the short way", () => {
    expect(formatRentang("2026-03-14", "2026-03-16")).toBe("14–16 Mar 2026");
    expect(formatRentang("2026-03-14", "2026-03-14")).toBe("14 Mar 2026");
  });
});
