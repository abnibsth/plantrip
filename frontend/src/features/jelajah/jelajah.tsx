"use client";

import { ChevronLeft, ChevronRight, Shuffle } from "lucide-react";
import Image from "next/image";
import { lazy, Suspense, useMemo, useState } from "react";

import { Button } from "@/components/ui";
import { cn } from "@/lib/cn";

import { urutkan } from "./bukit";
import { Detail } from "./detail";
import { JENIS, type Jenis } from "./jenis";
import { jarak, KOTA, type Kota } from "./kota";
import { Panorama } from "./panorama";
import type { Suasana } from "./suasana";
import type { Tempat } from "./tempat";

// The map library is larger than the rest of the page put together, so it is
// only fetched once somebody opens the map.
const PetaTempat = lazy(() => import("./peta-tempat"));

const TAMPILAN = [
  { id: "alam", nama: "Panorama" },
  { id: "peta", nama: "Peta" },
  { id: "daftar", nama: "Daftar" },
] as const;

const DAERAH = Object.keys(KOTA) as Kota[];
const PILIHAN_KOTA = [{ id: null, nama: "Semua daerah" }, ...DAERAH.map((id) => ({ id, nama: KOTA[id].nama }))];

/** Nature spots per area, to wander through before there is a trip. */
export function Jelajah({ tempat, alam }: { tempat: readonly Tempat[]; alam: Suasana }) {
  const [kota, setKota] = useState<Kota | null>("jakarta");
  const [jenis, setJenis] = useState<Jenis | null>(null);
  const [tampilan, setTampilan] = useState<(typeof TAMPILAN)[number]["id"]>("alam");
  const [pilihan, setPilihan] = useState<string>(KOTA.jakarta.awal);
  const [petaGoogle, setPetaGoogle] = useState(false);

  // null is the whole country.
  const sekota = useMemo(() => tempat.filter((t) => !kota || t.kota === kota), [tempat, kota]);
  const daftar = useMemo(() => urutkan(sekota.filter((t) => !jenis || t.jenis === jenis)), [sekota, jenis]);
  const di = Math.max(0, daftar.findIndex((t) => t.slug === pilihan));
  const terpilih = daftar[di]!;

  const tetangga = useMemo(
    () =>
      sekota
        .filter((t) => t.slug !== terpilih.slug)
        .map((t) => ({ t, km: Math.round(jarak(terpilih, t)) }))
        .sort((a, b) => a.km - b.km)
        .slice(0, 4),
    [sekota, terpilih],
  );

  const gantiKota = (baru: Kota | null) => {
    if (baru === kota) return;
    setKota(baru);
    setJenis(null);
    // The whole country keeps the place being looked at.
    if (baru) setPilihan(KOTA[baru].awal);
  };
  const geser = (n: number) => setPilihan(daftar[(di + n + daftar.length) % daftar.length]!.slug);
  const acak = () => {
    const lain = daftar.filter((t) => t.slug !== terpilih.slug);
    setPilihan(lain[Math.floor(Math.random() * lain.length)]!.slug);
  };

  return (
    <div>
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-4">
        {/* One row to swipe on a phone, wrapped where there is room. */}
        <div role="group" aria-label="Pilih daerah" className="-mx-4 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0">
          {PILIHAN_KOTA.map(({ id, nama }) => (
            <Keping key={nama} aktif={kota === id} onClick={() => gantiKota(id)}>
              {nama}
            </Keping>
          ))}
        </div>
        <div className="flex flex-col gap-4 lg:flex-row-reverse lg:items-center lg:justify-between">
          <Pilihan label="Tampilan" isi={TAMPILAN} aktif={tampilan} onPilih={setTampilan} />
          <div role="group" aria-label="Saring jenis tempat" className="-mx-4 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0">
            <Keping aktif={!jenis} onClick={() => setJenis(null)}>
              Semua jenis
            </Keping>
            {/* Bandung has no sea, so an area only offers the kinds it has. */}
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
      </div>

      {/* Edge to edge, out of the section's own padding. */}
      <div className="relative -mx-4 mt-6 sm:-mx-6 lg:-mx-20">
        {tampilan === "alam" ? (
          <Panorama daftar={daftar} pilihan={terpilih.slug} onPilih={setPilihan} alam={alam} />
        ) : tampilan === "peta" ? (
          <Suspense fallback={<div role="status" className="grid h-[30rem] place-items-center bg-langit-siang text-base text-batu sm:h-[34rem]">Memuat peta…</div>}>
            <PetaTempat daftar={daftar} pilihan={terpilih.slug} onPilih={setPilihan} />
          </Suspense>
        ) : (
          <div className="px-4 pb-6 sm:px-6 lg:px-20">
            {/* The whole country is long, so it scrolls in a box of its own. */}
            <div className={cn("mx-auto max-w-6xl", !kota && "max-h-[40rem] overflow-y-auto rounded-card bg-awan/40 p-3 sm:p-4")}>
              {DAERAH.map((d) => ({ d, isi: daftar.filter((t) => t.kota === d) }))
                .filter(({ isi }) => isi.length)
                .map(({ d, isi }) => (
                  <section key={d} aria-label={KOTA[d].nama} className="mb-6 last:mb-0">
                    {kota ? null : (
                      <p className="mb-3 text-h3 font-extrabold text-tinta">
                        {KOTA[d].nama} <span className="text-base font-semibold text-batu">{isi.length} tempat</span>
                      </p>
                    )}
                    <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
                      {isi.map((t) => (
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
                            <span className="relative block aspect-[4/3] w-full overflow-hidden bg-langit-siang">
                              <Image src={t.foto.src} alt="" fill sizes="(min-width: 1024px) 220px, 50vw" className="object-cover transition-transform duration-300 ease-masuk group-hover:scale-105" />
                            </span>
                            <span className="p-3">
                              <span className="block text-base font-bold text-tinta">{t.nama}</span>
                              <span className="block text-small text-batu">{t.km} km dari {KOTA[t.kota].patokan}</span>
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  </section>
                ))}
            </div>
          </div>
        )}
      </div>

      <div className="mx-auto mt-4 w-full max-w-6xl">
        <div className="flex items-center gap-2 pb-4">
          <Button variant="halus" className="bg-awan px-3" aria-label="Tempat sebelumnya" onClick={() => geser(-1)} icon={<ChevronLeft size={20} strokeWidth={1.75} aria-hidden="true" />} />
          <Button variant="halus" className="bg-awan px-3" aria-label="Tempat berikutnya" onClick={() => geser(1)} icon={<ChevronRight size={20} strokeWidth={1.75} aria-hidden="true" />} />
          <p className="tabular text-small font-semibold whitespace-nowrap text-batu sm:text-base">
            {di + 1} dari {daftar.length}
          </p>
          <Button variant="kedua" className="ml-auto px-3 whitespace-nowrap sm:px-4" onClick={acak} icon={<Shuffle size={18} strokeWidth={1.75} aria-hidden="true" />}>
            Pilihin dong
          </Button>
        </div>
        <Detail
          tempat={terpilih}
          tetangga={tetangga}
          onPilih={(slug) => {
            // A neighbour may be of a kind that is filtered out.
            setJenis(null);
            setPilihan(slug);
          }}
          gambarPeta={alam.peta}
          petaGoogle={petaGoogle}
          onPetaGoogle={() => setPetaGoogle(true)}
        />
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
