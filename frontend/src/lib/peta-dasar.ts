import "maplibre-gl/dist/maplibre-gl.css";

import { Map as Peta, type MapOptions, NavigationControl, setWorkerUrl } from "maplibre-gl";

/** OpenFreeMap needs no key. The style carries the OpenStreetMap credit. */
const GAYA = process.env.NEXT_PUBLIC_MAP_STYLE_URL || "https://tiles.openfreemap.org/styles/liberty";

// Once bundled, the library can no longer find its worker beside itself and asks
// for the page instead, which leaves the map blank.
setWorkerUrl(new URL("maplibre-gl/dist/maplibre-gl-worker.mjs", import.meta.url).href);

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
  peta.addControl(new NavigationControl({ showCompass: false }));
  return peta;
}

/** A photo at pin size. 96 is one of the widths next/image serves by default. */
export const fotoKecil = (src: string) => `/_next/image?url=${encodeURIComponent(src)}&w=96&q=75`;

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
