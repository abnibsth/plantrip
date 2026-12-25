import type { Trip } from "@/lib/api/client";

/**
 * Date arithmetic for trips. Dates are `YYYY-MM-DD` strings, which sort and
 * compare correctly as text, and all counting happens in UTC so a daylight
 * change on the reader's machine cannot shift a day.
 */

const HARI_MS = 86_400_000;

const utc = (tanggal: string) => Date.parse(`${tanggal}T00:00:00Z`);

export function selisihHari(dari: string, sampai: string): number {
  return Math.round((utc(sampai) - utc(dari)) / HARI_MS);
}

/** Today's date where the trip is, which is not always today's date here. */
export function hariIni(timezone: string, sekarang = new Date()): string {
  // en-CA writes dates as YYYY-MM-DD.
  return new Intl.DateTimeFormat("en-CA", { timeZone: timezone }).format(sekarang);
}

/** Every date of the trip, first to last. */
export function daftarHari(trip: Pick<Trip, "start_date" | "end_date">): string[] {
  const jumlah = selisihHari(trip.start_date, trip.end_date) + 1;
  return Array.from({ length: jumlah }, (_, i) =>
    new Date(utc(trip.start_date) + i * HARI_MS).toISOString().slice(0, 10),
  );
}

export type Tahap = "datang" | "jalan" | "selesai";

type Tanggal = Pick<Trip, "start_date" | "end_date" | "timezone">;

export function tahap(trip: Tanggal, sekarang?: Date): Tahap {
  const kini = hariIni(trip.timezone, sekarang);
  if (kini < trip.start_date) return "datang";
  return kini > trip.end_date ? "selesai" : "jalan";
}

/** `12 hari lagi`, `Besok berangkat`, `Hari ke-2 dari 3`, or `Sudah selesai`. */
export function hitungMundur(trip: Tanggal, sekarang?: Date): string {
  const kini = hariIni(trip.timezone, sekarang);
  switch (tahap(trip, sekarang)) {
    case "datang": {
      const sisa = selisihHari(kini, trip.start_date);
      return sisa === 1 ? "Besok berangkat" : `${sisa} hari lagi`;
    }
    case "jalan":
      return `Hari ke-${selisihHari(trip.start_date, kini) + 1} dari ${daftarHari(trip).length}`;
    case "selesai":
      return "Sudah selesai";
  }
}

/** The trip to put first: one under way, or else the next to start. */
export function tripTerdekat(trips: readonly Trip[], sekarang?: Date): Trip | undefined {
  return (
    trips.find((t) => tahap(t, sekarang) === "jalan") ??
    trips
      .filter((t) => tahap(t, sekarang) === "datang")
      .sort((a, b) => a.start_date.localeCompare(b.start_date))[0]
  );
}

/** The month `n` months away from `bulan`, both as YYYY-MM. */
export function geserBulan(bulan: string, n: number): string {
  const [tahun, ke] = bulan.split("-").map(Number);
  return new Date(Date.UTC(tahun, ke - 1 + n, 1)).toISOString().slice(0, 7);
}

/** The dates of a month, led by empty cells so the 1st lands under its weekday. Weeks start on Monday. */
export function kisiBulan(bulan: string): (string | null)[] {
  const awal = new Date(utc(`${bulan}-01`));
  const jumlah = selisihHari(`${bulan}-01`, `${geserBulan(bulan, 1)}-01`);
  return [
    ...Array<null>((awal.getUTCDay() + 6) % 7).fill(null),
    ...Array.from({ length: jumlah }, (_, i) => `${bulan}-${String(i + 1).padStart(2, "0")}`),
  ];
}

export function salam(jam: number): string {
  if (jam >= 4 && jam < 11) return "Selamat pagi";
  if (jam >= 11 && jam < 15) return "Selamat siang";
  if (jam >= 15 && jam < 18) return "Selamat sore";
  return "Selamat malam";
}
