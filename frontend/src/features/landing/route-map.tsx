"use client";

import { ExternalLink } from "lucide-react";
import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";

import type { Tempat } from "@/features/jelajah/tempat";
import { cn } from "@/lib/cn";

import { LISENSI, type Lisensi, susunRute, type TempatPeta } from "./content";
import { LEBAR, TINGGI, proyeksi } from "./peta";
import { PlacePhoto } from "./place-photo";
import { majuRute, useProgresGulir } from "./use-progres-gulir";

/**
 * The 11.30 section: a day's itinerary beside a map of the island it is on
 * (docs/DESIGN.md section 6).
 *
 * There are two maps in one frame. First the real Nusa Penida, drawn from
 * OpenStreetMap data into a static image by scripts/buat-peta.mjs. Then, once a
 * visitor stops here, a real map that can be dragged across the country covers
 * it (peta-rute.tsx). Its library is larger than the rest of this page, so
 * nobody who only scrolls past downloads it, and the drawn map stays for
 * devices that cannot run it.
 *
 * The line draws itself as the section scrolls and lights the matching row as
 * it reaches each pin. Picking a pin selects its row, and the other way round.
 */

const PetaRute = lazy(() => import("./peta-rute"));

/** How long the map has to stay in view before the real one is fetched. */
const DIAM_MS = 700;

const RUTE_ITEM = susunRute.item.map((t) => ({ ...t, ...proyeksi(t.lat, t.lng) }));
const LAINNYA = susunRute.lainnya.map((t) => ({ ...t, ...proyeksi(t.lat, t.lng) }));
const SEMUA: readonly TempatPeta[] = [...RUTE_ITEM, ...LAINNYA, ...susunRute.tujuan];

const RUTE = `M ${RUTE_ITEM.map((t) => `${t.x.toFixed(1)} ${t.y.toFixed(1)}`).join(" L ")}`;

/** Where along the stroke each stop sits, as a share of its length. */
const PIN_DI = (() => {
  const jarak = RUTE_ITEM.map((t, i) =>
    i === 0 ? 0 : Math.hypot(t.x - RUTE_ITEM[i - 1]!.x, t.y - RUTE_ITEM[i - 1]!.y),
  );
  const total = jarak.reduce((a, b) => a + b, 0);
  let sejauh = 0;
  return jarak.map((j) => (sejauh += j) / total);
})();

const posisi = (t: { x: number; y: number }) => ({
  left: `${(t.x / LEBAR) * 100}%`,
  top: `${(t.y / TINGGI) * 100}%`,
});

/** True once the element has been in view for a moment. */
function useBerhentiDi(ref: React.RefObject<HTMLElement | null>): boolean {
  const [sudah, setSudah] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || sudah) return;
    let t = 0;
    const amati = new IntersectionObserver(
      ([e]) => {
        window.clearTimeout(t);
        if (e!.isIntersecting) t = window.setTimeout(() => setSudah(true), DIAM_MS);
      },
      { threshold: 0.3 },
    );
    amati.observe(el);
    return () => {
      window.clearTimeout(t);
      amati.disconnect();
    };
  }, [ref, sudah]);
  return sudah;
}

export function RouteMap({ tempat }: { tempat: readonly Tempat[] }) {
  const ref = useRef<HTMLDivElement>(null);
  // How many pins the line has reached. The stroke itself is drawn straight
  // from --gambar in CSS and never touches React.
  const [sampai, setSampai] = useState(0);
  const [pilihan, setPilihan] = useState<string>(RUTE_ITEM[0]!.nama);
  const terpilih = useMemo<TempatPeta>(() => {
    const t = tempat.find((j) => j.nama === pilihan);
    return SEMUA.find((s) => s.nama === pilihan) ?? (t ? { ...t, catatan: t.cerita } : SEMUA[0]!);
  }, [pilihan, tempat]);

  const bingkai = useRef<HTMLDivElement>(null);
  const muatPeta = useBerhentiDi(bingkai);
  const [petaSiap, setPetaSiap] = useState(false);
  const onSiap = useCallback(() => setPetaSiap(true), []);

  // A small lead on each pin, so it lights up as the stroke arrives rather
  // than just after it. This keeps reporting real scroll position even under
  // reduced motion, since the stylesheet cannot reach it; `aktifSampai` below
  // reconciles the list with the drawn stroke.
  useProgresGulir(
    ref,
    majuRute,
    (maju) => {
      setSampai(PIN_DI.filter((p) => maju >= p - 0.02).length);
    },
    // --gambar, not --maju: reduced motion pins this one to 1, the finished
    // line, where pinning --maju to 0 would hide the route entirely.
    "--gambar",
  );

  // With reduced motion the stroke is drawn in full from the start, so every
  // pin has been reached and the list must agree. Read in an effect: it starts
  // false, matching the server, and corrects itself on mount.
  const [diam, setDiam] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const baca = () => setDiam(mq.matches);
    baca();
    mq.addEventListener("change", baca);
    return () => mq.removeEventListener("change", baca);
  }, []);

  const aktifSampai = diam ? RUTE_ITEM.length : sampai;

  return (
    // One solid sheet: a photograph runs behind it, and no text may sit on that.
    <div
      ref={ref}
      className="grid gap-6 rounded-card bg-awan p-4 shadow-[0_24px_48px_-24px_rgb(16_35_31_/_0.45)] sm:p-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]"
    >
      <div>
        <p className="text-base font-semibold text-tinta">{susunRute.hari}</p>
        <p className="text-small text-batu">{susunRute.pulau}</p>
        <ol className="mt-4 flex flex-col gap-3">
          {RUTE_ITEM.map((item, i) => (
            <li key={item.nama}>
              <button
                type="button"
                onClick={() => setPilihan(item.nama)}
                aria-pressed={item.nama === pilihan}
                className={cn(
                  "flex w-full items-center gap-4 rounded-card border p-3 text-left transition-colors duration-200",
                  i < aktifSampai ? "bg-langit-siang/50" : "bg-kabut/50",
                  item.nama === pilihan
                    ? "border-laut"
                    : "border-batu/15 hover:border-laut/50",
                )}
              >
                {item.foto ? (
                  // Empty alt: the name is right beside it, and the large copy
                  // under the map carries the description.
                  <PlacePhoto
                    src={item.foto.src}
                    alt=""
                    sizes="72px"
                    className="aspect-square w-18 shrink-0 rounded-button"
                  />
                ) : null}
                <span
                  className={cn(
                    "tabular shrink-0 text-small leading-6 font-semibold transition-colors duration-200",
                    i < aktifSampai ? "text-laut" : "text-batu",
                  )}
                >
                  {item.jam}
                </span>
                <span className="flex flex-col gap-0.5">
                  <span className="text-base font-semibold text-tinta">{item.nama}</span>
                  <span className="text-small text-batu">{item.catatan}</span>
                </span>
              </button>
            </li>
          ))}
        </ol>

        <p className="mt-6 text-small font-semibold text-tinta">{susunRute.judulLainnya}</p>
        <ul className="mt-2 flex flex-wrap gap-2">
          {LAINNYA.map((t) => (
            <li key={t.nama}>
              <button
                type="button"
                onClick={() => setPilihan(t.nama)}
                aria-pressed={t.nama === pilihan}
                className={cn(
                  "min-h-11 rounded-button border px-3 text-small font-semibold transition-colors duration-150",
                  t.nama === pilihan
                    ? "border-laut bg-laut text-awan"
                    : "border-batu/25 text-tinta hover:bg-tinta/5",
                )}
              >
                {t.nama}
              </button>
            </li>
          ))}
        </ul>
      </div>

      {/* Section 6, small screens: map on top, list underneath. */}
      <div className="order-first lg:order-none">
        <div
          ref={bingkai}
          className="relative overflow-hidden rounded-card bg-toska"
          style={{ aspectRatio: `${LEBAR} / ${TINGGI}` }}
        >
          {/* A plain img: next/image has nothing to optimise in an SVG. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/peta/nusa-penida.svg"
            alt={`Peta ${susunRute.pulau} dengan pantai dan jalannya.`}
            width={LEBAR}
            height={TINGGI}
            loading="lazy"
            decoding="async"
            className="absolute inset-0 size-full"
          />

          <svg
            viewBox={`0 0 ${LEBAR} ${TINGGI}`}
            aria-hidden="true"
            className="absolute inset-0 size-full"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {/* The dashed copy underneath is the path not yet walked. */}
            <path d={RUTE} stroke="var(--color-tinta)" strokeOpacity="0.45" strokeWidth="3" strokeDasharray="2 8" />
            <path
              // Read by scripts/check-gerak.mjs, which checks the stroke is
              // already drawn when prefers-reduced-motion is on.
              data-rute-garis=""
              d={RUTE}
              stroke="var(--color-rimba)"
              strokeWidth="5"
              // pathLength normalises the stroke to 1 unit, so the dash numbers
              // do not have to know how long the line actually is.
              pathLength={1}
              strokeDasharray={1}
              // The * 1px matters: stroke-dashoffset is a length, and a bare
              // calc() with no unit is invalid and hides the whole stroke.
              style={{ strokeDashoffset: "calc((1 - var(--gambar)) * 1px)" }}
            />
          </svg>

          {/* Gone once the real map brings its own pins. */}
          {petaSiap ? null : LAINNYA.map((t) => {
            const aktif = t.nama === pilihan;
            return (
              <button
                key={t.nama}
                type="button"
                onClick={() => setPilihan(t.nama)}
                aria-pressed={aktif}
                aria-label={t.nama}
                style={posisi(t)}
                className="absolute grid size-11 -translate-1/2 place-items-center"
              >
                <span
                  className={cn(
                    "rounded-full border-2 border-awan bg-laut transition-transform duration-200",
                    aktif ? "size-5" : "size-3.5",
                  )}
                />
                <span
                  className={cn(
                    "absolute hidden rounded-full px-2 text-small font-semibold whitespace-nowrap sm:block",
                    t.labelDiAtas ? "bottom-9" : "top-9",
                    // Near an edge the label hangs inward, or the map crops it.
                    t.x < 80 && "left-0",
                    t.x > LEBAR - 80 && "right-0",
                    aktif ? "bg-laut text-awan" : "bg-awan/85 text-tinta",
                  )}
                >
                  {t.nama}
                </span>
              </button>
            );
          })}

          {petaSiap ? null : RUTE_ITEM.map((t, i) => {
            const aktif = t.nama === pilihan;
            return (
              <button
                key={t.nama}
                type="button"
                onClick={() => setPilihan(t.nama)}
                aria-pressed={aktif}
                aria-label={`${i + 1}. ${t.nama}`}
                style={posisi(t)}
                className={cn(
                  // Smaller than 44px on purpose: the real places are this
                  // close together. The rows in the list are the full-size way
                  // to pick the same three.
                  "tabular absolute grid size-7 -translate-1/2 place-items-center rounded-full border-2 text-small font-bold transition-colors duration-200 sm:size-9",
                  i < aktifSampai
                    ? "border-rimba bg-matahari text-tinta"
                    : "border-rimba/50 bg-awan text-tinta",
                  aktif && "z-10 ring-4 ring-awan",
                )}
              >
                {i + 1}
              </button>
            );
          })}

          {muatPeta ? (
            <Suspense fallback={null}>
              <PetaRute
                rute={RUTE_ITEM}
                lainnya={LAINNYA}
                tujuan={susunRute.tujuan}
                tempat={tempat}
                sampai={aktifSampai}
                pilihan={terpilih}
                onPilih={setPilihan}
                onSiap={onSiap}
              />
            </Suspense>
          ) : null}
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] sm:items-center">
          <div className="relative">
            <PlacePhoto
              // Remounted per place, so the previous picture never lingers
              // under the next name while the new one loads.
              key={terpilih.nama}
              src={terpilih.foto?.src}
              alt={terpilih.foto?.alt}
              sizes="(min-width: 1024px) 310px, (min-width: 640px) 45vw, 90vw"
              className="rounded-button"
            />
            {terpilih.foto ? null : (
              <p className="absolute inset-0 grid place-items-center p-4 text-center text-small font-semibold text-awan">
                Fotonya bisa dilihat di Google Maps
              </p>
            )}
          </div>

          <div className="flex flex-col items-start gap-3">
            <p aria-live="polite" className="flex flex-col">
              <span className="text-h3 font-semibold text-tinta">{terpilih.nama}</span>
              <span className="text-base text-batu">{terpilih.catatan}</span>
            </p>
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(terpilih.maps)}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-11 items-center gap-2 rounded-button border border-laut/50 px-4 text-small font-semibold text-laut transition-colors duration-150 hover:bg-langit-siang"
            >
              Buka di Google Maps
              <ExternalLink size={16} strokeWidth={1.75} aria-hidden="true" />
            </a>
            {/* Author, source and licence: what Creative Commons asks for. */}
            {terpilih.foto?.oleh ? (
              <p className="text-small text-batu">
                Foto:{" "}
                <a
                  href={terpilih.foto.sumber}
                  target="_blank"
                  rel="noreferrer"
                  className="underline hover:text-tinta"
                >
                  {terpilih.foto.oleh}
                </a>
                ,{" "}
                <a
                  href={terpilih.foto.lisensiUrl ?? LISENSI[terpilih.foto.lisensi as Lisensi]}
                  target="_blank"
                  rel="noreferrer"
                  className="underline hover:text-tinta"
                >
                  {terpilih.foto.lisensi}
                </a>
              </p>
            ) : null}
          </div>
        </div>

        {/* The credit is a condition of the OpenStreetMap licence. */}
        <p className="mt-3 text-small text-batu">
          Garisnya urutan kunjungan, bukan rute jalan. Data peta ©{" "}
          <a
            href="https://www.openstreetmap.org/copyright"
            target="_blank"
            rel="noreferrer"
            className="underline hover:text-tinta"
          >
            kontributor OpenStreetMap
          </a>
          .
        </p>
      </div>
    </div>
  );
}
