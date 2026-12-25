import { describe, expect, it } from "vitest";

import type { ItineraryItem } from "@/lib/api/client";

import { berikutnya } from "./agenda";
import { bacaRupiah } from "./item-form";
import { biayaPerKategori, jumlahBiaya } from "./kategori";

const item = (isi: Partial<ItineraryItem>) =>
  ({ day: null, category: "wisata", estimated_cost: 0, title: "", ...isi }) as ItineraryItem;

describe("itinerary", () => {
  it("reads typed rupiah as whole numbers", () => {
    expect(bacaRupiah("Rp1.250.000")).toBe(1_250_000);
    // Deleting the last digit of a formatted amount has to shrink it.
    expect(bacaRupiah("Rp1.250.00")).toBe(125_000);
    expect(bacaRupiah("")).toBe(0);
    expect(bacaRupiah("Rp-5")).toBe(5);
  });

  it("splits the estimate by category without losing a rupiah", () => {
    const items = [
      item({ category: "makan", estimated_cost: 33_333 }),
      item({ category: "wisata", estimated_cost: 100_000 }),
      item({ category: "makan", estimated_cost: 1 }),
      item({ category: "belanja" }),
    ];
    const rincian = biayaPerKategori(items);
    expect(rincian).toEqual([
      { kategori: "wisata", jumlah: 100_000 },
      { kategori: "makan", jumlah: 33_334 },
    ]);
    expect(rincian.reduce((n, r) => n + r.jumlah, 0)).toBe(jumlahBiaya(items));
  });

  it("shows what is still ahead, without past or unscheduled items", () => {
    const items = [
      item({ title: "lewat", day: "2026-03-13" }),
      item({ title: "hari ini", day: "2026-03-14" }),
      item({ title: "besok", day: "2026-03-15" }),
      item({ title: "kapan-kapan" }),
    ];
    expect(berikutnya(items, "2026-03-14").map((i) => i.title)).toEqual(["hari ini", "besok"]);
  });
});
