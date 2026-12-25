import {
  BedDouble,
  Bus,
  Mountain,
  Shapes,
  ShoppingBag,
  Utensils,
  type LucideIcon,
} from "lucide-react";

import type { Category, ItineraryItem } from "@/lib/api/client";

export const KATEGORI: Record<Category, { nama: string; Ikon: LucideIcon }> = {
  wisata: { nama: "Wisata", Ikon: Mountain },
  makan: { nama: "Makan", Ikon: Utensils },
  transportasi: { nama: "Transportasi", Ikon: Bus },
  penginapan: { nama: "Penginapan", Ikon: BedDouble },
  belanja: { nama: "Belanja", Ikon: ShoppingBag },
  lainnya: { nama: "Lainnya", Ikon: Shapes },
};

export const DAFTAR_KATEGORI = Object.keys(KATEGORI) as Category[];

/** Total estimate in whole rupiah. */
export function jumlahBiaya(items: readonly ItineraryItem[]): number {
  return items.reduce((total, item) => total + item.estimated_cost, 0);
}

/** Estimate per category, largest first, leaving out categories with nothing. */
export function biayaPerKategori(items: readonly ItineraryItem[]) {
  return DAFTAR_KATEGORI.map((kategori) => ({
    kategori,
    jumlah: jumlahBiaya(items.filter((item) => item.category === kategori)),
  }))
    .filter((baris) => baris.jumlah > 0)
    .sort((a, b) => b.jumlah - a.jumlah);
}
