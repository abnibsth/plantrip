import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

import type { Jenis } from "./jenis";

/**
 * Everything in the panorama that only moves and never answers a click. It is
 * handed to `Jelajah` as finished markup from the server, so the drawings cost
 * the page no JavaScript. The motion itself is CSS (see globals.css).
 */

const SINAR = Array.from({ length: 12 }, (_, i) => i * 30);

/** Where each bird flies in the flock, in px, its size and its beat. */
const KAWANAN = [[0, 0, 34], [-44, 20, 26], [-84, 44, 28], [-38, -24, 22]] as const;

/** Sun, clouds, birds, a balloon, and far ridges that slide with the land. */
function Langit() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
      <div className="absolute top-10 right-[12%] size-20 sm:size-28">
        <svg viewBox="-50 -50 100 100" className="absolute -inset-1/2 size-[200%] animate-putar">
          {SINAR.map((r) => (
            <path key={r} transform={`rotate(${r})`} className="fill-matahari/45" d="M-3-32h6L0-46Z" />
          ))}
        </svg>
        <span className="absolute inset-0 rounded-full bg-matahari" />
      </div>
      <Awan className="top-[8%] left-[8%] w-40 [animation-duration:26s]" />
      <Awan className="top-[20%] left-[46%] w-56 [animation-duration:38s]" />
      <Awan className="top-[6%] left-[72%] w-36 [animation-duration:31s]" />

      <div className="absolute inset-x-0 top-[24%] animate-terbang [animation-duration:30s]">
        {KAWANAN.map(([x, y, lebar], i) => (
          <svg key={x} viewBox="0 0 40 16" width={lebar} className="absolute fill-none stroke-malam/70" style={{ left: x, top: y }}>
            <path
              className="origin-center animate-kepak"
              style={{ animationDelay: `${i * -0.17}s` }}
              strokeWidth="3"
              strokeLinecap="round"
              d="M2 4q10-4 18 8Q28 0 38 4"
            />
          </svg>
        ))}
      </div>

      <div className="lereng-jauh absolute -inset-x-[6%] bottom-[14%] h-3/5">
        <svg viewBox="0 0 1600 400" preserveAspectRatio="xMidYMax slice" className="size-full overflow-visible">
          {[0, 1, 2].map((i) => (
            <circle
              key={i}
              cx="420"
              cy="88"
              r="20"
              className="origin-center animate-asap fill-awan/90 opacity-0 [transform-box:fill-box]"
              style={{ animationDelay: `${i * -2.4}s` }}
            />
          ))}
          <path
            className="fill-toska/35"
            d="M0 400V260c120-30 200-20 300-90 60-42 90-90 120-90s60 60 130 100c100 58 200 70 330 60 130-10 220-70 300-150 40-40 62-66 84-66s50 30 90 74c70 76 150 130 246 142v160Z"
          />
        </svg>
      </div>
      <div className="lereng-dekat absolute -inset-x-[12%] bottom-[14%] h-3/5">
        <svg viewBox="0 0 1600 400" preserveAspectRatio="xMidYMax slice" className="size-full overflow-visible">
          <path className="fill-toska/40" d="M0 400v-90c160-50 280-40 420-10s260 30 420-10 280-60 420-20 240 40 340 20v110Z" />
        </svg>
      </div>

      <svg viewBox="0 0 60 84" className="absolute top-[10%] left-[24%] w-11 animate-balon sm:w-14">
        <path className="fill-bata" d="M30 2a27 27 0 0 1 27 27c0 15-13 24-19 33H22C16 53 3 44 3 29A27 27 0 0 1 30 2Z" />
        <path className="fill-matahari" d="M30 2c8 0 13 13 13 27 0 15-6 24-8 33H25c-2-9-8-18-8-33C17 15 22 2 30 2Z" />
        <path className="fill-none stroke-kayu stroke-2" d="m23 62 2 9m12-9-2 9" />
        <rect className="fill-kayu" x="23" y="70" width="14" height="11" rx="3" />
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

/** Two rows of waves running past each other, and a boat crossing between them. */
function Laut() {
  return (
    <>
      <Ombak id="ombak-belakang" className="top-0 fill-toska [animation-direction:reverse] [animation-duration:5s]" />
      <div className="absolute inset-x-0 top-0 animate-layar">
        <svg viewBox="0 0 60 56" className="absolute -top-8 left-0 w-12 origin-bottom animate-oleng">
          <path className="fill-awan" d="M29 4v34H8Z" />
          <path className="fill-matahari" d="M33 10v28h17Z" />
          <path className="fill-kayu" d="M4 42h52l-8 12H12Z" />
        </svg>
      </div>
      <Ombak id="ombak-depan" className="top-2 fill-laut" />
    </>
  );
}

function Ombak({ id, className }: { id: string; className: string }) {
  return (
    <svg className={cn("absolute -left-12 h-full w-[calc(100%+6rem)] animate-arus", className)}>
      <pattern id={id} width="48" height="400" patternUnits="userSpaceOnUse">
        <path d="M0 8q12-12 24 0t24 0v392H0Z" />
      </pattern>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}

/** What grows beside a pin, so a waterfall does not stand among the same trees. */
const HIASAN: Record<Jenis | "pulau", ReactNode> = {
  pulau: (
    <svg viewBox="0 0 120 60" aria-hidden="true" className="absolute inset-x-0 -bottom-3 w-full overflow-visible">
      <ellipse cx="60" cy="50" rx="58" ry="9" className="origin-center animate-riak fill-awan/35 [transform-box:fill-box]" />
      <ellipse cx="60" cy="50" rx="56" ry="8" className="fill-toska" />
      <ellipse cx="60" cy="48" rx="46" ry="7" className="fill-pasir" />
      <path d="M22 48q12-12 38-12t38 12q-14 4-38 4t-38-4Z" className="fill-daun" />
      <g className="origin-bottom animate-goyang [transform-box:fill-box]">
        <path className="fill-none stroke-kayu stroke-[3]" d="M92 46q-2-14 4-24" strokeLinecap="round" />
        <path className="fill-rimba" d="M96 23q-14-6-19 5 10-5 19-5Zm0 0q14-7 20 4-10-4-20-4Zm0 0q-6-14-15-13 9 4 15 13Zm0 0q4-14 14-14-8 5-14 14Z" />
      </g>
    </svg>
  ),
  hijau: <Pohon />,
  laut: (
    <svg viewBox="0 0 48 52" aria-hidden="true" className="absolute right-0 -bottom-1 w-11">
      <path className="fill-none stroke-kayu stroke-[3]" d="M26 50V12" strokeLinecap="round" />
      <path className="origin-bottom animate-goyang fill-bata [transform-box:fill-box]" d="M4 22a22 18 0 0 1 44 0Z" />
      <path className="fill-pasir" d="M2 52q24-10 46 0Z" />
    </svg>
  ),
  gunung: (
    <svg viewBox="0 0 64 44" aria-hidden="true" className="absolute right-0 -bottom-1 w-14">
      <path className="fill-rimba" d="M0 44 26 6q3-4 6 0l12 18 5-6q3-3 5 0l10 26Z" />
      <path className="fill-awan" d="m20 15 6-9q3-4 6 0l6 9-5 4-4-4-4 4Z" />
    </svg>
  ),
  curug: (
    <svg viewBox="0 0 52 64" aria-hidden="true" className="absolute right-0 -bottom-1 w-12">
      <path className="fill-rimba" d="M2 64 6 14q8-10 20-8t20 8l4 50Z" />
      <path className="fill-toska" d="M18 8h16v50H18Z" />
      {/* Its own box: the falling streaks may not run out over the rock. */}
      <svg x="18" y="8" width="16" height="50" viewBox="0 0 16 50">
        <path
          className="animate-jatuh fill-none stroke-awan stroke-[2.5]"
          strokeDasharray="9 7"
          d="M3-32V64M8-40V64M13-26V64"
        />
      </svg>
      <ellipse className="origin-center animate-riak fill-awan/70 [transform-box:fill-box]" cx="26" cy="59" rx="16" ry="4" />
    </svg>
  ),
  danau: (
    <svg viewBox="0 0 64 34" aria-hidden="true" className="absolute right-0 -bottom-2 w-14">
      <ellipse className="fill-rimba" cx="32" cy="88" rx="32" ry="11" />
      <ellipse className="fill-toska" cx="32" cy="21" rx="27" ry="8" />
      <path className="animate-ombak fill-none stroke-awan stroke-2" d="M14 19h12m6 5h14m-10-8h10" strokeLinecap="round" />
    </svg>
  ),
};

function Pohon() {
  return (
    <svg viewBox="0 0 60 60" aria-hidden="true" className="absolute right-0 -bottom-1 w-11">
      <path className="origin-bottom animate-goyang fill-rimba [transform-box:fill-box]" d="M18 8 34 34H26L38 52H20v8h-4v-8H0L10 34H4Z" />
      <path
        className="origin-bottom animate-goyang fill-rimba/80 [animation-delay:-1.6s] [transform-box:fill-box]"
        d="M44 24 56 44H50L60 56H46v4h-4v-4H32L40 44H34Z"
      />
    </svg>
  );
}

/** A made-up scrap of map: what the Google panel shows until it is asked for. */
function SobekanPeta() {
  return (
    <svg viewBox="0 0 400 240" preserveAspectRatio="xMidYMid slice" aria-hidden="true" className="absolute inset-0 size-full">
      <rect className="fill-langit-fajar" width="400" height="240" />
      <path className="fill-pucuk/60" d="M0 0h150c10 40-30 60-60 84S30 120 0 128Zm400 240H250c6-34 40-40 66-60s44-60 84-66Z" />
      <path className="fill-none stroke-toska/60 stroke-[14]" d="M-10 200c70-6 90-50 150-54s70 50 130 34 60-110 140-120" />
      <g className="fill-none stroke-daun/35">
        <path d="M300 30c30-14 66 0 66 26s-34 34-62 26-34-38-4-52Z" />
        <path d="M306 40c20-10 46 0 46 16s-24 22-44 17-22-24-2-33Z" />
        <path d="M313 49c12-5 26 0 26 8s-14 11-25 8-13-12-1-16Z" />
      </g>
      <g className="fill-none stroke-awan" strokeLinecap="round">
        <path className="stroke-[9]" d="M-10 60c90 0 110 50 200 50s120-60 220-50M120-10c0 80 40 110 30 260" />
        <path className="stroke-[5]" d="M190 110c30 40 20 80 60 140M280 80c10-30-10-60 0-90" />
      </g>
      <path className="fill-none stroke-laut stroke-[3]" strokeDasharray="2 9" strokeLinecap="round" d="M40 62c70 4 92 48 150 48" />
    </svg>
  );
}

export interface Suasana {
  langit: ReactNode;
  laut: ReactNode;
  hiasan: Record<Jenis | "pulau", ReactNode>;
  peta: ReactNode;
}

export const SUASANA_PANORAMA: Suasana = { langit: <Langit />, laut: <Laut />, hiasan: HIASAN, peta: <SobekanPeta /> };
