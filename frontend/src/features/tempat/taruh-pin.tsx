"use client";

import { useState } from "react";

import { Button, Dialog, Input, Textarea, useToast } from "@/components/ui";
import { PesanGagal, pesanError } from "@/features/trip/bagian";
import { ApiProblem, type Place } from "@/lib/api/client";

import { useSimpanTempat } from "./api";

/** Names a pin somebody put on the map by hand. Mount it only while it is open. */
export function TaruhPin({
  tripId,
  di,
  onClose,
  onTersimpan,
}: {
  tripId: string;
  di: { lat: number; lng: number };
  onClose: () => void;
  onTersimpan: (place: Place) => void;
}) {
  const toast = useToast();
  const simpan = useSimpanTempat();
  const [isi, setIsi] = useState({ name: "", note: "" });
  const [kosong, setKosong] = useState(false);
  const fields = simpan.error instanceof ApiProblem ? simpan.error.fields : {};

  return (
    <Dialog
      open
      onClose={onClose}
      title="Kasih nama pinnya"
      description="Biar yang lain tahu ini tempat apa."
      footer={
        <>
          <Button variant="halus" onClick={onClose}>
            Geser lagi
          </Button>
          <Button type="submit" form="taruh-pin" variant="utama" loading={simpan.isPending}>
            Simpan
          </Button>
        </>
      }
    >
      <form
        id="taruh-pin"
        noValidate
        className="flex flex-col gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          if (simpan.isPending) return;
          if (!isi.name.trim()) return setKosong(true);
          simpan.mutate(
            { tripId, isi: { ...isi, ...di } },
            {
              onSuccess: (place) => {
                toast.show(`${place.name} disimpan.`, "sukses");
                onTersimpan(place);
              },
            },
          );
        }}
      >
        {simpan.error && Object.keys(fields).length === 0 ? <PesanGagal>{pesanError(simpan.error)}</PesanGagal> : null}
        {fields.lat || fields.lng ? <PesanGagal>{fields.lat ?? fields.lng}</PesanGagal> : null}
        <Input
          label="Nama tempat"
          placeholder="Warung bakso langganan"
          required
          autoFocus
          autoComplete="off"
          maxLength={120}
          error={kosong ? "Isi nama tempatnya." : fields.name}
          value={isi.name}
          onChange={(event) => {
            setKosong(false);
            setIsi({ ...isi, name: event.target.value });
          }}
        />
        <Textarea
          label="Catatan"
          rows={3}
          maxLength={2000}
          placeholder="Masuk gang sebelah masjid"
          error={fields.note}
          value={isi.note}
          onChange={(event) => setIsi({ ...isi, note: event.target.value })}
        />
      </form>
    </Dialog>
  );
}
