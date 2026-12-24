import { Check, Sparkles, Ticket } from "lucide-react";

import { Card, buttonClass } from "@/components/ui";

import { bagiBiaya, penutup, pilihTempat, siapBerangkat, susunRute } from "./content";
import { RouteMap } from "./route-map";
import { Section } from "./section";
import { SplitReceipt } from "./split-receipt";
import { VoteCards } from "./vote-cards";

/*
 * The five timed sections.
 *
 * Each one's background is a blend from the previous sky stop to its own, so
 * the page reads as one continuous day rather than five coloured blocks
 * (docs/DESIGN.md section 6). The stops and the text colours on them are
 * checked by scripts/check-langit.mjs, which samples contrast across every
 * blend and fails below AA.
 */

const LANGIT = {
  pilihTempat: "bg-[linear-gradient(180deg,var(--color-langit-fajar),var(--color-langit-pagi))]",
  susunRute: "bg-[linear-gradient(180deg,var(--color-langit-pagi),var(--color-langit-siang))]",
  bagiBiaya: "bg-[linear-gradient(180deg,var(--color-langit-siang),var(--color-langit-sore))]",
  siapBerangkat:
    "bg-[linear-gradient(180deg,var(--color-langit-sore),var(--color-langit-senja))]",
  penutup: "bg-langit-malam",
} as const;

export function PilihTempat() {
  return (
    <Section
      id={pilihTempat.id}
      jam={pilihTempat.jam}
      judul={pilihTempat.judul}
      isi={pilihTempat.isi}
      className={LANGIT.pilihTempat}
    >
      <VoteCards />
    </Section>
  );
}

export function SusunRute() {
  return (
    <Section
      id={susunRute.id}
      jam={susunRute.jam}
      judul={susunRute.judul}
      isi={susunRute.isi}
      className={LANGIT.susunRute}
    >
      <RouteMap />
    </Section>
  );
}

export function BagiBiaya() {
  return (
    <Section
      id={bagiBiaya.id}
      jam={bagiBiaya.jam}
      judul={bagiBiaya.judul}
      isi={bagiBiaya.isi}
      className={LANGIT.bagiBiaya}
    >
      <SplitReceipt />
    </Section>
  );
}

const IKON = [Ticket, Check, Sparkles];

export function SiapBerangkat() {
  return (
    <Section
      id={siapBerangkat.id}
      jam={siapBerangkat.jam}
      judul={siapBerangkat.judul}
      // This section's sky reaches full fajar, where batu body text is only
      // 2.76:1. It therefore has no body copy, its cards sit on awan, and its
      // clock is tinta rather than rimba.
      jamGelapDiAkhir
      className={LANGIT.siapBerangkat}
    >
      {/* Section 6 asks for the look of a bag tipped out on a cloth, not three
          identical cards, so the tiles are deliberately uneven. */}
      <div className="grid gap-4 sm:grid-cols-6">
        {siapBerangkat.isi.map((item, i) => {
          const Ikon = IKON[i]!;
          const lebar = ["sm:col-span-3", "sm:col-span-3", "sm:col-span-6"][i];
          return (
            <Card key={item.nama} className={`flex gap-4 p-6 ${lebar}`}>
              <Ikon
                size={24}
                strokeWidth={1.75}
                aria-hidden="true"
                className="mt-0.5 shrink-0 text-rimba"
              />
              <div className="flex flex-col gap-1">
                <h3 className="flex flex-wrap items-center gap-2 text-h3 font-bold text-tinta">
                  {item.nama}
                  {item.segera ? (
                    <span className="rounded-full bg-matahari px-2.5 py-0.5 text-small font-semibold text-tinta">
                      {siapBerangkat.labelSegera}
                    </span>
                  ) : null}
                </h3>
                <p className="prosa text-base text-batu">{item.keterangan}</p>
              </div>
            </Card>
          );
        })}
      </div>
    </Section>
  );
}

/**
 * The strip that carries the sky from dusk into night.
 *
 * It is empty on purpose. Across a fajar-to-malam blend, tinta bottoms out at
 * 1.00 and kabut at 2.08, so there is no text colour that stays readable the
 * whole way down. The fade gets its own space instead of happening behind
 * someone's paragraph.
 */
export function PitaMalam() {
  return (
    <div
      // The timeline rail reads this element's midpoint to decide when to flip
      // to its night colours, so the id is load-bearing, not decorative.
      id="pita-malam"
      aria-hidden="true"
      // Interpolated in oklab. Straight sRGB between fajar and malam passes
      // through a dead brown around the halfway mark; oklab keeps the dusk warm
      // the whole way down. No text sits here, so this does not move any of the
      // contrast numbers check-langit.mjs verifies.
      className="h-40 bg-[linear-gradient(180deg_in_oklab,var(--color-langit-senja),var(--color-langit-malam))] sm:h-56"
    />
  );
}

export function Penutup() {
  return (
    <Section
      id={penutup.id}
      jam={penutup.jam}
      judul={penutup.judul}
      gelap
      className={LANGIT.penutup}
    >
      {/* An anchor, not next/link: see the note in site-header.tsx. The whole
          landing page shares one 180 KB budget. */}
      <a href="/masuk" className={buttonClass({ variant: "utama", size: "besar" })}>
        {penutup.tombol}
      </a>
    </Section>
  );
}
