import type { Tempat } from "./tempat";

/**
 * The shape of the landscape the places stand in. It is drawn from the places
 * themselves: they line up from the lowest to the highest, and the ground under
 * each one is at that place's real elevation. Everything is a percentage of
 * the stage, so the same numbers place the pins and draw the hills.
 */

/** Room for one pin and its label, in pixels. */
export const LANGKAH = 136;
/** Empty ground at each end, in steps. */
const TEPI = 0.6;

/** Where sea level sits, and how far above it the highest ground reaches. */
const LAUT = 84;
const NAIK = 40;
/** Rinjani, the highest place in the set. */
const TERTINGGI = 3726;

export interface Titik {
  x: number;
  y: number;
  /** Stands on its own island, off the coast. */
  pulau: boolean;
}

type Lokasi = Pick<Tempat, "pulau" | "mdpl" | "lat">;

/** Islands first, north to south, then the mainland from low to high. */
export function urutkan<T extends Lokasi>(daftar: readonly T[]): T[] {
  return [...daftar].sort((a, b) => {
    if (!!a.pulau !== !!b.pulau) return a.pulau ? -1 : 1;
    return a.pulau ? b.lat - a.lat : a.mdpl - b.mdpl;
  });
}

/** One point per place. Expects the order `urutkan` gives. */
export function susunTitik(daftar: readonly Lokasi[]): Titik[] {
  const lebar = daftar.length + TEPI * 2;
  return daftar.map((t, i) => ({
    x: ((TEPI + i + 0.5) / lebar) * 100,
    y: LAUT - (Math.min(t.mdpl, TERTINGGI) / TERTINGGI) * NAIK,
    pulau: !!t.pulau,
  }));
}

/** Where the land starts, or 0 when there is no sea in view, or 100 for only sea. */
export function garisPantai(titik: readonly Titik[]): number {
  const i = titik.findIndex((t) => !t.pulau);
  if (i === 0) return 0;
  if (i < 0) return 100;
  return (titik[i - 1]!.x + titik[i]!.x) / 2;
}

/**
 * The ground as an SVG path in a 100 by 100 box: through every mainland point,
 * level where a pin stands and sloping in between.
 */
export function jalurTanah(titik: readonly Titik[], naik = 0): string {
  const darat = titik.filter((t) => !t.pulau).map((t) => ({ x: t.x, y: t.y - naik }));
  if (darat.length === 0) return "";
  const pantai = garisPantai(titik);
  const awal = pantai === 0 ? { x: 0, y: darat[0]!.y } : { x: pantai, y: LAUT + 3 };
  const semua = [awal, ...darat, { x: 100, y: darat.at(-1)!.y + 3 }];
  const n = (v: number) => v.toFixed(2);
  // The shore slopes away under the water instead of dropping straight down.
  let d = `M${n(Math.max(0, awal.x - 2))} 100L${n(awal.x)} ${n(awal.y)}`;
  for (let i = 1; i < semua.length; i++) {
    const [a, b] = [semua[i - 1]!, semua[i]!];
    const tarik = (b.x - a.x) * 0.45;
    d += `C${n(a.x + tarik)} ${n(a.y)} ${n(b.x - tarik)} ${n(b.y)} ${n(b.x)} ${n(b.y)}`;
  }
  return `${d}V100Z`;
}

export const GARIS_LAUT = LAUT;
