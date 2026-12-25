"use client";

import { ChevronLeft, ChevronRight, Shuffle } from "lucide-react";
import Image from "next/image";
import { lazy, Suspense, useMemo, useState } from "react";

import { Button } from "@/components/ui";
import { cn } from "@/lib/cn";

import { urutkan } from "./bukit";
import { Detail } from "./detail";
import { JENIS, type Jenis } from "./jenis";
import { KOTA, type Kota } from "./kota";
import { Panorama } from "./panorama";
import type { Tempat } from "./tempat";

// The map library is larger than the rest of the page put together, so it is
// only fetched once somebody opens the map.
const PetaTempat = lazy(() => import("./peta-tempat"));

const TAMPILAN = [
  { id: "alam", nama: "Panorama" },
  { id: "peta", nama: "Peta" },
  { id: "daftar", nama: "Daftar" },
] as const;

const PILIHAN_KOTA = (Object.keys(KOTA) as Kota[]).map((id) => ({ id, nama: KOTA[id].nama }));

/** Nature spots around a city, to wander through before there is a trip. */
export function Jelajah({ tempat }: { tempat: readonly Tempat[] }) {
  const [kota, setKota] = useState<Kota>("jakarta");
  const [jenis, setJenis] = useState<Jenis | null>(null);
  const [tampilan, setTampilan] = useState<(typeof TAMPILAN)[number]["id"]>("alam");
  const [pilihan, setPilihan] = useState<string>(KOTA.jakarta.awal);
  const [petaGoogle, setPetaGoogle] = useState(false);

  const sekota = useMemo(() => tempat.filter((t) => t.kota === kota), [tempat, kota]);
  const daftar = useMemo(() => urutkan(sekota.filter((t) => !jenis || t.jenis === jenis)), [sekota, jenis]);
  const di = Math.max(0, daftar.findIndex((t) => t.slug === pilihan));
  const terpilih = daftar[di]!;

  const gantiKota = (baru: Kota) => {
    if (baru === kota) return;
    setKota(baru);
    setJenis(null);
    setPilihan(KOTA[baru].awal);
  };
  const geser = (n: number) => setPilihan(daftar[(di + n + daftar.length) % daftar.length]!.slug);
  const acak = () => {
    const lain = daftar.filter((t) => t.slug !== terpilih.slug);
    setPilihan(lain[Math.floor(Math.random() * lain.length)]!.slug);
  };

  return (
    <div>
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <Pilihan label="Berangkat dari" isi={PILIHAN_KOTA} aktif={kota} onPilih={gantiKota} />
          <Pilihan label="Tampilan" isi={TAMPILAN} aktif={tampilan} onPilih={setTampilan} />
        </div>
        <div role="group" aria-label="Saring jenis tempat" className="-mx-4 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0">
          <Keping aktif={!jenis} onClick={() => setJenis(null)}>
            Semua
          </Keping>
          {/* Bandung has no sea, so a city only offers the kinds it has. */}
          {(Object.keys(JENIS) as Jenis[])
            .filter((j) => sekota.some((t) => t.jenis === j))
            .map((j) => {
              const { nama, Ikon } = JENIS[j];
              return (
                <Keping key={j} aktif={jenis === j} onClick={() => setJenis(j)}>
                  <Ikon size={18} strokeWidth={1.75} aria-hidden="true" />
                  {nama}
                </Keping>
              );
            })}
        </div>
      </div>

      {/* Edge to edge, out of the section's own padding. */}
      <div className="relative -mx-4 mt-6 sm:-mx-6 lg:-mx-20">
        {tampilan === "alam" ? (
          <Panorama daftar={daftar} pilihan={terpilih.slug} onPilih={setPilihan} />
        ) : tampilan === "peta" ? (
          <Suspense fallback={<div role="status" className="grid h-[30rem] place-items-center bg-langit-siang text-base text-batu sm:h-[34rem]">Memuat peta…</div>}>
            <PetaTempat daftar={daftar} pilihan={terpilih.slug} onPilih={setPilihan} />
          </Suspense>
        ) : (
          <div className="px-4 pb-6 sm:px-6 lg:px-20">
            <ul className="mx-auto grid max-w-6xl grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
              {daftar.map((t) => (
                <li key={t.slug}>
                  <button
                    type="button"
                    aria-pressed={t.slug === terpilih.slug}
                    onClick={() => setPilihan(t.slug)}
                    className={cn(
                      "group flex size-full flex-col overflow-hidden rounded-card border-2 bg-awan text-left transition-colors duration-150",
                      t.slug === terpilih.slug ? "border-rimba" : "border-transparent hover:border-laut",
                    )}
                  >
                    <span className="relative block aspect-[4/3] w-full bg-langit-siang">
                      <Image src={t.foto.src} alt="" fill sizes="(min-width: 1024px) 220px, 50vw" className="object-cover" />
                    </span>
                    <span className="p-3">
                      <span className="block text-base font-bold text-tinta">{t.nama}</span>
                      <span className="block text-small text-batu">{t.km} km dari {KOTA[t.kota].patokan}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <div className="mx-auto mt-4 w-full max-w-6xl">
        <div className="flex items-center gap-2 pb-4">
          <Button variant="halus" className="bg-awan px-3" aria-label="Tempat sebelumnya" onClick={() => geser(-1)} icon={<ChevronLeft size={20} strokeWidth={1.75} aria-hidden="true" />} />
          <Button variant="halus" className="bg-awan px-3" aria-label="Tempat berikutnya" onClick={() => geser(1)} icon={<ChevronRight size={20} strokeWidth={1.75} aria-hidden="true" />} />
          <p className="tabular text-base font-semibold whitespace-nowrap text-batu">
            {di + 1} dari {daftar.length}
          </p>
          <Button variant="kedua" className="ml-auto px-4 whitespace-nowrap" onClick={acak} icon={<Shuffle size={18} strokeWidth={1.75} aria-hidden="true" />}>
            Pilihin dong
          </Button>
        </div>
        <Detail tempat={terpilih} petaGoogle={petaGoogle} onPetaGoogle={() => setPetaGoogle(true)} />
      </div>
    </div>
  );
}

/** One of a few, side by side. */
function Pilihan<T extends string>({
  label,
  isi,
  aktif,
  onPilih,
}: {
  label: string;
  isi: readonly { id: T; nama: string }[];
  aktif: T;
  onPilih: (id: T) => void;
}) {
  return (
    <div role="group" aria-label={label} className="flex w-fit gap-1 rounded-button bg-awan p-1">
      {isi.map(({ id, nama }) => (
        <button
          key={id}
          type="button"
          aria-pressed={aktif === id}
          onClick={() => onPilih(id)}
          className={cn(
            "min-h-11 rounded-input px-4 text-base font-semibold transition-colors duration-150",
            aktif === id ? "bg-rimba text-awan" : "text-batu hover:bg-tinta/5",
          )}
        >
          {nama}
        </button>
      ))}
    </div>
  );
}

function Keping({ aktif, onClick, children }: { aktif: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={aktif}
      onClick={onClick}
      className={cn(
        "inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full px-4 text-base font-semibold transition-colors duration-150",
        aktif ? "bg-rimba text-awan" : "bg-awan text-tinta hover:text-laut",
      )}
    >
      {children}
    </button>
  );
}
