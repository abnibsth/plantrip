import { describe, expect, it } from "vitest";

import { bagi } from "./bagi";
import { bagiBiaya } from "./content";

describe("bagi", () => {
  it("always adds back up to the total", () => {
    for (const total of [300_000, 100_000, 1, 99_999]) {
      for (const n of [1, 2, 3, 4, 7]) {
        const orang = Array.from({ length: n }, (_, i) => `o${i}`);
        const hasil = [...bagi(total, orang).values()];
        expect(hasil.reduce((a, b) => a + b, 0)).toBe(total);
        expect(Math.max(...hasil) - Math.min(...hasil)).toBeLessThanOrEqual(1);
      }
    }
  });

  it("gives whole coins for every group on the landing page", () => {
    const { total, orang } = bagiBiaya.struk;
    for (let n = 1; n <= orang.length; n++) {
      for (const jumlah of bagi(total, orang.slice(0, n)).values()) expect(jumlah % 25_000).toBe(0);
    }
  });
});
