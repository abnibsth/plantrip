"use client";

import { Clock, Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";

import { Button, useToast } from "@/components/ui";
import { GagalMuat, Konfirmasi, Rangka } from "@/features/trip/bagian";
import { useTripIni } from "@/features/trip/ruang";
import { daftarHari, hariIni } from "@/features/trip/waktu";
import type { ItineraryItem, Trip } from "@/lib/api/client";
import { cn } from "@/lib/cn";
import { formatJam, formatRupiah, formatTanggal } from "@/lib/format";

import { useHapusItem, useItinerary } from "./api";
import { ItemForm } from "./item-form";
import { jumlahBiaya, KATEGORI } from "./kategori";

/** What the form is open for: a new item on a day, or an existing one. */
type Buka = { hari: string; item?: ItineraryItem };

export function Itinerary() {
  const trip = useTripIni();
  const toast = useToast();
  const { data: items, error, refetch } = useItinerary(trip.id);
  const hapus = useHapusItem(trip.id);
  const [buka, setBuka] = useState<Buka | null>(null);
  const [buang, setBuang] = useState<ItineraryItem | null>(null);

  const bisaUbah = trip.role !== "viewer";
  const hari = daftarHari(trip);
  const kini = hariIni(trip.timezone);
  const belum = items?.filter((i) => i.day === null) ?? [];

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

  return (
    <div>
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
            // During the trip, today is the likely answer; before it, day one.
            onClick={() => setBuka({ hari: hari.includes(kini) ? kini : hari[0]! })}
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
          {/* Straight to a day, once there are enough of them to scroll past. */}
          {hari.length > 2 ? (
            <nav aria-label="Lompat ke hari" className="-mx-4 mt-6 flex gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0">
              {hari.map((tanggal, i) => (
                <a
                  key={tanggal}
                  href={`#hari-${i + 1}`}
                  className={cn(
                    "flex min-h-11 shrink-0 items-center rounded-button border px-4 text-small font-semibold",
                    tanggal === kini
                      ? "border-laut bg-laut text-awan"
                      : "border-batu/25 bg-awan text-tinta hover:border-laut",
                  )}
                >
                  Hari {i + 1}
                </a>
              ))}
            </nav>
          ) : null}

          <div className="mt-6 flex flex-col gap-6">
            {hari.map((tanggal, i) => (
              <Hari
                key={tanggal}
                id={`hari-${i + 1}`}
                judul={`Hari ${i + 1}`}
                keterangan={formatTanggal(tanggal) + (tanggal === kini ? " · hari ini" : "")}
                kosong={aksi ? "Masih kosong. Mau ke mana hari ini?" : "Belum ada kegiatan."}
                trip={trip}
                items={items.filter((item) => item.day === tanggal)}
                onTambah={aksi ? () => aksi.onTambah(tanggal) : undefined}
                aksi={aksi}
              />
            ))}
            {belum.length > 0 ? (
              <Hari
                id="belum"
                judul="Belum dijadwalkan"
                keterangan="Ide yang belum dapat hari"
                kosong=""
                trip={trip}
                items={belum}
                onTambah={aksi ? () => aksi.onTambah("") : undefined}
                aksi={aksi}
              />
            ) : null}
          </div>
        </>
      )}

      {buka ? (
        <ItemForm trip={trip} item={buka.item} hari={buka.hari} onClose={() => setBuka(null)} />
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

function ringkas(trip: Trip, items: readonly ItineraryItem[]): string {
  if (items.length === 0) return `${daftarHari(trip).length} hari menunggu diisi.`;
  const biaya = jumlahBiaya(items);
  return `${items.length} kegiatan${biaya > 0 ? `, perkiraan ${formatRupiah(biaya)}` : ""}.`;
}

interface AksiItem {
  onUbah: (item: ItineraryItem) => void;
  onHapus: (item: ItineraryItem) => void;
}

function Hari({
  id,
  judul,
  keterangan,
  kosong,
  trip,
  items,
  onTambah,
  aksi,
}: {
  id: string;
  judul: string;
  keterangan: string;
  kosong: string;
  trip: Trip;
  items: readonly ItineraryItem[];
  onTambah?: () => void;
  aksi?: AksiItem;
}) {
  const biaya = jumlahBiaya(items);
  return (
    <section id={id} aria-labelledby={`${id}-judul`} className="scroll-mt-6 rounded-card border border-batu/15 bg-awan">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 px-5 pt-4">
        <h2 id={`${id}-judul`} className="text-h3 font-bold text-tinta">
          {judul}
        </h2>
        <p className="text-small text-batu">{keterangan}</p>
        {biaya > 0 ? (
          <p className="tabular ml-auto text-small font-semibold text-tinta">{formatRupiah(biaya)}</p>
        ) : null}
      </div>

      {items.length === 0 ? (
        <p className="px-5 pt-2 text-base text-batu">{kosong}</p>
      ) : (
        <ol className="mt-2 divide-y divide-batu/15">
          {items.map((item) => (
            <Baris key={item.id} item={item} trip={trip} aksi={aksi} />
          ))}
        </ol>
      )}

      {onTambah ? (
        <div className="px-3 py-2">
          <button
            type="button"
            onClick={onTambah}
            aria-label={`Tambah ke ${judul}`}
            className="inline-flex min-h-11 items-center gap-2 rounded-button px-2 text-small font-semibold text-laut transition-colors duration-150 hover:bg-langit-siang/60"
          >
            <Plus size={18} strokeWidth={1.75} aria-hidden="true" />
            Tambah
          </button>
        </div>
      ) : (
        <div className="h-4" />
      )}
    </section>
  );
}

function Baris({ item, trip, aksi }: { item: ItineraryItem; trip: Trip; aksi?: AksiItem }) {
  const { nama, Ikon } = KATEGORI[item.category];
  return (
    <li className="flex items-start gap-4 px-5 py-4">
      <span className="grid size-10 shrink-0 place-items-center rounded-button bg-langit-siang text-laut">
        <Ikon size={20} strokeWidth={1.75} aria-hidden="true" />
        <span className="sr-only">{nama}</span>
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-base font-semibold text-tinta wrap-anywhere">{item.title}</p>
        <p className="tabular flex flex-wrap items-center gap-x-3 text-small text-batu">
          {item.start_time ? (
            <span className="inline-flex items-center gap-1">
              <Clock size={14} strokeWidth={1.75} aria-hidden="true" />
              {item.end_time ? `${item.start_time.replace(":", ".")}–${formatJam(item.end_time, trip.timezone)}` : formatJam(item.start_time, trip.timezone)}
            </span>
          ) : null}
          {item.estimated_cost > 0 ? <span>{formatRupiah(item.estimated_cost)}</span> : null}
        </p>
        {item.note ? (
          <p className="prosa mt-1 text-base whitespace-pre-line text-batu wrap-anywhere">{item.note}</p>
        ) : null}
      </div>
      {aksi ? (
        <div className="-my-0.5 -mr-2 flex shrink-0">
          <TombolIkon label={`Ubah ${item.title}`} onClick={() => aksi.onUbah(item)}>
            <Pencil size={18} strokeWidth={1.75} aria-hidden="true" />
          </TombolIkon>
          <TombolIkon label={`Hapus ${item.title}`} onClick={() => aksi.onHapus(item)}>
            <Trash2 size={18} strokeWidth={1.75} aria-hidden="true" />
          </TombolIkon>
        </div>
      ) : null}
    </li>
  );
}

function TombolIkon({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="grid size-11 place-items-center rounded-button text-batu transition-colors duration-150 hover:bg-tinta/5 hover:text-tinta"
    >
      {children}
    </button>
  );
}
