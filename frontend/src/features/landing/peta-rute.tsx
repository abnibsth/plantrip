"use client";

import { type ExpressionSpecification, type GeoJSONSource, LngLatBounds, type Map as Peta, Marker } from "maplibre-gl";
import { useEffect, useRef, useState } from "react";

import type { Tempat } from "@/features/jelajah/tempat";
import { buatPeta, pin } from "@/lib/peta-dasar";

import type { TempatPeta } from "./content";
import { AWALAN_TUMPUK, pasangPotret } from "./potret-peta";

const INDONESIA = new LngLatBounds([95, -11], [141, 6]);
/** Below this zoom an island is a dot, so its own places make way for one pin. */
const DEKAT = 8.5;

const batasRute = (titik: readonly TempatPeta[]) => {
  const b = new LngLatBounds();
  for (const t of titik) b.extend([t.lng, t.lat]);
  return b;
};

/** Clear of the buttons on top, and of the names of the pins at the edges. */
const ruang = (lebar: number) => (lebar < 480 ? { top: 68, bottom: 44, left: 28, right: 28 } : { top: 84, bottom: 48, left: 72, right: 72 });

const garis = (titik: readonly TempatPeta[]) => ({
  type: "Feature" as const,
  properties: {},
  geometry: { type: "LineString" as const, coordinates: titik.map((t) => [t.lng, t.lat]) },
});

/**
 * The real map of the 11.30 section: drag it from the day's route out to the
 * whole country. Covers the drawn map in route-map.tsx once it has loaded.
 */
export default function PetaRute({
  rute,
  lainnya,
  tujuan,
  tempat,
  sampai,
  pilihan,
  onPilih,
  onSiap,
}: {
  rute: readonly TempatPeta[];
  lainnya: readonly TempatPeta[];
  /** Destinations elsewhere in the country, shown when zoomed out. */
  tujuan: readonly TempatPeta[];
  /** The nature spots of the 06.30 section, clustered. */
  tempat: readonly Tempat[];
  /** How many stops the route has reached. */
  sampai: number;
  pilihan: TempatPeta;
  onPilih: (nama: string) => void;
  onSiap: () => void;
}) {
  const kotak = useRef<HTMLDivElement>(null);
  const [peta, setPeta] = useState<Peta | null>(null);
  const awal = useRef(pilihan.nama);

  useEffect(() => {
    let p: Peta;
    try {
      p = buatPeta(kotak.current!, { bounds: batasRute([...rute, ...lainnya]), fitBoundsOptions: { padding: ruang(kotak.current!.clientWidth) } });
    } catch {
      // No WebGL2: the drawn map simply stays.
      return;
    }
    const warna = (nama: string) => getComputedStyle(document.documentElement).getPropertyValue(`--color-${nama}`).trim();

    p.on("load", () => {
      p.addSource("rute", { type: "geojson", data: garis(rute) });
      p.addSource("jalan", { type: "geojson", data: garis([]) });
      p.addLayer({ id: "rute", type: "line", source: "rute", paint: { "line-color": warna("tinta"), "line-width": 3, "line-opacity": 0.5, "line-dasharray": [1, 2] } });
      p.addLayer({ id: "jalan", type: "line", source: "jalan", layout: { "line-cap": "round" }, paint: { "line-color": warna("rimba"), "line-width": 5 } });

      p.addSource("jelajah", {
        type: "geojson",
        cluster: true,
        clusterRadius: 52,
        clusterMaxZoom: 11,
        // The first place in a cluster lends it its photo.
        clusterProperties: { wakil: [["coalesce", ["accumulated"], ["get", "wakil"]], ["get", "slug"]] },
        data: {
          type: "FeatureCollection",
          features: tempat.map((t) => ({
            type: "Feature",
            properties: { nama: t.nama, slug: t.slug },
            geometry: { type: "Point", coordinates: [t.lng, t.lat] },
          })),
        },
      });
      pasangPotret(p, tempat, warna);
      const potret = (nama: ExpressionSpecification) =>
        ({ "icon-image": nama, "icon-anchor": "bottom", "icon-allow-overlap": true, "icon-ignore-placement": true }) as const;
      p.addLayer({
        id: "kumpulan", type: "symbol", source: "jelajah", filter: ["has", "point_count"],
        layout: potret(["concat", AWALAN_TUMPUK, ["get", "wakil"]]),
      });
      // The count sits on the shoulder of the photo.
      p.addLayer({
        id: "lencana", type: "circle", source: "jelajah", filter: ["has", "point_count"],
        paint: { "circle-color": warna("matahari"), "circle-radius": 12, "circle-stroke-color": warna("awan"), "circle-stroke-width": 2, "circle-translate": [19, -49] },
      });
      p.addLayer({
        id: "jumlah", type: "symbol", source: "jelajah", filter: ["has", "point_count"],
        layout: { "text-field": ["get", "point_count_abbreviated"], "text-font": ["Noto Sans Bold"], "text-size": 14, "text-allow-overlap": true, "text-ignore-placement": true },
        paint: { "text-color": warna("tinta"), "text-translate": [19, -49] },
      });
      p.addLayer({
        id: "satuan", type: "symbol", source: "jelajah", filter: ["!", ["has", "point_count"]],
        layout: potret(["get", "slug"]),
      });
      p.addLayer({
        id: "nama", type: "symbol", source: "jelajah", minzoom: 9, filter: ["!", ["has", "point_count"]],
        layout: { "text-field": ["get", "nama"], "text-font": ["Noto Sans Bold"], "text-size": 14, "text-offset": [0, 0.2], "text-anchor": "top" },
        paint: { "text-color": warna("tinta"), "text-halo-color": warna("awan"), "text-halo-width": 2 },
      });
      p.on("click", "satuan", (e) => onPilih(String(e.features![0]!.properties.nama)));
      p.on("click", "kumpulan", async (e) => {
        const f = e.features![0]!;
        const zoom = await p.getSource<GeoJSONSource>("jelajah")!.getClusterExpansionZoom(Number(f.properties.cluster_id));
        p.easeTo({ center: (f.geometry as unknown as { coordinates: [number, number] }).coordinates, zoom: zoom + 0.5 });
      });
      for (const id of ["satuan", "kumpulan"]) {
        p.on("mouseenter", id, () => (p.getCanvas().style.cursor = "pointer"));
        p.on("mouseleave", id, () => (p.getCanvas().style.cursor = ""));
      }
      setPeta(p);
      onSiap();
    });
    return () => {
      setPeta(null);
      p.remove();
    };
  }, [rute, lainnya, tempat, onPilih, onSiap]);

  useEffect(() => {
    if (!peta) return;
    const pasang = (t: TempatPeta, dekat: boolean | null, nomor?: number) => {
      const el = pin(t.nama, () => onPilih(t.nama), t.foto?.src);
      el.dataset.nama = t.nama;
      if (nomor) el.dataset.nomor = String(nomor);
      // Room for a name only up close: from afar Bali and Lombok would collide.
      else if (dekat) el.dataset.label = "";
      return { el, dekat, marker: new Marker({ element: el, anchor: nomor ? "center" : "bottom" }).setLngLat([t.lng, t.lat]).addTo(peta) };
    };
    const semua = [
      // The first one is the island of the route itself: up close its own
      // places take over. The rest stay at every zoom.
      ...tujuan.map((t, i) => pasang(t, i === 0 ? false : null)),
      ...lainnya.map((t) => pasang(t, true)),
      ...rute.map((t, i) => pasang(t, true, i + 1)),
    ];
    const atur = () => {
      const dekat = peta.getZoom() >= DEKAT;
      peta.getContainer().toggleAttribute("data-jauh", peta.getZoom() < 5);
      for (const p of semua) p.el.style.display = p.dekat === null || p.dekat === dekat ? "" : "none";
    };
    atur();
    peta.on("zoom", atur);
    return () => {
      peta.off("zoom", atur);
      semua.forEach((p) => p.marker.remove());
    };
  }, [peta, rute, lainnya, tujuan, onPilih]);

  useEffect(() => {
    if (!peta) return;
    peta.getSource<GeoJSONSource>("jalan")?.setData(garis(sampai > 1 ? rute.slice(0, sampai) : []));
    for (const el of peta.getContainer().querySelectorAll<HTMLElement>("[data-nomor]")) {
      el.toggleAttribute("data-sampai", Number(el.dataset.nomor) <= sampai);
    }
  }, [peta, rute, sampai]);

  useEffect(() => {
    if (!peta) return;
    for (const el of peta.getContainer().querySelectorAll<HTMLElement>("[data-nama]")) {
      el.setAttribute("aria-pressed", String(el.dataset.nama === pilihan.nama));
    }
    // The first view already shows the place chosen before the map arrived.
    if (awal.current === pilihan.nama) return;
    awal.current = "";
    const di: [number, number] = [pilihan.lng, pilihan.lat];
    if (peta.getZoom() < DEKAT || !peta.getBounds().contains(di)) {
      // Fixed, because the default grows with distance to well over five seconds.
      peta.flyTo({ center: di, zoom: Math.max(peta.getZoom(), tujuan.includes(pilihan) ? 9 : 11), duration: 2000 });
    }
  }, [peta, pilihan, tujuan]);

  const tombol = "min-h-11 rounded-button bg-awan px-3 text-small font-semibold text-tinta shadow-[0_2px_8px_rgb(16_35_31_/_0.25)] transition-colors duration-150 hover:bg-kabut";
  return (
    <div className={peta ? "absolute inset-0" : "pointer-events-none absolute inset-0 opacity-0"}>
      <div ref={kotak} role="region" aria-label="Peta yang bisa digeser" className="size-full" />
      {peta ? (
        <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-2 pr-16">
          <button type="button" className={tombol} onClick={() => peta.fitBounds(INDONESIA, { padding: 12 })}>
            Indonesia
          </button>
          <button type="button" className={tombol} onClick={() => peta.fitBounds(batasRute([...rute, ...lainnya]), { padding: ruang(peta.getContainer().clientWidth) })}>
            Rute hari ini
          </button>
        </div>
      ) : null}
    </div>
  );
}
