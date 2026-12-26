import { Clock, MapPin, Pencil, Plus, Trash2 } from "lucide-react";
import Image from "next/image";

import { alamatGoogle, asalJelajah } from "@/features/tempat/katalog";
import type { ItineraryItem, Place, Trip } from "@/lib/api/client";
import { cn } from "@/lib/cn";
import { formatJam, formatRupiah } from "@/lib/format";

import { jumlahBiaya, KATEGORI } from "./kategori";

export interface AksiItem {
  onUbah: (item: ItineraryItem) => void;
  onHapus: (item: ItineraryItem) => void;
}

/** One day of the plan, or the ideas without one. */
export function Hari({
  id,
  judul,
  keterangan,
  kosong,
  trip,
  places,
  items,
  nomor,
  pilihan,
  onPilih,
  onTambah,
  aksi,
}: {
  id: string;
  judul: string;
  keterangan: string;
  kosong: string;
  trip: Trip;
  places: readonly Place[];
  items: readonly ItineraryItem[];
  /** Item id to its number on the map. */
  nomor: ReadonlyMap<string, number>;
  /** Id of the place chosen on the map. */
  pilihan: string | null;
  onPilih: (placeId: string) => void;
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
            <Baris
              key={item.id}
              item={item}
              place={places.find((p) => p.id === item.place_id)}
              trip={trip}
              nomor={nomor.get(item.id)}
              aktif={item.place_id !== null && item.place_id === pilihan}
              onPilih={onPilih}
              aksi={aksi}
            />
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

function Baris({
  item,
  place,
  trip,
  nomor,
  aktif,
  onPilih,
  aksi,
}: {
  item: ItineraryItem;
  place?: Place;
  trip: Trip;
  nomor?: number;
  aktif: boolean;
  onPilih: (placeId: string) => void;
  aksi?: AksiItem;
}) {
  const { nama, Ikon } = KATEGORI[item.category];
  const foto = place && asalJelajah(place)?.foto;
  const gambar = (
    <span className="relative grid size-12 place-items-center overflow-hidden rounded-button bg-langit-siang text-laut">
      {foto ? (
        <Image src={foto.src} alt="" fill sizes="48px" className="object-cover" />
      ) : (
        <Ikon size={20} strokeWidth={1.75} aria-hidden="true" />
      )}
      <span className="sr-only">{nama}</span>
    </span>
  );
  return (
    <li
      id={`item-${item.id}`}
      className={cn("relative flex items-start gap-4 px-5 py-4 transition-colors duration-200", aktif && "bg-langit-siang/60")}
    >
      {place ? (
        <button
          type="button"
          aria-pressed={aktif}
          aria-label={`Tunjukkan ${place.name} di peta`}
          onClick={() => onPilih(place.id)}
          // The whole row is the target; the links and buttons in it sit on top.
          className="size-12 shrink-0 rounded-button after:absolute after:inset-0"
        >
          <span className="relative block">
            {gambar}
            {nomor ? (
              <span className="tabular absolute -top-2 -right-2 grid h-6 min-w-6 place-items-center rounded-full border-2 border-awan bg-matahari px-1 text-small leading-none font-bold text-tinta">
                <span className="sr-only">Nomor </span>
                {nomor}
              </span>
            ) : null}
          </span>
        </button>
      ) : (
        <span className="size-12 shrink-0">{gambar}</span>
      )}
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
        {place ? (
          <a
            href={alamatGoogle(place)}
            target="_blank"
            rel="noreferrer"
            className="relative -my-1.5 inline-flex min-h-11 items-center gap-1 text-small font-semibold text-laut hover:underline"
          >
            <MapPin size={14} strokeWidth={1.75} className="shrink-0" aria-hidden="true" />
            {/* An item is often simply called after its place. */}
            {place.name === item.title ? (
              <>
                Lihat di Google Maps
                <span className="sr-only">: {place.name}</span>
              </>
            ) : (
              <>
                <span className="wrap-anywhere">{place.name}</span>
                <span className="sr-only">di Google Maps</span>
              </>
            )}
            <span className="sr-only">(tab baru)</span>
          </a>
        ) : null}
        {item.note ? (
          <p className="prosa mt-1 text-base whitespace-pre-line text-batu wrap-anywhere">{item.note}</p>
        ) : null}
      </div>
      {aksi ? (
        <div className="relative -my-0.5 -mr-2 flex shrink-0">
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
