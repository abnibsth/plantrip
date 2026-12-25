/**
 * The frame of the Nusa Penida map on the landing page.
 *
 * Shared by scripts/buat-peta.mjs, which draws the coast and roads into
 * public/peta/nusa-penida.svg, and by route-map.tsx, which puts the pins on
 * top. Both have to use the same projection or the pins land in the sea, so
 * after changing anything here run the script again.
 */
export const LEBAR = 640;
export const TINGGI = 520;

/** Top-left corner of the frame, in degrees. */
const BARAT = 115.42;
const UTARA = -8.653;

/** Pixels per degree of latitude. */
const SKALA = 3000;
/** A degree of longitude is slightly shorter than one of latitude here. */
const RAPAT = Math.cos((8.74 * Math.PI) / 180);

/** Real coordinates to map coordinates, 0..LEBAR by 0..TINGGI. */
export function proyeksi(lat: number, lng: number): { x: number; y: number } {
  return {
    x: (lng - BARAT) * RAPAT * SKALA,
    y: (UTARA - lat) * SKALA,
  };
}
