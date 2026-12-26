import { usePernahMasuk } from "@/lib/tanda-masuk";

/** Straight to choosing a trip, or to a new one already filled in, by way of sign-in when that is needed. */
export function useAlamatSimpan(slug: string): string {
  const tujuan = `/beranda?ke=${slug}`;
  return usePernahMasuk() ? tujuan : `/masuk?next=${encodeURIComponent(tujuan)}`;
}
