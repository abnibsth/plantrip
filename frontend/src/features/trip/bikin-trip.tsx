"use client";

import { useRouter } from "next/navigation";

import { Button, Dialog, useToast } from "@/components/ui";
import type { Tempat } from "@/features/jelajah/tempat";
import { useSimpanTempat } from "@/features/tempat/api";
import { dariJelajah } from "@/features/tempat/katalog";

import { useBuatTrip } from "./api";
import { TripForm, type IsiTrip } from "./trip-form";

/**
 * `awal` fills in what is already known, such as a place picked on the home page.
 * `tempat` is saved in the new trip as its first place.
 */
export function BikinTrip({
  open,
  awal,
  tempat,
  onClose,
}: {
  open: boolean;
  awal?: Partial<IsiTrip>;
  tempat?: Tempat;
  onClose: () => void;
}) {
  const router = useRouter();
  const toast = useToast();
  const buat = useBuatTrip();
  const simpan = useSimpanTempat();

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Bikin trip"
      description={`${tempat ? `${tempat.nama} langsung tersimpan di dalamnya. ` : ""}Semuanya masih bisa diubah nanti.`}
      footer={
        <>
          <Button variant="halus" onClick={onClose}>
            Batal
          </Button>
          <Button type="submit" form="bikin-trip" variant="utama" loading={buat.isPending || simpan.isPending}>
            Bikin trip
          </Button>
        </>
      }
    >
      {open ? (
        <TripForm
          id="bikin-trip"
          awal={awal}
          onSimpan={async (isi) => {
            const trip = await buat.mutateAsync(isi);
            // The trip exists from here on, so nothing below may look like it
            // failed: sending the form again would make a second one.
            const tersimpan =
              !tempat ||
              (await simpan.mutateAsync({ tripId: trip.id, isi: dariJelajah(tempat) }).then(
                () => true,
                () => false,
              ));
            toast.show(`${trip.name} sudah jadi.`, "sukses");
            if (!tersimpan) toast.show(`${tempat.nama} belum tersimpan. Tambahin lagi di menu Tempat, ya.`, "error");
            onClose();
            router.push(`/trips/${trip.id}${tempat ? "/tempat" : ""}`);
          }}
        />
      ) : null}
    </Dialog>
  );
}
