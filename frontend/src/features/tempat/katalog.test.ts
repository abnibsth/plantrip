import { describe, expect, it } from "vitest";

import { TEMPAT } from "@/features/jelajah/tempat";
import type { Place } from "@/lib/api/client";

import { alamatGoogle, asalJelajah, cariJelajah, dariJelajah, kotaTujuan, saran, sudahAda } from "./katalog";

const putih = TEMPAT.find((t) => t.slug === "kawah-putih")!;
const simpanan = (isi: Partial<Place>): Place => ({
  id: "1", name: "X", address: null, lat: 0, lng: 0, provider: null, provider_id: null, note: "", version: 1, ...isi,
});

describe("cariJelajah", () => {
  it("finds a place by its name, in any case and word order", () => {
    expect(cariJelajah("  PUTIH kawah")[0]?.slug).toBe("kawah-putih");
  });
  it("finds places by their area", () => {
    expect(cariJelajah("raja ampat").every((t) => t.kota === "raja-ampat")).toBe(true);
    expect(cariJelajah("raja ampat")).toHaveLength(6);
  });
  it("finds nothing for nothing", () => {
    expect(cariJelajah(" , ")).toEqual([]);
    expect(cariJelajah("xyzzy")).toEqual([]);
  });
});

describe("kotaTujuan", () => {
  it.each([
    ["Bandung, Jawa Barat", "bandung"],
    ["Bromo, Jawa Timur", "malang"],
    ["Pulau Padar, Labuan Bajo", "labuan-bajo"],
    ["Nusa Penida, Bali", "bali"],
    ["Balikpapan", undefined],
  ])("%s", (tujuan, kota) => expect(kotaTujuan(tujuan)).toBe(kota));
});

describe("saran", () => {
  it("starts from the destination, then follows what is saved", () => {
    expect(saran("Bandung", []).every((t) => t.kota === "bandung")).toBe(true);
    const bali = TEMPAT.find((t) => t.slug === "gunung-batur")!;
    const lanjut = saran("Bandung", [simpanan(dariJelajah(bali))]);
    expect(lanjut[0]?.kota).toBe("bali");
    expect(lanjut).not.toContain(bali);
  });
  it("has nothing to say about a destination it does not know", () => {
    expect(saran("Tokyo", [])).toEqual([]);
  });
});

describe("saved places", () => {
  it("are recognised by where they came from, not by name", () => {
    const p = simpanan({ ...dariJelajah(putih), name: "Danau hijau" });
    expect(asalJelajah(p)).toBe(putih);
    expect(sudahAda([p], dariJelajah(putih))).toBe(true);
    expect(sudahAda([simpanan({ name: putih.nama })], dariJelajah(putih))).toBe(false);
  });
  it("open in Google Maps at their own coordinates when we know no better", () => {
    expect(alamatGoogle(simpanan({ lat: -6.9, lng: 107.6 }))).toContain("query=-6.9%2C107.6");
  });
});
