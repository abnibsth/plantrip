"use client";

import { ArrowRight, Check, Plus } from "lucide-react";
import { type CSSProperties, useRef, useState } from "react";

import { Avatar } from "@/components/ui";
import { cn } from "@/lib/cn";
import { formatRupiah } from "@/lib/format";

import { bagi } from "./bagi";
import { bagiBiaya } from "./content";
import { miringkan, tegakkan } from "./miring";
import { PlacePhoto } from "./place-photo";
import { useTerlihat } from "./use-terlihat";

const { struk } = bagiBiaya;

/** One coin on the table. The total is always the same twelve coins. */
const NILAI_KOIN = 25_000;
const KOIN = Array.from({ length: struk.total / NILAI_KOIN }, (_, i) => i);

/**
 * One Rp300.000 receipt turned into coins on a table (docs/DESIGN.md section 6).
 * Tapping a person takes them in or out, the coins move over, and the receipt
 * works out who owes whom again.
 *
 * The table and coins are CSS transforms, for the reason in vote-cards.tsx.
 */
export function SplitReceipt() {
  const ref = useRef<HTMLDivElement>(null);
  // Plays once when the block first comes into view and then stays put.
  // Replaying it on every pass would be movement the reader did not ask for.
  const terlihat = useTerlihat(ref, 0.4);
  const [ikut, setIkut] = useState<readonly string[]>(struk.ikut);

  const jumlah = bagi(struk.total, struk.orang.filter((o) => ikut.includes(o)));
  const utang = [...jumlah].filter(([orang]) => orang !== struk.dibayar);

  // `muncul` holds the hidden state and the transition; `tampil` releases it.
  // Both are plain CSS, and prefers-reduced-motion pins --tampil to 1 in
  // globals.css, so a reader who wants no movement gets the finished receipt
  // on the first paint rather than one render later.
  const muncul = (urutan: number) => ({
    className: cn("muncul", terlihat && "tampil"),
    style: { "--tunda": `${urutan * 120}ms` } as CSSProperties,
  });

  return (
    <div
      ref={ref}
      onPointerMove={miringkan}
      onPointerLeave={tegakkan}
      className="relative isolate overflow-hidden rounded-card lg:grid lg:min-h-[38rem] lg:grid-cols-[minmax(0,5fr)_minmax(0,8fr)] lg:items-end"
    >
      {/* Scenery: no alt and no caption, because where exactly it was taken is
          not confirmed yet (docs/CREDITS.md). */}
      <PlacePhoto src="/foto/toba.jpg" alt="" sizes="(min-width: 1024px) 1152px, 800px" className="absolute! inset-0 -z-10 aspect-auto h-full" />

      {/* The table, seen from the bench. It runs under everything else. */}
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 -z-10 h-46 [perspective:900px]">
        <div className="papan absolute -inset-x-[15%] bottom-full h-60 origin-bottom [transform:rotateX(72deg)]" />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,color-mix(in_oklab,var(--color-pasir)_62%,var(--color-rimba)),var(--color-rimba))] shadow-[inset_0_6px_0_var(--color-pasir)]" />
      </div>

      <div className="px-4 pt-8 drop-shadow-[0_18px_18px_rgb(16_35_31_/_0.35)] [perspective:900px] sm:px-8 lg:pr-0 lg:pb-14">
        <div className="struk mx-auto max-w-sm bg-awan px-6 pt-7 pb-10 text-tinta" data-struk>
          <p className="text-base font-semibold">{struk.judul}</p>
          <p className="tabular mt-1 font-display text-h2 font-bold">{formatRupiah(struk.total)}</p>
          <p className="mt-1 flex items-center gap-2 text-small text-batu">
            <Avatar name={struk.dibayar} size="kecil" />
            Dibayar {struk.dibayar}
          </p>

          <p className="mt-5 border-t-2 border-dashed border-batu/30 pt-4 text-small font-semibold text-batu">
            {bagiBiaya.labelHasil}
          </p>
          {/* Tall enough for everybody, so the page never jumps. */}
          <ul aria-live="polite" className="mt-2 flex min-h-33 flex-col gap-2">
            {utang.length === 0 ? <li className="text-base">{bagiBiaya.lunas}</li> : null}
            {utang.map(([orang, rupiah], i) => {
              const gerak = muncul(4 + i);
              return (
                <li
                  key={orang}
                  // Read by scripts/check-gerak.mjs on the first row only.
                  data-struk-baris={i === 0 ? "" : undefined}
                  style={gerak.style}
                  className={cn(gerak.className, "flex min-h-9 items-center justify-between gap-3 text-base")}
                >
                  <span className="flex items-center gap-1.5">
                    <strong className="font-semibold">{orang}</strong>
                    <ArrowRight size={16} strokeWidth={1.75} role="img" aria-label="bayar" />
                    {struk.dibayar}
                  </span>
                  <strong className="tabular font-bold text-rimba">{formatRupiah(rupiah)}</strong>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      <div className="mt-6 lg:mt-0">
        <ul className="grid grid-cols-4 gap-1 px-2 sm:gap-4 sm:px-8">
          {struk.orang.map((orang, o) => {
            const rupiah = jumlah.get(orang) ?? 0;
            const sendiri = rupiah === struk.total;
            const koin = rupiah / NILAI_KOIN;
            return (
              <li key={orang} className="flex flex-col items-center">
                <span aria-hidden="true" className="relative mb-7 block h-56 w-14 sm:w-20">
                  <span className="absolute inset-x-[-10%] -bottom-2 h-7 rounded-[50%] bg-tinta/25" />
                  {KOIN.map((i) => (
                    <span
                      key={i}
                      data-koin={i < koin ? orang : undefined}
                      className={cn("koin", terlihat && "tampil")}
                      style={{ "--ada": i < koin ? 1 : 0, "--tunda": `${o * 90 + i * 35}ms`, bottom: `${i * 14}px` } as CSSProperties}
                    />
                  ))}
                </span>
                <button
                  type="button"
                  aria-pressed={rupiah > 0}
                  // Somebody has to carry the bill.
                  disabled={sendiri}
                  onClick={() => setIkut((kini) => (kini.includes(orang) ? kini.filter((n) => n !== orang) : [...kini, orang]))}
                  className={cn(
                    "flex min-h-11 w-full flex-col items-center gap-1 rounded-button px-1 py-3 text-tinta shadow-[0_4px_0_rgb(16_35_31_/_0.2)] transition-[transform,background-color] duration-150 active:translate-y-0.5",
                    rupiah > 0 ? "bg-awan hover:bg-kabut" : "bg-kabut hover:bg-awan",
                  )}
                >
                  <span className="relative">
                    <Avatar name={orang} size="sedang" className={cn(rupiah === 0 && "grayscale")} />
                    <span className={cn("absolute -right-1.5 -bottom-1 grid size-5 place-items-center rounded-full ring-2 ring-awan", rupiah > 0 ? "bg-tunas" : "bg-matahari")}>
                      {rupiah > 0 ? <Check size={14} strokeWidth={2.5} aria-hidden="true" /> : <Plus size={14} strokeWidth={2.5} aria-hidden="true" />}
                    </span>
                  </span>
                  <span className="text-base font-semibold">{orang}</span>
                  <span className="tabular text-small whitespace-nowrap">{rupiah > 0 ? formatRupiah(rupiah) : bagiBiaya.tidakIkut}</span>
                </button>
              </li>
            );
          })}
        </ul>
        <p className="px-4 pt-4 pb-5 text-center text-small font-semibold text-awan">{bagiBiaya.petunjuk}</p>
      </div>
    </div>
  );
}
