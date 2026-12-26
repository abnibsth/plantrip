import "maplibre-gl/dist/maplibre-gl.css";

import { type ExpressionSpecification, Map as Peta, type MapOptions, NavigationControl, setWorkerUrl } from "maplibre-gl";

import { fotoKecil } from "./foto-kecil";

/** OpenFreeMap needs no key. The style carries the OpenStreetMap credit. */
const GAYA = process.env.NEXT_PUBLIC_MAP_STYLE_URL || "https://tiles.openfreemap.org/styles/liberty";

// Once bundled, the library can no longer find its worker beside itself and asks
// for the page instead, which leaves the map blank.
setWorkerUrl(new URL("maplibre-gl/dist/maplibre-gl-worker.mjs", import.meta.url).href);

/** Indonesian names, or at least ones in our own letters. */
const NAMA: ExpressionSpecification = ["coalesce", ["get", "name:id"], ["get", "name:latin"], ["get", "name"]];

/** Our colours and language on somebody else's style. */
function dandani(peta: Peta) {
  const warna = (nama: string) => getComputedStyle(document.documentElement).getPropertyValue(`--color-${nama}`).trim();
  for (const l of peta.getStyle().layers) {
    if (l.id === "background") peta.setPaintProperty(l.id, "background-color", warna("langit-sore"));
    else if (l.id === "water") peta.setPaintProperty(l.id, "fill-color", warna("toska"));
    // The relief of the far view, faint enough to let our green through.
    else if (l.id === "natural_earth") peta.setPaintProperty(l.id, "raster-opacity", 0.35);
    else if (l.type === "symbol") {
      // Every name comes twice, the second time in its own script.
      if (JSON.stringify(l.layout?.["text-field"] ?? "").includes("name:nonlatin")) peta.setLayoutProperty(l.id, "text-field", NAMA);
      if (l.id.startsWith("water")) {
        peta.setPaintProperty(l.id, "text-color", warna("rimba"));
        peta.setPaintProperty(l.id, "text-halo-width", 0);
      }
    }
  }
}

/**
 * A map with our style, controls and Indonesian texts. Import this only from
 * components that are loaded lazily: the library is larger than a whole page.
 * Throws when the device has no WebGL2.
 */
export function buatPeta(container: HTMLElement, pilihan: Omit<MapOptions, "container" | "style">): Peta {
  const peta = new Peta({
    container,
    style: GAYA,
    // The page scrolls under the map, so one finger or a bare wheel has to
    // keep scrolling the page.
    cooperativeGestures: true,
    locale: {
      "CooperativeGesturesHandler.WindowsHelpText": "Tahan Ctrl sambil scroll untuk zoom",
      "CooperativeGesturesHandler.MacHelpText": "Tahan ⌘ sambil scroll untuk zoom",
      "CooperativeGesturesHandler.MobileHelpText": "Geser peta pakai dua jari",
      "NavigationControl.ZoomIn": "Perbesar",
      "NavigationControl.ZoomOut": "Perkecil",
    },
    ...pilihan,
  });
  peta.once("style.load", () => dandani(peta));
  peta.addControl(new NavigationControl({ showCompass: false }));
  return peta;
}

/**
 * A pin with its name, as a plain button: it takes focus and Enter. With a
 * photo it becomes a round portrait of the place.
 */
export function pin(nama: string, onKlik: () => void, foto?: string): HTMLButtonElement {
  const el = document.createElement("button");
  el.type = "button";
  el.className = "pin-peta";
  if (foto) {
    const img = document.createElement("img");
    // Before src: a pin that is hidden in a group then costs no download.
    img.loading = "lazy";
    img.src = fotoKecil(foto);
    img.alt = "";
    el.dataset.foto = "";
    el.append(img);
  }
  const label = document.createElement("span");
  label.textContent = nama;
  el.append(label);
  el.addEventListener("click", onKlik);
  return el;
}
