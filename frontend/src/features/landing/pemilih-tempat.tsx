"use client";

import { ChevronLeft, ChevronRight, MapPin } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef } from "react";

import { cn } from "@/lib/cn";

import { hero } from "./content";
import type { TempatHero } from "./tempat-hero";

const PANAH =
  "grid size-11 shrink-0 cursor-pointer place-items-center rounded-button text-tinta transition-colors duration-150 hover:bg-tinta/5";

/**
 * Picks what the hero shows: a strip of small photos with an arrow on each
 * side. The names are not written on it, because the giant letters say them.
 * Never switches on its own (docs/DESIGN.md section 6).
 */
export function PemilihTempat({
  daftar,
  dituju,
  tampil,
  onPilih,
  onLirik,
}: {
  daftar: readonly TempatHero[];
  /** The one just picked. Its photo may still be downloading. */
  dituju: TempatHero;
  /** The one on screen. */
  tampil: TempatHero;
  onPilih: (t: TempatHero) => void;
  /** Pointed at but not pressed yet: a head start for its photo. */
  onLirik: (t: TempatHero) => void;
}) {
  const deret = useRef<HTMLDivElement>(null);
  const ke = daftar.indexOf(dituju);

  // Keeps the picked photo in the middle of the strip. Scrolls the strip
  // itself: scrollIntoView would move the page too.
  useEffect(() => {
    const el = deret.current;
    const foto = el?.children[ke] as HTMLElement | undefined;
    if (el && foto) el.scrollTo({ left: foto.offsetLeft - (el.clientWidth - foto.offsetWidth) / 2 });
  }, [ke]);

  const geser = (n: number) => onPilih(daftar[(ke + n + daftar.length) % daftar.length]);

  return (
    <div
      data-hero-pemilih=""
      className="absolute inset-x-4 bottom-4 z-50 flex flex-col gap-2 sm:inset-x-6 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
    >
      <div className="max-w-full self-start rounded-button bg-malam/80 px-3 py-1.5 text-small text-awan sm:shrink-0 sm:self-auto">
        <p aria-live="polite" className="flex items-center gap-1.5 font-semibold">
          <MapPin size={14} strokeWidth={1.75} aria-hidden="true" className="shrink-0" />
          <span className="truncate">{tampil.daerah}</span>
        </p>
        <p className="truncate">
          Foto:{" "}
          <a href={tampil.sumber} target="_blank" rel="noreferrer" className="underline underline-offset-2">
            {tampil.oleh}, {tampil.lisensi}
          </a>
        </p>
      </div>

      <fieldset className="flex min-w-0 max-w-full items-center rounded-card bg-awan p-1 shadow-[0_12px_32px_-12px_rgb(16_35_31_/_0.5)]">
        <legend className="sr-only">{hero.labelPemilih}</legend>
        <button type="button" aria-label="Pemandangan sebelumnya" onClick={() => geser(-1)} className={PANAH}>
          <ChevronLeft size={20} strokeWidth={1.75} aria-hidden="true" />
        </button>
        <div
          ref={deret}
          className="relative flex min-w-0 gap-1.5 overflow-x-auto scroll-smooth p-1 [scrollbar-width:none] motion-reduce:scroll-auto"
        >
          {daftar.map((t) => {
            const aktif = t === dituju;
            return (
              <button
                key={t.id}
                type="button"
                data-hero-tempat={t.id}
                aria-label={t.barisHp.join(" ")}
                aria-pressed={aktif}
                title={t.daerah}
                onClick={() => onPilih(t)}
                onPointerEnter={() => onLirik(t)}
                className={cn(
                  "h-11 w-14 shrink-0 cursor-pointer overflow-hidden rounded-[0.5rem] bg-rimba transition-opacity duration-150",
                  aktif ? "ring-3 ring-rimba" : "hover:opacity-80",
                  // Still waiting for the full-size photo.
                  aktif && t !== tampil && "animate-pulse",
                )}
              >
                <Image src={t.foto} alt="" width={96} height={64} loading="lazy" className="size-full object-cover" />
              </button>
            );
          })}
        </div>
        <button type="button" aria-label="Pemandangan berikutnya" onClick={() => geser(1)} className={PANAH}>
          <ChevronRight size={20} strokeWidth={1.75} aria-hidden="true" />
        </button>
      </fieldset>
    </div>
  );
}
