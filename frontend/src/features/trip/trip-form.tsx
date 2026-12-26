"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useWatch, useForm, type FieldValues, type Path, type UseFormSetError } from "react-hook-form";
import { z } from "zod";

import { Input, Select } from "@/components/ui";
import { ApiProblem, type Trip } from "@/lib/api/client";
import { cn } from "@/lib/cn";

import { PesanGagal, SAMPUL, Sampul } from "./bagian";
import { selisihHari } from "./waktu";

/* Mirrors Details.check in backend/internal/trip/trip.go. The server decides;
   this only saves a round trip. */
const skema = z
  .object({
    name: z.string().trim().min(1, "Kasih nama dulu buat trip ini.").max(100, "Nama maksimal 100 huruf."),
    destination: z.string().trim().min(1, "Isi tujuannya ke mana.").max(100, "Tujuan maksimal 100 huruf."),
    start_date: z.string().min(1, "Pilih tanggal mulai."),
    end_date: z.string().min(1, "Pilih tanggal selesai."),
    timezone: z.enum(["Asia/Jakarta", "Asia/Makassar", "Asia/Jayapura"]),
    cover_url: z.string().nullable(),
  })
  .superRefine((v, ctx) => {
    if (!v.start_date || !v.end_date) return;
    const malam = selisihHari(v.start_date, v.end_date);
    if (malam < 0) {
      ctx.addIssue({
        code: "custom",
        path: ["end_date"],
        message: "Tanggal selesai tidak boleh sebelum tanggal mulai.",
      });
    } else if (malam > 60) {
      ctx.addIssue({ code: "custom", path: ["end_date"], message: "Satu trip maksimal 61 hari." });
    }
  });

export type IsiTrip = z.infer<typeof skema>;

const BARU: IsiTrip = {
  name: "",
  destination: "",
  start_date: "",
  end_date: "",
  timezone: "Asia/Jakarta",
  cover_url: SAMPUL[0].src,
};

/**
 * Puts a failed save where the person can act on it: field messages on their
 * fields, anything else above the form.
 */
export function tampilkanError<T extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<T>,
  kolom: readonly string[],
) {
  const fields = error instanceof ApiProblem ? Object.entries(error.fields) : [];
  let terpasang = false;
  for (const [nama, message] of fields) {
    if (!kolom.includes(nama)) continue;
    setError(nama as Path<T>, { message }, { shouldFocus: !terpasang });
    terpasang = true;
  }
  if (!terpasang) {
    setError("root.server", {
      message: error instanceof ApiProblem ? error.message : "Ada yang salah. Coba lagi, ya.",
    });
  }
}

/** The fields of a trip. The buttons live outside, tied by `id`. */
export function TripForm({
  id,
  trip,
  awal,
  onSimpan,
}: {
  id: string;
  trip?: Trip;
  awal?: Partial<IsiTrip>;
  onSimpan: (isi: IsiTrip) => Promise<unknown>;
}) {
  const {
    register,
    handleSubmit,
    setError,
    setValue,
    getValues,
    control,
    formState: { errors, isSubmitting },
  } = useForm<IsiTrip>({ resolver: zodResolver(skema), defaultValues: trip ?? { ...BARU, ...awal } });

  const [mulai, sampul] = useWatch({ control, name: ["start_date", "cover_url"] });

  const kirim = handleSubmit(async (isi) => {
    try {
      await onSimpan(isi);
    } catch (error) {
      tampilkanError(error, setError, Object.keys(BARU));
    }
  });

  return (
    <form
      id={id}
      noValidate
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        // Enter twice in a row must not create two trips.
        if (!isSubmitting) void kirim();
      }}
    >
      {errors.root?.server ? <PesanGagal>{errors.root.server.message}</PesanGagal> : null}

      <Input
        label="Nama trip"
        placeholder="Bandung 3 Hari"
        required
        autoComplete="off"
        error={errors.name?.message}
        {...register("name")}
      />
      <Input
        label="Tujuan"
        placeholder="Bandung, Jawa Barat"
        required
        autoComplete="off"
        error={errors.destination?.message}
        {...register("destination")}
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          type="date"
          label="Mulai"
          required
          error={errors.start_date?.message}
          {...register("start_date", {
            onChange: (event: { target: { value: string } }) => {
              // Most trips end after they start, so do not make people pick the
              // month twice.
              const akhir = getValues("end_date");
              if (!akhir || akhir < event.target.value) setValue("end_date", event.target.value);
            },
          })}
        />
        <Input
          type="date"
          label="Selesai"
          required
          min={mulai || undefined}
          error={errors.end_date?.message}
          {...register("end_date")}
        />
      </div>
      {trip ? (
        <p className="text-small text-batu">
          Kalau tanggalnya dipersingkat, kegiatan di hari yang hilang pindah ke &ldquo;Belum
          dijadwalkan&rdquo;, bukan terhapus.
        </p>
      ) : null}

      <Select label="Zona waktu" error={errors.timezone?.message} {...register("timezone")}>
        <option value="Asia/Jakarta">WIB (Jawa, Sumatera)</option>
        <option value="Asia/Makassar">WITA (Bali, Nusa Tenggara, Sulawesi)</option>
        <option value="Asia/Jayapura">WIT (Maluku, Papua)</option>
      </Select>

      <fieldset>
        <legend className="text-small font-semibold text-tinta">Sampul</legend>
        <div className="mt-1.5 grid grid-cols-4 gap-2">
          {SAMPUL.map(({ src, nama }) => (
            <label
              key={src}
              className={cn(
                "relative aspect-[4/3] cursor-pointer overflow-hidden rounded-button",
                "has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-laut",
                sampul === src && "ring-3 ring-laut ring-offset-2 ring-offset-awan",
              )}
            >
              <input type="radio" value={src} className="sr-only" {...register("cover_url")} />
              <Sampul src={src} sizes="120px" />
              <span className="sr-only">{nama}</span>
            </label>
          ))}
        </div>
        {/* A new tab, or the half-filled form would be lost. */}
        <a
          href="/kredit-foto"
          target="_blank"
          className="mt-1 inline-flex min-h-11 items-center text-small text-batu underline underline-offset-2 hover:text-tinta"
        >
          Kredit foto
        </a>
        {errors.cover_url ? (
          <p role="alert" className="mt-1.5 text-small text-bahaya">
            {errors.cover_url.message}
          </p>
        ) : null}
      </fieldset>
    </form>
  );
}
