import type { Map as Peta } from "maplibre-gl";

import type { Jenis } from "@/features/jelajah/jenis";
import type { Tempat } from "@/features/jelajah/tempat";
import { fotoKecil } from "@/lib/peta-dasar";

/** Prefix of the picture for a cluster: the same portrait, on a small pile. */
export const AWALAN_TUMPUK = "tumpuk-";

/** The ring says what kind of place it is, in a colour already on the map. */
const CINCIN: Record<Jenis, string> = {
  laut: "laut",
  danau: "toska",
  curug: "tunas",
  hijau: "daun",
  gunung: "rimba",
};

const LEBAR = 60;
const TINGGI = 66;
/** Twice the size on the map, so it stays sharp on dense screens. */
const RAPAT = 2;

/** A round portrait on a stem, the shape of a contact photo pinned to a map. */
function gambar(warna: (nama: string) => string, cincin: string, tumpuk: boolean, foto?: CanvasImageSource): ImageData {
  const kanvas = document.createElement("canvas");
  kanvas.width = LEBAR * RAPAT;
  kanvas.height = TINGGI * RAPAT;
  const c = kanvas.getContext("2d")!;
  c.scale(RAPAT, RAPAT);
  const x = LEBAR / 2;
  const y = 30;
  const bulat = (px: number, py: number, r: number, isi: string) => {
    c.beginPath();
    c.arc(px, py, r, 0, Math.PI * 2);
    c.fillStyle = isi;
    c.fill();
  };

  if (tumpuk) {
    for (const [geser, isi] of [[-6, "pucuk"], [-3, "awan"]] as const) bulat(x + geser, y + geser / 2, 24, warna(isi));
  }
  c.beginPath();
  c.moveTo(x - 9, y + 20);
  c.lineTo(x, TINGGI - 2);
  c.lineTo(x + 9, y + 20);
  c.fillStyle = warna(cincin);
  c.fill();
  bulat(x, y, 25, warna(cincin));
  bulat(x, y, 22, warna("awan"));
  bulat(x, y, 20, warna("pucuk"));
  if (foto) {
    c.clip();
    c.drawImage(foto, x - 20, y - 20, 40, 40);
  }
  return c.getImageData(0, 0, kanvas.width, kanvas.height);
}

/** The middle square of a photo. */
async function ambil(src: string): Promise<ImageBitmap> {
  const res = await fetch(fotoKecil(src));
  if (!res.ok) throw new Error(`photo ${res.status}`);
  const utuh = await createImageBitmap(await res.blob());
  const sisi = Math.min(utuh.width, utuh.height);
  return createImageBitmap(utuh, (utuh.width - sisi) / 2, (utuh.height - sisi) / 2, sisi, sisi);
}

/**
 * Draws the portraits as the map asks for them, so only places that are on
 * screen cost a download. A blank one stands in until its photo is there, and
 * stays when the photo cannot be fetched.
 */
export function pasangPotret(peta: Peta, tempat: readonly Tempat[], warna: (nama: string) => string) {
  const menurutSlug = new Map(tempat.map((t) => [t.slug, t]));
  // Not the styleimagemissing event: that one only fires once the tile has
  // already been laid out without the picture.
  peta.setMissingStyleImageResolver(async (id) => {
    const tumpuk = id.startsWith(AWALAN_TUMPUK);
    const t = menurutSlug.get(tumpuk ? id.slice(AWALAN_TUMPUK.length) : id);
    if (!t || peta.hasImage(id)) return;
    const cincin = CINCIN[t.jenis];
    peta.addImage(id, gambar(warna, cincin, tumpuk), { pixelRatio: RAPAT });
    ambil(t.foto.src).then(
      (foto) => {
        // The map may be gone by now, and its pictures with it.
        if (peta.style && peta.hasImage(id)) peta.updateImage(id, gambar(warna, cincin, tumpuk, foto));
      },
      () => {},
    );
  });
}
