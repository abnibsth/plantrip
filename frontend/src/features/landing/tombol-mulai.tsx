"use client";

import { usePernahMasuk } from "@/lib/tanda-masuk";

import { nav } from "./content";

/**
 * The way into the app: sign in, or straight back for someone who already has.
 * A plain anchor, for the reason given in site-header.tsx.
 */
export function TombolMulai({ label, className }: { label: string; className: string }) {
  const masuk = usePernahMasuk();
  return (
    <a href={masuk ? "/beranda" : "/masuk"} className={className}>
      {masuk ? nav.beranda : label}
    </a>
  );
}
