import { describe, expect, it } from "vitest";

import type { ItineraryItem, Place } from "@/lib/api/client";

import { susunTitik } from "./titik";

const HARI = ["2026-03-14", "2026-03-15"];
const place = (id: string, lng: number) => ({ id, name: id, lat: -7, lng }) as Place;
const item = (id: string, day: string | null, place_id: string | null) => ({ id, day, place_id }) as ItineraryItem;

const places = [place("hotel", 1), place("kawah", 2), place("pasar", 3), place("nanti", 4)];
const items = [
  item("a", HARI[0]!, "hotel"),
  item("b", HARI[0]!, null),
  item("c", HARI[0]!, "kawah"),
  item("d", HARI[1]!, "pasar"),
  item("e", HARI[1]!, "hotel"),
  item("f", null, "nanti"),
];

describe("susunTitik", () => {
  it("numbers the visits through the whole trip, skipping items without a place", () => {
    const { nomor } = susunTitik(HARI, items, places, null);
    expect([...nomor]).toEqual([["a", 1], ["c", 2], ["d", 3], ["e", 4]]);
  });

  it("gives a place one pin, however often it is visited", () => {
    const { titik } = susunTitik(HARI, items, places, null);
    expect(titik.map((t) => [t.place.id, t.kunjungan.map((k) => k.nomor)])).toEqual([
      ["hotel", [1, 4]],
      ["kawah", [2]],
      ["pasar", [3]],
      ["nanti", []],
    ]);
  });

  it("keeps the numbers when only one day is shown", () => {
    const { titik, garis, nomor } = susunTitik(HARI, items, places, HARI[1]!);
    expect(titik.map((t) => [t.place.id, t.kunjungan.map((k) => k.nomor)])).toEqual([
      ["pasar", [3]],
      ["hotel", [4]],
    ]);
    expect(garis).toEqual([[[3, -7], [1, -7]]]);
    expect(nomor.get("a")).toBe(1);
  });

  it("draws one line per day and none between days", () => {
    expect(susunTitik(HARI, items, places, null).garis).toHaveLength(2);
    // Twice the same place in a row is not a trip.
    const diam = [item("a", HARI[0]!, "hotel"), item("b", HARI[0]!, "hotel")];
    expect(susunTitik(HARI, diam, places, null).garis).toEqual([]);
  });

  it("leaves out items whose place is gone", () => {
    const { titik, nomor } = susunTitik(HARI, [item("a", HARI[0]!, "hilang")], [], null);
    expect(titik).toEqual([]);
    expect(nomor.size).toBe(0);
  });
});
