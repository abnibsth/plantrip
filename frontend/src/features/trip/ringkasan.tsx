"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { Avatar } from "@/components/ui";
import { Agenda } from "@/features/itinerary/agenda";
import { useItinerary } from "@/features/itinerary/api";
import { biayaPerKategori, KATEGORI } from "@/features/itinerary/kategori";
import { formatRupiah } from "@/lib/format";

import { PERAN } from "./bagian";
import { Batang, PerkiraanBiaya, Persiapan, TripUtama } from "./kartu";
import { useTripIni } from "./ruang";

export function Ringkasan() {
  const trip = useTripIni();
  const { data: items = [] } = useItinerary(trip.id);
  const rincian = biayaPerKategori(items);

  return (
    <div className="flex flex-col gap-6">
      <TripUtama trip={trip} as="h1" />

      <div className="grid gap-6 md:grid-cols-2">
        <Agenda trip={trip} />
        <Persiapan trip={trip} />

        <PerkiraanBiaya trip={trip} />
        <section className="rounded-card border border-batu/15 bg-awan p-5">
          <h2 className="text-h3 font-bold text-tinta">Biaya per kategori</h2>
          {rincian.length === 0 ? (
            <p className="mt-3 text-base text-batu">Belum ada kegiatan yang diisi perkiraan biayanya.</p>
          ) : (
            <ul className="mt-4 flex flex-col gap-4">
              {rincian.map(({ kategori, jumlah }) => (
                <li key={kategori}>
                  <p className="flex justify-between gap-3 text-base text-tinta">
                    {KATEGORI[kategori].nama}
                    <span className="tabular font-semibold">{formatRupiah(jumlah)}</span>
                  </p>
                  <Batang bagian={jumlah / trip.estimated_cost} className="mt-1.5" />
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-card border border-batu/15 bg-awan p-5 md:col-span-2">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-h3 font-bold text-tinta">Yang ikut ({trip.members.length})</h2>
            <Link
              href={`/trips/${trip.id}/anggota`}
              className="-my-2 inline-flex min-h-11 items-center gap-1 text-small font-semibold text-laut hover:underline"
            >
              {trip.role === "owner" ? "Ajak teman" : "Lihat anggota"}
              <ArrowRight size={16} strokeWidth={1.75} aria-hidden="true" />
            </Link>
          </div>
          <ul className="mt-3 grid gap-4 sm:grid-cols-2">
            {trip.members.map((m) => (
              <li key={m.user_id} className="flex min-w-0 items-center gap-3">
                <Avatar name={m.name} src={m.avatar_url} />
                <span className="min-w-0">
                  <span className="block truncate text-base font-semibold text-tinta">{m.name}</span>
                  <span className="block text-small text-batu">{PERAN[m.role]}</span>
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
