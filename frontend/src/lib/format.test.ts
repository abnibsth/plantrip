import { describe, expect, it } from "vitest";

import { formatJam, formatRupiah, formatTanggal } from "./format";

describe("formatRupiah", () => {
  it("matches the format in DESIGN.md section 9", () => {
    expect(formatRupiah(1250000)).toBe("Rp1.250.000");
  });

  it("never shows decimals, because money is whole rupiah", () => {
    expect(formatRupiah(100000)).toBe("Rp100.000");
    expect(formatRupiah(0)).toBe("Rp0");
    expect(formatRupiah(5)).toBe("Rp5");
  });

  it("handles negative balances", () => {
    // Balances go negative when someone owes money.
    expect(formatRupiah(-75000)).toBe("-Rp75.000");
  });

  it("leaves no space between Rp and the number", () => {
    // Intl adds a non-breaking space in some runtimes; DESIGN.md shows none.
    expect(formatRupiah(1000)).not.toMatch(/Rp\s/u);
  });

  it("stays exact at amounts a float would round", () => {
    // 100_000_000_000 is well inside int64 but past float32 precision.
    expect(formatRupiah(100_000_000_001)).toBe("Rp100.000.000.001");
  });
});

describe("formatTanggal", () => {
  it("matches the format in DESIGN.md section 9", () => {
    expect(formatTanggal("2026-03-14")).toBe("Sab, 14 Mar 2026");
  });

  it("does not drift a day for a machine behind UTC", () => {
    // A plain `new Date("2026-03-14")` is midnight UTC, which is still the
    // 13th in the Americas. The date must read the same everywhere.
    expect(formatTanggal("2026-01-01")).toBe("Kam, 1 Jan 2026");
    expect(formatTanggal("2026-12-31")).toBe("Kam, 31 Des 2026");
  });
});

describe("formatJam", () => {
  it("uses a dot and the zone label", () => {
    expect(formatJam("08:30")).toBe("08.30 WIB");
  });

  it("labels the other two Indonesian zones", () => {
    expect(formatJam("08:30", "Asia/Makassar")).toBe("08.30 WITA");
    expect(formatJam("08:30", "Asia/Jayapura")).toBe("08.30 WIT");
  });

  it("pads a single-digit hour", () => {
    expect(formatJam("7:05")).toBe("07.05 WIB");
  });
});
