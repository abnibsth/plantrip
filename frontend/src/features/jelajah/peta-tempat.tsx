"use client";

import { LngLatBounds, type Map as Peta, Marker } from "maplibre-gl";
import { useEffect, useRef, useState } from "react";

import { buatPeta, pin } from "@/lib/peta-dasar";

import type { Tempat } from "./tempat";

/** The same places on a real map that can be dragged and zoomed. */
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

  // Markers are plain buttons, so they take focus and answer to Enter.
  useEffect(() => {
    if (!peta) return;
    const penanda = daftar.map((t) => {
      const el = pin(t.nama, () => onPilih(t.slug));
      el.dataset.slug = t.slug;
      return new Marker({ element: el, anchor: "bottom" }).setLngLat([t.lng, t.lat]).addTo(peta);
    });
    const batas = new LngLatBounds();
    for (const t of daftar) batas.extend([t.lng, t.lat]);
    peta.fitBounds(batas, { padding: 70, maxZoom: 11, animate: false });
    return () => penanda.forEach((m) => m.remove());
  }, [peta, daftar, onPilih]);

  useEffect(() => {
    if (!peta) return;
    for (const el of peta.getContainer().querySelectorAll<HTMLElement>(".pin-peta")) {
      el.setAttribute("aria-pressed", String(el.dataset.slug === pilihan));
    }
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
  return <div ref={kotak} role="region" aria-label="Peta tempat wisata" className="h-[30rem] sm:h-[34rem]" />;
}
