import Image from "next/image";
import { Fragment } from "react";

import { buttonClass } from "@/components/ui";

import { Jelajah } from "@/features/jelajah/jelajah";
import { SUASANA_PANORAMA } from "@/features/jelajah/suasana";
import { TEMPAT } from "@/features/jelajah/tempat";
import { DIBACA, ULASAN } from "@/features/jelajah/ulasan";
import { cn } from "@/lib/cn";

import { bagiBiaya, jelajah, LISENSI, penutup, pilihTempat, siapBerangkat, susunRute } from "./content";
import { IsiTas } from "./isi-tas";
import { Kemah } from "./kemah";
import { palingRamai, ratingTertinggi, urutPopuler } from "./peringkat";
import { PetaAwal } from "./peta-awal";
import { Section } from "./section";
import { SplitReceipt } from "./split-receipt";
import { TujuanLiburan } from "./tujuan-liburan";
import { VoteCards } from "./vote-cards";
import { TombolMulai } from "./tombol-mulai";

/*
 * The six timed sections.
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

/**
 * The places go in as props, so their text travels in the HTML instead of in the
 * JavaScript this page has a budget for.
 */
export function JelajahAlam() {
  return (
    <Section
      id={jelajah.id}
      jam={jelajah.jam}
      judul={jelajah.judul}
      isi={jelajah.isi}
      // Morning sky down to where the panorama takes over, then the bank it stands on.
      className="bg-[linear-gradient(180deg,var(--color-langit-fajar),var(--color-langit-siang)_26rem,var(--color-langit-fajar)_58rem)]"
      penuh
    >
      <Jelajah tempat={TEMPAT} alam={SUASANA_PANORAMA} />
    </Section>
  );
}

export function PilihTempat() {
  return (
    <Section
      id={pilihTempat.id}
      jam={pilihTempat.jam}
      judul={pilihTempat.judul}
      isi={pilihTempat.isi}
      // The sea runs into the next section, so there is no gap under it.
      className={cn(LANGIT.pilihTempat, "pb-0 sm:pb-0")}
      penuh
    >
      <VoteCards
        sumber={
          <>
            {pilihTempat.sumber} Foto:{" "}
            {pilihTempat.kartu.map((k, i) => (
              <Fragment key={k.nama}>
                {i ? "; " : null}
                <a href={k.sumber} target="_blank" rel="noreferrer" className="underline hover:text-tinta">
                  {k.oleh}
                </a>
                ,{" "}
                <a href={LISENSI[k.lisensi]} target="_blank" rel="noreferrer" className="underline hover:text-tinta">
                  {k.lisensi}
                </a>
              </Fragment>
            ))}
            .
          </>
        }
      />
    </Section>
  );
}

const POPULER = urutPopuler();

export function SusunRute() {
  return (
    <Section
      id={susunRute.id}
      jam={susunRute.jam}
      judul={susunRute.judul}
      isi={susunRute.isi}
      className={LANGIT.susunRute}
      latar={
        // The coast at noon. Anchored to the bottom and faded in at the top, so
        // it stays behind the sheet and clear of the heading. The place is not
        // confirmed (docs/CREDITS.md), so it is never named.
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 -z-10 h-[62%] overflow-clip mask-[linear-gradient(180deg,transparent,black_35%)]"
        >
          <Image src="/foto/lombok.jpg" alt="" fill sizes="(max-width: 639px) 128vw, 100vw" className="pemandangan object-cover" />
        </div>
      }
    >
      <TujuanLiburan
        daftar={POPULER}
        ramai={palingRamai()}
        rating={ratingTertinggi()}
        ulasan={ULASAN}
        sumber={{ ramai: susunRute.sumber.ramai(DIBACA, Object.keys(ULASAN).length), rating: susunRute.sumber.rating(DIBACA) }}
        petaAwal={<PetaAwal daftar={POPULER} />}
      />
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

export function SiapBerangkat() {
  return (
    <Section
      id={siapBerangkat.id}
      jam={siapBerangkat.jam}
      judul={siapBerangkat.judul}
      className={LANGIT.siapBerangkat}
    >
      <IsiTas />
    </Section>
  );
}

/**
 * Dusk turning into night: a sea of cloud under a volcano, fading in from the
 * evening sky above and out into malam below.
 *
 * It carries no text on purpose. The sky in it runs from bright yellow to near
 * black, and no text colour stays readable across all of that.
 */
export function PitaMalam() {
  return (
    <div
      // The timeline rail reads this element's midpoint to decide when to flip
      // to its night colours, so the id is load-bearing, not decorative.
      id="pita-malam"
      aria-hidden="true"
      className="relative h-[60svh] overflow-clip bg-langit-malam sm:h-[90svh]"
    >
      <Image src="/foto/dieng.jpg" alt="" fill sizes="(max-width: 639px) 128vw, 100vw" className="pemandangan object-cover" />
      <div className="absolute inset-0 bg-[linear-gradient(180deg,var(--color-langit-senja),transparent_28%,transparent_55%,var(--color-langit-malam))]" />
    </div>
  );
}

export function Penutup() {
  return (
    <Section
      id={penutup.id}
      jam={penutup.jam}
      judul={penutup.judul}
      gelap
      // Follows the picture straight away, so the line reads as its caption.
      // The room under the button belongs to the camp.
      className={cn(LANGIT.penutup, "pt-8 pb-[25rem] sm:pt-8 sm:pb-[30rem] [&_h2]:text-h1")}
      latar={<Kemah />}
    >
      {/* An anchor, not next/link: see the note in site-header.tsx. The whole
          landing page shares one 180 KB budget. */}
      <TombolMulai label={penutup.tombol} className={buttonClass({ variant: "utama", size: "besar" })} />
    </Section>
  );
}
