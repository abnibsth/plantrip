/** How far apart photo pins have to be, in pixels: `kecil` is the far view on a phone. */
export const JARAK = { besar: 42, kecil: 34 } as const;

/**
 * Puts points that are closer than `jarak` pixels together. The first of each
 * group is the one to show, and the `utama` point always is, so the chosen
 * place is never hidden behind another.
 */
export function kelompokkan<T extends { x: number; y: number }>(titik: readonly T[], jarak: number, utama: (t: T) => boolean): T[][] {
  const hasil: T[][] = [];
  for (const t of [...titik].sort((a, b) => Number(utama(b)) - Number(utama(a)))) {
    const dekat = hasil.find(([k]) => Math.hypot(k!.x - t.x, k!.y - t.y) < jarak);
    if (dekat) dekat.push(t);
    else hasil.push([t]);
  }
  return hasil;
}
