/** Cities to set off from. Distances are measured from each one's landmark. */
export const KOTA = {
  jakarta: { nama: "Jakarta", patokan: "Monas", lat: -6.1754, lng: 106.8272, awal: "pulau-pari" },
  bandung: { nama: "Bandung", patokan: "Gedung Sate", lat: -6.9025, lng: 107.61877, awal: "kawah-putih" },
} as const;

export type Kota = keyof typeof KOTA;
