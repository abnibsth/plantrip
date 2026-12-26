import { jarak, KOTA, type Kota } from "@/features/jelajah/kota";
import { TEMPAT, type Tempat } from "@/features/jelajah/tempat";
import type { Place, PlaceCreate, PlaceResult } from "@/lib/api/client";

/** Connects saved places with our own catalogue, the places of Jelajah. */

const PER_SLUG = new Map(TEMPAT.map((t) => [t.slug, t]));

/** A result nobody saved yet: from the catalogue or from the search. */
export type Calon = Pick<PlaceResult, "name" | "address" | "lat" | "lng" | "provider" | "provider_id">;

export const dariJelajah = (t: Tempat): Calon & PlaceCreate => ({
  name: t.nama,
  address: t.daerah,
  lat: t.lat,
  lng: t.lng,
  provider: "plantrip",
  provider_id: t.slug,
});

/** The catalogue entry a saved place came from, with its photos and story. */
export const asalJelajah = (p: Pick<Place, "provider" | "provider_id">): Tempat | undefined =>
  p.provider === "plantrip" && p.provider_id ? PER_SLUG.get(p.provider_id) : undefined;

export const sudahAda = (places: readonly Place[], c: Calon) =>
  places.some((p) => p.provider === c.provider && p.provider_id === c.provider_id);

/** Opens at the exact spot, or at the name when that finds the right page. */
export function alamatGoogle(p: Place): string {
  const cari = asalJelajah(p)?.maps ?? `${p.lat},${p.lng}`;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(cari)}`;
}

const kataDari = (teks: string) => teks.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];

/** Every word has to appear somewhere. A match in the name comes first. */
export function cariJelajah(teks: string, maks = 6): Tempat[] {
  const kata = kataDari(teks);
  if (kata.length === 0) return [];
  const nilai = (t: Tempat) => {
    const nama = t.nama.toLowerCase();
    const semua = `${nama} ${t.daerah} ${KOTA[t.kota].nama}`.toLowerCase();
    if (!kata.every((k) => semua.includes(k))) return 0;
    return kata.every((k) => nama.includes(k)) ? 2 : 1;
  };
  return TEMPAT.map((t) => ({ t, n: nilai(t) }))
    .filter(({ n }) => n > 0)
    .sort((a, b) => b.n - a.n)
    .slice(0, maks)
    .map(({ t }) => t);
}

/** The area a destination is about, going by its words: "Bandung, Jawa Barat". */
export function kotaTujuan(tujuan: string): Kota | undefined {
  // Padded, so "Bali" is not found in "Balikpapan".
  const dicari = ` ${kataDari(tujuan).join(" ")} `;
  return (Object.keys(KOTA) as Kota[]).find((id) =>
    [id.replace("-", " "), ...KOTA[id].nama.split(" & ")].some((n) => dicari.includes(` ${n.toLowerCase()} `)),
  );
}

/** Further than this is another trip. */
const JAUH_KM = 150;

/** What to offer before anything is typed: near what is saved, else near the destination. */
export function saran(tujuan: string, places: readonly Place[], maks = 6): Tempat[] {
  const kota = kotaTujuan(tujuan);
  const pusat = places.at(-1) ?? (kota && KOTA[kota]);
  if (!pusat) return [];
  return TEMPAT.map((t) => ({ t, km: jarak(pusat, t) }))
    .filter(({ t, km }) => km <= JAUH_KM && !sudahAda(places, dariJelajah(t)))
    .sort((a, b) => a.km - b.km)
    .slice(0, maks)
    .map(({ t }) => t);
}
