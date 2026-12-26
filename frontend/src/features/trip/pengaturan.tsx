"use client";

import { Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { Button, useToast } from "@/components/ui";
import { ApiProblem } from "@/lib/api/client";
import { formatRentang } from "@/lib/format";

import { useHapusTrip, useSegarkan, useUbahTrip } from "./api";
import { Konfirmasi } from "./bagian";
import { useTripIni } from "./ruang";
import { TripForm } from "./trip-form";

export function Pengaturan() {
  const trip = useTripIni();
  const router = useRouter();
  const toast = useToast();
  const segarkan = useSegarkan();
  const ubah = useUbahTrip(trip.id);
  const hapus = useHapusTrip(trip.id);
  const [tanya, setTanya] = useState(false);

  if (trip.role !== "owner") {
    return (
      <div>
        <h1 className="text-h2 font-extrabold text-tinta">Pengaturan</h1>
        <div className="mt-6 rounded-card border border-batu/15 bg-awan p-5 text-base text-tinta sm:p-6">
          <p className="font-semibold wrap-anywhere">{trip.name}</p>
          <p className="text-batu wrap-anywhere">{trip.destination}</p>
          <p className="text-batu">{formatRentang(trip.start_date, trip.end_date)}</p>
          <p className="mt-4 text-batu">Detail trip cuma bisa diubah owner.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-h2 font-extrabold text-tinta">Pengaturan</h1>

      <section className="rounded-card border border-batu/15 bg-awan p-5 sm:p-6">
        <h2 className="mb-4 text-h3 font-bold text-tinta">Detail trip</h2>
        <TripForm
          id="ubah-trip"
          trip={trip}
          onSimpan={async ({ name, destination, start_date, end_date, timezone, cover_url }) => {
            try {
              await ubah.mutateAsync({
                version: trip.version,
                name,
                destination,
                start_date,
                end_date,
                timezone,
                cover_url,
              });
            } catch (error) {
              if (error instanceof ApiProblem && error.code === "version_conflict") {
                // The form keeps what was typed; only the version moves on, so
                // saving again is a deliberate overwrite.
                await segarkan();
                throw new ApiProblem(
                  409,
                  "version_conflict",
                  "Trip ini baru saja diubah dari tempat lain. Isianmu masih ada. Simpan lagi kalau mau menimpa.",
                );
              }
              throw error;
            }
            toast.show("Perubahan disimpan.", "sukses");
          }}
        />
        <Button type="submit" form="ubah-trip" variant="utama" className="mt-6" loading={ubah.isPending}>
          Simpan perubahan
        </Button>
      </section>

      <section className="rounded-card border border-bahaya/30 bg-awan p-5 sm:p-6">
        <h2 className="text-h3 font-bold text-tinta">Hapus trip</h2>
        <p className="mt-1 text-base text-batu">
          Itinerary, anggota, dan link undangannya ikut terhapus untuk semua orang. Nggak bisa
          dikembalikan.
        </p>
        <Button
          variant="bahaya"
          className="mt-4"
          icon={<Trash2 size={18} strokeWidth={1.75} aria-hidden="true" />}
          onClick={() => setTanya(true)}
        >
          Hapus trip
        </Button>
      </section>

      <Konfirmasi
        open={tanya}
        judul={`Hapus ${trip.name}?`}
        isi={`${trip.item_count} kegiatan dan akses ${trip.members.length} anggota akan hilang permanen.`}
        tombol="Hapus permanen"
        loading={hapus.isPending}
        error={hapus.error}
        onYa={() =>
          hapus.mutate(undefined, {
            onSuccess: () => {
              setTanya(false);
              router.push("/trips");
              toast.show(`${trip.name} sudah dihapus.`, "sukses");
            },
          })
        }
        onBatal={() => setTanya(false)}
      />
    </div>
  );
}
