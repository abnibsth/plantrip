"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";

import { cn } from "@/lib/cn";

import { GARIS_LAUT, garisPantai, jalurTanah, LANGKAH, susunTitik } from "./bukit";
import type { Tempat } from "./tempat";

/** Sticks in three lengths, so neighbouring labels never sit side by side. */
const TIANG = ["h-6", "h-20", "h-12"];

/** `±1.340 m`: satellite heights are good to a few metres, not to one. */
export function tulisTinggi(mdpl: number): string {
  if (mdpl < 10) return `${mdpl} m`;
  return `±${(Math.round(mdpl / 10) * 10).toLocaleString("id-ID")} m`;
}

/** The places as one landscape, from the sea on the left up to the summit. */
export function Panorama({
  daftar,
  pilihan,
  onPilih,
}: {
  daftar: readonly Tempat[];
  pilihan: string;
  onPilih: (slug: string) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const titik = susunTitik(daftar);
  const pantai = garisPantai(titik);

  // Keeps the chosen place in view, whichever button chose it. Scrolls this box
  // only: scrollIntoView would drag the whole page along.
  useEffect(() => {
    const kotak = ref.current;
    const pin = kotak?.querySelector<HTMLElement>('[aria-pressed="true"]')?.parentElement;
    if (kotak && pin) kotak.scrollTo({ left: pin.offsetLeft - kotak.clientWidth / 2, behavior: "smooth" });
  }, [pilihan, daftar]);

  return (
    <div className="relative isolate h-[30rem] overflow-hidden bg-[linear-gradient(180deg,var(--color-langit-siang),var(--color-langit-pagi)_70%)] sm:h-[34rem]">
      <Langit />
      <div ref={ref} className="absolute inset-0 overflow-x-auto overflow-y-hidden overscroll-x-contain [scrollbar-width:none]">
        <div className="relative h-full min-w-full" style={{ width: (daftar.length + 1.2) * LANGKAH }}>
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" className="absolute inset-0 size-full">
            <path className="fill-pucuk" d={jalurTanah(titik, 5)} />
            {pantai > 0 ? <rect className="fill-laut" x="0" y={GARIS_LAUT} width="100" height="100" /> : null}
            {pantai > 0 ? <path className="fill-pasir" d={jalurTanah(titik, 0.8)} /> : null}
            <path className="fill-daun" d={jalurTanah(titik)} />
          </svg>

          <ul>
            {daftar.map((t, i) => {
              const { x, y, pulau } = titik[i]!;
              const aktif = t.slug === pilihan;
              return (
                <li key={t.slug} className="absolute w-32 -translate-x-1/2" style={{ left: `${x}%`, bottom: `${100 - y}%` }}>
                  {pulau ? <Pulau /> : i % 2 ? <Pohon /> : null}
                  <button
                    type="button"
                    aria-pressed={aktif}
                    onClick={() => onPilih(t.slug)}
                    className="group relative flex w-full flex-col items-center"
                  >
                    <span
                      className={cn(
                        "rounded-full px-3 py-1 text-center text-small leading-tight font-bold transition-colors duration-150",
                        aktif ? "bg-rimba text-awan" : "bg-awan text-tinta group-hover:text-laut",
                      )}
                    >
                      {t.nama}
                    </span>
                    <span
                      className={cn(
                        "relative mt-1.5 block size-20 overflow-hidden rounded-full border-4 bg-langit-siang transition-transform duration-300 ease-masuk group-hover:scale-110",
                        aktif ? "scale-110 border-matahari" : "border-awan",
                      )}
                    >
                      <Image src={t.foto.src} alt="" fill sizes="96px" className="object-cover" />
                    </span>
                    <span aria-hidden="true" className={cn("w-1 rounded-b-full", TIANG[i % 3], aktif ? "bg-matahari" : "bg-awan")} />
                  </button>
                  <span className="tabular absolute inset-x-0 top-full pt-2.5 text-center text-small font-semibold text-awan">
                    <span className="sr-only">Ketinggian </span>
                    {tulisTinggi(t.mdpl)}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
      {/* The near bank, in the section's own colour, so the scene does not end
          in a straight cut. */}
      <svg viewBox="0 0 1440 40" preserveAspectRatio="none" aria-hidden="true" className="pointer-events-none absolute inset-x-0 -bottom-px h-6 w-full sm:h-8">
        <path className="fill-langit-fajar" d="M0 40V22c180-26 340-20 560-4s400 14 560-6 230-14 320 2v26Z" />
      </svg>
    </div>
  );
}

/** Sun, drifting clouds, and a far ridge. Stays put while the land scrolls. */
function Langit() {
  return (
    <div aria-hidden="true" className="absolute inset-0 -z-10">
      <span className="absolute top-10 right-[12%] size-20 rounded-full bg-matahari sm:size-28" />
      <Awan className="top-[8%] left-[8%] w-40 [animation-duration:38s]" />
      <Awan className="top-[20%] left-[46%] w-56 [animation-duration:52s]" />
      <Awan className="top-[6%] left-[72%] w-36 [animation-duration:44s]" />
      <svg viewBox="0 0 120 40" className="absolute top-[24%] left-[30%] w-20 fill-none stroke-batu stroke-2 sm:w-24">
        <path d="M8 20q7-9 13 0 6-9 13 0M50 9q6-8 11 0 5-8 11 0M84 27q6-8 11 0 5-8 11 0" strokeLinecap="round" />
      </svg>
      <svg viewBox="0 0 1600 400" preserveAspectRatio="xMidYMax slice" className="absolute inset-x-0 bottom-[14%] h-3/5 w-full overflow-visible">
        <path
          className="fill-toska/35"
          d="M0 400V260c120-30 200-20 300-90 60-42 90-90 120-90s60 60 130 100c100 58 200 70 330 60 130-10 220-70 300-150 40-40 62-66 84-66s50 30 90 74c70 76 150 130 246 142v160Z"
        />
        <path className="fill-toska/40" d="M0 400v-90c160-50 280-40 420-10s260 30 420-10 280-60 420-20 240 40 340 20v110Z" />
      </svg>
    </div>
  );
}

function Awan({ className }: { className: string }) {
  return (
    <svg viewBox="0 -14 200 84" className={cn("absolute animate-awan fill-awan/85", className)}>
      <path d="M30 70a26 26 0 0 1 4-51 40 40 0 0 1 72-6 34 34 0 0 1 52 18 20 20 0 0 1 12 39Z" />
    </svg>
  );
}

function Pulau() {
  return (
    <svg viewBox="0 0 120 24" aria-hidden="true" className="absolute inset-x-0 -bottom-3 w-full">
      <ellipse cx="60" cy="14" rx="58" ry="9" className="fill-toska" />
      <ellipse cx="60" cy="12" rx="46" ry="7" className="fill-pasir" />
      <path d="M22 12q12-12 38-12t38 12q-14 4-38 4t-38-4Z" className="fill-daun" />
    </svg>
  );
}

function Pohon() {
  return (
    <svg viewBox="0 0 60 60" aria-hidden="true" className="absolute right-0 -bottom-1 w-11">
      <path className="fill-rimba" d="M18 8 34 34H26L38 52H20v8h-4v-8H0L10 34H4Z" />
      <path className="fill-rimba/80" d="M44 24 56 44H50L60 56H46v4h-4v-4H32L40 44H34Z" />
    </svg>
  );
}
