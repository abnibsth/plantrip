"use client";

import { CircleAlert, Compass } from "lucide-react";
import Image from "next/image";
import type { ReactNode } from "react";

import { Button, Dialog } from "@/components/ui";
import { ApiProblem, type TripRole } from "@/lib/api/client";
import { cn } from "@/lib/cn";

/** Small pieces shared by every trip screen. */

export const PERAN: Record<TripRole, string> = {
  owner: "Owner",
  editor: "Editor",
  viewer: "Viewer",
};

export function pesanError(error: unknown): string {
  return error instanceof ApiProblem ? error.message : "Ada yang salah. Coba lagi, ya.";
}

/**
 * The covers on offer, described by what is in them and not by place name: some
 * of these locations are unconfirmed (docs/CREDITS.md), and a cover is the
 * owner's choice of mood, not a claim about where the trip goes.
 */
export const SAMPUL = [
  { src: "/foto/bandung.jpg", nama: "Kebun teh" },
  { src: "/foto/bromo.jpg", nama: "Gunung berapi" },
  { src: "/foto/raja-ampat.jpg", nama: "Pulau karang" },
  { src: "/foto/nusa-penida.jpg", nama: "Tebing pantai" },
  { src: "/foto/padar.jpg", nama: "Bukit di laut" },
  { src: "/foto/lombok.jpg", nama: "Teluk" },
  { src: "/foto/toba.jpg", nama: "Danau" },
  { src: "/foto/dieng.jpg", nama: "Lautan awan" },
] as const;

/** Fills its parent, which has to be `relative` and have a size. */
export function Sampul({
  src,
  sizes,
  priority,
}: {
  src: string | null;
  sizes: string;
  priority?: boolean;
}) {
  if (!src) {
    return (
      <span className="absolute inset-0 grid place-items-center bg-langit-siang text-laut">
        <Compass size={32} strokeWidth={1.75} aria-hidden="true" />
      </span>
    );
  }
  return <Image src={src} alt="" fill sizes={sizes} priority={priority} className="object-cover" />;
}

export function Rangka({ className }: { className?: string }) {
  return <div className={cn("animate-pulse rounded-card bg-batu/10", className)} />;
}

export function GagalMuat({ error, onUlang }: { error: unknown; onUlang: () => void }) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center gap-3 rounded-card border border-batu/15 bg-awan px-6 py-12 text-center"
    >
      <CircleAlert size={24} strokeWidth={1.75} className="text-bahaya" aria-hidden="true" />
      <p className="text-base text-tinta">{pesanError(error)}</p>
      <Button variant="halus" onClick={onUlang}>
        Coba lagi
      </Button>
    </div>
  );
}

export function Kosong({
  ikon,
  judul,
  children,
  aksi,
}: {
  ikon: ReactNode;
  judul: string;
  children: ReactNode;
  aksi?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-card border border-dashed border-batu/30 bg-awan/60 px-6 py-12 text-center">
      <span className="text-laut">{ikon}</span>
      <p className="text-h3 font-semibold text-tinta">{judul}</p>
      <p className="max-w-sm text-base text-batu">{children}</p>
      {aksi}
    </div>
  );
}

/** Asks before something that cannot be undone from the same screen. */
export function Konfirmasi({
  open,
  judul,
  isi,
  tombol,
  bahaya = true,
  loading,
  error,
  onYa,
  onBatal,
}: {
  open: boolean;
  judul: string;
  isi: string;
  tombol: string;
  bahaya?: boolean;
  loading: boolean;
  error?: unknown;
  onYa: () => void;
  onBatal: () => void;
}) {
  return (
    <Dialog
      open={open}
      onClose={onBatal}
      title={judul}
      description={isi}
      footer={
        <>
          <Button variant="halus" onClick={onBatal}>
            Batal
          </Button>
          <Button variant={bahaya ? "bahaya" : "kedua"} loading={loading} onClick={onYa}>
            {tombol}
          </Button>
        </>
      }
    >
      {error ? <PesanGagal>{pesanError(error)}</PesanGagal> : null}
    </Dialog>
  );
}

export function PesanGagal({ children }: { children: ReactNode }) {
  return (
    <p
      role="alert"
      className="flex items-start gap-2 rounded-input bg-bahaya/10 p-3 text-small text-bahaya"
    >
      <CircleAlert size={18} strokeWidth={1.75} className="mt-px shrink-0" aria-hidden="true" />
      {children}
    </p>
  );
}
