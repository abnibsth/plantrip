"use client";

import { ArrowRight, CalendarDays, Circle, CircleCheck, MapPin } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

import { AvatarGroup } from "@/components/ui";
import type { Trip } from "@/lib/api/client";
import { cn } from "@/lib/cn";
import { formatRentang, formatRupiah } from "@/lib/format";

import { Sampul } from "./bagian";
import { daftarHari, hitungMundur, tahap } from "./waktu";

export function wajah(trip: Trip) {
  return trip.members.map((m) => ({ id: m.user_id, name: m.name, src: m.avatar_url }));
}

/**
 * The big one: a solid panel beside the cover. Text sits on rimba and never on
 * the photo, so it stays readable whichever cover the owner picked.
 */
export function TripUtama({
  trip,
  as: Judul = "h2",
  children,
}: {
  trip: Trip;
  as?: "h1" | "h2";
  children?: ReactNode;
}) {
  return (
    <section className="grid overflow-hidden rounded-card bg-rimba text-awan sm:grid-cols-[minmax(0,6fr)_minmax(0,5fr)]">
      <div className="flex flex-col p-6 lg:p-8">
        <p className="w-fit rounded-full bg-matahari px-3 py-1 text-small font-bold text-tinta">
          {hitungMundur(trip)}
        </p>
        <Judul className="mt-4 text-h2 font-extrabold text-balance wrap-anywhere">{trip.name}</Judul>
        <p className="mt-3 flex items-start gap-2 text-base">
          <MapPin size={18} strokeWidth={1.75} className="mt-1 shrink-0" aria-hidden="true" />
          <span className="wrap-anywhere">{trip.destination}</span>
        </p>
        <p className="mt-1 flex items-center gap-2 text-base">
          <CalendarDays size={18} strokeWidth={1.75} className="shrink-0" aria-hidden="true" />
          {formatRentang(trip.start_date, trip.end_date)}
        </p>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-4 pt-8">
          <AvatarGroup people={wajah(trip)} max={5} />
          {children}
        </div>
      </div>
      <div className="relative order-first h-44 sm:order-none sm:h-auto sm:min-h-72">
        <Sampul src={trip.cover_url} sizes="(min-width: 640px) 45vw, 100vw" priority />
      </div>
    </section>
  );
}

export function TripKartu({ trip }: { trip: Trip }) {
  const jumlahHari = daftarHari(trip).length;
  return (
    <Link
      href={`/trips/${trip.id}`}
      className="group flex h-full flex-col overflow-hidden rounded-card border border-batu/15 bg-awan transition-colors duration-150 hover:border-laut"
    >
      <div className="relative h-40">
        <Sampul src={trip.cover_url} sizes="(min-width: 1024px) 350px, (min-width: 640px) 50vw, 100vw" />
        <span
          className={cn(
            "absolute top-3 left-3 rounded-full px-3 py-1 text-small font-bold",
            tahap(trip) === "selesai" ? "bg-awan text-batu" : "bg-matahari text-tinta",
          )}
        >
          {hitungMundur(trip)}
        </span>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-h3 font-bold text-tinta wrap-anywhere group-hover:text-laut">{trip.name}</h3>
        <p className="mt-1 text-base text-batu wrap-anywhere">{trip.destination}</p>
        <p className="text-small text-batu">{formatRentang(trip.start_date, trip.end_date)}</p>
        <div className="mt-auto flex items-center justify-between gap-3 pt-5">
          <AvatarGroup people={wajah(trip)} size="kecil" max={3} />
          <span className="text-small font-semibold text-batu">
            {trip.planned_days} dari {jumlahHari} hari terisi
          </span>
        </div>
      </div>
    </Link>
  );
}

/** What is still missing, worked out from the trip itself. */
export function Persiapan({ trip }: { trip: Trip }) {
  const jumlahHari = daftarHari(trip).length;
  const langkah = [
    { beres: true, teks: "Tentukan tujuan dan tanggal", href: "" },
    { beres: trip.members.length > 1, teks: "Ajak teman", href: "/anggota" },
    { beres: trip.item_count > 0, teks: "Isi kegiatan pertama", href: "/itinerary" },
    {
      beres: trip.planned_days === jumlahHari,
      teks: `Isi semua hari (${trip.planned_days} dari ${jumlahHari})`,
      href: "/itinerary",
    },
    { beres: trip.estimated_cost > 0, teks: "Perkirakan biayanya", href: "/itinerary" },
  ];
  const beres = langkah.filter((l) => l.beres).length;

  return (
    <section className="rounded-card border border-batu/15 bg-awan p-5">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-h3 font-bold text-tinta">Persiapan</h2>
        <p className="tabular text-small font-semibold text-batu">
          {beres} dari {langkah.length}
        </p>
      </div>
      <Batang bagian={beres / langkah.length} className="mt-3" />
      <ul className="mt-3 flex flex-col">
        {langkah.map(({ beres, teks, href }) => (
          <li key={teks}>
            {beres ? (
              <span className="flex min-h-11 items-center gap-3 text-base text-batu">
                <CircleCheck size={20} strokeWidth={1.75} className="shrink-0 text-daun" aria-hidden="true" />
                <span className="line-through">{teks}</span>
                <span className="sr-only">(beres)</span>
              </span>
            ) : (
              <Link
                href={`/trips/${trip.id}${href}`}
                className="group flex min-h-11 items-center gap-3 text-base font-semibold text-tinta hover:text-laut"
              >
                <Circle size={20} strokeWidth={1.75} className="shrink-0 text-batu" aria-hidden="true" />
                {teks}
                <ArrowRight size={18} strokeWidth={1.75} className="ml-auto shrink-0 text-laut" aria-hidden="true" />
              </Link>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

/** A plain progress bar. Decorative: the number is always written beside it. */
export function Batang({ bagian, className }: { bagian: number; className?: string }) {
  return (
    <div className={cn("h-2 overflow-hidden rounded-full bg-kabut", className)} aria-hidden="true">
      <div
        className="h-full origin-left rounded-full bg-daun transition-transform duration-300 ease-masuk"
        style={{ transform: `scaleX(${Math.min(1, Math.max(0, bagian))})` }}
      />
    </div>
  );
}

export function PerkiraanBiaya({ trip }: { trip: Trip }) {
  return (
    <section className="flex flex-col rounded-card border border-batu/15 bg-awan p-5">
      <h2 className="text-h3 font-bold text-tinta">Perkiraan biaya</h2>
      <p className="tabular mt-4 font-display text-h2 font-extrabold text-tinta">
        {formatRupiah(trip.estimated_cost)}
      </p>
      <p className="mt-1 text-base text-batu">
        {trip.estimated_cost === 0
          ? "Isi perkiraan biaya di tiap kegiatan, totalnya muncul di sini."
          : trip.members.length > 1
            ? // Only a feel for the size of it. Real splitting, down to the last
              // rupiah, is the server's job once expenses exist.
              `Sekitar ${formatRupiah(Math.ceil(trip.estimated_cost / trip.members.length))} per orang untuk ${trip.members.length} orang.`
            : `Dari ${trip.item_count} kegiatan di itinerary.`}
      </p>
    </section>
  );
}
