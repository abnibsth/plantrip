"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { geserBulan, hariIni, hitungMundur, kisiBulan } from "@/features/trip/waktu";
import type { Trip } from "@/lib/api/client";
import { cn } from "@/lib/cn";
import { formatRentang } from "@/lib/format";

const HARI = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];
const namaBulan = new Intl.DateTimeFormat("id-ID", { month: "long", year: "numeric", timeZone: "UTC" });

/** One month at a time, with the days taken by a trip. Opens on the next trip. */
export function Kalender({ trips, utama }: { trips: readonly Trip[]; utama?: Trip }) {
  const kini = hariIni(Intl.DateTimeFormat().resolvedOptions().timeZone);
  const [bulan, setBulan] = useState((utama && utama.start_date > kini ? utama.start_date : kini).slice(0, 7));

  const isi = trips
    .filter((t) => t.start_date.slice(0, 7) <= bulan && t.end_date.slice(0, 7) >= bulan)
    .sort((a, b) => a.start_date.localeCompare(b.start_date));
  const terpakai = (tanggal: string) => isi.some((t) => t.start_date <= tanggal && tanggal <= t.end_date);

  return (
    <section className="grid gap-x-8 gap-y-6 rounded-card border border-batu/15 bg-awan p-5 sm:grid-cols-2">
      <div>
        <div className="flex items-center justify-between">
          <h2 className="text-h3 font-bold text-tinta" aria-live="polite">
            {namaBulan.format(new Date(`${bulan}-01T00:00:00Z`))}
          </h2>
          <div className="-mr-2 flex">
            <Geser nama="Bulan sebelumnya" onClick={() => setBulan(geserBulan(bulan, -1))}>
              <ChevronLeft size={20} strokeWidth={1.75} aria-hidden="true" />
            </Geser>
            <Geser nama="Bulan berikutnya" onClick={() => setBulan(geserBulan(bulan, 1))}>
              <ChevronRight size={20} strokeWidth={1.75} aria-hidden="true" />
            </Geser>
          </div>
        </div>
        {/* The list beside it says the same thing in words. */}
        <div aria-hidden="true" className="tabular mt-2 grid grid-cols-7 gap-y-1 text-center text-small">
          {HARI.map((h) => (
            <span key={h} className="py-1 font-semibold text-batu">
              {h}
            </span>
          ))}
          {kisiBulan(bulan).map((tanggal, i) =>
            tanggal ? (
              <span
                key={tanggal}
                className={cn(
                  "mx-0.5 grid h-9 place-items-center rounded-input",
                  terpakai(tanggal) ? "bg-rimba font-bold text-awan" : "text-tinta",
                  tanggal === kini && "ring-2 ring-laut ring-offset-1 ring-offset-awan",
                )}
              >
                {Number(tanggal.slice(8))}
              </span>
            ) : (
              <span key={`kosong-${i}`} />
            ),
          )}
        </div>
      </div>

      <div className="flex flex-col">
        <h3 className="text-base font-bold text-tinta">Trip di bulan ini</h3>
        {isi.length > 0 ? (
          <ul className="mt-1 flex flex-col divide-y divide-batu/15">
            {isi.map((trip) => (
              <li key={trip.id}>
                <Link href={`/trips/${trip.id}`} className="group block py-3">
                  <span className="block text-base font-semibold text-tinta wrap-anywhere group-hover:text-laut">
                    {trip.name}
                  </span>
                  <span className="block text-small text-batu">
                    {formatRentang(trip.start_date, trip.end_date)} · {hitungMundur(trip)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-base text-batu">Masih kosong. Cocok buat rencana baru.</p>
        )}
      </div>
    </section>
  );
}

function Geser({ nama, onClick, children }: { nama: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-label={nama}
      onClick={onClick}
      className="grid size-11 place-items-center rounded-button text-batu transition-colors duration-150 hover:bg-tinta/5 hover:text-tinta"
    >
      {children}
    </button>
  );
}
