/**
 * Areas to explore, west Java first and then the rest of the country from west
 * to east. Distances are measured from each one's landmark: the place people
 * know in town, or the airport or harbour they arrive at.
 */
export const KOTA = {
  jakarta: { nama: "Jakarta", patokan: "Monas", lat: -6.1754, lng: 106.8272, awal: "pulau-pari" },
  bandung: { nama: "Bandung", patokan: "Gedung Sate", lat: -6.9025, lng: 107.61877, awal: "kawah-putih" },
  yogyakarta: { nama: "Jogja", patokan: "Tugu Jogja", lat: -7.7829, lng: 110.367, awal: "gunung-merapi" },
  semarang: { nama: "Semarang & Dieng", patokan: "Lawang Sewu", lat: -6.98397, lng: 110.4107, awal: "telaga-warna-dieng" },
  malang: { nama: "Malang & Bromo", patokan: "Tugu Malang", lat: -7.9771, lng: 112.634, awal: "gunung-bromo" },
  banyuwangi: { nama: "Banyuwangi", patokan: "Pelabuhan Ketapang", lat: -8.14264, lng: 114.4004, awal: "kawah-ijen" },
  medan: { nama: "Medan & Toba", patokan: "Istana Maimun", lat: 3.57523, lng: 98.68381, awal: "danau-toba" },
  padang: { nama: "Sumatera Barat", patokan: "Jam Gadang", lat: -0.3052, lng: 100.3695, awal: "lembah-harau" },
  belitung: { nama: "Belitung", patokan: "Bandara Belitung", lat: -2.7457, lng: 107.7549, awal: "tanjung-tinggi" },
  berau: { nama: "Derawan", patokan: "Bandara Kalimarau", lat: 2.1555, lng: 117.4323, awal: "derawan", zona: "Asia/Makassar" },
  bali: { nama: "Bali", patokan: "Bandara Ngurah Rai", lat: -8.7467, lng: 115.1668, awal: "gunung-batur", zona: "Asia/Makassar" },
  lombok: { nama: "Lombok", patokan: "Bandara Lombok", lat: -8.75919, lng: 116.2749, awal: "gunung-rinjani", zona: "Asia/Makassar" },
  "labuan-bajo": { nama: "Labuan Bajo", patokan: "Bandara Komodo", lat: -8.48043, lng: 119.8883, awal: "pulau-padar", zona: "Asia/Makassar" },
  makassar: { nama: "Makassar", patokan: "Pantai Losari", lat: -5.14388, lng: 119.4069, awal: "rammang-rammang", zona: "Asia/Makassar" },
  manado: { nama: "Manado", patokan: "Bandara Sam Ratulangi", lat: 1.5493, lng: 124.926, awal: "bunaken", zona: "Asia/Makassar" },
  "raja-ampat": { nama: "Raja Ampat", patokan: "Pelabuhan Waisai", lat: -0.4102, lng: 130.8782, awal: "wayag", zona: "Asia/Jayapura" },
} as const satisfies Record<string, Daerah>;

interface Daerah {
  nama: string;
  patokan: string;
  lat: number;
  lng: number;
  /** The place shown first. */
  awal: string;
  /** Left out for Western Indonesia Time. */
  zona?: "Asia/Makassar" | "Asia/Jayapura";
}

export type Kota = keyof typeof KOTA;

export const zonaKota = (kota: Kota): "Asia/Jakarta" | NonNullable<Daerah["zona"]> => (KOTA[kota] as Daerah).zona ?? "Asia/Jakarta";

/** Great-circle distance in kilometres. */
export function jarak(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const rad = Math.PI / 180;
  const h =
    Math.sin(((b.lat - a.lat) * rad) / 2) ** 2 +
    Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(((b.lng - a.lng) * rad) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}
