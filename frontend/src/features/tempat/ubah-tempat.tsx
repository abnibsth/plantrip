"use client";

import { useState } from "react";

import { Button, Dialog, Input, Textarea, useToast } from "@/components/ui";
import { PesanGagal, pesanError } from "@/features/trip/bagian";
import { ApiProblem, type Place } from "@/lib/api/client";

import { useUbahTempat } from "./api";

/** Changes the name and the note. Mount it only while it is open. */
export function UbahTempat({ tripId, place, onClose }: { tripId: string; place: Place; onClose: () => void }) {
  const toast = useToast();
  const ubah = useUbahTempat(tripId);
  const [isi, setIsi] = useState({ name: place.name, note: place.note });
  const [versi, setVersi] = useState(place.version);
  // Set after a conflict: what someone else saved while this form was open.
  const [terbaru, setTerbaru] = useState<Place | null>(null);

  const problem = ubah.error instanceof ApiProblem ? ubah.error : null;
  const bentrok = problem?.code === "version_conflict";
  const perKolom = problem && Object.keys(problem.fields).length > 0;

  return (
    <Dialog
      open
      onClose={onClose}
      title="Ubah tempat"
      footer={
        <>
          <Button variant="halus" onClick={onClose}>
            Batal
          </Button>
          <Button type="submit" form="ubah-tempat" variant="utama" loading={ubah.isPending}>
            {terbaru ? "Simpan punyaku" : "Simpan perubahan"}
          </Button>
        </>
      }
    >
      <form
        id="ubah-tempat"
        noValidate
        className="flex flex-col gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          if (ubah.isPending) return;
          ubah.mutate(
            { id: place.id, isi: { ...isi, version: versi } },
            {
              onSuccess: () => {
                toast.show("Perubahan disimpan.", "sukses");
                onClose();
              },
              onError: (error) => {
                if (!(error instanceof ApiProblem) || error.code !== "version_conflict") return;
                const kini = error.current as Place;
                setTerbaru(kini);
                setVersi(kini.version);
              },
            },
          );
        }}
      >
        {ubah.error && !bentrok && !perKolom ? <PesanGagal>{pesanError(ubah.error)}</PesanGagal> : null}
        {terbaru ? (
          <div role="alert" className="rounded-button bg-matahari/30 p-4 text-small text-tinta">
            <p className="font-semibold">Tempat ini baru saja diubah orang lain.</p>
            <p className="mt-1">Tulisanmu masih ada di bawah. Versi terbarunya:</p>
            <p className="mt-2 rounded-input bg-awan p-3 whitespace-pre-line wrap-anywhere">
              {[terbaru.name, terbaru.note].filter(Boolean).join(" · ")}
            </p>
            <Button
              variant="halus"
              className="mt-3"
              onClick={() => {
                setIsi({ name: terbaru.name, note: terbaru.note });
                setTerbaru(null);
              }}
            >
              Pakai versi terbaru
            </Button>
          </div>
        ) : null}
        <Input
          label="Nama tempat"
          required
          autoComplete="off"
          maxLength={120}
          error={problem?.fields.name}
          value={isi.name}
          onChange={(event) => setIsi({ ...isi, name: event.target.value })}
        />
        <Textarea
          label="Catatan"
          rows={4}
          maxLength={2000}
          placeholder="Datang sebelum jam 7, tiketnya beli di loket"
          error={problem?.fields.note}
          value={isi.note}
          onChange={(event) => setIsi({ ...isi, note: event.target.value })}
        />
      </form>
    </Dialog>
  );
}
