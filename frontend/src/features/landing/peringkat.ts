import { TEMPAT, type Tempat } from "@/features/jelajah/tempat";
import { ULASAN } from "@/features/jelajah/ulasan";

/** How many places each list of the 11.30 section shows. */
const BANYAK = 6;

/** A perfect score from ten people says little. */
export const MIN_ULASAN = 1000;

const dinilai = TEMPAT.filter((t) => ULASAN[t.slug]);
const ulasan = (t: Tempat) => ULASAN[t.slug]!.ulasan;
const rating = (t: Tempat) => ULASAN[t.slug]!.rating;

export const palingRamai = () => [...dinilai].sort((a, b) => ulasan(b) - ulasan(a)).slice(0, BANYAK);

/** Ties go to the place more people agree on. */
export const ratingTertinggi = () =>
  dinilai
    .filter((t) => ulasan(t) >= MIN_ULASAN)
    .sort((a, b) => rating(b) - rating(a) || ulasan(b) - ulasan(a))
    .slice(0, BANYAK);

/** For the map: where places cover each other, the best known one is on top. */
export function urutPopuler(): Tempat[] {
  const depan = [...ratingTertinggi().slice(0, 4), ...palingRamai()];
  const nilai = (t: Tempat) => (depan.includes(t) ? 1e9 : 0) + (ULASAN[t.slug]?.ulasan ?? 0);
  return [...TEMPAT].sort((a, b) => nilai(b) - nilai(a));
}
