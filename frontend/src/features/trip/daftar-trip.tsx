"use client";

import { Compass, Plus } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui";
import type { Trip } from "@/lib/api/client";
import { cn } from "@/lib/cn";

import { useTrips } from "./api";
import { GagalMuat, Kosong, Rangka } from "./bagian";
import { BikinTrip } from "./bikin-trip";
import { TripKartu } from "./kartu";
import { tahap } from "./waktu";

const SARINGAN = [
  { id: "semua", nama: "Semua" },
  { id: "depan", nama: "Di depan" },
  { id: "selesai", nama: "Selesai" },
] as const;

type Saringan = (typeof SARINGAN)[number]["id"];

/** Every trip, filterable. What is next lives on the home page. */
export function DaftarTrip() {
  const { data: trips, error, refetch } = useTrips();
  const [bikin, setBikin] = useState(false);

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-8 pb-28 sm:px-6 md:pb-12 lg:pt-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-h2 font-extrabold text-tinta wrap-anywhere">Trip saya</h1>
          <p className="mt-1 text-base text-batu">{trips ? sapaan(trips) : "Sebentar, trip kamu lagi diambil."}</p>
        </div>
        {trips && trips.length > 0 ? (
          <Button
            variant="utama"
            icon={<Plus size={20} strokeWidth={1.75} aria-hidden="true" />}
            onClick={() => setBikin(true)}
          >
            Bikin trip
          </Button>
        ) : null}
      </div>

      <div className="mt-8">
        {trips ? (
          <Isi trips={trips} onBikin={() => setBikin(true)} />
        ) : error ? (
          <GagalMuat error={error} onUlang={() => void refetch()} />
        ) : (
          <div role="status" aria-label="Memuat trip" className="grid gap-6 lg:grid-cols-3">
            <Rangka className="h-72" />
            <Rangka className="h-72" />
            <Rangka className="h-72" />
          </div>
        )}
      </div>

      <BikinTrip open={bikin} onClose={() => setBikin(false)} />
    </main>
  );
}

function sapaan(trips: readonly Trip[]): string {
  const depan = trips.filter((t) => tahap(t) !== "selesai").length;
  if (trips.length === 0) return "Liburan berikutnya mulai dari sini.";
  if (depan === 0) return "Belum ada trip baru. Ke mana lagi habis ini?";
  return `Ada ${depan} trip di depan mata.`;
}

function Isi({ trips, onBikin }: { trips: readonly Trip[]; onBikin: () => void }) {
  const [saringan, setSaringan] = useState<Saringan>("semua");

  if (trips.length === 0) {
    return (
      <Kosong
        ikon={<Compass size={32} strokeWidth={1.75} aria-hidden="true" />}
        judul="Belum ada trip"
        aksi={
          <Button
            variant="utama"
            className="mt-2"
            icon={<Plus size={20} strokeWidth={1.75} aria-hidden="true" />}
            onClick={onBikin}
          >
            Bikin trip pertama
          </Button>
        }
      >
        Tentukan tujuan dan tanggalnya dulu. Habis itu baru ajak teman dan susun jadwal bareng.
      </Kosong>
    );
  }

  const tampil = trips.filter(
    (t) => saringan === "semua" || (tahap(t) === "selesai") === (saringan === "selesai"),
  );

  return (
      <section>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="sr-only">Daftar trip</h2>
          <div role="group" aria-label="Saring trip" className="flex gap-1 rounded-button bg-awan p-1">
            {SARINGAN.map(({ id, nama }) => (
              <button
                key={id}
                type="button"
                aria-pressed={saringan === id}
                onClick={() => setSaringan(id)}
                className={cn(
                  "min-h-11 rounded-input px-4 text-small font-semibold transition-colors duration-150",
                  saringan === id ? "bg-rimba text-awan" : "text-batu hover:bg-tinta/5",
                )}
              >
                {nama}
              </button>
            ))}
          </div>
        </div>
        {tampil.length > 0 ? (
          <ul className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {tampil.map((trip) => (
              <li key={trip.id}>
                <TripKartu trip={trip} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-4 rounded-card border border-dashed border-batu/30 px-6 py-12 text-center text-base text-batu">
            {saringan === "selesai" ? "Belum ada trip yang selesai." : "Belum ada trip di depan."}
          </p>
        )}
      </section>
  );
}
