// Turns the original photo files into the web-sized JPEGs under public/foto.
//
//   node scripts/siapkan-foto.mjs <folder asal>
//
// The originals are PNGs, around 37 MB for nine of them, which has no business
// in a git repo. This resizes each one to at most 2000px on its long side and
// re-encodes it as JPEG, which is the source `next/image` then serves as AVIF
// or WebP (docs/DESIGN.md section 6).
//
// It encodes through the Playwright browser already installed for the check
// scripts rather than pulling in sharp: one native dependency for a job that
// runs when a photo is added and never again is a poor trade.
//
// Re-running it is safe; it overwrites.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { basename, join } from "node:path";

import { bukaBrowser } from "./browser.mjs";

const asal = process.argv[2];
if (!asal) {
  console.error("pakai: node scripts/siapkan-foto.mjs <folder asal>");
  process.exit(1);
}

const TUJUAN = "public/foto";
const SISI_MAKS = 2000;
const MUTU = 0.82;

/**
 * Source file to published name. The names are places, so getting one wrong
 * puts a false location on the page; docs/DESIGN.md section 6 forbids that and
 * docs/CREDITS.md is where each of these is justified.
 */
const PETA = {
  "1.png": "bromo.jpg",
  "2.png": "bandung.jpg",
  "3.png": "raja-ampat.jpg",
  "4.png": "nusa-penida.jpg",
  "5.png": "borobudur.jpg",
  "6.png": "padar.jpg",
  "7.png": "lombok.jpg",
  "8.png": "dieng.jpg",
  "9.png": "toba.jpg",
};

await mkdir(TUJUAN, { recursive: true });

const browser = await bukaBrowser();
const page = await browser.newPage();
await page.goto("about:blank");

let totalAsal = 0;
let totalJadi = 0;

for (const [dari, ke] of Object.entries(PETA)) {
  const buf = await readFile(join(asal, dari));
  totalAsal += buf.length;

  const dataUrl = `data:image/png;base64,${buf.toString("base64")}`;
  const hasil = await page.evaluate(
    async ({ src, sisiMaks, mutu }) => {
      const img = new Image();
      img.src = src;
      await img.decode();

      const skala = Math.min(1, sisiMaks / Math.max(img.width, img.height));
      const c = document.createElement("canvas");
      c.width = Math.round(img.width * skala);
      c.height = Math.round(img.height * skala);

      const ctx = c.getContext("2d");
      // Without this the downscale aliases badly on fine detail like the
      // terraced tea rows and the karst edges.
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(img, 0, 0, c.width, c.height);

      return {
        w: c.width,
        h: c.height,
        data: c.toDataURL("image/jpeg", mutu).split(",")[1],
      };
    },
    { src: dataUrl, sisiMaks: SISI_MAKS, mutu: MUTU },
  );

  const keluar = Buffer.from(hasil.data, "base64");
  totalJadi += keluar.length;
  await writeFile(join(TUJUAN, ke), keluar);

  const kb = (n) => `${(n / 1024).toFixed(0)} KB`;
  console.log(
    `${basename(dari).padEnd(8)} -> ${ke.padEnd(16)} ${hasil.w}x${hasil.h}  ${kb(buf.length).padStart(9)} -> ${kb(keluar.length).padStart(8)}`,
  );
}

await browser.close();

const mb = (n) => `${(n / 1024 / 1024).toFixed(1)} MB`;
console.log(`\ntotal ${mb(totalAsal)} -> ${mb(totalJadi)}`);
