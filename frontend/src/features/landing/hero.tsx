"use client";

import { ChevronDown } from "lucide-react";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";

import { buttonClass } from "@/components/ui";
import { cn } from "@/lib/cn";

import { hero } from "./content";
import { Burung, Kabut } from "./hero-hidup";
import { miringkan, tegakkan } from "./miring";
import { GarisPunggung, maskPunggung } from "./mountains";
import { PemilihTempat } from "./pemilih-tempat";
import type { TempatHero } from "./tempat-hero";
import { majuHero, useProgresGulir } from "./use-progres-gulir";
import { TombolMulai } from "./tombol-mulai";

/**
 * Hero, layered back to front as docs/DESIGN.md section 6 lists:
 *
 *   1 the photograph      3 giant place name
 *   2 scrim behind text   4 the same photograph again, cut along a ridge line
 *                         5 text and buttons
 *
 * Layer 4 is what makes the name stand *in* the landscape: the front copy
 * lines up with the back one pixel for pixel, so the letters sink into the
 * real hillside and there is no drawn shape in front of the picture.
 *
 * The numbers below live in globals.css under `hero-geom`, as multiples of
 * --text-hero, the name's own font size, rather than as percentages of the
 * viewport. That keeps the crop at the same share of the letter height on a
 * phone and on a desktop.
 *
 *   --nama-bawah  name's bottom edge, above the hero's bottom
 *   --punggung    ridge height, so its box top clears the baseline
 *
 * They are not guesses: scripts/check-hero.mjs measures the real crop against
 * the real font metrics at five widths and fails over 20%.
 */
const NAMA_BAWAH = "var(--nama-bawah)";
const PUNGGUNG = "var(--punggung)";

/** Both photo layers must travel together or the seam between them shows. */
const GESER_FOTO = "18%";

export function Hero({
  daftar,
  awal,
}: {
  daftar: readonly TempatHero[];
  /** Index of the place that opens the page. */
  awal: number;
}) {
  const ref = useRef<HTMLElement>(null);
  /** What is on screen. */
  const [tempat, setTempat] = useState(daftar[awal]);
  /** What was picked last. It becomes `tempat` once its photo is there. */
  const [dituju, setDituju] = useState(tempat);
  /** Photos in the markup. Only ever grows, so none is decoded twice. */
  const [pasang, setPasang] = useState<readonly string[]>([tempat.id]);
  /** Photos that finished downloading. */
  const siap = useRef(new Set([tempat.id]));

  const pasangkan = useCallback(
    (...baru: TempatHero[]) =>
      setPasang((lama) => {
        const kurang = baru.map((t) => t.id).filter((id) => !lama.includes(id));
        return kurang.length > 0 ? [...lama, ...kurang] : lama;
      }),
    [],
  );

  const pilih = (t: TempatHero) => {
    setDituju(t);
    pasangkan(t);
    // Name and photo change together. Without this wait a slow connection
    // would show the new name over an empty background.
    if (siap.current.has(t.id)) setTempat(t);
  };

  const selesai = (t: TempatHero) => {
    siap.current.add(t.id);
    if (t === dituju) setTempat(t);
  };

  // Writes --maju, 0..1, on the section. Every layer below reads it through
  // the `lapis` class, so the parallax costs one style recalculation per frame
  // and no React render at all. Section 5: transform and opacity only, and
  // nothing hijacks the scroll.
  //
  // prefers-reduced-motion is handled in globals.css, which pins --maju to 0.
  useProgresGulir(ref, majuHero);

  // Section 6: after the page has loaded, fetch only the two neighbours of the
  // current place. The arrows then answer at once, and a visitor who never
  // touches the picker does not pay for every photo in the list.
  useEffect(() => {
    const ke = daftar.indexOf(dituju);
    const tetangga = () =>
      pasangkan(daftar[(ke + 1) % daftar.length], daftar.at(ke - 1) ?? daftar[0]);
    if (document.readyState === "complete") {
      // A moment's delay lets the picked photo go first.
      const id = setTimeout(tetangga, 400);
      return () => clearTimeout(id);
    }
    window.addEventListener("load", tetangga, { once: true });
    return () => window.removeEventListener("load", tetangga);
  }, [daftar, dituju, pasangkan]);

  const foto = daftar.filter((t) => pasang.includes(t.id));

  return (
    <section
      ref={ref}
      aria-labelledby="hero-judul"
      onPointerMove={miringkan}
      onPointerLeave={tegakkan}
      className={cn(
        "hero-geom relative isolate flex h-[100svh] min-h-[600px] flex-col overflow-hidden bg-malam",
        tempat.barisHp.length > 1 && "nama-panjang",
      )}
    >
      {/* 1 - the place itself. Photos are cross-faded with opacity rather
          than swapped, because a swap would decode the new file on click and
          flash the background. */}
      <div
        aria-hidden="true"
        data-hero-lapis=""
        style={{ "--geser": GESER_FOTO } as React.CSSProperties}
        className="lapis absolute inset-0 -z-10"
      >
        <FotoHero foto={foto} aktif={tempat} utama={daftar[awal]} onSiap={selesai} />
      </div>

      {/* 2 - the scrim, multiplied over the photo. Multiplying can only darken,
          so where this is at full strength nothing behind the text is lighter
          than langit-hero itself, whatever the photograph does. It is gone by
          62%, which leaves the lower half of the picture untouched.
          scripts/check-hero.mjs samples the rendered pixels for every place. */}
      {/* First the hue alone: blue multiplied over a yellow sunrise is green. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(180deg,var(--color-langit-hero)_0%,var(--color-langit-hero)_24%,transparent_46%)] opacity-70 mix-blend-color"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(180deg,var(--color-langit-hero)_0%,var(--color-langit-hero)_36%,transparent_62%)] mix-blend-multiply"
      />

      <Burung />

      {/* 3 - the giant place name, behind the ridge */}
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
          data-hero-nama={tempat.id}
          // Remounted per place, so its letters stand up again.
          key={tempat.id}
          className="nama-hero text-hero block text-center font-display font-extrabold whitespace-nowrap text-awan select-none"
        >
          {/* Long names break onto two lines on a phone (section 6). */}
          {tempat.barisHp.map((baris, i) => (
            <span key={baris} className={cn("block sm:inline", i > 0 && "-mt-[0.1em]")}>
              {i > 0 ? " " : null}
              {[...baris].map((huruf, j) => (
                <span key={j} className="huruf" style={{ "--i": i * 4 + j } as React.CSSProperties}>
                  {huruf}
                </span>
              ))}
            </span>
          ))}
        </span>
      </div>

      {/* 4 - the photograph again, cut along the ridge so it covers the feet of
          the letters and nothing else. Same box and same travel as layer 1. */}
      <div
        aria-hidden="true"
        data-hero-lapis=""
        style={
          {
            "--geser": GESER_FOTO,
            maskImage: maskPunggung(tempat.lanskap),
            maskSize: `100% ${PUNGGUNG}`,
            maskPosition: "bottom",
            maskRepeat: "no-repeat",
          } as React.CSSProperties
        }
        className="lapis pointer-events-none absolute inset-0 z-30"
      >
        <FotoHero foto={foto} aktif={tempat} />
        {/* The same outline the mask uses, unpainted, for check-hero.mjs to
            measure: a mask has no geometry the DOM can report. */}
        <div
          data-hero-punggung=""
          style={{ height: PUNGGUNG }}
          className="absolute inset-x-0 bottom-0"
        >
          <GarisPunggung scene={tempat.lanskap} className="size-full" />
        </div>
      </div>

      {/* Mist over the seam, so the letters stand in it. */}
      <Kabut />

      {/* 5 - text and buttons */}
      <div
        data-hero-teks=""
        // Sits in the upper part of the hero, not centred: the giant name
        // needs the lower half, and the two must never overlap.
        className="teks-hero pudar-gulir relative z-50 mx-auto flex w-full max-w-6xl flex-col px-4 pt-24 sm:px-6 sm:pt-28 lg:max-w-[82rem] lg:px-20"
      >
        <p className="tabular text-small font-semibold tracking-[0.2em] text-awan">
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
          <TombolMulai label={hero.tombolUtama} className={buttonClass({ variant: "utama", size: "besar" })} />
          <a
            href="#jelajah"
            // Semi-opaque behind it: the scrim is already fading at this
            // height, so an outline alone would lose its contrast.
            className="inline-flex min-h-14 items-center justify-center gap-2 rounded-button border border-awan/40 bg-langit-hero px-7 font-semibold text-awan transition-colors duration-150 hover:bg-rimba"
          >
            {hero.tombolKedua}
            <ChevronDown size={18} strokeWidth={1.75} aria-hidden="true" />
          </a>
        </div>
      </div>

      <PemilihTempat daftar={daftar} dituju={dituju} tampil={tempat} onPilih={pilih} onLirik={pasangkan} />
    </section>
  );
}

/**
 * The stack of place photos, used once behind the name and once in front.
 * Both copies request the same URL, so the second costs no extra download.
 */
function FotoHero({
  foto,
  aktif,
  utama,
  onSiap,
}: {
  foto: readonly TempatHero[];
  aktif: TempatHero;
  /** The photo of the first paint. Only the back copy preloads it. */
  utama?: TempatHero;
  onSiap?: (t: TempatHero) => void;
}) {
  // The camera: both copies move inside their box, never the box itself, so
  // the ridge the front one is cut along stays where check-hero.mjs measured it.
  return (
    <div className="kamera absolute inset-0">
      {foto.map((t) => (
        <Image
          key={t.id}
          src={t.foto}
          alt=""
          fill
          // Wider than the screen on a phone: a landscape photo filling a
          // portrait hero is cropped to a slice, and 100vw came out blurry.
          sizes="(max-width: 639px) 128vw, 100vw"
          priority={t === utama}
          loading={t === utama ? undefined : "eager"}
          quality={75}
          onLoad={onSiap && (() => onSiap(t))}
          // A photo that fails must not leave the picker stuck.
          onError={onSiap && (() => onSiap(t))}
          style={{ objectPosition: t.posisi }}
          className={cn(
            "object-cover transition-opacity duration-500 ease-[var(--ease-masuk)]",
            t === aktif ? "opacity-100" : "opacity-0",
          )}
        />
      ))}
    </div>
  );
}
