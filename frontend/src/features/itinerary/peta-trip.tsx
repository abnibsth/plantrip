"use client";

import { Check, MapPin } from "lucide-react";
import { type GeoJSONSource, LngLatBounds, type Map as Peta, Marker } from "maplibre-gl";
import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui";
import { asalJelajah } from "@/features/tempat/katalog";
import { geserKe } from "@/lib/geser";
import { buatPeta, pin } from "@/lib/peta-dasar";

import type { Koordinat, Titik } from "./titik";

/** Where a map without any pins opens. */
export type Awal = { lat: number; lng: number } | [barat: number, selatan: number, timur: number, utara: number];

const fitur = (garis: readonly Koordinat[][]) => ({
  type: "Feature" as const,
  properties: {},
  geometry: { type: "MultiLineString" as const, coordinates: garis as Koordinat[][] },
});

/** "Kawah Putih, nomor 2 dan 5", which the badge can only hint at. */
function sebut({ place, kunjungan }: Titik): string {
  if (kunjungan.length === 0) return `${place.name}, belum masuk jadwal`;
  return `${place.name}, nomor ${kunjungan.map((k) => k.nomor).join(" dan ")}`;
}

/** The map of one trip. Load it lazily: the library is larger than the page. */
export default function PetaTrip({
  titik,
  garis,
  fokus,
  pilihan,
  terbang,
  awal,
  menaruh,
  onPilih,
  onTaruh,
  onBatal,
}: {
  titik: readonly Titik[];
  garis: readonly Koordinat[][];
  /** Shows every pin again each time this changes. */
  fokus: string;
  /** Id of the chosen place. */
  pilihan: string | null;
  /** Go to a place. A new object every time, so asking twice works. */
  terbang: { id: string } | null;
  awal: Awal;
  /** Choosing a spot for a new pin instead of looking around. */
  menaruh: boolean;
  onPilih: (id: string) => void;
  onTaruh: (di: { lat: number; lng: number }) => void;
  onBatal: () => void;
}) {
  const kotak = useRef<HTMLDivElement>(null);
  const [peta, setPeta] = useState<Peta | null>(null);
  const [gagal, setGagal] = useState(false);

  // What the effects below read without having to run again for it.
  const kini = useRef({ titik, awal, terbang });
  useEffect(() => {
    kini.current = { titik, awal, terbang };
  });

  useEffect(() => {
    let p: Peta;
    try {
      const { awal, titik } = kini.current;
      p = buatPeta(kotak.current!, titik.length > 0 ? kamera(titik) : Array.isArray(awal) ? { bounds: awal } : { center: awal, zoom: 9 });
    } catch {
      // No WebGL2 on this device.
      queueMicrotask(() => setGagal(true));
      return;
    }
    p.once("style.load", () => {
      const warna = getComputedStyle(document.documentElement).getPropertyValue("--color-rimba").trim();
      p.addSource("urutan", { type: "geojson", data: fitur([]) });
      p.addLayer({
        id: "urutan",
        type: "line",
        source: "urutan",
        layout: { "line-cap": "round", "line-join": "round" },
        paint: { "line-color": warna, "line-width": 4, "line-dasharray": [0.1, 2] },
      });
      setPeta(p);
    });
    return () => {
      setPeta(null);
      p.remove();
    };
  }, []);

  useEffect(() => {
    peta?.getSource<GeoJSONSource>("urutan")?.setData(fitur(garis));
  }, [peta, garis]);

  useEffect(() => {
    if (!peta) return;
    const penanda = titik.map((t) => {
      const el = pin(t.place.name, () => onPilih(t.place.id), asalJelajah(t.place)?.foto.src);
      const [pertama, ...lagi] = t.kunjungan;
      el.dataset.tempat = t.place.id;
      el.setAttribute("aria-label", sebut(t));
      if (pertama) el.dataset.nomor = `${pertama.nomor}${lagi.length > 0 ? "+" : ""}`;
      return new Marker({ element: el, anchor: pertama ? "center" : "bottom" }).setLngLat([t.place.lng, t.place.lat]).addTo(peta);
    });
    return () => penanda.forEach((m) => m.remove());
  }, [peta, titik, onPilih]);

  useEffect(() => {
    for (const el of kotak.current?.querySelectorAll<HTMLElement>("[data-tempat]") ?? []) {
      el.setAttribute("aria-pressed", String(el.dataset.tempat === pilihan));
    }
  }, [peta, titik, pilihan]);

  // The first pin also moves the map: until then it showed the area, or all of
  // Indonesia. Later pins do not, or adding one would throw the view around.
  const adaTitik = titik.length > 0;
  useEffect(() => {
    if (!peta || !adaTitik || kini.current.terbang) return;
    const { bounds, fitBoundsOptions } = kamera(kini.current.titik);
    peta.fitBounds(bounds, { ...fitBoundsOptions, duration: 900 });
  }, [peta, fokus, adaTitik]);

  useEffect(() => {
    const t = terbang && kini.current.titik.find((t) => t.place.id === terbang.id);
    if (!peta || !t) return;
    peta.flyTo({ center: [t.place.lng, t.place.lat], zoom: Math.max(peta.getZoom(), 12), duration: 1200 });
  }, [peta, terbang]);

  useEffect(() => {
    if (!peta || !menaruh) return;
    // The whole point is now to move the map, so one finger may.
    peta.cooperativeGestures.disable();
    // Arrow keys move the map once it has focus.
    peta.getCanvas().focus({ preventScroll: true });
    // On a phone the buttons at the bottom of the map would be below the screen.
    geserKe(kotak.current, window.innerWidth < 1280 ? "center" : "nearest");
    const klik = (e: { lngLat: { lng: number; lat: number } }) => void peta.easeTo({ center: [e.lngLat.lng, e.lngLat.lat] });
    peta.on("click", klik);
    return () => {
      peta.off("click", klik);
      peta.cooperativeGestures.enable();
    };
  }, [peta, menaruh]);

  if (gagal) {
    return (
      <p role="alert" className="absolute inset-0 grid place-items-center bg-langit-siang px-6 text-center text-base text-tinta">
        Peta nggak bisa dibuka di perangkat ini. Semua tempatnya tetap ada di daftar.
      </p>
    );
  }
  return (
    <div data-menaruh={menaruh || undefined} className="absolute inset-0">
      <div ref={kotak} role="region" aria-label="Peta trip" className="size-full" />
      {menaruh && peta ? (
        <>
          <MapPin
            size={48}
            strokeWidth={1.75}
            aria-hidden="true"
            // The tip of the icon ends two units above its box, hence the 4px.
            className="pointer-events-none absolute top-1/2 left-1/2 -mt-11 -ml-6 fill-matahari text-rimba"
          />
          <div className="absolute inset-x-3 bottom-16 rounded-card bg-awan p-3 shadow-[0_8px_24px_-8px_rgb(16_35_31_/_0.5)]">
            <p role="status" className="text-small text-tinta">
              Geser petanya sampai ujung pin pas di tempatnya.
            </p>
            <div className="mt-2 flex gap-2">
              <Button variant="halus" className="px-4" onClick={onBatal}>
                Batal
              </Button>
              <Button
                className="flex-1 px-4"
                icon={<Check size={18} strokeWidth={1.75} aria-hidden="true" />}
                onClick={() => {
                  const { lat, lng } = peta.getCenter().wrap();
                  // Six decimals is about ten centimetres.
                  onTaruh({ lat: Number(lat.toFixed(6)), lng: Number(lng.toFixed(6)) });
                }}
              >
                Pakai titik ini
              </Button>
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}

function kamera(titik: readonly Titik[]) {
  const bounds = new LngLatBounds();
  for (const { place } of titik) bounds.extend([place.lng, place.lat]);
  return {
    bounds,
    // Clear of the buttons in the corner and the credit along the bottom.
    fitBoundsOptions: { padding: { top: 60, left: 40, right: 72, bottom: 84 }, maxZoom: 13 },
  };
}
