import { LngLatBounds, type Map as Peta, Marker } from "maplibre-gl";

import { pin } from "@/lib/peta-dasar";

import { JARAK, kelompokkan } from "./kelompok";
import type { Tempat } from "./tempat";

/** From here on every place stands on its own, however close they are. */
const ZOOM_PISAH = 13;

export const batasDari = (isi: readonly { lat: number; lng: number }[]) => {
  const b = new LngLatBounds();
  for (const t of isi) b.extend([t.lng, t.lat]);
  return b;
};

/**
 * Puts a photo pin on the map for every place. Pins that would cover each other
 * stand together as one, with a count, and clicking that zooms in on them. The
 * places early in `daftar` lead their group.
 *
 * Pins are plain buttons, so they take focus and answer to Enter.
 */
export function pasangPin(
  peta: Peta,
  daftar: readonly Tempat[],
  onPilih: (slug: string) => void,
) {
  let terpilih = "";
  let tampil = true;
  const anggota = new Map<string, readonly Tempat[]>();
  const penanda = daftar.map((t) => {
    const el = pin(
      t.nama,
      () => {
        const isi = anggota.get(t.slug)!;
        if (isi.length > 1) peta.fitBounds(batasDari(isi), { padding: peta.getContainer().clientWidth < 480 ? 60 : 90, maxZoom: ZOOM_PISAH + 0.5 });
        else onPilih(t.slug);
      },
      t.foto.src,
    );
    el.dataset.slug = t.slug;
    el.dataset.jenis = t.jenis;
    return new Marker({ element: el, anchor: "bottom" }).setLngLat([t.lng, t.lat]).addTo(peta);
  });

  const susun = () => {
    anggota.clear();
    if (tampil) {
      const titik = daftar.map((t) => ({ ...peta.project([t.lng, t.lat]), isi: t }));
      const jarak = peta.getZoom() >= ZOOM_PISAH ? 0 : peta.getContainer().hasAttribute("data-jauh") && innerWidth < 640 ? JARAK.kecil : JARAK.besar;
      for (const k of kelompokkan(titik, jarak, (t) => t.isi.slug === terpilih)) anggota.set(k[0]!.isi.slug, k.map((t) => t.isi));
    }
    for (const [i, t] of daftar.entries()) {
      const el = penanda[i]!.getElement();
      const lain = (anggota.get(t.slug)?.length ?? 0) - 1;
      el.style.display = lain < 0 ? "none" : "";
      el.setAttribute("aria-pressed", String(t.slug === terpilih));
      if (lain > 0) el.dataset.jumlah = String(lain + 1);
      else delete el.dataset.jumlah;
      el.lastElementChild!.textContent = lain > 0 ? `${t.nama} +${lain}` : t.nama;
      el.setAttribute("aria-label", lain > 0 ? `${t.nama} dan ${lain} tempat lain, perbesar` : t.nama);
    }
  };
  peta.on("zoom", susun);
  return {
    pilih(slug: string) {
      terpilih = slug;
      susun();
    },
    tampilkan(ya: boolean) {
      tampil = ya;
      susun();
    },
    lepas() {
      peta.off("zoom", susun);
      penanda.forEach((m) => m.remove());
    },
  };
}
