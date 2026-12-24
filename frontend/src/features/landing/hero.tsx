"use client";

import { ChevronDown } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui";
import { cn } from "@/lib/cn";

import { hero, tempatHero, type TempatHero } from "./content";
import { MistLayer, MountainLayer, type SceneId } from "./mountains";
import { majuHero, useProgresGulir } from "./use-progres-gulir";

/**
 * Hero, layered back to front exactly as docs/DESIGN.md section 6 lists:
 *
 *   1 dawn sky            4 near ridge, crops the bottom of the letters
 *   2 far mountains+mist  5 grass and trees in front
 *   3 giant place name    6 text and buttons
 *
 * The giant name sits at z-index 20 and the near ridge at z-index 30, which is
 * what makes the name read as standing behind the mountain rather than on top
 * of it.
 *
 * The three numbers below live in globals.css under `hero-geom`, as multiples
 * of --text-hero, the name's own font size, rather than as percentages of the
 * viewport. That is what keeps the crop at the same share of the letter height
 * on a phone and on a desktop: anchoring either one to vh would make the
 * overlap drift with the window and blow section 6's 20% cap at some sizes.
 *
 *   --nama-bawah  name's bottom edge, above the hero's bottom
 *   --punggung    near ridge height, so its box top clears the baseline
 *   --rumput      foreground band height
 *
 * They are not guesses: scripts/check-hero.mjs measures the real crop against
 * the real font metrics at five widths and fails over 20%.
 */
const NAMA_BAWAH = "var(--nama-bawah)";
const PUNGGUNG = "var(--punggung)";
const RUMPUT = "var(--rumput)";

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const [tempat, setTempat] = useState<TempatHero>(tempatHero[0]);

  // Writes --maju, 0..1, on the section. Every layer below reads it through
  // the `lapis` class, so the parallax costs one style recalculation per frame
  // and no React render at all. Section 5: transform and opacity only, and
  // nothing hijacks the scroll.
  //
  // prefers-reduced-motion is handled in globals.css, which pins --maju to 0.
  useProgresGulir(ref, majuHero);

  // Section 6: "Muat gambar pilihan lain setelah halaman selesai dimuat."
  // Until the load event only the visible photo is in the markup; the other
  // two mount afterwards so they are decoded and ready to cross-fade on the
  // first click, without competing with the first paint for bandwidth.
  const [sisanya, setSisanya] = useState(false);
  useEffect(() => {
    if (document.readyState === "complete") {
      // Already loaded, e.g. on a client-side navigation back to this page.
      // A frame's delay keeps this out of the render pass.
      const id = requestAnimationFrame(() => setSisanya(true));
      return () => cancelAnimationFrame(id);
    }
    const onLoad = () => setSisanya(true);
    window.addEventListener("load", onLoad, { once: true });
    return () => window.removeEventListener("load", onLoad);
  }, []);

  return (
    <section
      ref={ref}
      aria-labelledby="hero-judul"
      className="hero-geom relative isolate flex h-[100svh] min-h-[600px] flex-col overflow-hidden bg-malam"
    >
      {/* 1 - the place itself. One photograph stands in for what section 6
          lists as two layers, the sky and the far mountains, because that is
          what a photograph of a place already contains.

          All three are in the markup at once and cross-faded with opacity, not
          swapped: a swap would decode the new file on click and flash the
          background. The two that are not showing have no `priority`, so they
          arrive after the page is loaded, which is what section 6 asks for.

          --geser is how far the layer travels over the whole hero, as a share
          of its own height. Back layers travel least; that reads as depth. */}
      <div
        aria-hidden="true"
        data-hero-lapis=""
        style={{ "--geser": "18%" } as React.CSSProperties}
        className="lapis absolute inset-0 -z-10 bg-malam"
      >
        {tempatHero.map((pilihan, i) => {
          const tampil = pilihan.id === tempat.id;
          // Before the load event, only what is on screen. Clicking another
          // place before then still works: it becomes the shown one and
          // mounts straight away.
          if (!tampil && !sisanya) return null;
          return (
          <Image
            key={pilihan.id}
            src={pilihan.foto}
            alt=""
            fill
            // One photo always covers the whole viewport, so there is no width
            // at which a smaller source would do.
            sizes="100vw"
            priority={i === 0}
            quality={72}
            className={cn(
              "object-cover transition-opacity duration-500 ease-[var(--ease-masuk)]",
              tampil ? "opacity-100" : "opacity-0",
            )}
          />
          );
        })}
      </div>

      {/* 2 - the scrim, and the mist over it.
          The photographs run from a dark blue sea to a near-white morning sky,
          and awan text has to hold 4.5:1 over all of them. The tea plantation
          is what sets these numbers: its sky is bright enough that the scrim
          has to reach about 76% opacity where the paragraph sits, and anything
          gentler fails. So it is concentrated instead of spread: the top third
          carries almost all of it and the gradient is gone by 58%, leaving the
          half of the frame with the giant name and the ridge in it untouched.

          The second, angled gradient only adds to the left, where the text is,
          so the top right corner of the picture keeps more of its light.

          scripts/check-hero.mjs samples the rendered pixels behind the text
          for each of the three photos and fails below AA, so these are
          measured numbers rather than a judgement by eye. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(180deg,color-mix(in_oklab,var(--color-malam)_88%,transparent)_0%,color-mix(in_oklab,var(--color-malam)_76%,transparent)_34%,color-mix(in_oklab,var(--color-malam)_24%,transparent)_48%,transparent_58%),linear-gradient(100deg,color-mix(in_oklab,var(--color-malam)_30%,transparent)_0%,transparent_62%)]"
      />

      {/* Section 6 asks for three layers on a phone rather than six. The three
          that stay are the photo, the name and the near ridge, because the
          ridge cropping the letters is the whole idea of the hero; the mist
          and the grass are depth on top of that and come back from 640px up.
          Done in CSS, not by rendering a different tree, so the server and the
          client always agree on the markup. */}
      <div
        aria-hidden="true"
        data-hero-lapis=""
        style={{ "--geser": "32%" } as React.CSSProperties}
        className="lapis pointer-events-none absolute inset-x-0 bottom-0 z-10 hidden h-[62%] sm:block"
      >
        <MistLayer className="absolute inset-x-0 bottom-0 h-full" />
      </div>

      {/* 3 - the giant place name, behind the near ridge */}
      <div
        aria-hidden="true"
        data-hero-lapis=""
        style={{ bottom: NAMA_BAWAH, "--geser": "52%" } as React.CSSProperties}
        className="lapis pointer-events-none absolute inset-x-0 z-20 flex justify-center px-2"
      >
        {/* The marker goes on the element that actually carries text-hero, so
            scripts/check-hero.mjs reads the real font size, not the 16px it
            would get from the positioned wrapper. */}
        <span
          data-hero-nama=""
          className="text-hero block text-center font-display font-extrabold text-kabut/90 select-none"
        >
          {/* Long names break onto two lines on a phone (section 6). */}
          {tempat.barisHp.map((baris, i) => (
            <span key={baris} className={cn("block", i > 0 && "-mt-[0.1em]")}>
              {baris}
            </span>
          ))}
        </span>
      </div>

      {/* 4 - near ridge. Its box top clears the name's baseline, so the ridge
          line crosses the feet of the letters and nothing else. */}
      <div
        aria-hidden="true"
        data-hero-punggung=""
        data-hero-lapis=""
        style={{ height: PUNGGUNG, "--geser": "12%" } as React.CSSProperties}
        className="lapis pointer-events-none absolute inset-x-0 bottom-0 z-30"
      >
        <MountainLayer
          scene={tempat.id as SceneId}
          depth="dekat"
          className="size-full"
        />
      </div>

      {/* 5 - grass and trees in front. Hidden on a phone, see layer 2. */}
      <div
        aria-hidden="true"
        data-hero-lapis=""
        style={{ height: RUMPUT, "--geser": "-6%" } as React.CSSProperties}
        // Negative: the nearest layer drifts the other way, which is what
        // makes it feel closest to the reader.
        className="lapis pointer-events-none absolute inset-x-0 bottom-0 z-40 hidden sm:block"
      >
        <MountainLayer
          scene={tempat.id as SceneId}
          depth="depan"
          className="size-full"
        />
      </div>

      {/* 6 - text and buttons */}
      <div
        data-hero-teks=""
        // Sits in the upper part of the hero, not centred: the giant name
        // needs the lower half, and the two must never overlap.
        className="pudar-gulir relative z-50 mx-auto flex w-full max-w-6xl flex-col px-4 pt-24 sm:px-6 sm:pt-28"
      >
        <p className="tabular text-small font-semibold tracking-[0.2em] text-matahari">
          {hero.jam}
        </p>

        <h1
          id="hero-judul"
          className="text-h1 mt-3 max-w-[18ch] text-balance text-awan"
        >
          {hero.judul}
        </h1>

        <p className="prosa mt-5 text-base text-kabut">{hero.subteks}</p>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <Button variant="utama" size="besar">
            {hero.tombolUtama}
          </Button>
          <a
            href="#pilih-tempat"
            // Semi-opaque malam behind it: a plain outline over a sky that
            // runs from deep blue to matahari cannot hold contrast all the way
            // down the gradient.
            className="inline-flex min-h-14 items-center justify-center gap-2 rounded-button border border-kabut/30 bg-malam/40 px-7 font-semibold text-awan backdrop-blur-[2px] transition-colors duration-150 hover:bg-malam/60"
          >
            {hero.tombolKedua}
            <ChevronDown size={18} strokeWidth={1.75} aria-hidden="true" />
          </a>
        </div>
      </div>

      {/* Place picker. Never switches on its own (section 6). */}
      <div
        data-hero-pemilih=""
        className="absolute right-4 bottom-6 z-50 sm:right-6 sm:bottom-8"
      >
        <fieldset className="flex flex-col items-end gap-2">
          <legend className="sr-only">{hero.labelPemilih}</legend>
          <div className="flex flex-wrap justify-end gap-2">
            {tempatHero.map((pilihan) => {
              const aktif = pilihan.id === tempat.id;
              return (
                <button
                  key={pilihan.id}
                  type="button"
                  onClick={() => setTempat(pilihan)}
                  aria-pressed={aktif}
                  className={cn(
                    "min-h-11 rounded-button px-4 text-small font-semibold transition-colors duration-150",
                    aktif
                      ? "bg-matahari text-tinta"
                      : "bg-malam/50 text-kabut hover:bg-malam/70",
                  )}
                >
                  {pilihan.nama}
                </button>
              );
            })}
          </div>
          <p className="text-small text-kabut/70">{tempat.daerah}</p>
        </fieldset>
      </div>
    </section>
  );
}
