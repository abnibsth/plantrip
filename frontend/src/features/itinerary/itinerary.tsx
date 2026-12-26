"use client";

import { List, Map as IkonPeta, Plus } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useCallback, useMemo, useRef, useState } from "react";

import { Button, useToast } from "@/components/ui";
import { useTempat } from "@/features/tempat/api";
import { CariTempat } from "@/features/tempat/cari-tempat";
import { TaruhPin } from "@/features/tempat/taruh-pin";
import { GagalMuat, Konfirmasi, Rangka } from "@/features/trip/bagian";
import { useTripIni } from "@/features/trip/ruang";
import { daftarHari, hariIni } from "@/features/trip/waktu";
import type { ItineraryItem, Place, Trip } from "@/lib/api/client";
import { cn } from "@/lib/cn";
import { formatRupiah, formatTanggal } from "@/lib/format";
import { geserKe } from "@/lib/geser";
import { useLebar } from "@/lib/use-lebar";

import { useHapusItem, useItinerary } from "./api";
import { Hari } from "./hari";
import { ItemForm } from "./item-form";
import { jumlahBiaya } from "./kategori";
import { PanelPeta } from "./panel-peta";
import { susunTitik, type Titik } from "./titik";

/** What the form is open for: a new item on a day, or an existing one. */
type Buka = { hari: string; item?: ItineraryItem; awal?: { title: string; place_id: string } };

const KOSONG: readonly Place[] = [];

/** ?peta= value for putting down a new pin. Anything else is the id of a place. */
const PIN_BARU = "baru";

export function Itinerary() {
  const ke = useSearchParams().get("peta");
  // A link to another place starts over instead of keeping the last selection.
  return <Rencana key={ke} ke={ke} />;
}

function Rencana({ ke }: { ke: string | null }) {
  const trip = useTripIni();
  const toast = useToast();
  const { data: items, error, refetch } = useItinerary(trip.id);
  const { data: tempat, error: errorTempat, refetch: refetchTempat } = useTempat(trip.id);
  const places = tempat ?? KOSONG;
  const hapus = useHapusItem(trip.id);
  const bisaUbah = trip.role !== "viewer";

  const [buka, setBuka] = useState<Buka | null>(null);
  const [buang, setBuang] = useState<ItineraryItem | null>(null);
  const [cari, setCari] = useState(false);

  // One day, or everything. Goes for the list and the map alike.
  const [saring, setSaring] = useState<string | null>(null);
  const [pilihan, setPilihan] = useState(ke === PIN_BARU ? null : ke);
  const [terbang, setTerbang] = useState(pilihan ? { id: pilihan } : null);
  // Below xl only one of the two fits.
  const [tampilan, setTampilan] = useState<"daftar" | "peta">(ke ? "peta" : "daftar");
  const lebar = useLebar();
  const [menaruh, setMenaruh] = useState(ke === PIN_BARU && bisaUbah);
  const [titikBaru, setTitikBaru] = useState<{ lat: number; lng: number } | null>(null);
  const panel = useRef<HTMLDivElement>(null);
  const kartu = useRef<HTMLDivElement>(null);

  const hari = useMemo(() => daftarHari(trip), [trip]);
  const kini = hariIni(trip.timezone);
  // The trip may have been shortened while that day was being shown.
  const satu = saring && hari.includes(saring) ? saring : null;
  const { titik, garis, nomor } = useMemo(() => susunTitik(hari, items ?? [], places, satu), [hari, items, places, satu]);
  const belum = items?.filter((i) => i.day === null) ?? [];
  // During the trip, today is the likely answer; before it, day one.
  const hariBaru = satu ?? (hari.includes(kini) ? kini : hari[0]!);

  const aksi = bisaUbah
    ? {
        onTambah: (h: string) => setBuka({ hari: h }),
        onUbah: (item: ItineraryItem) => setBuka({ hari: item.day ?? "", item }),
        onHapus: (item: ItineraryItem) => {
          hapus.reset();
          setBuang(item);
        },
      }
    : undefined;

  const gantiHari = (h: string | null) => {
    setSaring(h);
    setPilihan(null);
    setTerbang(null);
  };

  /** From the list: show it on the map. */
  const keMap = useCallback(
    (id: string) => {
      setPilihan(id);
      setTerbang({ id });
      if (lebar) return;
      setTampilan("peta");
      sesudahGambar(() => geserKe(panel.current, "start"));
    },
    [lebar],
  );

  /** From the map: show it in the list, or below the map when there is no list. */
  const dariPin = useCallback(
    (id: string) => {
      setPilihan(id);
      const item = items?.find((i) => i.place_id === id && i.day !== null);
      sesudahGambar(() => geserKe(lebar && item ? document.getElementById(`item-${item.id}`) : kartu.current, lebar ? "center" : "nearest"));
    },
    [items, lebar],
  );

  const keDaftar = (t: Titik) => {
    setTampilan("daftar");
    sesudahGambar(() => geserKe(document.getElementById(`item-${t.kunjungan[0]!.item.id}`), "center"));
  };

  const mulaiTaruh = () => {
    setCari(false);
    setPilihan(null);
    setTampilan("peta");
    setMenaruh(true);
  };

  const petaTampil = lebar || tampilan === "peta";

  return (
    // On a wide screen the map borrows room from the empty margin beside it.
    <div className="xl:-mr-[clamp(0rem,calc((100vw-74rem)/2),10rem)]">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-h2 font-extrabold text-tinta">Itinerary</h1>
          <p className="mt-1 text-base text-batu">
            {items ? ringkas(trip, items) : "Sebentar, jadwalnya lagi diambil."}
          </p>
        </div>
        {bisaUbah && items ? (
          <Button
            variant="utama"
            icon={<Plus size={20} strokeWidth={1.75} aria-hidden="true" />}
            onClick={() => setBuka({ hari: hariBaru })}
          >
            Tambah kegiatan
          </Button>
        ) : null}
      </div>

      {error && !items ? (
        <div className="mt-6">
          <GagalMuat error={error} onUlang={() => void refetch()} />
        </div>
      ) : !items ? (
        <div role="status" aria-label="Memuat itinerary" className="mt-6 flex flex-col gap-4">
          <Rangka className="h-40" />
          <Rangka className="h-40" />
          <Rangka className="h-40" />
        </div>
      ) : (
        <>
          <div role="group" aria-label="Tampilan" className="mt-6 grid grid-cols-2 gap-1 rounded-button bg-tinta/5 p-1 xl:hidden">
            {(["daftar", "peta"] as const).map((v) => {
              const Ikon = v === "daftar" ? List : IkonPeta;
              return (
                <button
                  key={v}
                  type="button"
                  aria-pressed={tampilan === v}
                  onClick={() => setTampilan(v)}
                  className={cn(
                    "inline-flex min-h-11 items-center justify-center gap-2 rounded-button text-base font-semibold transition-colors duration-150",
                    tampilan === v ? "bg-awan text-tinta shadow-[0_1px_3px_rgb(16_35_31_/_0.2)]" : "text-batu hover:text-tinta",
                  )}
                >
                  <Ikon size={18} strokeWidth={1.75} aria-hidden="true" />
                  {v === "daftar" ? "Daftar" : "Peta"}
                </button>
              );
            })}
          </div>

          {hari.length > 1 ? (
            <div role="group" aria-label="Pilih hari" className="-mx-4 mt-4 flex gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0 xl:mt-6">
              {[null, ...hari].map((h, i) => (
                <button
                  key={h ?? "semua"}
                  type="button"
                  aria-pressed={h === satu}
                  onClick={() => gantiHari(h)}
                  className={cn(
                    "min-h-11 shrink-0 rounded-button border px-4 text-small font-semibold transition-colors duration-150",
                    h === satu ? "border-laut bg-laut text-awan" : "border-batu/25 bg-awan text-tinta hover:border-laut",
                  )}
                >
                  {h ? `Hari ${i}` : "Semua"}
                  {h === kini ? <span className="font-normal"> · hari ini</span> : null}
                </button>
              ))}
            </div>
          ) : null}

          <div className="mt-4 grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,26rem)]">
            <div className={cn("flex min-w-0 flex-col gap-6", tampilan === "peta" && "max-xl:hidden")}>
              {hari.map((tanggal, i) =>
                satu && satu !== tanggal ? null : (
                  <Hari
                    key={tanggal}
                    id={`hari-${i + 1}`}
                    judul={`Hari ${i + 1}`}
                    keterangan={formatTanggal(tanggal) + (tanggal === kini ? " · hari ini" : "")}
                    kosong={aksi ? "Masih kosong. Mau ke mana hari ini?" : "Belum ada kegiatan."}
                    trip={trip}
                    places={places}
                    items={items.filter((item) => item.day === tanggal)}
                    nomor={nomor}
                    pilihan={pilihan}
                    onPilih={keMap}
                    onTambah={aksi ? () => aksi.onTambah(tanggal) : undefined}
                    aksi={aksi}
                  />
                ),
              )}
              {belum.length > 0 && !satu ? (
                <Hari
                  id="belum"
                  judul="Belum dijadwalkan"
                  keterangan="Ide yang belum dapat hari"
                  kosong=""
                  trip={trip}
                  places={places}
                  items={belum}
                  nomor={nomor}
                  pilihan={pilihan}
                  onPilih={keMap}
                  onTambah={aksi ? () => aksi.onTambah("") : undefined}
                  aksi={aksi}
                />
              ) : null}
            </div>

            {petaTampil ? (
              <div ref={panel} className="min-w-0 scroll-mt-4 xl:sticky xl:top-6">
                {errorTempat && !tempat ? (
                  <GagalMuat error={errorTempat} onUlang={() => void refetchTempat()} />
                ) : !tempat ? (
                  <div role="status" aria-label="Memuat peta">
                    <Rangka className="h-[55dvh]" />
                  </div>
                ) : (
                  <PanelPeta
                    trip={trip}
                    hari={hari}
                    titik={titik}
                    garis={garis}
                    saring={satu}
                    pilihan={pilihan}
                    terbang={terbang}
                    menaruh={menaruh}
                    kartu={kartu}
                    aksi={
                      bisaUbah
                        ? {
                            onCari: () => setCari(true),
                            onPin: mulaiTaruh,
                            onJadwal: (t) => setBuka({ hari: hariBaru, awal: { title: t.place.name, place_id: t.place.id } }),
                          }
                        : undefined
                    }
                    onPilih={dariPin}
                    onTaruh={setTitikBaru}
                    onBatalTaruh={() => setMenaruh(false)}
                    onKeDaftar={keDaftar}
                  />
                )}
              </div>
            ) : null}
          </div>
        </>
      )}

      {cari ? <CariTempat trip={trip} places={places} onClose={() => setCari(false)} onTaruhPin={mulaiTaruh} /> : null}
      {titikBaru ? (
        <TaruhPin
          tripId={trip.id}
          di={titikBaru}
          onClose={() => setTitikBaru(null)}
          onTersimpan={(place) => {
            setTitikBaru(null);
            setMenaruh(false);
            // It has no day yet, so a single day would hide it right away.
            setSaring(null);
            setTerbang(null);
            setPilihan(place.id);
          }}
        />
      ) : null}
      {buka ? (
        <ItemForm trip={trip} places={places} item={buka.item} hari={buka.hari} awal={buka.awal} onClose={() => setBuka(null)} />
      ) : null}
      {buang ? (
        <Konfirmasi
          open
          judul={`Hapus ${buang.title}?`}
          isi="Kegiatan ini hilang dari itinerary semua orang."
          tombol="Hapus"
          loading={hapus.isPending}
          error={hapus.error}
          onYa={() =>
            hapus.mutate(buang.id, {
              onSuccess: () => {
                toast.show(`${buang.title} dihapus.`, "sukses");
                setBuang(null);
              },
            })
          }
          onBatal={() => setBuang(null)}
        />
      ) : null}
    </div>
  );
}

/** Once React has put the new selection on the page. */
const sesudahGambar = (f: () => void) => requestAnimationFrame(() => requestAnimationFrame(f));

function ringkas(trip: Trip, items: readonly ItineraryItem[]): string {
  if (items.length === 0) return `${daftarHari(trip).length} hari menunggu diisi.`;
  const biaya = jumlahBiaya(items);
  return `${items.length} kegiatan${biaya > 0 ? `, perkiraan ${formatRupiah(biaya)}` : ""}.`;
}
