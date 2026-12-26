"use client";

import { ExternalLink, MapPin, Plus, Star } from "lucide-react";
import Image from "next/image";
import { lazy, type ReactNode, Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";

import { buttonClass } from "@/components/ui";
import { useAlamatSimpan } from "@/features/jelajah/alamat-simpan";
import type { Tempat } from "@/features/jelajah/tempat";
import type { Ulasan } from "@/features/jelajah/ulasan";
import { cn } from "@/lib/cn";

import { LISENSI, type Lisensi, susunRute, type TempatPeta } from "./content";
import type { Arah } from "./peta-tujuan";

/**
 * The 11.30 section: the whole country on one map, beside the places people
 * talk about most (docs/DESIGN.md section 6). A third list shows what a day
 * looks like once the places are picked.
 *
 * The first map is a picture made on the server (peta-awal.tsx). The real one
 * covers it once a visitor stops here: its library is larger than the rest of
 * this page, so nobody who only scrolls past downloads it.
 */

const PetaTujuan = lazy(() => import("./peta-tujuan"));

/** How long the map has to stay in view before the real one is fetched. */
const DIAM_MS = 700;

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
      { threshold: 0.2 },
    );
    amati.observe(el);
    return () => {
      window.clearTimeout(t);
      amati.disconnect();
    };
  }, [ref, sudah]);
  return sudah;
}

type Tab = "ramai" | "rating" | "rute";
const STOP: readonly TempatPeta[] = [...susunRute.item, ...susunRute.lainnya];

const tulisRating = (n: number) => n.toFixed(1).replace(".", ",");
const tulisUlasan = (n: number) => n.toLocaleString("id-ID");

export function TujuanLiburan({
  daftar,
  ramai,
  rating,
  ulasan,
  sumber,
  petaAwal,
}: {
  /** Every place of Jelajah, best known first. */
  daftar: readonly Tempat[];
  ramai: readonly Tempat[];
  rating: readonly Tempat[];
  ulasan: Readonly<Record<string, Ulasan>>;
  /** Where the numbers of each list come from, and when. */
  sumber: { ramai: string; rating: string };
  petaAwal: ReactNode;
}) {
  const [tab, setTab] = useState<Tab>("ramai");
  const [kunci, setKunci] = useState(ramai[0]!.slug);
  const [arah, setArah] = useState<Arah>({ ke: "indonesia" });

  const bingkai = useRef<HTMLDivElement>(null);
  const muatPeta = useBerhentiDi(bingkai);
  const [petaSiap, setPetaSiap] = useState(false);
  const onSiap = useCallback(() => setPetaSiap(true), []);

  const pilih = useCallback((k: string) => {
    setKunci(k);
    setArah({ ke: "tempat" });
  }, []);
  /** From the list, which on a phone sits below the map: bring that back into view. */
  const pilihDaftar = (k: string) => {
    pilih(k);
    if (bingkai.current!.getBoundingClientRect().top < 0) bingkai.current!.scrollIntoView({ block: "start" });
  };
  const buka = (t: Tab) => {
    setTab(t);
    setKunci(t === "rute" ? susunRute.item[0]!.nama : (t === "ramai" ? ramai : rating)[0]!.slug);
    setArah({ ke: t === "rute" ? "rute" : "indonesia" });
  };

  const terpilih = useMemo(() => {
    const t = daftar.find((d) => d.slug === kunci);
    if (t) return { ...t, kunci, slug: t.slug, catatan: t.cerita, tempat: t.daerah };
    const s = STOP.find((d) => d.nama === kunci)!;
    return { ...s, kunci, slug: undefined, tempat: susunRute.pulau };
  }, [daftar, kunci]);

  const urutan = tab === "rating" ? rating : ramai;

  return (
    // One solid sheet: a photograph runs behind it, and no text may sit on that.
    <div className="grid gap-5 rounded-card bg-awan p-4 shadow-[0_24px_48px_-24px_rgb(16_35_31_/_0.45)] sm:p-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,8fr)]">
      <div className="flex min-w-0 flex-col lg:min-h-[48rem]">
        <div role="group" aria-label={susunRute.judulTab} className="flex flex-wrap gap-2">
          {susunRute.tab.map(({ id, nama }) => (
            <button
              key={id}
              type="button"
              aria-pressed={id === tab}
              onClick={() => buka(id)}
              className={cn(
                "min-h-11 rounded-full px-3.5 text-small font-bold transition-colors duration-150",
                id === tab ? "bg-rimba text-awan" : "bg-kabut text-tinta hover:bg-langit-siang",
              )}
            >
              {nama}
            </button>
          ))}
        </div>

        {tab === "rute" ? (
          <Rute kunci={kunci} onPilih={pilihDaftar} />
        ) : (
          <ol key={tab} className="mt-4 flex flex-1 flex-col gap-2">
            {urutan.map((t, i) => (
              <Juara key={t.slug} t={t} ke={i + 1} nilai={ulasan[t.slug]!} tab={tab} aktif={t.slug === kunci} onPilih={pilihDaftar} />
            ))}
          </ol>
        )}
        {tab === "rute" ? null : (
          <p className="mt-4 text-small text-batu">{sumber[tab]}</p>
        )}
      </div>

      {/* Section 6, small screens: map on top, list underneath. */}
      <div className="order-first flex min-w-0 flex-col lg:order-none">
        <div
          ref={bingkai}
          className="@container relative isolate h-80 shrink-0 scroll-mt-28 overflow-hidden rounded-card bg-toska sm:h-[28rem] lg:h-auto lg:flex-1"
        >
          {petaSiap ? null : petaAwal}
          {muatPeta ? (
            <Suspense fallback={null}>
              <PetaTujuan
                daftar={daftar}
                rute={susunRute.item}
                lainnya={susunRute.lainnya}
                pilihan={terpilih}
                arah={arah}
                onPilih={pilih}
                onSiap={onSiap}
              />
            </Suspense>
          ) : null}
          {petaSiap ? (
            <button
              type="button"
              onClick={() => (tab === "rute" ? buka("ramai") : setArah({ ke: "indonesia" }))}
              className="absolute top-2.5 left-2.5 inline-flex min-h-11 items-center gap-1.5 rounded-button bg-awan px-3 text-small font-semibold text-tinta shadow-[0_2px_8px_rgb(16_35_31_/_0.25)] transition-colors duration-150 hover:bg-kabut"
            >
              <MapPin size={16} strokeWidth={1.75} className="text-laut" aria-hidden="true" />
              Seluruh Indonesia
            </button>
          ) : null}
        </div>

        <Kartu key={kunci} t={terpilih} nilai={terpilih.slug ? ulasan[terpilih.slug] : undefined} />
      </div>
    </div>
  );
}

function Bintang({ nilai, className }: { nilai: number; className?: string }) {
  return (
    <span className={cn("tabular inline-flex items-center gap-1", className)}>
      <Star size={16} strokeWidth={1.75} className="shrink-0 fill-matahari text-kayu" aria-hidden="true" />
      <span className="sr-only">Rating </span>
      {tulisRating(nilai)}
    </span>
  );
}

/** One place in a ranking. The winner gets a wide photo. */
function Juara({
  t,
  ke,
  nilai,
  tab,
  aktif,
  onPilih,
}: {
  t: Tempat;
  ke: number;
  nilai: Ulasan;
  tab: Tab;
  aktif: boolean;
  onPilih: (slug: string) => void;
}) {
  const utama = ke === 1;
  const angka = (
    <span className={cn("shrink-0 text-right", utama && "leading-tight")}>
      {tab === "ramai" ? (
        <>
          <span className={cn("tabular block font-bold text-tinta", utama ? "text-h3 font-extrabold" : "text-base")}>{tulisUlasan(nilai.ulasan)}</span>
          <span className="flex items-center justify-end gap-1.5 text-small text-batu">
            <span className="max-sm:sr-only">ulasan ·</span> <Bintang nilai={nilai.rating} />
          </span>
        </>
      ) : (
        <>
          <Bintang nilai={nilai.rating} className={cn("justify-end font-bold text-tinta", utama ? "text-h3 font-extrabold" : "text-base")} />
          <span className="tabular block text-small text-batu">{tulisUlasan(nilai.ulasan)} ulasan</span>
        </>
      )}
    </span>
  );
  const nama = (
    <span className="min-w-0 flex-1">
      <span className={cn("block font-bold text-tinta", utama ? "text-h3 leading-tight" : "text-base leading-snug")}>{t.nama}</span>
      <span className="block truncate text-small text-batu">{t.daerah}</span>
    </span>
  );
  const nomor = (
    <span
      className={cn(
        "tabular grid shrink-0 place-items-center rounded-full font-display font-extrabold",
        utama ? "absolute top-3 left-3 size-11 bg-matahari text-h3 text-tinta" : "w-6 text-h3 text-laut",
      )}
    >
      <span className="sr-only">Peringkat </span>
      {ke}
    </span>
  );

  return (
    <li className="animate-muncul" style={{ animationDelay: `${(ke - 1) * 60}ms` }}>
      <button
        type="button"
        aria-pressed={aktif}
        onClick={() => onPilih(t.slug)}
        className={cn(
          "group w-full overflow-hidden rounded-card border-2 text-left transition-colors duration-200",
          aktif ? "border-laut bg-langit-siang/50" : "border-transparent bg-kabut/70 hover:bg-langit-siang/50",
        )}
      >
        {utama ? (
          <>
            <span className="relative block h-36 overflow-hidden">
              <Image src={t.foto.src} alt="" fill sizes="(min-width: 1024px) 420px, 92vw" className="object-cover transition-transform duration-500 ease-masuk group-hover:scale-105" />
              {nomor}
            </span>
            <span className="flex items-center gap-3 px-4 py-3">
              {nama}
              {angka}
            </span>
          </>
        ) : (
          <span className="flex items-center gap-3 p-2 pr-3">
            {nomor}
            <span className="relative size-14 shrink-0 overflow-hidden rounded-button">
              <Image src={t.foto.src} alt="" fill sizes="56px" className="object-cover transition-transform duration-500 ease-masuk group-hover:scale-110" />
            </span>
            {nama}
            {angka}
          </span>
        )}
      </button>
    </li>
  );
}

/** One day on Nusa Penida: what the picked places turn into. */
function Rute({ kunci, onPilih }: { kunci: string; onPilih: (nama: string) => void }) {
  return (
    <div className="mt-4 flex-1 animate-muncul">
      <p className="text-base font-bold text-tinta">{susunRute.hari}</p>
      <p className="text-small text-batu">{susunRute.pulau}</p>
      <ol className="mt-3 flex flex-col gap-2">
        {susunRute.item.map((item, i) => (
          <li key={item.nama}>
            <button
              type="button"
              onClick={() => onPilih(item.nama)}
              aria-pressed={item.nama === kunci}
              className={cn(
                "flex w-full items-center gap-3 rounded-card border-2 p-2 pr-3 text-left transition-colors duration-200",
                item.nama === kunci ? "border-laut bg-langit-siang/50" : "border-transparent bg-kabut/70 hover:bg-langit-siang/50",
              )}
            >
              <span className="tabular grid size-8 shrink-0 place-items-center rounded-full bg-matahari text-small font-bold text-tinta">{i + 1}</span>
              <span className="relative size-16 shrink-0 overflow-hidden rounded-button">
                <Image src={item.foto!.src} alt="" fill sizes="64px" className="object-cover" />
              </span>
              <span className="min-w-0">
                <span className="tabular block text-small font-bold text-laut">{item.jam}</span>
                <span className="block text-base font-bold text-tinta">{item.nama}</span>
                <span className="block text-small text-batu">{item.catatan}</span>
              </span>
            </button>
          </li>
        ))}
      </ol>
      <p className="mt-5 text-small font-bold text-tinta">{susunRute.judulLainnya}</p>
      <ul className="mt-2 flex flex-wrap gap-2">
        {susunRute.lainnya.map((t) => (
          <li key={t.nama}>
            <button
              type="button"
              onClick={() => onPilih(t.nama)}
              aria-pressed={t.nama === kunci}
              className={cn(
                "min-h-11 rounded-button border px-3 text-small font-semibold transition-colors duration-150",
                t.nama === kunci ? "border-laut bg-laut text-awan" : "border-batu/25 text-tinta hover:bg-tinta/5",
              )}
            >
              {t.nama}
            </button>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-small text-batu">{susunRute.garis}</p>
    </div>
  );
}

/** About the chosen place, under the map. */
function Kartu({ t, nilai }: { t: TempatPeta & { slug?: string; tempat: string }; nilai?: Ulasan }) {
  return (
    <div
      data-kartu=""
      className="mt-3 grid animate-muncul grid-cols-[6rem_minmax(0,1fr)] gap-x-4 gap-y-2 rounded-card bg-kabut p-3 sm:grid-cols-[11rem_minmax(0,1fr)]"
    >
      <div className="relative min-h-24 overflow-hidden rounded-button bg-langit-siang sm:row-span-2 sm:min-h-36">
        {t.foto ? (
          <Image src={t.foto.src} alt={t.foto.alt} fill sizes="176px" className="object-cover" />
        ) : (
          <span className="absolute inset-0 grid place-items-center text-laut">
            <MapPin size={32} strokeWidth={1.5} aria-hidden="true" />
          </span>
        )}
      </div>
      <div aria-live="polite">
        <h3 className="text-h3 leading-tight font-extrabold text-tinta">{t.nama}</h3>
        <p className="flex flex-wrap items-center gap-x-2 text-small text-batu">
          {t.tempat}
          {nilai ? (
            <>
              <Bintang nilai={nilai.rating} className="font-bold text-tinta" />
              <span className="tabular">{tulisUlasan(nilai.ulasan)} ulasan</span>
            </>
          ) : null}
        </p>
        <p className="mt-1 line-clamp-3 text-base leading-snug text-tinta">{t.catatan}</p>
      </div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 max-sm:col-span-2">
        {t.slug ? <Simpan slug={t.slug} /> : null}
        <a
          href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(t.maps)}`}
          target="_blank"
          rel="noreferrer"
          className="inline-flex min-h-11 items-center gap-1.5 text-small font-semibold text-laut hover:underline"
        >
          Google Maps
          <ExternalLink size={16} strokeWidth={1.75} aria-hidden="true" />
          <span className="sr-only">(tab baru)</span>
        </a>
        {/* Author, source and licence: what Creative Commons asks for. */}
        {t.foto?.oleh ? (
          <p className="text-small text-batu">
            Foto:{" "}
            <a href={t.foto.sumber} target="_blank" rel="noreferrer" className="underline hover:text-tinta">
              {t.foto.oleh}
            </a>
            ,{" "}
            <a href={t.foto.lisensiUrl ?? LISENSI[t.foto.lisensi as Lisensi]} target="_blank" rel="noreferrer" className="underline hover:text-tinta">
              {t.foto.lisensi}
            </a>
          </p>
        ) : null}
      </div>
    </div>
  );
}

function Simpan({ slug }: { slug: string }) {
  return (
    <a href={useAlamatSimpan(slug)} className={buttonClass({ variant: "utama", className: "px-4 text-small whitespace-nowrap" })}>
      <Plus size={18} strokeWidth={1.75} aria-hidden="true" />
      Simpan ke trip
    </a>
  );
}
