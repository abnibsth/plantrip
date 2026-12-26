"use client";

import { type Map as Peta, Marker } from "maplibre-gl";
import { useEffect, useRef, useState } from "react";

import { batasDari, pasangPin } from "@/features/jelajah/pin-kelompok";
import type { Tempat } from "@/features/jelajah/tempat";
import { buatPeta, pin } from "@/lib/peta-dasar";

import type { TempatPeta } from "./content";
import { BARAT, SELATAN, TIMUR, UTARA } from "./peta";

/** Where the map should look. A new object every time, so asking twice works. */
export interface Arah {
  ke: "indonesia" | "rute" | "tempat";
}

const NEGERI: [number, number, number, number] = [BARAT, SELATAN, TIMUR, UTARA];

/**
 * The real map of the 11.30 section, over the picture of the same view in
 * peta-awal.tsx. Shows the country with every place of Jelajah, or one day's
 * route with numbered stops.
 */
export default function PetaTujuan({
  daftar,
  rute,
  lainnya,
  pilihan,
  arah,
  onPilih,
  onSiap,
}: {
  daftar: readonly Tempat[];
  rute: readonly TempatPeta[];
  lainnya: readonly TempatPeta[];
  /** `kunci` is the slug of a place of Jelajah, or the name of a stop. */
  pilihan: { kunci: string; lat: number; lng: number };
  arah: Arah;
  onPilih: (kunci: string) => void;
  onSiap: () => void;
}) {
  const kotak = useRef<HTMLDivElement>(null);
  const kelompok = useRef<ReturnType<typeof pasangPin>>(null);
  const [peta, setPeta] = useState<Peta | null>(null);
  const dirute = arah.ke === "rute" || !daftar.some((t) => t.slug === pilihan.kunci);

  useEffect(() => {
    const el = kotak.current!;
    let p: Peta;
    try {
      p = buatPeta(el, {
        bounds: NEGERI,
        minZoom: 1.5,
      });
    } catch {
      // No WebGL2: the picture simply stays.
      return;
    }
    p.on("load", () => {
      const warna = getComputedStyle(document.documentElement).getPropertyValue("--color-rimba").trim();
      p.addSource("rute", {
        type: "geojson",
        data: { type: "Feature", properties: {}, geometry: { type: "LineString", coordinates: rute.map((t) => [t.lng, t.lat]) } },
      });
      p.addLayer({
        id: "rute", type: "line", source: "rute", layout: { "line-cap": "round", visibility: "none" },
        paint: { "line-color": warna, "line-width": 4, "line-dasharray": [0.1, 2] },
      });
      setPeta(p);
      onSiap();
    });
    const jauh = () => el.toggleAttribute("data-jauh", p.getZoom() < 5);
    jauh();
    p.on("zoom", jauh);
    return () => {
      setPeta(null);
      p.remove();
    };
  }, [rute, onSiap]);

  useEffect(() => {
    if (!peta) return;
    const p = pasangPin(peta, daftar, onPilih);
    kelompok.current = p;
    return () => p.lepas();
  }, [peta, daftar, onPilih]);

  // The stops of the route, only while it is the one being shown.
  useEffect(() => {
    if (!peta) return;
    peta.setLayoutProperty("rute", "visibility", dirute ? "visible" : "none");
    kelompok.current?.tampilkan(!dirute);
    if (!dirute) return;
    const semua = [...lainnya, ...rute].map((t) => {
      const nomor = rute.indexOf(t) + 1;
      const el = pin(t.nama, () => onPilih(t.nama), t.foto?.src);
      el.dataset.nama = t.nama;
      if (nomor) el.dataset.nomor = String(nomor);
      else el.dataset.label = "";
      return new Marker({ element: el, anchor: nomor ? "center" : "bottom" }).setLngLat([t.lng, t.lat]).addTo(peta);
    });
    return () => semua.forEach((m) => m.remove());
  }, [peta, dirute, rute, lainnya, onPilih]);

  useEffect(() => {
    if (!peta) return;
    kelompok.current?.pilih(pilihan.kunci);
    for (const el of peta.getContainer().querySelectorAll<HTMLElement>("[data-nama]")) {
      el.setAttribute("aria-pressed", String(el.dataset.nama === pilihan.kunci));
    }
  }, [peta, dirute, pilihan]);

  const tujuan = useRef(pilihan);
  useEffect(() => {
    tujuan.current = pilihan;
  }, [pilihan]);
  useEffect(() => {
    if (!peta) return;
    // Fixed durations: the default grows with distance to well over five seconds.
    if (arah.ke === "indonesia") {
      peta.fitBounds(NEGERI, { duration: 1600 });
    } else if (arah.ke === "rute") {
      const sisi = peta.getContainer().clientWidth < 480 ? 34 : 72;
      peta.fitBounds(batasDari([...rute, ...lainnya]), { padding: { top: 84, left: sisi, right: sisi, bottom: 40 }, duration: 2000 });
    } else {
      const { lat, lng } = tujuan.current;
      peta.flyTo({ center: [lng, lat], zoom: Math.max(peta.getZoom(), 9), duration: 2000 });
    }
  }, [peta, arah, rute, lainnya]);

  return (
    <div className={peta ? "absolute inset-0 transition-opacity duration-500" : "pointer-events-none absolute inset-0 opacity-0"}>
      <div ref={kotak} role="region" aria-label="Peta yang bisa digeser" className="size-full" />
    </div>
  );
}
