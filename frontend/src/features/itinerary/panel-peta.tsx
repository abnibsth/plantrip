"use client";

import { CalendarPlus, ExternalLink, List, MapPinPlus, Search } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { lazy, Suspense, type RefObject } from "react";

import { Button } from "@/components/ui";
import { KOTA } from "@/features/jelajah/kota";
import { alamatGoogle, asalJelajah, kotaTujuan } from "@/features/tempat/katalog";
import { Rangka } from "@/features/trip/bagian";
import type { Trip } from "@/lib/api/client";
import { formatJam } from "@/lib/format";

import type { Awal } from "./peta-trip";
import type { Koordinat, Titik } from "./titik";

const PetaTrip = lazy(() => import("./peta-trip"));

const INDONESIA: Awal = [94, -11, 142, 7];

/** The map beside the plan, with what can be done from it. */
export function PanelPeta({
  trip,
  hari,
  titik,
  garis,
  saring,
  pilihan,
  terbang,
  menaruh,
  kartu,
  aksi,
  onPilih,
  onTaruh,
  onBatalTaruh,
  onKeDaftar,
}: {
  trip: Trip;
  hari: readonly string[];
  titik: readonly Titik[];
  garis: readonly Koordinat[][];
  /** The one day being shown, or null for the whole trip. */
  saring: string | null;
  pilihan: string | null;
  terbang: { id: string } | null;
  menaruh: boolean;
  /** The card about the chosen place, for scrolling to it. */
  kartu: RefObject<HTMLDivElement | null>;
  /** Left out for viewers. */
  aksi?: { onCari: () => void; onPin: () => void; onJadwal: (t: Titik) => void };
  onPilih: (id: string) => void;
  onTaruh: (di: { lat: number; lng: number }) => void;
  onBatalTaruh: () => void;
  onKeDaftar: (t: Titik) => void;
}) {
  const kota = kotaTujuan(trip.destination);
  const terpilih = titik.find((t) => t.place.id === pilihan);
  const tanpaHari = titik.filter((t) => t.kunjungan.length === 0).length;

  return (
    <section aria-label="Peta" className="flex flex-col gap-3">
      {aksi ? (
        <div className="flex gap-2">
          <Button variant="halus" className="flex-1 bg-awan px-3" icon={<Search size={18} strokeWidth={1.75} aria-hidden="true" />} onClick={aksi.onCari}>
            Cari tempat
          </Button>
          <Button
            variant="halus"
            className="flex-1 bg-awan px-3"
            disabled={menaruh}
            icon={<MapPinPlus size={18} strokeWidth={1.75} aria-hidden="true" />}
            onClick={aksi.onPin}
          >
            Taruh pin
          </Button>
        </div>
      ) : null}

      <div className="relative isolate h-[55dvh] min-h-80 overflow-hidden rounded-card border border-batu/15 bg-toska xl:h-[clamp(20rem,calc(100dvh-32rem),44rem)]">
        <Suspense fallback={<Rangka className="absolute inset-0 rounded-none" />}>
          <PetaTrip
            titik={titik}
            garis={garis}
            fokus={saring ?? "semua"}
            pilihan={pilihan}
            terbang={terbang}
            awal={kota ? KOTA[kota] : INDONESIA}
            menaruh={menaruh}
            onPilih={onPilih}
            onTaruh={onTaruh}
            onBatal={onBatalTaruh}
          />
        </Suspense>
        {titik.length === 0 && !menaruh ? (
          <p className="pointer-events-none absolute top-3 right-16 left-3 rounded-button bg-awan px-3 py-2 text-small text-tinta shadow-[0_2px_8px_rgb(16_35_31_/_0.25)]">
            {saring ? "Kegiatan di hari ini belum ada tempatnya." : aksi ? "Belum ada tempat. Cari, atau taruh pin sendiri." : "Belum ada tempat di trip ini."}
          </p>
        ) : null}
      </div>

      {terpilih ? <Kartu ref={kartu} key={terpilih.place.id} trip={trip} hari={hari} t={terpilih} onJadwal={aksi?.onJadwal} onKeDaftar={onKeDaftar} /> : null}

      {garis.length > 0 ? <p className="text-small text-batu">Garisnya urutan kunjungan, bukan rute jalan.</p> : null}
      {tanpaHari > 0 ? (
        <p className="text-small text-batu">
          {tanpaHari} tempat belum masuk jadwal.{" "}
          <Link href={`/trips/${trip.id}/tempat`} className="-my-3 inline-flex min-h-11 items-center font-semibold text-laut hover:underline">
            Lihat semua tempat
          </Link>
        </p>
      ) : null}
    </section>
  );
}

/** What the chosen pin is, and when the group goes there. */
function Kartu({
  ref,
  trip,
  hari,
  t,
  onJadwal,
  onKeDaftar,
}: {
  ref: RefObject<HTMLDivElement | null>;
  trip: Trip;
  hari: readonly string[];
  t: Titik;
  onJadwal?: (t: Titik) => void;
  onKeDaftar: (t: Titik) => void;
}) {
  const foto = asalJelajah(t.place)?.foto;
  return (
    <div ref={ref} data-kartu="" className="scroll-mb-24 animate-muncul rounded-card border border-batu/15 bg-awan p-3">
      <div className="flex gap-3">
        {foto ? (
          <span className="relative size-20 shrink-0 overflow-hidden rounded-button bg-langit-siang">
            <Image src={foto.src} alt="" fill sizes="80px" className="object-cover" />
          </span>
        ) : null}
        <div aria-live="polite" className="min-w-0 flex-1">
          <h2 className="text-h3 leading-tight font-bold text-tinta wrap-anywhere">{t.place.name}</h2>
          {t.kunjungan.length > 0 ? (
            <ul className="mt-1 flex flex-col gap-0.5">
              {t.kunjungan.map(({ nomor, item }) => (
                <li key={item.id} className="tabular text-small text-batu">
                  <span className="font-bold text-tinta">{nomor}.</span> Hari {hari.indexOf(item.day!) + 1}
                  {item.start_time ? `, ${formatJam(item.start_time, trip.timezone)}` : ""}
                  {item.title !== t.place.name ? ` · ${item.title}` : ""}
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-1 text-small text-batu">Belum masuk jadwal</p>
          )}
          {t.place.note ? <p className="mt-1 line-clamp-3 text-small whitespace-pre-line text-tinta wrap-anywhere">{t.place.note}</p> : null}
        </div>
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-x-4">
        {t.kunjungan.length > 0 ? (
          <Button variant="halus" className="px-3 text-small xl:hidden" icon={<List size={18} strokeWidth={1.75} aria-hidden="true" />} onClick={() => onKeDaftar(t)}>
            Lihat di daftar
          </Button>
        ) : onJadwal ? (
          <Button className="px-3 text-small" icon={<CalendarPlus size={18} strokeWidth={1.75} aria-hidden="true" />} onClick={() => onJadwal(t)}>
            Masukkan ke jadwal
          </Button>
        ) : null}
        <a
          href={alamatGoogle(t.place)}
          target="_blank"
          rel="noreferrer"
          className="inline-flex min-h-11 items-center gap-1.5 text-small font-semibold text-laut hover:underline"
        >
          Google Maps
          <ExternalLink size={16} strokeWidth={1.75} aria-hidden="true" />
          <span className="sr-only">: {t.place.name} (tab baru)</span>
        </a>
      </div>
    </div>
  );
}
