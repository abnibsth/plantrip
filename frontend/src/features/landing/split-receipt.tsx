"use client";

import { ArrowRight, Receipt } from "lucide-react";
import { useRef } from "react";

import { Avatar, Card } from "@/components/ui";
import { cn } from "@/lib/cn";
import { formatRupiah } from "@/lib/format";

import { bagiBiaya } from "./content";
import { useTerlihat } from "./use-terlihat";

/**
 * One Rp300.000 receipt breaking into three Rp100.000 shares, then the two
 * payments that settle it (docs/DESIGN.md section 6).
 *
 * The three shares are computed from the total here rather than written down,
 * so the parts can never drift from what they are supposed to add up to.
 * CLAUDE.md: money is whole rupiah, never a float.
 */
export function SplitReceipt() {
  const ref = useRef<HTMLDivElement>(null);
  // Plays once when the block first comes into view and then stays put.
  // Replaying it on every pass would be movement the reader did not ask for.
  const terlihat = useTerlihat(ref, 0.4);

  const { struk, hasil } = bagiBiaya;
  const n = struk.orang.length;
  // Integer division plus the remainder spread over the first few people, so
  // the shares always add back up to the total exactly.
  const dasar = Math.floor(struk.total / n);
  const sisa = struk.total - dasar * n;
  const bagian = struk.orang.map((orang, i) => ({
    orang,
    jumlah: dasar + (i < sisa ? 1 : 0),
  }));

  // `muncul` holds the hidden state and the transition; `tampil` releases it.
  // Both are plain CSS, and prefers-reduced-motion pins --tampil to 1 in
  // globals.css, so a reader who wants no movement gets the finished receipt
  // on the first paint rather than one render later.
  const muncul = (urutan: number) => ({
    className: cn("muncul", terlihat && "tampil"),
    style: { "--tunda": `${urutan * 120}ms` } as React.CSSProperties,
  });

  return (
    <div ref={ref} className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] lg:items-center">
      <Card className="p-6">
        <p className="flex items-center gap-2 text-small font-semibold text-batu">
          <Receipt size={16} strokeWidth={1.75} aria-hidden="true" />
          {struk.judul}
        </p>
        <p className="tabular mt-2 text-h2 font-bold text-tinta">
          {formatRupiah(struk.total)}
        </p>
        <p className="mt-1 text-small text-batu">Dibayar {struk.dibayar}</p>

        <ul className="mt-6 flex flex-col gap-2">
          {bagian.map((b, i) => {
            const gerak = muncul(1 + i);
            return (
            <li
              key={b.orang}
              // Read by scripts/check-gerak.mjs on the first row only.
              data-struk-baris={i === 0 ? "" : undefined}
              style={gerak.style}
              className={cn(
                gerak.className,
                "flex items-center justify-between gap-3 border-t border-batu/15 pt-2",
              )}
            >
              <span className="flex items-center gap-2 text-base text-tinta">
                <Avatar name={b.orang} size="kecil" />
                {b.orang}
              </span>
              <span className="tabular text-base font-semibold text-tinta">
                {formatRupiah(b.jumlah)}
              </span>
            </li>
            );
          })}
        </ul>
      </Card>

      <ArrowRight
        size={28}
        strokeWidth={1.75}
        aria-hidden="true"
        className="mx-auto hidden shrink-0 text-batu lg:block"
      />

      <ul className="flex flex-col gap-3">
        {hasil.map((baris, i) => (
          // The payments land after the three shares, so the stagger carries
          // straight on from them rather than restarting.
          <li key={`${baris.dari}-${baris.ke}`} {...muncul(bagian.length + 1 + i)}>
            <Card className="flex items-center justify-between gap-4 p-5">
              <span className="text-base text-tinta">
                <strong className="font-semibold">{baris.dari}</strong> bayar{" "}
                <strong className="font-semibold">{baris.ke}</strong>
              </span>
              <span className="tabular text-base font-bold text-rimba">
                {formatRupiah(baris.jumlah)}
              </span>
            </Card>
          </li>
        ))}
      </ul>
    </div>
  );
}
