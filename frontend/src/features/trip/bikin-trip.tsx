"use client";

import { useRouter } from "next/navigation";

import { Button, Dialog, useToast } from "@/components/ui";

import { useBuatTrip } from "./api";
import { TripForm, type IsiTrip } from "./trip-form";

/** `awal` fills in what is already known, such as a place picked on the home page. */
export function BikinTrip({
  open,
  awal,
  onClose,
}: {
  open: boolean;
  awal?: Partial<IsiTrip>;
  onClose: () => void;
}) {
  const router = useRouter();
  const toast = useToast();
  const buat = useBuatTrip();

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Bikin trip"
      description="Semuanya masih bisa diubah nanti."
      footer={
        <>
          <Button variant="halus" onClick={onClose}>
            Batal
          </Button>
          <Button type="submit" form="bikin-trip" variant="utama" loading={buat.isPending}>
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
            toast.show(`${trip.name} sudah jadi.`, "sukses");
            onClose();
            router.push(`/trips/${trip.id}`);
          }}
        />
      ) : null}
    </Dialog>
  );
}
