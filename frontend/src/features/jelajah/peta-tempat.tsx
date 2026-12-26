"use client";

import type { Map as Peta } from "maplibre-gl";
import { useEffect, useRef, useState } from "react";

import { buatPeta } from "@/lib/peta-dasar";

import { batasDari, pasangPin } from "./pin-kelompok";
import type { Tempat } from "./tempat";

/**
 * The same places on a real map that can be dragged and zoomed. Every pin is a
 * photo; pins that would cover each other stand together as one, with a count.
 */
export default function PetaTempat({
  daftar,
  pilihan,
  onPilih,
}: {
  daftar: readonly Tempat[];
  pilihan: string;
  onPilih: (slug: string) => void;
}) {
  const kotak = useRef<HTMLDivElement>(null);
  const pin = useRef<ReturnType<typeof pasangPin>>(null);
  const [peta, setPeta] = useState<Peta | null>(null);
  const [gagal, setGagal] = useState(false);

  useEffect(() => {
    let p: Peta;
    try {
      p = buatPeta(kotak.current!, { center: [106.85, -6.4], zoom: 8 });
    } catch {
      // No WebGL2 on this device.
      queueMicrotask(() => setGagal(true));
      return;
    }
    queueMicrotask(() => setPeta(p));
    return () => {
      setPeta(null);
      p.remove();
    };
  }, []);

  useEffect(() => {
    if (!peta) return;
    peta.fitBounds(batasDari(daftar), { padding: kotak.current!.clientWidth < 640 ? 36 : 70, maxZoom: 11, animate: false });
    const p = pasangPin(peta, daftar, onPilih);
    pin.current = p;
    return () => p.lepas();
  }, [peta, daftar, onPilih]);

  useEffect(() => {
    if (!peta) return;
    pin.current?.pilih(pilihan);
    const t = daftar.find((d) => d.slug === pilihan);
    // Only moves when the place is out of sight: the first view shows them all.
    if (t && !peta.getBounds().contains([t.lng, t.lat])) peta.easeTo({ center: [t.lng, t.lat] });
  }, [peta, daftar, pilihan]);

  if (gagal) {
    return (
      <p role="alert" className="grid h-60 place-items-center bg-langit-siang px-6 text-center text-base text-tinta">
        Peta nggak bisa dibuka di perangkat ini. Coba tampilan Daftar, ya.
      </p>
    );
  }
  return <div ref={kotak} role="region" aria-label="Peta tempat wisata" className="h-[30rem] sm:h-[38rem]" />;
}
