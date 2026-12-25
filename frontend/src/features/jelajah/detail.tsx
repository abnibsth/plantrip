"use client";

import { ExternalLink, Map, MapPin, Mountain, Plus } from "lucide-react";
import Image from "next/image";
import { useState } from "react";

import { Button, buttonClass } from "@/components/ui";
import { cn } from "@/lib/cn";
import { usePernahMasuk } from "@/lib/tanda-masuk";

import { JENIS } from "./jenis";
import { KOTA } from "./kota";
import { tulisTinggi } from "./panorama";
import type { Tempat } from "./tempat";

/** Straight to the filled-in form, by way of sign-in when that is needed. */
function useAlamatBikin(slug: string): string {
  const tujuan = `/beranda?ke=${slug}`;
  return usePernahMasuk() ? tujuan : `/masuk?next=${encodeURIComponent(tujuan)}`;
}

/** Everything about one place, with Google's own map beside it. */
export function Detail({
  tempat: t,
  petaGoogle,
  onPetaGoogle,
}: {
  tempat: Tempat;
  /** Google is only contacted once someone asks for its map. */
  petaGoogle: boolean;
  onPetaGoogle: () => void;
}) {
  const bikin = useAlamatBikin(t.slug);
  const { nama, Ikon } = JENIS[t.jenis];
  const cari = encodeURIComponent(t.maps);

  // Kept with its slug, so another place starts at its own first photo.
  const [dilihat, setDilihat] = useState({ slug: t.slug, ke: 0 });
  const ke = dilihat.slug === t.slug ? dilihat.ke : 0;
  const foto = t.galeri[ke]!;

  return (
    <article className="grid overflow-hidden rounded-card border border-batu/15 bg-awan lg:grid-cols-[minmax(0,4fr)_minmax(0,4fr)_minmax(0,3fr)]">
      <div className="relative h-80 bg-langit-siang sm:h-96 lg:h-auto lg:min-h-[28rem]">
        <Image key={foto.src} src={foto.src} alt={foto.alt} fill sizes="(min-width: 1024px) 420px, 100vw" className="object-cover" />
        {t.galeri.length > 1 ? (
          <div role="group" aria-label={`Foto ${t.nama}`} className="absolute inset-x-0 bottom-0 flex gap-2 p-3">
            {t.galeri.map((f, i) => (
              <button
                key={f.src}
                type="button"
                aria-label={`Foto ${i + 1} dari ${t.galeri.length}`}
                aria-pressed={i === ke}
                onClick={() => setDilihat({ slug: t.slug, ke: i })}
                className={cn(
                  "relative size-16 overflow-hidden rounded-button border-[3px] bg-langit-siang transition-transform duration-150 hover:-translate-y-1",
                  i === ke ? "-translate-y-1 border-matahari" : "border-awan",
                )}
              >
                <Image src={f.src} alt="" fill sizes="64px" className="object-cover" />
              </button>
            ))}
          </div>
        ) : null}
      </div>

      <div className="flex flex-col p-5 lg:p-6">
        {/* Announced when another place is picked. */}
        <div aria-live="polite">
          <p className="flex items-center gap-2 text-small font-semibold text-laut">
            <Ikon size={18} strokeWidth={1.75} aria-hidden="true" />
            {nama}
          </p>
          <h3 className="mt-2 text-h2 font-extrabold text-tinta">{t.nama}</h3>
          <p className="mt-1 text-base text-batu">{t.daerah}</p>
        </div>
        <p className="mt-4 text-base text-tinta">{t.cerita}</p>
        <ul className="mt-4 flex flex-col gap-1 text-base text-batu">
          <li className="flex items-center gap-2">
            <MapPin size={18} strokeWidth={1.75} className="shrink-0" aria-hidden="true" />
            {t.km} km dari {KOTA[t.kota].patokan}, garis lurus
          </li>
          <li className="flex items-center gap-2">
            <Mountain size={18} strokeWidth={1.75} className="shrink-0" aria-hidden="true" />
            {t.mdpl === 0 ? "Di tepi laut" : `${tulisTinggi(t.mdpl)} di atas laut`}
          </li>
        </ul>
        <div className="mt-auto flex flex-wrap gap-2 pt-6">
          <a href={bikin} className={buttonClass({ variant: "utama" })}>
            <Plus size={20} strokeWidth={1.75} aria-hidden="true" />
            Bikin trip ke sini
          </a>
          <a
            href={`https://www.google.com/maps/search/?api=1&query=${cari}`}
            target="_blank"
            rel="noreferrer"
            className={buttonClass({ variant: "halus" })}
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

      <div className="grid min-h-72 bg-langit-siang">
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
          <div className="flex flex-col items-center justify-center gap-3 p-6 text-center">
            <Map size={32} strokeWidth={1.75} className="text-laut" aria-hidden="true" />
            <p className="max-w-[28ch] text-base text-tinta">
              Lihat letaknya di Google Maps. Rating dan ulasannya juga ada di sana.
            </p>
            <Button variant="kedua" onClick={onPetaGoogle}>
              Tampilkan peta Google
            </Button>
          </div>
        )}
      </div>
    </article>
  );
}
