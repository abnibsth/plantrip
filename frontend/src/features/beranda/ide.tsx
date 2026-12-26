"use client";

import { Plus } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import type { IsiTrip } from "@/features/trip/trip-form";
import { cn } from "@/lib/cn";

/**
 * Places to start a trip from. Only photographs whose location is confirmed in
 * docs/CREDITS.md may be named here.
 */
const IDE = [
  { nama: "Nusa Penida", daerah: "Bali", foto: "/foto/nusa-penida.jpg", timezone: "Asia/Makassar" },
  { nama: "Bandung", daerah: "Jawa Barat", foto: "/foto/bandung.jpg", timezone: "Asia/Jakarta" },
  { nama: "Raja Ampat", daerah: "Papua Barat Daya", foto: "/foto/raja-ampat.jpg", timezone: "Asia/Jayapura" },
  { nama: "Bromo", daerah: "Jawa Timur", foto: "/foto/bromo.jpg", timezone: "Asia/Jakarta" },
  { nama: "Pulau Padar", daerah: "Labuan Bajo", foto: "/foto/padar.jpg", timezone: "Asia/Makassar" },
] as const;

/** Picking a place opens the new-trip form with everything but the dates. */
export function IdeTujuan({
  judul,
  onPilih,
}: {
  judul: string;
  onPilih: (awal: Partial<IsiTrip>) => void;
}) {
  return (
    <section>
      <h2 className="text-h2 font-extrabold text-tinta">{judul}</h2>
      <p className="mt-1 text-base text-batu">Pilih tempatnya, tinggal isi tanggal.</p>
      <ul className="mt-5 grid auto-rows-[13rem] grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {IDE.map(({ nama, daerah, foto, timezone }, i) => (
          <li key={nama} className={cn(i === 0 && "sm:col-span-2 lg:row-span-2")}>
            <button
              type="button"
              aria-label={`Bikin trip ke ${nama}, ${daerah}`}
              onClick={() =>
                onPilih({
                  name: `Liburan ke ${nama}`,
                  destination: `${nama}, ${daerah}`,
                  timezone,
                  cover_url: foto,
                })
              }
              className="group relative block size-full overflow-hidden rounded-card text-left"
            >
              <Image
                src={foto}
                alt=""
                fill
                sizes={i === 0 ? "(min-width: 1024px) 550px, 100vw" : "(min-width: 1024px) 270px, (min-width: 640px) 50vw, 100vw"}
                className="object-cover transition-transform duration-300 ease-masuk group-hover:scale-105"
              />
              {/* Solid, so the name stays readable over any photograph. */}
              <span className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-2 rounded-button bg-awan px-4 py-2">
                <span className="min-w-0">
                  <span className="block font-display text-base font-bold text-tinta">{nama}</span>
                  <span className="block text-small text-batu">{daerah}</span>
                </span>
                <Plus size={20} strokeWidth={1.75} className="shrink-0 text-laut" aria-hidden="true" />
              </span>
            </button>
          </li>
        ))}
      </ul>
      <Link
        href="/kredit-foto"
        className="mt-2 inline-flex min-h-11 items-center text-small text-batu underline underline-offset-2 hover:text-tinta"
      >
        Kredit foto
      </Link>
    </section>
  );
}
