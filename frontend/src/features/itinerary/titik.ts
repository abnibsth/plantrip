import type { ItineraryItem, Place } from "@/lib/api/client";

/** One pin: a place, and every time the plan goes there. */
export interface Titik {
  place: Place;
  /** Its visits, in order. Empty when the place has no day yet. */
  kunjungan: readonly { nomor: number; item: ItineraryItem }[];
}

export type Koordinat = [lng: number, lat: number];

/**
 * Turns the plan into what the map draws.
 *
 * Numbers run through the whole trip instead of starting over each day, so
 * number 5 in the list is number 5 on the map whichever day is shown. Only
 * items with a place count: the others are nowhere on a map.
 *
 * `saring` keeps one day. Without it, places without a day are there too.
 */
export function susunTitik(hari: readonly string[], items: readonly ItineraryItem[], places: readonly Place[], saring: string | null) {
  const nomor = new Map<string, number>();
  const titik = new Map<string, { place: Place; kunjungan: { nomor: number; item: ItineraryItem }[] }>();
  const garis: Koordinat[][] = [];

  for (const h of hari) {
    const jalur: Place[] = [];
    for (const item of items) {
      const place = item.day === h && places.find((p) => p.id === item.place_id);
      if (!place) continue;
      nomor.set(item.id, nomor.size + 1);
      if (saring && saring !== h) continue;
      const t = titik.get(place.id) ?? { place, kunjungan: [] };
      t.kunjungan.push({ nomor: nomor.size, item });
      titik.set(place.id, t);
      if (jalur.at(-1) !== place) jalur.push(place);
    }
    if (jalur.length > 1) garis.push(jalur.map((p) => [p.lng, p.lat]));
  }
  if (!saring) {
    for (const place of places) if (!titik.has(place.id)) titik.set(place.id, { place, kunjungan: [] });
  }
  return { titik: [...titik.values()] as Titik[], garis, nomor };
}
