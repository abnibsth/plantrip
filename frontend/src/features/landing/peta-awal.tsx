import type { CSSProperties } from "react";

import { JENIS } from "@/features/jelajah/jenis";
import { JARAK, kelompokkan } from "@/features/jelajah/kelompok";
import type { Tempat } from "@/features/jelajah/tempat";
import { cn } from "@/lib/cn";
import { fotoKecil } from "@/lib/foto-kecil";

import { GAMBAR, proyeksi } from "./peta";

/** Width of the frame the pins are grouped for, and how close they may stand. */
const UKURAN = [
  { lebar: 667, jarak: JARAK.besar, className: "max-lg:hidden" },
  { lebar: 311, jarak: JARAK.kecil, className: "lg:hidden" },
] as const;

/**
 * The country with its places, made on the server so it is there at once. The
 * real map opens on the same view and simply takes over; without WebGL2 this
 * stays. Only a picture: the list beside it is how to pick a place until then.
 *
 * Sizes are in cqw, shares of the frame's width.
 */
export function PetaAwal({ daftar }: { daftar: readonly Tempat[] }) {
  return (
    <div aria-hidden="true" data-peta-awal="" data-jauh="" className="pointer-events-none absolute inset-0">
      {/* A plain img: next/image has nothing to optimise in an SVG. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/peta/indonesia.svg"
        alt=""
        loading="lazy"
        // Ahead of the dozens of small photos that start at the same moment.
        fetchPriority="high"
        decoding="async"
        className="absolute top-1/2 left-1/2 max-w-none -translate-1/2"
        style={{ width: `${GAMBAR.lebar * 100}cqw`, height: `${GAMBAR.tinggi * 100}cqw` }}
      />
      {UKURAN.map(({ lebar, jarak, className }) => {
        const titik = daftar.map((t) => {
          const { x, y } = proyeksi(t.lat, t.lng);
          return { x: x * lebar, y: y * lebar, isi: t };
        });
        return kelompokkan(titik, jarak, () => false).map((k) => (
          <span
            key={`${lebar}-${k[0]!.isi.slug}`}
            className={cn("absolute -translate-x-1/2 -translate-y-full", className)}
            style={
              {
                left: `calc(50% + ${((k[0]!.x / lebar) * 100).toFixed(2)}cqw)`,
                top: `calc(50% + ${((k[0]!.y / lebar) * 100).toFixed(2)}cqw)`,
              } as CSSProperties
            }
          >
            <span
              className="pin-peta"
              data-foto=""
              data-jenis={k[0]!.isi.jenis satisfies keyof typeof JENIS}
              data-jumlah={k.length > 1 ? k.length : undefined}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={fotoKecil(k[0]!.isi.foto.src)} alt="" loading="lazy" decoding="async" />
            </span>
          </span>
        ));
      })}
    </div>
  );
}
