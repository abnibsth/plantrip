"use client";

import { ExternalLink, MapPin, Plus } from "lucide-react";
import Image from "next/image";
import { type ReactNode, useRef, useState } from "react";

import { Button, buttonClass } from "@/components/ui";
import { cn } from "@/lib/cn";

import { useAlamatSimpan } from "./alamat-simpan";
import { JENIS } from "./jenis";
import { KOTA } from "./kota";
import { tulisTinggi } from "./panorama";
import type { Tempat } from "./tempat";

/** Rinjani, the highest of them all, fills the little mountain. */
const TERTINGGI = 3726;

/** Everything about one place, what is near it, and Google's own map. */
export function Detail({
  tempat: t,
  tetangga,
  onPilih,
  gambarPeta,
  petaGoogle,
  onPetaGoogle,
}: {
  tempat: Tempat;
  /** The closest places, nearest first. */
  tetangga: readonly { t: Tempat; km: number }[];
  onPilih: (slug: string) => void;
  gambarPeta: ReactNode;
  /** Google is only contacted once someone asks for its map. */
  petaGoogle: boolean;
  onPetaGoogle: () => void;
}) {
  const kartu = useRef<HTMLElement>(null);
  const bikin = useAlamatSimpan(t.slug);
  const { nama, Ikon } = JENIS[t.jenis];
  const cari = encodeURIComponent(t.maps);

  // Kept with its slug, so another place starts at its own first photo.
  const [dilihat, setDilihat] = useState({ slug: t.slug, ke: 0 });
  const ke = dilihat.slug === t.slug ? dilihat.ke : 0;
  const foto = t.galeri[ke]!;

  return (
    <article ref={kartu} className="grid scroll-mt-20 gap-4 lg:grid-cols-12">
      <div className="grid overflow-hidden rounded-card bg-awan lg:col-span-12 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        <div className="relative isolate h-96 overflow-hidden bg-langit-siang sm:h-[28rem] lg:h-auto lg:min-h-[34rem]">
          <Image key={foto.src} src={foto.src} alt={foto.alt} fill sizes="(min-width: 1024px) 680px, 100vw" className="animate-dekati object-cover" />
          <p className="absolute top-4 left-4 flex items-center gap-2 rounded-full bg-awan px-4 py-2 text-base font-bold text-laut">
            <Ikon size={18} strokeWidth={1.75} aria-hidden="true" />
            {nama}
          </p>
          {t.galeri.length > 1 ? (
            <div role="group" aria-label={`Foto ${t.nama}`} className="absolute inset-x-0 bottom-0 flex gap-2.5 p-4">
              {t.galeri.map((f, i) => (
                <button
                  key={f.src}
                  type="button"
                  aria-label={`Foto ${i + 1} dari ${t.galeri.length}`}
                  aria-pressed={i === ke}
                  onClick={() => setDilihat({ slug: t.slug, ke: i })}
                  className={cn(
                    // Loose prints on the photo, straightened once picked.
                    "relative h-18 w-18 overflow-hidden rounded-input border-4 bg-langit-siang shadow-[0_6px_14px_rgb(16_35_31_/_0.35)] transition-transform duration-300 ease-masuk hover:-translate-y-1.5 hover:rotate-0 sm:w-24",
                    i === ke ? "-translate-y-1.5 border-matahari" : cn("border-awan", i % 2 ? "rotate-3" : "-rotate-3"),
                  )}
                >
                  <Image src={f.src} alt="" fill sizes="96px" className="object-cover" />
                </button>
              ))}
            </div>
          ) : null}
        </div>

        <div className="relative isolate flex flex-col overflow-hidden p-5 sm:p-8">
          <Ikon size={260} strokeWidth={0.75} aria-hidden="true" className="absolute -right-14 -bottom-12 -z-10 text-laut/10" />
          {/* Announced when another place is picked. */}
          <div aria-live="polite">
            <div key={t.slug} className="animate-muncul">
              <p className="flex items-center gap-1.5 text-base font-semibold text-batu">
                <MapPin size={18} strokeWidth={1.75} className="shrink-0 text-laut" aria-hidden="true" />
                {t.daerah}
              </p>
              <h3 className="mt-1 text-h2 font-extrabold text-tinta">{t.nama}</h3>
              <p className="mt-3 text-base text-tinta">{t.cerita}</p>
            </div>
          </div>

          <ul key={t.slug} className="mt-6 grid animate-muncul grid-cols-2 gap-3 [animation-delay:90ms]">
            <li className="relative h-40 overflow-hidden rounded-button bg-langit-siang p-4">
              <strong className="tabular block text-h3 font-extrabold text-tinta">{t.km} km</strong>{" "}
              <span className="block text-small text-batu">dari {KOTA[t.kota].patokan}, garis lurus</span>
              <span aria-hidden="true" className="absolute inset-x-4 bottom-5 flex items-end">
                <span className="size-3 rounded-full border-[3px] border-laut bg-awan" />
                <span className="relative mb-[5px] h-0 flex-1 border-t-2 border-dashed border-laut/60">
                  <span className="absolute inset-0 animate-tempuh">
                    <span className="absolute -top-[7px] -left-1.5 size-3 rounded-full bg-matahari ring-2 ring-tinta/70" />
                  </span>
                </span>
                <MapPin size={24} strokeWidth={2} className="-mb-0.5 -ml-1.5 fill-awan text-rimba" />
              </span>
            </li>
            <li className="relative h-40 overflow-hidden rounded-button bg-langit-fajar p-4">
              <strong className="tabular relative z-10 block text-h3 font-extrabold text-tinta">{tulisTinggi(t.mdpl)}</strong>{" "}
              <span className="relative z-10 block text-small text-batu">{t.mdpl === 0 ? "Di tepi laut" : "di atas laut"}</span>
              {/* A flag as far up the mountain as the place is up Rinjani. */}
              <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-16">
                <svg viewBox="0 0 160 64" preserveAspectRatio="none" className="absolute inset-0 size-full">
                  <path className="fill-pucuk" d="M0 64V52c34-2 56-14 74-32 8-8 16-8 24 1 18 20 36 30 62 32v11Z" />
                  <path className="fill-daun/70" d="M0 64v-6c50 2 90-8 160 0v6Z" />
                </svg>
                <span
                  className="absolute left-[54%] h-5 w-0.5 bg-tinta transition-[bottom] duration-500 ease-masuk"
                  style={{ bottom: `${8 + Math.min(1, t.mdpl / TERTINGGI) * 62}%` }}
                >
                  <span className="absolute top-0 left-0.5 h-2.5 w-4 bg-matahari [clip-path:polygon(0_0,100%_50%,0_100%)]" />
                </span>
              </span>
            </li>
          </ul>

          <div className="mt-auto flex flex-wrap gap-2 pt-6">
            <a href={bikin} className={buttonClass({ variant: "utama", className: "flex-1 whitespace-nowrap" })}>
              <Plus size={20} strokeWidth={1.75} aria-hidden="true" />
              Simpan ke trip
            </a>
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${cari}`}
              target="_blank"
              rel="noreferrer"
              className={buttonClass({ variant: "halus", className: "flex-1 bg-awan whitespace-nowrap" })}
            >
              Foto &amp; ulasan di Google
              <ExternalLink size={18} strokeWidth={1.75} aria-hidden="true" />
              <span className="sr-only">(tab baru)</span>
            </a>
          </div>
          <p className="mt-4 text-small text-batu">
            Foto:{" "}
            <a href={foto.sumber} target="_blank" rel="noreferrer" className="underline hover:text-tinta">
              {foto.oleh}
            </a>
            ,{" "}
            <a href={foto.lisensiUrl} target="_blank" rel="noreferrer" className="underline hover:text-tinta">
              {foto.lisensi}
            </a>
            , dipotong
          </p>
        </div>
      </div>

      <div className="relative isolate grid min-h-72 overflow-hidden rounded-card bg-langit-siang lg:col-span-5">
        {petaGoogle ? (
          <iframe
            key={t.slug}
            title={`Google Maps: ${t.nama}`}
            src={`https://www.google.com/maps?q=${cari}&hl=id&z=12&output=embed`}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
            className="size-full min-h-72 border-0"
          />
        ) : (
          <>
            {gambarPeta}
            <div className="relative flex flex-col items-center justify-end gap-3 p-5 text-center">
              <MapPin size={52} strokeWidth={1.5} aria-hidden="true" className="animate-lompat fill-matahari text-tinta" />
              <p className="max-w-[34ch] rounded-button bg-awan px-4 py-2.5 text-base text-tinta">
                Letak, rating, dan ulasannya ada di Google Maps.
              </p>
              <Button variant="kedua" onClick={onPetaGoogle}>
                Tampilkan peta Google
              </Button>
            </div>
          </>
        )}
      </div>

      <div className="flex flex-col rounded-card bg-awan p-5 lg:col-span-7">
        <p className="text-h3 font-extrabold text-tinta">Dekat dari sini</p>
        <ul key={t.slug} className="mt-4 grid flex-1 animate-muncul grid-cols-2 gap-3 sm:grid-cols-4">
          {tetangga.map(({ t: d, km }) => (
            <li key={d.slug}>
              <button
                type="button"
                onClick={() => {
                  onPilih(d.slug);
                  // The place just picked shows at the top of the card.
                  kartu.current?.scrollIntoView();
                }}
                className="group relative isolate flex h-44 w-full flex-col justify-end overflow-hidden rounded-button bg-tinta text-left sm:h-full sm:min-h-44"
              >
                <Image src={d.foto.src} alt="" fill sizes="(min-width: 640px) 180px, 50vw" className="-z-10 object-cover transition-transform duration-500 ease-masuk group-hover:scale-110" />
                <span className="bg-tinta/80 px-3 py-2 text-awan">
                  <span className="block text-base leading-tight font-bold">{d.nama}</span>
                  <span className="tabular block text-small">{km < 1 ? "Kurang dari 1 km" : `${km} km dari sini`}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}
