/**
 * The frame of the country map on the landing page.
 *
 * Shared by scripts/buat-peta.mjs, which draws the coasts into
 * public/peta/indonesia.svg, by peta-awal.tsx, which puts the first pins on top,
 * and by peta-tujuan.tsx, whose real map opens on exactly the same view. After
 * changing anything here run the script again.
 *
 * Everything is measured in widths of the frame, from its middle, in the web
 * Mercator projection every map tile uses.
 */
export const BARAT = 93.5;
export const TIMUR = 142.5;
export const SELATAN = -11;
export const UTARA = 6;

const RAD = Math.PI / 180;
/** Mercator northing, in the same unit as degrees of longitude. */
const naik = (lat: number) => Math.log(Math.tan(Math.PI / 4 + (lat * RAD) / 2)) / RAD;

const LEBAR = TIMUR - BARAT;
const TENGAH = { x: (BARAT + TIMUR) / 2, y: (naik(SELATAN) + naik(UTARA)) / 2 };

/** 0,0 is the middle of the frame, and x runs from -0.5 to 0.5 across it. */
export function proyeksi(lat: number, lng: number): { x: number; y: number } {
  return { x: (lng - TENGAH.x) / LEBAR, y: (TENGAH.y - naik(lat)) / LEBAR };
}

/** The picture is this many frames wide and tall, so taller frames stay filled. */
export const GAMBAR = { lebar: 1.2, tinggi: 1.2 };
