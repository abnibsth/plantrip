"use client";

import { CalendarCheck, CalendarPlus, ExternalLink, Map as IkonPeta, MapPin, MapPinPlus, Pencil, Plus, Trash2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";

import { Button, buttonClass, useToast } from "@/components/ui";
import { useItinerary } from "@/features/itinerary/api";
import { ItemForm } from "@/features/itinerary/item-form";
import { GagalMuat, Konfirmasi, Kosong, Rangka } from "@/features/trip/bagian";
import { useTripIni } from "@/features/trip/ruang";
import { daftarHari } from "@/features/trip/waktu";
import type { ItineraryItem, Place, Trip } from "@/lib/api/client";

import { useHapusTempat, useTempat } from "./api";
import { CariTempat } from "./cari-tempat";
import { alamatGoogle, asalJelajah } from "./katalog";
import { UbahTempat } from "./ubah-tempat";

type Buka = { jenis: "cari" } | { jenis: "ubah" | "jadwal" | "hapus"; place: Place };

/** Every place the group saved, on its way to a day in the itinerary. */
export function TempatTrip() {
  const trip = useTripIni();
  const toast = useToast();
  const router = useRouter();
  const { data: places, error, refetch } = useTempat(trip.id);
  const { data: items = [] } = useItinerary(trip.id);
  const hapus = useHapusTempat(trip.id);
  const [buka, setBuka] = useState<Buka | null>(null);

  const bisaUbah = trip.role !== "viewer";
  const tutup = () => setBuka(null);
  const cari = () => setBuka({ jenis: "cari" });
  const dijadwal = (p: Place) => items.filter((i) => i.place_id === p.id);

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-h2 font-extrabold text-tinta">Tempat</h1>
          <p className="mt-1 text-base text-batu">
            {places ? ringkas(places, places.filter((p) => dijadwal(p).length > 0).length) : "Sebentar, tempatnya lagi diambil."}
          </p>
        </div>
        {bisaUbah && places && places.length > 0 ? (
          <Button variant="utama" icon={<Plus size={20} strokeWidth={1.75} aria-hidden="true" />} onClick={cari}>
            Tambah tempat
          </Button>
        ) : null}
      </div>

      <div className="mt-6">
        {error && !places ? (
          <GagalMuat error={error} onUlang={() => void refetch()} />
        ) : !places ? (
          <div role="status" aria-label="Memuat tempat" className="grid gap-5 sm:grid-cols-2">
            <Rangka className="h-80" />
            <Rangka className="h-80" />
          </div>
        ) : places.length === 0 ? (
          <Kosong
            ikon={<MapPinPlus size={32} strokeWidth={1.75} aria-hidden="true" />}
            judul="Belum ada tempat"
            aksi={
              bisaUbah ? (
                <Button variant="utama" className="mt-2" onClick={cari}>
                  Usulin yang pertama
                </Button>
              ) : undefined
            }
          >
            {bisaUbah
              ? "Kumpulin dulu semua yang pengen didatangi. Nanti tinggal dimasukkan ke jadwal."
              : "Tempat yang disimpan teman kamu bakal muncul di sini."}
          </Kosong>
        ) : (
          <ul className="grid gap-5 sm:grid-cols-2">
            {places.map((p) => (
              <Kartu
                key={p.id}
                trip={trip}
                place={p}
                items={dijadwal(p)}
                aksi={
                  bisaUbah
                    ? (jenis) => {
                        hapus.reset();
                        setBuka({ jenis, place: p });
                      }
                    : undefined
                }
              />
            ))}
          </ul>
        )}
      </div>

      {buka?.jenis === "cari" && places ? (
        <CariTempat
          trip={trip}
          places={places}
          onClose={tutup}
          onTaruhPin={() => {
            // This page stays alive behind the next one, and a dialog left open
            // there would keep everything else from being clicked.
            tutup();
            router.push(`/trips/${trip.id}/itinerary?peta=baru`);
          }}
        />
      ) : null}
      {buka?.jenis === "ubah" ? <UbahTempat tripId={trip.id} place={buka.place} onClose={tutup} /> : null}
      {buka?.jenis === "jadwal" ? (
        <ItemForm
          trip={trip}
          places={places ?? []}
          hari={daftarHari(trip)[0]!}
          awal={{ title: buka.place.name, place_id: buka.place.id }}
          onClose={tutup}
        />
      ) : null}
      {buka?.jenis === "hapus" ? (
        <Konfirmasi
          open
          judul={`Hapus ${buka.place.name}?`}
          isi={
            dijadwal(buka.place).length > 0
              ? "Tempatnya hilang dari daftar semua orang. Kegiatannya tetap ada di itinerary."
              : "Tempat ini hilang dari daftar semua orang."
          }
          tombol="Hapus"
          loading={hapus.isPending}
          error={hapus.error}
          onYa={() =>
            hapus.mutate(buka.place.id, {
              onSuccess: () => {
                toast.show(`${buka.place.name} dihapus.`, "sukses");
                tutup();
              },
            })
          }
          onBatal={tutup}
        />
      ) : null}
    </div>
  );
}

function ringkas(places: readonly Place[], terjadwal: number): string {
  if (places.length === 0) return "Semua yang pengen didatangi, dikumpulin di sini.";
  return `${places.length} tempat disimpan, ${terjadwal === 0 ? "belum ada yang masuk jadwal" : `${terjadwal} sudah masuk jadwal`}.`;
}

/** "Hari 1 dan Hari 3", or that it is on the plan without a day. */
function kapan(trip: Trip, items: readonly ItineraryItem[]): string {
  const hari = daftarHari(trip);
  const nomor = [...new Set(items.flatMap((i) => (i.day ? [hari.indexOf(i.day) + 1] : [])))];
  return nomor.length > 0 ? nomor.map((n) => `Hari ${n}`).join(", ") : "Belum dapat hari";
}

function Kartu({
  trip,
  place: p,
  items,
  aksi,
}: {
  trip: Trip;
  place: Place;
  items: readonly ItineraryItem[];
  aksi?: (jenis: "ubah" | "jadwal" | "hapus") => void;
}) {
  const asal = asalJelajah(p);
  return (
    <li className="flex flex-col overflow-hidden rounded-card border border-batu/15 bg-awan">
      <div className="relative grid h-44 place-items-center overflow-hidden bg-langit-siang text-laut">
        {asal ? (
          <Image src={asal.foto.src} alt={asal.foto.alt} fill sizes="(min-width: 640px) 420px, 100vw" className="object-cover" />
        ) : (
          <MapPin size={40} strokeWidth={1.5} aria-hidden="true" />
        )}
        <Link
          href={`/trips/${trip.id}/itinerary?peta=${p.id}`}
          className="absolute right-3 bottom-3 inline-flex min-h-11 items-center gap-1.5 rounded-button bg-awan px-3 text-small font-semibold text-tinta shadow-[0_2px_8px_rgb(16_35_31_/_0.25)] transition-colors duration-150 hover:bg-kabut"
        >
          <IkonPeta size={16} strokeWidth={1.75} className="text-laut" aria-hidden="true" />
          Lihat di peta
          <span className="sr-only">: {p.name}</span>
        </Link>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h2 className="text-h3 font-bold text-tinta wrap-anywhere">{p.name}</h2>
        {p.address ? <p className="mt-0.5 line-clamp-2 text-small text-batu">{p.address}</p> : null}
        {p.note ? <p className="mt-2 text-base whitespace-pre-line text-tinta wrap-anywhere">{p.note}</p> : null}

        <div className="mt-auto pt-4">
          {items.length > 0 ? (
            <Link href={`/trips/${trip.id}/itinerary`} className={buttonClass({ variant: "halus", className: "w-full border-transparent bg-langit-siang" })}>
              <CalendarCheck size={18} strokeWidth={1.75} aria-hidden="true" />
              {kapan(trip, items)}
            </Link>
          ) : aksi ? (
            <Button
              className="w-full"
              aria-label={`Masukkan ${p.name} ke jadwal`}
              icon={<CalendarPlus size={18} strokeWidth={1.75} aria-hidden="true" />}
              onClick={() => aksi("jadwal")}
            >
              Masukkan ke jadwal
            </Button>
          ) : (
            <p className="text-small text-batu">Belum masuk jadwal</p>
          )}
          <div className="mt-2 -mr-2 -mb-2 flex items-center">
            <a
              href={alamatGoogle(p)}
              target="_blank"
              rel="noreferrer"
              className="mr-auto inline-flex min-h-11 items-center gap-1.5 text-small font-semibold text-laut hover:underline"
            >
              Google Maps
              <ExternalLink size={16} strokeWidth={1.75} aria-hidden="true" />
              <span className="sr-only">: {p.name} (tab baru)</span>
            </a>
            {aksi ? (
              <>
                <TombolIkon label={`Ubah ${p.name}`} onClick={() => aksi("ubah")}>
                  <Pencil size={18} strokeWidth={1.75} aria-hidden="true" />
                </TombolIkon>
                <TombolIkon label={`Hapus ${p.name}`} onClick={() => aksi("hapus")}>
                  <Trash2 size={18} strokeWidth={1.75} aria-hidden="true" />
                </TombolIkon>
              </>
            ) : null}
          </div>
          {asal ? (
            <p className="-mb-3 mt-2 flex flex-wrap items-center gap-x-1 border-t border-batu/15 pt-1 text-small text-batu">
              Foto:
              <a href={asal.foto.sumber} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center underline hover:text-tinta">
                {asal.foto.oleh}
              </a>
              ·
              <a href={asal.foto.lisensiUrl} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center underline hover:text-tinta">
                {asal.foto.lisensi}
              </a>
              · dipotong
            </p>
          ) : null}
        </div>
      </div>
    </li>
  );
}

function TombolIkon({ label, onClick, children }: { label: string; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="grid size-11 place-items-center rounded-button text-batu transition-colors duration-150 hover:bg-tinta/5 hover:text-tinta"
    >
      {children}
    </button>
  );
}
