"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";

import { Button, Dialog, Input, Select, Textarea, useToast } from "@/components/ui";
import { tampilkanError } from "@/features/trip/trip-form";
import { PesanGagal } from "@/features/trip/bagian";
import { daftarHari } from "@/features/trip/waktu";
import { ApiProblem, type Category, type ItineraryItem, type Place, type Trip } from "@/lib/api/client";
import { formatRupiah, formatTanggal } from "@/lib/format";

import { useSimpanItem } from "./api";
import { DAFTAR_KATEGORI, KATEGORI } from "./kategori";

/* Mirrors Content.check in backend/internal/itinerary/itinerary.go. */
const MAKS_BIAYA = 10_000_000_000;

const skema = z
  .object({
    title: z.string().trim().min(1, "Isi dulu mau ngapain.").max(120, "Judul maksimal 120 huruf."),
    place_id: z.string(),
    day: z.string(),
    start_time: z.string(),
    end_time: z.string(),
    category: z.enum(DAFTAR_KATEGORI as [Category, ...Category[]]),
    estimated_cost: z.number().int().min(0).max(MAKS_BIAYA, "Biaya maksimal Rp10.000.000.000."),
    note: z.string().max(2000, "Catatan maksimal 2000 huruf."),
  })
  .superRefine((v, ctx) => {
    if (v.end_time && !v.start_time) {
      ctx.addIssue({ code: "custom", path: ["start_time"], message: "Isi jam mulainya juga." });
    } else if (v.end_time && v.end_time < v.start_time) {
      ctx.addIssue({
        code: "custom",
        path: ["end_time"],
        message: "Jam selesai tidak boleh sebelum jam mulai.",
      });
    }
  });

type Isi = z.infer<typeof skema>;

/** An input cannot hold null, so "no day", "no time" and "no place" are empty strings here. */
function keForm(item: ItineraryItem): Isi {
  return {
    title: item.title,
    place_id: item.place_id ?? "",
    day: item.day ?? "",
    start_time: item.start_time ?? "",
    end_time: item.end_time ?? "",
    category: item.category,
    estimated_cost: item.estimated_cost,
    note: item.note,
  };
}

/** Digits typed so far as whole rupiah. Never parsed as a decimal. */
export function bacaRupiah(teks: string): number {
  const angka = teks.replace(/\D/g, "").slice(0, 12);
  return angka === "" ? 0 : Number.parseInt(angka, 10);
}

/** Adds an item to `hari`, or edits `item`. Mount it only while it is open. */
export function ItemForm({
  trip,
  places,
  item,
  hari,
  awal,
  onClose,
}: {
  trip: Trip;
  /** The places saved in this trip, to pick from. */
  places: readonly Place[];
  item?: ItineraryItem;
  hari: string;
  /** What a new item starts with. */
  awal?: Partial<Isi>;
  onClose: () => void;
}) {
  const toast = useToast();
  const simpan = useSimpanItem(trip.id);
  const [versi, setVersi] = useState(item?.version);
  // Set after a conflict: what someone else saved while this form was open.
  const [terbaru, setTerbaru] = useState<ItineraryItem | null>(null);

  const {
    register,
    control,
    handleSubmit,
    setError,
    setValue,
    getValues,
    reset,
    formState: { errors },
  } = useForm<Isi>({
    resolver: zodResolver(skema),
    defaultValues: item
      ? keForm(item)
      : {
          title: "",
          place_id: "",
          day: hari,
          start_time: "",
          end_time: "",
          category: "wisata",
          estimated_cost: 0,
          note: "",
          ...awal,
        },
  });

  const kirim = handleSubmit(async (isi) => {
    try {
      await simpan.mutateAsync({
        id: item?.id,
        isi: {
          ...isi,
          place_id: isi.place_id || null,
          day: isi.day || null,
          start_time: isi.start_time || null,
          end_time: isi.end_time || null,
          ...(versi === undefined ? {} : { version: versi }),
        },
      });
      toast.show(item ? "Perubahan disimpan." : `${isi.title} ditambahkan.`, "sukses");
      onClose();
    } catch (error) {
      if (error instanceof ApiProblem && error.code === "version_conflict") {
        const kini = error.current as ItineraryItem;
        setTerbaru(kini);
        setVersi(kini.version);
        return;
      }
      tampilkanError(error, setError, Object.keys(skema.shape));
    }
  });

  return (
    <Dialog
      open
      onClose={onClose}
      title={item ? "Ubah kegiatan" : "Tambah kegiatan"}
      footer={
        <>
          <Button variant="halus" onClick={onClose}>
            Batal
          </Button>
          <Button type="submit" form="item" variant="utama" loading={simpan.isPending}>
            {terbaru ? "Simpan punyaku" : item ? "Simpan perubahan" : "Tambah"}
          </Button>
        </>
      }
    >
      <form
        id="item"
        noValidate
        className="flex flex-col gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          if (!simpan.isPending) void kirim();
        }}
      >
        {errors.root?.server ? <PesanGagal>{errors.root.server.message}</PesanGagal> : null}

        {terbaru ? (
          <div role="alert" className="rounded-button bg-matahari/30 p-4 text-small text-tinta">
            <p className="font-semibold">Kegiatan ini baru saja diubah orang lain.</p>
            <p className="mt-1">Tulisanmu masih ada di bawah. Versi terbarunya:</p>
            <p className="mt-2 rounded-input bg-awan p-3 wrap-anywhere">
              {[
                terbaru.title,
                places.find((p) => p.id === terbaru.place_id)?.name,
                terbaru.day ? formatTanggal(terbaru.day) : "Belum dijadwalkan",
                terbaru.start_time?.replace(":", "."),
                terbaru.estimated_cost > 0 ? formatRupiah(terbaru.estimated_cost) : null,
                terbaru.note,
              ]
                .filter(Boolean)
                .join(" · ")}
            </p>
            <Button
              variant="halus"
              className="mt-3"
              onClick={() => {
                reset(keForm(terbaru));
                setTerbaru(null);
              }}
            >
              Pakai versi terbaru
            </Button>
          </div>
        ) : null}

        <Input
          label="Mau ngapain"
          placeholder="Lihat sunrise di Bukit Moko"
          required
          autoComplete="off"
          error={errors.title?.message}
          {...register("title")}
        />
        {places.length > 0 ? (
          // Controlled: the list may arrive after the form is already open.
          <Controller
            control={control}
            name="place_id"
            render={({ field }) => (
              <Select
                label="Tempat"
                error={errors.place_id?.message}
                ref={field.ref}
                name={field.name}
                onBlur={field.onBlur}
                value={field.value}
                onChange={(event) => {
                  field.onChange(event.target.value);
                  const dipilih = places.find((p) => p.id === event.target.value);
                  if (dipilih && !getValues("title").trim()) setValue("title", dipilih.name, { shouldValidate: true });
                }}
              >
                <option value="">Tanpa tempat</option>
                {places.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </Select>
            )}
          />
        ) : null}
        <Select label="Hari" error={errors.day?.message} {...register("day")}>
          {daftarHari(trip).map((tanggal, i) => (
            <option key={tanggal} value={tanggal}>
              Hari {i + 1} · {formatTanggal(tanggal)}
            </option>
          ))}
          <option value="">Belum dijadwalkan</option>
        </Select>
        <div className="grid grid-cols-2 gap-4">
          <Input type="time" label="Jam mulai" error={errors.start_time?.message} {...register("start_time")} />
          <Input type="time" label="Jam selesai" error={errors.end_time?.message} {...register("end_time")} />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Select label="Kategori" error={errors.category?.message} {...register("category")}>
            {DAFTAR_KATEGORI.map((id) => (
              <option key={id} value={id}>
                {KATEGORI[id].nama}
              </option>
            ))}
          </Select>
          <Controller
            control={control}
            name="estimated_cost"
            render={({ field }) => (
              <Input
                label="Perkiraan biaya untuk grup"
                uang
                inputMode="numeric"
                autoComplete="off"
                placeholder="Rp0"
                error={errors.estimated_cost?.message}
                ref={field.ref}
                name={field.name}
                onBlur={field.onBlur}
                value={field.value === 0 ? "" : formatRupiah(field.value)}
                onChange={(event) => field.onChange(bacaRupiah(event.target.value))}
              />
            )}
          />
        </div>
        <Textarea
          label="Catatan"
          rows={3}
          placeholder="Bawa jaket, parkirnya sempit"
          error={errors.note?.message}
          {...register("note")}
        />
      </form>
    </Dialog>
  );
}
