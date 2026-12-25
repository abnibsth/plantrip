import { describe, expect, it } from "vitest";

import { susunRute } from "./content";
import { LEBAR, TINGGI, proyeksi } from "./peta";

describe("peta Nusa Penida", () => {
  it.each([...susunRute.item, ...susunRute.lainnya])(
    "$nama berada di dalam bingkai peta",
    ({ lat, lng }) => {
      const { x, y } = proyeksi(lat, lng);
      expect(x).toBeGreaterThan(20);
      expect(x).toBeLessThan(LEBAR - 20);
      expect(y).toBeGreaterThan(20);
      expect(y).toBeLessThan(TINGGI - 20);
    },
  );

  it("utara di atas dan timur di kanan", () => {
    const awal = proyeksi(-8.75, 115.5);
    expect(proyeksi(-8.7, 115.5).y).toBeLessThan(awal.y);
    expect(proyeksi(-8.75, 115.6).x).toBeGreaterThan(awal.x);
  });
});
