"use client";

import { useEffect, useRef, useState } from "react";

import { cn } from "@/lib/cn";

import { bagian, hero, penutup } from "./content";

/**
 * The timeline rail down the left edge (docs/DESIGN.md section 6).
 *
 * Six dots, one per section, each a link to it. The clock above them is not
 * snapped to the active section: it runs continuously from the hero's 05.12 to
 * the closing 19.30 as the page scrolls, so time reads as moving rather than
 * jumping. Below 1024px the rail is hidden and each section prints its own
 * clock instead.
 */

/** "05.12" to minutes past midnight. */
function keMenit(jam: string): number {
  const [h, m] = jam.split(".");
  return Number(h) * 60 + Number(m);
}

function keJam(menit: number): string {
  const total = Math.round(menit);
  const h = Math.floor(total / 60);
  const m = total % 60;
  return `${String(h).padStart(2, "0")}.${String(m).padStart(2, "0")}`;
}

const MULAI = keMenit(hero.jam);
const SELESAI = keMenit(penutup.jam);

/** The first section with a light sky; above it the hero is still night. */
const SEKSI_TERANG_PERTAMA = bagian[0]?.id ?? "";

export function Timeline() {
  const [menit, setMenit] = useState(MULAI);
  const [aktif, setAktif] = useState<string | null>(null);
  // The rail is fixed over a page that starts and ends in the dark, so it has
  // to carry two colour sets. Starts true: the hero is behind it on load.
  const [gelap, setGelap] = useState(true);
  const rafRef = useRef(0);

  useEffect(() => {
    const hitung = () => {
      rafRef.current = 0;

      const doc = document.documentElement;
      const bisaGulir = doc.scrollHeight - window.innerHeight;
      // A page shorter than the viewport has no progress to report.
      const maju = bisaGulir > 0 ? Math.min(1, Math.max(0, window.scrollY / bisaGulir)) : 0;
      setMenit(MULAI + (SELESAI - MULAI) * maju);

      // The active dot is the last section whose top has passed the middle of
      // the screen. Reading positions here, rather than keeping a second
      // IntersectionObserver, keeps the dot and the clock from disagreeing.
      const tengah = window.innerHeight / 2;
      let terakhir: string | null = null;
      for (const b of bagian) {
        const el = document.getElementById(b.id);
        if (el && el.getBoundingClientRect().top <= tengah) terakhir = b.id;
      }
      setAktif(terakhir);

      // Night at the top is simply "the first light section has not reached the
      // middle yet". Night at the bottom starts halfway down the dusk strip:
      // switching at either end of that strip would leave the rail unreadable
      // for the other half of it.
      const terang = document.getElementById(SEKSI_TERANG_PERTAMA);
      const diHero = terang ? terang.getBoundingClientRect().top > tengah : true;

      const pita = document.getElementById("pita-malam");
      const pitaRect = pita?.getBoundingClientRect();
      const diMalam = pitaRect
        ? pitaRect.top + pitaRect.height / 2 <= tengah
        : false;

      setGelap(diHero || diMalam);
    };

    const onScroll = () => {
      // One update per frame at most; scroll fires far more often than that.
      if (rafRef.current === 0) rafRef.current = requestAnimationFrame(hitung);
    };

    hitung();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (rafRef.current !== 0) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return (
    <nav
      aria-label="Garis waktu halaman"
      // Hidden below 1024px (section 6). aria-hidden is deliberately not set:
      // the same links exist in the header, and a hidden duplicate landmark
      // would only add noise.
      className="pointer-events-none fixed top-1/2 left-6 z-90 hidden -translate-y-1/2 lg:block"
    >
      <p
        aria-hidden="true"
        className={cn(
          "tabular mb-4 -ml-2 w-fit rounded-full px-2 text-small font-semibold tracking-[0.2em] transition-colors duration-300",
          // Backed for the same reason as the labels below: scenery scrolls past.
          gelap ? "text-kabut/80" : "bg-awan/85 text-tinta",
        )}
      >
        {keJam(menit)}
      </p>

      <ol className="relative flex flex-col gap-7">
        {/* The rail itself, behind the dots. */}
        <span
          aria-hidden="true"
          className={cn(
            "absolute top-1 bottom-1 left-[5px] w-px transition-colors duration-300",
            gelap ? "bg-kabut/25" : "bg-tinta/20",
          )}
        />

        {bagian.map((b) => {
          const ini = aktif === b.id;
          return (
            <li key={b.id} className="relative flex items-center gap-3">
              <a
                href={`#${b.id}`}
                className={cn(
                  "pointer-events-auto relative grid size-[11px] place-items-center rounded-full ring-1 transition-colors duration-200",
                  ini
                    ? gelap
                      ? "bg-tunas ring-tunas"
                      : "bg-laut ring-laut"
                    : gelap
                      ? "bg-malam ring-kabut/45 hover:bg-kabut/30"
                      : "bg-kabut ring-tinta/30 hover:bg-tinta/20",
                )}
              >
                {/* The hit area is 44x44 (section 4) without the dot itself
                    growing to that size. */}
                <span className="absolute -inset-4" />
                <span className="sr-only">
                  {b.jam} {b.label}
                </span>
              </a>

              <span
                aria-hidden="true"
                className={cn(
                  // A backing of its own: photographs now scroll past behind it.
                  // Only where the margin is wide enough to hold the longest one.
                  "hidden rounded-full px-2 2xl:block text-small font-semibold whitespace-nowrap transition-[opacity,color] duration-200",
                  ini ? "opacity-100" : "opacity-0",
                  gelap ? "bg-malam/70 text-kabut" : "bg-awan/85 text-tinta",
                )}
              >
                {b.label}
              </span>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
