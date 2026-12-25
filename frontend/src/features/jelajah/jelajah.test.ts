import { existsSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { garisPantai, jalurTanah, susunTitik, urutkan } from "./bukit";
import { GALERI } from "./galeri";
import { JENIS } from "./jenis";
import { KOTA, type Kota } from "./kota";
import { jarak, TEMPAT, tripDari } from "./tempat";

describe("tempat jelajah", () => {
  it("has unique slugs and a photo on disk for every place", () => {
    expect(new Set(TEMPAT.map((t) => t.slug)).size).toBe(TEMPAT.length);
    expect(TEMPAT.flatMap((t) => t.galeri).filter((f) => !existsSync(`public${f.src}`))).toEqual([]);
  });

  it("shows no photo twice and has no gallery without a place", () => {
    for (const t of TEMPAT) expect(new Set(t.galeri.map((f) => f.sumber)).size, t.nama).toBe(t.galeri.length);
    const slug = new Set(TEMPAT.map((t) => t.slug));
    expect(Object.keys(GALERI).filter((s) => !slug.has(s))).toEqual([]);
  });

  it("starts every city at one of its own places, none of them on the far side of the island", () => {
    for (const kota of Object.keys(KOTA) as Kota[]) {
      const sekota = TEMPAT.filter((t) => t.kota === kota);
      expect(sekota.map((t) => t.slug)).toContain(KOTA[kota].awal);
      expect(sekota.filter((t) => t.km > 200)).toEqual([]);
      expect(sekota.filter((t) => !(t.jenis in JENIS))).toEqual([]);
    }
  });

  it("stays in the western end of Java", () => {
    for (const t of TEMPAT) {
      expect(t.lat, t.nama).toBeGreaterThan(-7.5);
      expect(t.lat, t.nama).toBeLessThan(-5.5);
      expect(t.lng, t.nama).toBeGreaterThan(105);
      expect(t.lng, t.nama).toBeLessThan(108);
    }
  });

  it("measures distance along the globe", () => {
    // One degree of latitude is about 111 km.
    expect(jarak({ lat: -6, lng: 107 }, { lat: -7, lng: 107 })).toBeCloseTo(111.2, 0);
  });

  it("fits every place into the trip form's limits", () => {
    for (const t of TEMPAT) {
      const trip = tripDari(t);
      expect(trip.name.length).toBeLessThanOrEqual(100);
      expect(trip.destination.length).toBeLessThanOrEqual(100);
      // The API accepts built-in covers only.
      expect(trip.cover_url).toMatch(/^\/foto\/[a-z0-9-]+\.jpg$/);
    }
  });
});

describe("bukit", () => {
  const urut = urutkan(TEMPAT.filter((t) => t.kota === "jakarta"));
  const titik = susunTitik(urut);

  it("runs from the islands up to the highest summit", () => {
    expect(urut[0]!.pulau).toBe(true);
    expect(urut.at(-1)!.slug).toBe("gunung-gede");
    const darat = urut.filter((t) => !t.pulau).map((t) => t.mdpl);
    expect(darat).toEqual([...darat].sort((a, b) => a - b));
  });

  it("puts the coast between the last island and the first land", () => {
    const pantai = garisPantai(titik);
    const n = urut.filter((t) => t.pulau).length;
    expect(pantai).toBeGreaterThan(titik[n - 1]!.x);
    expect(pantai).toBeLessThan(titik[n]!.x);
  });

  it("copes with only sea and with no sea at all", () => {
    const pulau = susunTitik(urut.filter((t) => t.pulau));
    expect(garisPantai(pulau)).toBe(100);
    expect(jalurTanah(pulau)).toBe("");
    const gunung = susunTitik(urut.filter((t) => t.jenis === "gunung"));
    expect(garisPantai(gunung)).toBe(0);
    expect(jalurTanah(gunung)).not.toContain("NaN");
    const bandung = susunTitik(urutkan(TEMPAT.filter((t) => t.kota === "bandung")));
    expect(garisPantai(bandung)).toBe(0);
  });
});
