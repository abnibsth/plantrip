import { ArrowRight, Check, MapPin, Mountain, Plus, Ship } from "lucide-react";
import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

import { siapBerangkat } from "./content";

/**
 * The bag, packed (docs/DESIGN.md section 6): a boat ticket, a packing list and
 * a suggestion stick out of an open rucksack and straighten up when touched.
 *
 * All of it works without JavaScript, which this page has no room for: the list
 * and the suggestion are real checkboxes, and CSS reads their state.
 *
 * None of these features has shipped, so every one carries "Segera".
 */
export function IsiTas() {
  const [tiket, bawaan, usulan] = siapBerangkat.isi;

  return (
    <div className="relative mx-auto max-w-5xl">
      {/* The back of the bag. */}
      <div aria-hidden="true" className="absolute inset-x-[4%] bottom-8 h-60 rounded-card bg-[color-mix(in_oklab,var(--color-rimba)_70%,var(--color-malam))] lg:inset-x-0" />

      <ul className="relative grid gap-6 px-1 [perspective:1400px] sm:mx-auto sm:max-w-md lg:max-w-none lg:grid-cols-[1fr_1.05fr_1fr] lg:items-end lg:gap-0">
        <Benda
          item={tiket}
          className="bg-laut text-awan lg:-mr-3 lg:[--pose:rotateY(18deg)_rotateZ(-5deg)]"
        >
          <div aria-hidden="true" className="relative -mx-6 mt-5 h-20 overflow-hidden">
            <Ship size={44} strokeWidth={1.5} className="absolute bottom-6 left-[42%] animate-oleng text-awan" />
            <svg viewBox="0 0 800 40" preserveAspectRatio="none" className="absolute -left-[10%] bottom-0 h-9 w-[120%] animate-ombak">
              <path className="fill-toska" d="M0 14q25-14 50 0t50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0v26H0Z" />
            </svg>
          </div>
          {/* The tear line, with a bite out of each edge. */}
          <div className="relative -mx-6 border-t-2 border-dashed border-awan/60 px-6 pt-4 before:absolute before:-top-3 before:-left-3 before:size-6 before:rounded-full before:bg-langit-sore after:absolute after:-top-3 after:-right-3 after:size-6 after:rounded-full after:bg-langit-sore">
            <p className="text-small">{siapBerangkat.tiket.jenis}</p>
            <p className="mt-1 flex flex-wrap items-center gap-x-3 font-display text-h3 font-bold">
              {siapBerangkat.tiket.dari}
              <ArrowRight size={20} strokeWidth={1.75} role="img" aria-label="ke" />
              {siapBerangkat.tiket.ke}
            </p>
            <p className="tabular mt-1 text-small">{siapBerangkat.tiket.waktu}</p>
            <div
              aria-hidden="true"
              className="mt-4 h-10 bg-[repeating-linear-gradient(90deg,var(--color-awan)_0_2px,transparent_2px_5px,var(--color-awan)_5px_9px,transparent_9px_11px,var(--color-awan)_11px_12px,transparent_12px_17px)]"
            />
          </div>
        </Benda>

        <Benda item={bawaan} className="bg-awan text-tinta lg:z-10 lg:pb-32 lg:[--pose:translateZ(40px)]">
          <span aria-hidden="true" className="absolute -top-3 left-1/2 h-7 w-24 -translate-x-1/2 rounded-t-button rounded-b-input bg-batu" />
          <p className="mt-4 text-small text-batu">{siapBerangkat.petunjukBawaan}</p>
          <ul className="mt-1 flex flex-col">
            {siapBerangkat.bawaan.map((b) => (
              <li key={b.nama} className="border-b border-batu/15 last:border-0">
                <label className="flex min-h-11 cursor-pointer items-center gap-3 text-base">
                  <input type="checkbox" defaultChecked={b.beres} className="peer sr-only" />
                  <span
                    aria-hidden="true"
                    className="grid size-6 shrink-0 place-items-center rounded-input border border-batu/60 text-transparent outline-laut transition-colors duration-150 peer-checked:border-daun peer-checked:bg-daun peer-checked:text-awan peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2"
                  >
                    <Check size={16} strokeWidth={2.5} />
                  </span>
                  <span className="peer-checked:text-batu peer-checked:line-through">{b.nama}</span>
                </label>
              </li>
            ))}
          </ul>
          {/* Comes down once nothing is left to tick. */}
          <p
            aria-hidden="true"
            className="pointer-events-none absolute right-8 bottom-31 rotate-[-12deg] scale-125 rounded-input border-[3px] border-rimba bg-awan px-3 py-1 font-display text-h3 font-extrabold text-rimba opacity-0 transition-[scale,opacity] duration-300 ease-masuk group-[:not(:has(input:not(:checked)))]/benda:scale-100 group-[:not(:has(input:not(:checked)))]/benda:opacity-100 max-lg:bottom-3"
          >
            {siapBerangkat.stempel}
          </p>
        </Benda>

        <Benda
          item={usulan}
          className="bg-daun text-awan max-lg:pb-32 lg:pb-36 lg:-ml-3 lg:[--pose:rotateY(-18deg)_rotateZ(5deg)]"
        >
          {/* The west tip of Nusa Penida, north up: the two places are a short
              walk apart. A sketch, not to scale. */}
          <svg viewBox="0 0 280 130" aria-hidden="true" className="mt-5 w-full rounded-button bg-toska">
            <path className="fill-pucuk" d="M280 0H150c-14 10-6 22-24 30s-14 20-34 26-22 22-38 30 4 26-8 44h234Z" />
            <path className="fill-none stroke-awan/70" strokeWidth="5" d="M280 40c-40 0-60-10-90 6" />
            <path
              className="fill-none stroke-tinta transition-[stroke-dashoffset] duration-700 ease-masuk [stroke-dasharray:1] [stroke-dashoffset:1] group-has-checked/benda:[stroke-dashoffset:0]"
              pathLength={1}
              strokeWidth="5"
              strokeLinecap="round"
              d="M190 46c-30 14-60 14-86 42"
            />
            <path className="fill-none stroke-tinta" strokeWidth="3" strokeDasharray="1 8" strokeLinecap="round" d="M190 46c-30 14-60 14-86 42" />
            <circle cx="190" cy="46" r="9" className="fill-laut stroke-awan" strokeWidth="4" />
            <circle cx="104" cy="88" r="11" className="fill-awan stroke-rimba transition-colors duration-300 group-has-checked/benda:fill-matahari" strokeWidth="4" />
          </svg>
          <p className="mt-4 flex items-center gap-2 text-base font-semibold">
            <MapPin size={18} strokeWidth={1.75} aria-hidden="true" className="shrink-0" />
            {siapBerangkat.usulan.nama}
          </p>
          <p className="mt-1 text-small">{siapBerangkat.usulan.alasan}</p>
          <label className="mt-4 flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-button bg-awan px-4 text-base font-semibold text-tinta outline-awan transition-colors duration-150 hover:bg-kabut has-checked:bg-matahari has-focus-visible:outline-2 has-focus-visible:outline-offset-2">
            <input type="checkbox" className="peer sr-only" />
            <Plus size={18} strokeWidth={1.75} aria-hidden="true" className="peer-checked:hidden" />
            <Check size={18} strokeWidth={1.75} aria-hidden="true" className="hidden peer-checked:block" />
            {siapBerangkat.usulan.tombol}
          </label>
        </Benda>
      </ul>

      {/* The front of the bag, over the feet of everything in it. */}
      <div aria-hidden="true" className="pointer-events-none relative z-20 mx-[2%] -mt-24 h-44 rounded-t-card rounded-b-[4rem] border-t-[10px] border-daun bg-rimba shadow-[0_28px_40px_-24px_rgb(16_35_31_/_0.7)] sm:mx-[8%] sm:h-52 lg:mx-[-2.5%]">
        <div className="absolute inset-x-6 top-3 border-t-2 border-dashed border-tunas/50" />
        {["left-[14%]", "right-[14%]"].map((letak) => (
          <div key={letak} className={cn("absolute -top-2.5 bottom-0 w-5 bg-pasir sm:w-7", letak)}>
            <div className="absolute top-8 -right-1.5 -left-1.5 h-8 rounded-input border-4 border-batu bg-pasir" />
          </div>
        ))}
        <div className="absolute inset-x-[27%] top-9 bottom-6 rounded-card border-2 border-dashed border-tunas/50 bg-daun">
          <div className="mt-3 h-1.5 bg-[repeating-linear-gradient(90deg,var(--color-pasir)_0_4px,transparent_4px_7px)]" />
          <p className="mt-3 flex items-center justify-center gap-2 font-display text-h3 font-extrabold text-awan sm:mt-6">
            <Mountain size={22} strokeWidth={1.75} />
            <span className="max-sm:hidden">PlanTrip</span>
          </p>
        </div>
      </div>
    </div>
  );
}

function Benda({
  item,
  className,
  children,
}: {
  item: (typeof siapBerangkat.isi)[number];
  className?: string;
  children: ReactNode;
}) {
  return (
    <li
      data-benda
      className={cn(
        "benda group/benda relative rounded-card p-6 shadow-[0_16px_32px_-20px_rgb(16_35_31_/_0.5)] lg:pb-28",
        className,
      )}
    >
      <h3 className="flex flex-wrap items-center gap-2 text-h3 font-bold">
        {item.nama}
        {item.segera ? (
          <span className="rounded-full bg-matahari px-2.5 py-0.5 font-sans text-small font-semibold text-tinta">
            {siapBerangkat.labelSegera}
          </span>
        ) : null}
      </h3>
      <p className="mt-1 text-base">{item.keterangan}</p>
      {children}
    </li>
  );
}
