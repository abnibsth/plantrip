"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

import { cn } from "@/lib/cn";

import { GARIS_LAUT, garisPantai, jalurTanah, LANGKAH, susunTitik } from "./bukit";
import type { Suasana } from "./suasana";
import type { Tempat } from "./tempat";

/** Sticks in three lengths, so neighbouring labels never sit side by side. */
const TIANG = ["h-6", "h-20", "h-12"];

/** `±1.340 m`: satellite heights are good to a few metres, not to one. */
export function tulisTinggi(mdpl: number): string {
  if (mdpl < 10) return `${mdpl} m`;
  return `±${(Math.round(mdpl / 10) * 10).toLocaleString("id-ID")} m`;
}

/** Past this many places only the pins near the view are drawn. */
const PENUH = 40;
/** Pins kept ready on the left of the view; twice as many fit across it. */
const CADANGAN = 10;

/** The places as one landscape, from the sea on the left up to the summit. */
export function Panorama({
  daftar,
  pilihan,
  onPilih,
  alam,
}: {
  daftar: readonly Tempat[];
  pilihan: string;
  onPilih: (slug: string) => void;
  /** The drawings, made on the server. */
  alam: Suasana;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const titik = susunTitik(daftar);
  const pantai = garisPantai(titik);

  const banyak = daftar.length > PENUH;
  const di = daftar.findIndex((t) => t.slug === pilihan);
  // The pin at the left edge, in steps of five so a swipe renders now and then.
  const [kiri, setKiri] = useState(0);
  const ikuti = () => setKiri(Math.floor(ref.current!.scrollLeft / LANGKAH / 5) * 5);

  // Keeps the chosen place in view, whichever button chose it. Scrolls this box
  // only: scrollIntoView would drag the whole page along.
  useEffect(() => {
    const kotak = ref.current!;
    const left = ((di + 1.1) / (daftar.length + 1.2)) * kotak.scrollWidth - kotak.clientWidth / 2;
    // A long way off it jumps: smooth would rush past a hundred places.
    kotak.scrollTo({ left, behavior: Math.abs(left - kotak.scrollLeft) > 6000 ? "instant" : "smooth" });
  }, [di, daftar]);

  // The pins grow out of the ground the first time the scene is on screen, and
  // again for every new set. Until this runs they simply stand there.
  const [tumbuh, setTumbuh] = useState<"tunggu" | "jalan">();
  useEffect(() => {
    const mata = new IntersectionObserver(
      ([e]) => {
        setTumbuh(e!.isIntersecting ? "jalan" : "tunggu");
        if (e!.isIntersecting) mata.disconnect();
      },
      { threshold: 0.3 },
    );
    mata.observe(ref.current!);
    return () => mata.disconnect();
  }, []);

  return (
    <div data-tumbuh={tumbuh} className="panorama relative isolate h-[30rem] overflow-hidden bg-[linear-gradient(180deg,var(--color-langit-siang),var(--color-langit-pagi)_70%)] sm:h-[34rem]">
      {alam.langit}
      <div ref={ref} onScroll={banyak ? ikuti : undefined} className="panorama-geser absolute inset-0 overflow-x-auto overflow-y-hidden overscroll-x-contain [scrollbar-width:none]">
        <div className="relative h-full min-w-full" style={{ width: (daftar.length + 1.2) * LANGKAH }}>
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" className="absolute inset-0 size-full">
            <path className="fill-pucuk" d={jalurTanah(titik, 5)} />
          </svg>
          {pantai > 0 ? (
            <div aria-hidden="true" className="absolute left-0 -mt-1 h-full overflow-x-clip" style={{ top: `${GARIS_LAUT}%`, ["--lama-layar" as string]: `${Math.max(34, titik.filter((t) => t.pulau).length * 7)}s`, width: pantai < 100 ? `calc(${pantai}% + 1.5rem)` : undefined, right: pantai < 100 ? undefined : 0 }}>
              {alam.laut}
            </div>
          ) : null}
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" className="absolute inset-0 size-full">
            {pantai > 0 ? <path className="fill-pasir" d={jalurTanah(titik, 0.8)} /> : null}
            <path className="fill-daun" d={jalurTanah(titik)} />
          </svg>

          <ul key={`${daftar[0]!.slug}-${daftar.length}`}>
            {daftar.map((t, i) => {
              if (banyak && (i < kiri - CADANGAN || i > kiri + CADANGAN * 2.5)) return null;
              const { x, y, pulau } = titik[i]!;
              const aktif = t.slug === pilihan;
              return (
                <li key={t.slug} className="pin-panorama absolute w-32 -translate-x-1/2" style={{ left: `${x}%`, bottom: `${100 - y}%`, animationDelay: `${(i % 8) * 80}ms` }}>
                  {alam.hiasan[pulau ? "pulau" : t.jenis]}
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
                    <span className="relative mt-1.5 block size-20">
                      {aktif ? <span aria-hidden="true" className="absolute inset-0 animate-denyut rounded-full bg-matahari" /> : null}
                      <span
                        className={cn(
                          "absolute inset-0 overflow-hidden rounded-full border-4 bg-langit-siang transition-transform duration-300 ease-masuk group-hover:scale-110",
                          aktif ? "scale-110 border-matahari" : "border-awan",
                        )}
                      >
                        <Image src={t.foto.src} alt="" fill sizes="96px" className="object-cover" />
                      </span>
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
