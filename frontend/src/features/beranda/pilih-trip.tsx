"use client";

import { ChevronRight, Plus } from "lucide-react";
import { useRouter } from "next/navigation";

import { Button, Dialog, useToast } from "@/components/ui";
import type { Tempat } from "@/features/jelajah/tempat";
import { useSimpanTempat } from "@/features/tempat/api";
import { dariJelajah } from "@/features/tempat/katalog";
import { PesanGagal, pesanError, Sampul } from "@/features/trip/bagian";
import { hitungMundur } from "@/features/trip/waktu";
import type { Trip } from "@/lib/api/client";

/** Asks which trip a place from the landing page belongs in. */
export function PilihTrip({
  tempat,
  trips,
  onBaru,
  onClose,
}: {
  tempat: Tempat;
  trips: readonly Trip[];
  onBaru: () => void;
  onClose: () => void;
}) {
  const router = useRouter();
  const toast = useToast();
  const simpan = useSimpanTempat();

  return (
    <Dialog
      open
      onClose={onClose}
      title={`Simpan ${tempat.nama}`}
      description="Mau dimasukkan ke trip yang mana?"
      footer={
        <>
          <Button variant="halus" onClick={onClose}>
            Batal
          </Button>
          <Button icon={<Plus size={18} strokeWidth={1.75} aria-hidden="true" />} disabled={simpan.isPending} onClick={onBaru}>
            Bikin trip baru
          </Button>
        </>
      }
    >
      {simpan.error ? (
        <div className="mb-4">
          <PesanGagal>{pesanError(simpan.error)}</PesanGagal>
        </div>
      ) : null}
      <ul className="flex flex-col gap-3">
        {trips.map((trip) => (
          <li key={trip.id}>
            <button
              type="button"
              disabled={simpan.isPending}
              aria-busy={simpan.isPending && simpan.variables.tripId === trip.id}
              onClick={() =>
                simpan.mutate(
                  { tripId: trip.id, isi: dariJelajah(tempat) },
                  {
                    onSuccess: () => {
                      toast.show(`${tempat.nama} disimpan di ${trip.name}.`, "sukses");
                      onClose();
                      router.push(`/trips/${trip.id}/tempat`);
                    },
                  },
                )
              }
              className="flex w-full items-center gap-3 rounded-button border border-batu/25 p-2 pr-3 text-left transition-colors duration-150 hover:border-laut hover:bg-langit-siang/40 disabled:opacity-60"
            >
              <span className="relative h-14 w-20 shrink-0 overflow-hidden rounded-input">
                <Sampul src={trip.cover_url} sizes="80px" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-base font-bold text-tinta wrap-anywhere">{trip.name}</span>
                <span className="block text-small text-batu">{hitungMundur(trip)}</span>
              </span>
              <ChevronRight size={20} strokeWidth={1.75} className="shrink-0 text-batu" aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>
    </Dialog>
  );
}
