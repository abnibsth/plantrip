/**
 * Display formats from docs/DESIGN.md section 9:
 *   Rp1.250.000   Sab, 14 Mar 2026   08.30 WIB
 *
 * Money is integer rupiah everywhere, never a float, so these take `number`
 * values that are already whole rupiah.
 */

const RUPIAH = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

/** `1250000` becomes `Rp1.250.000`. */
export function formatRupiah(amount: number): string {
  // Intl emits a non-breaking space after "Rp" in some runtimes; DESIGN.md
  // shows none. Not anchored to the start, because a negative balance puts a
  // minus sign in front: "-Rp 75.000" must become "-Rp75.000" too.
  return RUPIAH.format(amount).replace(/(Rp)\s+/u, "$1");
}

const TANGGAL = new Intl.DateTimeFormat("id-ID", {
  weekday: "short",
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Jakarta",
});

/** A `YYYY-MM-DD` date or Date becomes `Sab, 14 Mar 2026`. */
export function formatTanggal(value: string | Date): string {
  const date = typeof value === "string" ? new Date(`${value}T00:00:00Z`) : value;
  return TANGGAL.format(date);
}

const RENTANG = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

/** Two `YYYY-MM-DD` dates become `14–16 Mar 2026`. */
export function formatRentang(start: string, end: string): string {
  return RENTANG.formatRange(new Date(`${start}T00:00:00Z`), new Date(`${end}T00:00:00Z`));
}

/** Indonesian time zone labels, keyed by the IANA names the trips table allows. */
const ZONE_LABEL: Record<string, string> = {
  "Asia/Jakarta": "WIB",
  "Asia/Makassar": "WITA",
  "Asia/Jayapura": "WIT",
};

/** An `HH:MM` clock time becomes `08.30 WIB`. */
export function formatJam(time: string, timezone = "Asia/Jakarta"): string {
  const [hour, minute] = time.split(":");
  const label = ZONE_LABEL[timezone] ?? "WIB";
  return `${hour?.padStart(2, "0") ?? "00"}.${minute ?? "00"} ${label}`;
}
