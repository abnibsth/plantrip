"use client";

import { ArrowRight, CalendarPlus } from "lucide-react";
import Link from "next/link";

import { GagalMuat, Rangka } from "@/features/trip/bagian";
import { hariIni } from "@/features/trip/waktu";
import type { ItineraryItem, Trip } from "@/lib/api/client";
import { formatJam, formatTanggal } from "@/lib/format";

import { useItinerary } from "./api";
import { KATEGORI } from "./kategori";

/** The next few things on the plan, skipping days that are already over. */
export function berikutnya(items: readonly ItineraryItem[], kini: string, maks = 4) {
  return items.filter((i): i is ItineraryItem & { day: string } => i.day !== null && i.day >= kini).slice(0, maks);
}

export function Agenda({ trip }: { trip: Trip }) {
  const { data, error, refetch } = useItinerary(trip.id);
  const alamat = `/trips/${trip.id}/itinerary`;

  if (error && !data) return <GagalMuat error={error} onUlang={() => void refetch()} />;
  if (!data) return <Rangka className="h-72" />;

  const daftar = berikutnya(data, hariIni(trip.timezone));

  return (
    <section className="flex flex-col rounded-card border border-batu/15 bg-awan p-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-h3 font-bold text-tinta">Agenda berikutnya</h2>
        <Link
          href={alamat}
          className="-my-2 inline-flex min-h-11 items-center gap-1 text-small font-semibold text-laut hover:underline"
        >
          Lihat semua
          <ArrowRight size={16} strokeWidth={1.75} aria-hidden="true" />
        </Link>
      </div>

      {daftar.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-2 py-8 text-center">
          <CalendarPlus size={24} strokeWidth={1.75} className="text-laut" aria-hidden="true" />
          <p className="max-w-xs text-base text-batu">
            {data.length === 0
              ? "Belum ada kegiatan. Mulai dari satu tempat yang paling pengin didatangi."
              : "Nggak ada kegiatan terjadwal dari hari ini ke depan."}
          </p>
        </div>
      ) : (
        <ol className="mt-2 flex flex-col divide-y divide-batu/15">
          {daftar.map((item) => {
            const { Ikon } = KATEGORI[item.category];
            return (
              <li key={item.id} className="flex items-center gap-4 py-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-button bg-langit-siang text-laut">
                  <Ikon size={20} strokeWidth={1.75} aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  <span className="block text-base font-semibold text-tinta wrap-anywhere">{item.title}</span>
                  <span className="block text-small text-batu">
                    {formatTanggal(item.day)}
                    {item.start_time ? ` · ${formatJam(item.start_time, trip.timezone)}` : ""}
                  </span>
                </span>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
