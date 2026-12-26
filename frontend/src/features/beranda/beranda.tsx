"use client";

import { ArrowRight, Plus } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";

import { Button, buttonClass } from "@/components/ui";
import { Agenda } from "@/features/itinerary/agenda";
import { TEMPAT, type Tempat, tripDari } from "@/features/jelajah/tempat";
import { useSession } from "@/features/session/session";
import { useTrips } from "@/features/trip/api";
import { GagalMuat, Rangka } from "@/features/trip/bagian";
import { BikinTrip } from "@/features/trip/bikin-trip";
import { PerkiraanBiaya, Persiapan, TripKartu } from "@/features/trip/kartu";
import type { IsiTrip } from "@/features/trip/trip-form";
import { daftarHari, tahap, tripTerdekat } from "@/features/trip/waktu";
import type { Trip } from "@/lib/api/client";

import { IdeTujuan } from "./ide";
import { Kalender } from "./kalender";
import { Pembuka } from "./pembuka";
import { PilihTrip } from "./pilih-trip";

/** What is open: the new-trip form, or first the question which trip to use. */
type Buka = { jenis: "form"; awal?: Partial<IsiTrip>; tempat?: Tempat } | { jenis: "pilih"; tempat: Tempat };

/** The first page after signing in: what is next, and where to go after that. */
export function Beranda() {
  const { data: trips, error, refetch } = useTrips();
  // ?ke= comes from "Simpan ke trip" on the landing page.
  const ke = useSearchParams().get("ke");
  const [dibawa, setDibawa] = useState(() => TEMPAT.find((t) => t.slug === ke));
  const [buka, setBuka] = useState<Buka | null>(null);
  const bikin = () => setBuka({ jenis: "form" });
  const bikinKe = (tempat: Tempat) => setBuka({ jenis: "form", awal: tripDari(tempat), tempat });
  const bisaDiisi = trips?.filter((t) => t.role !== "viewer" && tahap(t) !== "selesai") ?? [];
  // Decided once, as soon as the trips are known: the trip made in the form
  // must not turn it into the question halfway through.
  if (dibawa && (trips || error)) {
    setDibawa(undefined);
    if (bisaDiisi.length > 0) setBuka({ jenis: "pilih", tempat: dibawa });
    else bikinKe(dibawa);
  }
  const tutup = () => {
    setBuka(null);
    // Otherwise a reload opens the form again.
    if (ke) window.history.replaceState(null, "", "/beranda");
  };
  const utama = trips && tripTerdekat(trips);

  return (
    <main className="flex-1 pb-28 md:pb-16">
      <Pembuka
        trip={utama}
        keterangan={trips ? sapaan(trips) : error ? "Trip kamu belum bisa diambil." : "Sebentar, trip kamu lagi diambil."}
        onBikin={trips ? bikin : undefined}
      />
      {/* relative, so the cards sit in front of the hills they overlap. */}
      <div className="relative mx-auto mt-6 flex w-full max-w-6xl flex-col gap-12 px-4 sm:-mt-10 sm:px-6">
        {trips ? (
          <>
            {trips.length > 0 ? <Isi trips={trips} utama={utama} onBikin={bikin} /> : <CaraMulai />}
            <IdeTujuan judul={trips.length > 0 ? "Mau ke mana lagi?" : "Mau ke mana?"} onPilih={(awal) => setBuka({ jenis: "form", awal })} />
          </>
        ) : error ? (
          <GagalMuat error={error} onUlang={() => void refetch()} />
        ) : (
          <div role="status" aria-label="Memuat beranda" className="grid gap-6 lg:grid-cols-3">
            <Rangka className="h-72 lg:col-span-2" />
            <Rangka className="h-72" />
          </div>
        )}
      </div>
      {buka?.jenis === "pilih" ? (
        <PilihTrip tempat={buka.tempat} trips={bisaDiisi} onBaru={() => bikinKe(buka.tempat)} onClose={tutup} />
      ) : (
        <BikinTrip open={buka !== null} awal={buka?.awal} tempat={buka?.tempat} onClose={tutup} />
      )}
    </main>
  );
}

function sapaan(trips: readonly Trip[]): string {
  if (trips.length === 0) return "Liburan berikutnya mulai dari sini.";
  const tahapan = trips.map((t) => tahap(t));
  if (tahapan.includes("jalan")) return "Lagi liburan, nih. Selamat menikmati!";
  const depan = tahapan.filter((t) => t === "datang").length;
  return depan > 0 ? `Ada ${depan} trip di depan mata.` : "Belum ada trip baru. Ke mana lagi habis ini?";
}

function Isi({ trips, utama, onBikin }: { trips: readonly Trip[]; utama?: Trip; onBikin: () => void }) {
  // What comes after the big one, soonest first; then the most recent memories.
  const lain = trips
    .filter((t) => t.id !== utama?.id)
    .sort((a, b) => {
      const selesaiA = tahap(a) === "selesai";
      const selesaiB = tahap(b) === "selesai";
      if (selesaiA !== selesaiB) return selesaiA ? 1 : -1;
      return selesaiA ? b.end_date.localeCompare(a.end_date) : a.start_date.localeCompare(b.start_date);
    })
    .slice(0, 3);

  return (
    <>
      <div className="grid gap-6 lg:grid-cols-3">
        {utama ? (
          <>
            <div className="grid lg:col-span-2">
              <Agenda trip={utama} />
            </div>
            <Persiapan trip={utama} />
          </>
        ) : null}
        <div className="grid lg:col-span-2">
          <Kalender trips={trips} utama={utama} />
        </div>
        <div className="flex flex-col gap-6">
          {utama ? <PerkiraanBiaya trip={utama} /> : null}
          <Jejak trips={trips} />
        </div>
      </div>

      <section>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-h2 font-extrabold text-tinta">Trip lainnya</h2>
          <div className="flex flex-wrap gap-2">
            <Link href="/trips" className={buttonClass({ variant: "halus" })}>
              Lihat semua
              <ArrowRight size={18} strokeWidth={1.75} aria-hidden="true" />
            </Link>
            <Button
              variant="utama"
              icon={<Plus size={20} strokeWidth={1.75} aria-hidden="true" />}
              onClick={onBikin}
            >
              Bikin trip
            </Button>
          </div>
        </div>
        {lain.length > 0 ? (
          <ul className="mt-5 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {lain.map((trip) => (
              <li key={trip.id}>
                <TripKartu trip={trip} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-5 rounded-card border border-dashed border-batu/30 px-6 py-8 text-center text-base text-batu">
            Baru ada satu trip. Yang berikutnya bisa mulai dari ide di bawah.
          </p>
        )}
      </section>
    </>
  );
}

/** Totals over every trip, past and planned. */
function Jejak({ trips }: { trips: readonly Trip[] }) {
  const user = useSession();
  const teman = new Set(trips.flatMap((t) => t.members.map((m) => m.user_id)));
  teman.delete(user.id);
  const angka = [
    { nama: "Trip", nilai: trips.length },
    { nama: "Hari", nilai: trips.reduce((n, t) => n + daftarHari(t).length, 0) },
    { nama: "Teman", nilai: teman.size },
  ];
  return (
    <section className="flex flex-1 flex-col rounded-card bg-langit-siang p-5">
      <h2 className="text-h3 font-bold text-tinta">Semua liburan kamu</h2>
      <dl className="mt-auto grid grid-cols-3 gap-3 pt-4">
        {angka.map(({ nama, nilai }) => (
          <div key={nama} className="flex flex-col-reverse">
            <dt className="text-small text-batu">{nama}</dt>
            <dd className="tabular font-display text-h2 font-extrabold text-tinta">{nilai}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

const LANGKAH = [
  { judul: "Bikin trip", isi: "Isi tujuan dan tanggalnya. Semuanya masih bisa diubah nanti." },
  { judul: "Ajak teman", isi: "Kirim satu link. Mereka tinggal klik lalu masuk." },
  { judul: "Susun bareng", isi: "Isi kegiatan per hari, lengkap dengan jam dan perkiraan biayanya." },
];

function CaraMulai() {
  return (
    <section className="rounded-card border border-batu/15 bg-awan p-6 lg:p-8">
      <h2 className="text-h3 font-bold text-tinta">Belum ada trip. Mulainya gampang.</h2>
      <ol className="mt-5 grid gap-6 sm:grid-cols-3">
        {LANGKAH.map(({ judul, isi }, i) => (
          <li key={judul} className="flex gap-4">
            <span
              aria-hidden="true"
              className="grid size-10 shrink-0 place-items-center rounded-full bg-langit-siang font-display text-base font-bold text-laut"
            >
              {i + 1}
            </span>
            <span>
              <span className="block text-base font-bold text-tinta">{judul}</span>
              <span className="block text-base text-batu">{isi}</span>
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}
