"use client";

import { Check, MapPin, MapPinPlus, Plus, Search } from "lucide-react";
import Image from "next/image";
import { useState, type ReactNode } from "react";

import { Button, Dialog, Input, useToast } from "@/components/ui";
import { PesanGagal, pesanError, Rangka } from "@/features/trip/bagian";
import type { Place, Trip } from "@/lib/api/client";

import { useCariTempat, useSimpanTempat } from "./api";
import { asalJelajah, type Calon, cariJelajah, dariJelajah, saran, sudahAda } from "./katalog";

/**
 * Finds a place and saves it. Our own catalogue answers while typing; the rest
 * of Indonesia is only searched once the button is pressed. Mount it only while
 * it is open.
 */
export function CariTempat({
  trip,
  places,
  onClose,
  onTaruhPin,
}: {
  trip: Trip;
  places: readonly Place[];
  onClose: () => void;
  /** For what no search knows: a friend's house, a quiet beach. */
  onTaruhPin: () => void;
}) {
  const toast = useToast();
  const simpan = useSimpanTempat();
  const [teks, setTeks] = useState("");
  const [dicari, setDicari] = useState("");
  const { data: hasil, error, isFetching } = useCariTempat(trip.id, dicari);
  // Fixed while the dialog is open, or saving one would reshuffle the rest.
  const [usulan] = useState(() => saran(trip.destination, places));

  const kata = teks.trim();
  const jelajah = kata.length >= 2 ? cariJelajah(kata) : [];
  const tampil = dicari !== "" && dicari === kata;

  const baris = (c: Calon) => (
    <Baris
      key={`${c.provider}/${c.provider_id}`}
      calon={c}
      ada={sudahAda(places, c)}
      menyimpan={simpan.isPending && simpan.variables.isi.provider_id === c.provider_id}
      onSimpan={() => {
        if (simpan.isPending) return;
        simpan.mutate(
          { tripId: trip.id, isi: { ...c, address: c.address || null } },
          { onError: (e) => toast.show(`${c.name} belum tersimpan. ${pesanError(e)}`, "error") },
        );
      }}
    />
  );

  return (
    <Dialog
      open
      onClose={onClose}
      title="Tambah tempat"
      description="Simpan dulu yang menarik. Jadwalnya bisa belakangan."
      footer={
        <Button variant="kedua" onClick={onClose}>
          Selesai
        </Button>
      }
    >
      <form
        role="search"
        noValidate
        className="flex items-end gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          if (kata.length >= 2) setDicari(kata);
        }}
      >
        <div className="min-w-0 flex-1">
          <Input
            type="search"
            label="Cari tempat"
            placeholder="Kawah Putih, atau nama hotelnya"
            autoComplete="off"
            maxLength={100}
            autoFocus
            value={teks}
            onChange={(event) => setTeks(event.target.value)}
          />
        </div>
        <Button type="submit" loading={isFetching} disabled={kata.length < 2} icon={<Search size={18} strokeWidth={1.75} aria-hidden="true" />}>
          Cari
        </Button>
      </form>

      <div className="mt-5 flex flex-col gap-6">
        {kata === "" ? (
          usulan.length > 0 ? (
            <Bagian judul="Mungkin cocok buat trip ini">{usulan.map((t) => baris(dariJelajah(t)))}</Bagian>
          ) : (
            <p className="text-base text-batu">
              Ketik nama wisata alam, restoran, penginapan, atau alamatnya.
            </p>
          )
        ) : null}

        {jelajah.length > 0 ? <Bagian judul="Dari Jelajah">{jelajah.map((t) => baris(dariJelajah(t)))}</Bagian> : null}

        {tampil ? (
          <section aria-live="polite">
            <h3 className="text-base font-bold text-tinta">Dari seluruh Indonesia</h3>
            {isFetching ? (
              <div role="status" aria-label="Mencari tempat" className="mt-3 flex flex-col gap-2">
                <Rangka className="h-16" />
                <Rangka className="h-16" />
              </div>
            ) : error ? (
              <div className="mt-3">
                <PesanGagal>{pesanError(error)}</PesanGagal>
              </div>
            ) : hasil?.length ? (
              <ul className="mt-2 divide-y divide-batu/15">{hasil.map(baris)}</ul>
            ) : (
              <p className="mt-2 text-base text-batu">
                &ldquo;{dicari}&rdquo; nggak ketemu. Coba nama yang lebih pendek, atau tambahin nama kotanya.
              </p>
            )}
            <p className="mt-3 text-small text-batu">
              Data:{" "}
              <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer" className="underline hover:text-tinta">
                © OpenStreetMap
              </a>
            </p>
          </section>
        ) : kata.length >= 2 ? (
          <p className="text-base text-batu">
            {jelajah.length > 0 ? "Bukan yang ini? " : ""}Tekan Cari buat nyari di seluruh Indonesia.
          </p>
        ) : null}

        <p className="flex flex-wrap items-center gap-x-2 border-t border-batu/15 pt-3 text-base text-batu">
          Tempatnya nggak ada di hasil?
          <button type="button" onClick={onTaruhPin} className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-laut hover:underline">
            <MapPinPlus size={18} strokeWidth={1.75} aria-hidden="true" />
            Taruh pin di peta
          </button>
        </p>
      </div>
    </Dialog>
  );
}

function Bagian({ judul, children }: { judul: string; children: ReactNode }) {
  return (
    <section>
      <h3 className="text-base font-bold text-tinta">{judul}</h3>
      <ul className="mt-2 divide-y divide-batu/15">{children}</ul>
    </section>
  );
}

function Baris({
  calon: c,
  ada,
  menyimpan,
  onSimpan,
}: {
  calon: Calon;
  ada: boolean;
  menyimpan: boolean;
  onSimpan: () => void;
}) {
  const foto = asalJelajah(c)?.foto;
  return (
    <li className="flex items-center gap-3 py-3">
      <span className="relative grid size-14 shrink-0 place-items-center overflow-hidden rounded-button bg-langit-siang text-laut">
        {foto ? (
          <Image src={foto.src} alt="" fill sizes="56px" className="object-cover" />
        ) : (
          <MapPin size={22} strokeWidth={1.75} aria-hidden="true" />
        )}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-base font-semibold text-tinta wrap-anywhere">{c.name}</span>
        <span className="line-clamp-2 text-small text-batu">{c.address}</span>
      </span>
      {ada ? (
        <span className="inline-flex min-h-11 shrink-0 items-center gap-1.5 text-small font-semibold text-rimba">
          <Check size={18} strokeWidth={2} aria-hidden="true" />
          Tersimpan
        </span>
      ) : (
        <Button
          variant="halus"
          className="shrink-0 px-3.5"
          loading={menyimpan}
          aria-label={`Simpan ${c.name}`}
          icon={<Plus size={18} strokeWidth={1.75} aria-hidden="true" />}
          onClick={onSimpan}
        >
          {/* On a phone the name needs this room more. */}
          <span className="max-sm:sr-only">Simpan</span>
        </Button>
      )}
    </li>
  );
}
