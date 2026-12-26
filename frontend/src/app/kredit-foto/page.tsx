import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { LISENSI } from "@/features/jelajah/tempat";
import { KREDIT_FOTO } from "@/features/kredit/foto";

export const metadata: Metadata = {
  title: "Kredit foto",
  description: "Fotografer dan lisensi foto-foto yang dipakai di PlanTrip.",
};

const TAUTAN = "underline underline-offset-2 hover:text-tinta";

export default function KreditFotoPage() {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 sm:py-14">
      <Link
        href="/"
        className="inline-flex min-h-11 items-center gap-2 text-base font-semibold text-laut hover:underline"
      >
        <ArrowLeft size={18} strokeWidth={1.75} aria-hidden="true" />
        Halaman depan
      </Link>
      <h1 className="mt-4 font-display text-h2 font-extrabold text-tinta">Kredit foto</h1>
      <p className="prosa mt-3 text-base text-batu">
        Terima kasih buat para fotografer yang membolehkan karyanya dipakai. Ukuran semua foto
        diperkecil, dan beberapa disesuaikan terangnya. Foto di bagian Jelajah, voting, dan contoh
        rute punya kredit sendiri di sebelahnya.
      </p>

      <ul className="mt-8 grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2 lg:grid-cols-4">
        {KREDIT_FOTO.map((f) => (
          <li key={f.foto}>
            <div className="relative aspect-[3/2] overflow-hidden rounded-card bg-kabut">
              <Image
                src={f.foto}
                alt=""
                fill
                sizes="(min-width: 1024px) 270px, (min-width: 640px) 50vw, 100vw"
                className="object-cover"
              />
            </div>
            <p className="mt-2 text-base font-semibold text-tinta">{f.daerah}</p>
            <p className="text-small text-batu">
              Foto:{" "}
              <a href={f.sumber} target="_blank" rel="noreferrer" className={TAUTAN}>
                {f.oleh}
              </a>
              ,{" "}
              <a href={LISENSI[f.lisensi as keyof typeof LISENSI]} target="_blank" rel="noreferrer" className={TAUTAN}>
                {f.lisensi}
              </a>
            </p>
          </li>
        ))}
      </ul>
    </main>
  );
}
