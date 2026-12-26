// Turns an original photo into the web-sized JPEG under public/foto.
//
//   node scripts/siapkan-foto.mjs <foto asal> <slug>
//
// Straight from a camera a photo is many megabytes, which has no business in a
// git repo. This resizes it to at most 2000px on its long side and re-encodes
// it as JPEG, which is the source `next/image` then serves as AVIF or WebP
// (docs/DESIGN.md section 6).
//
// The slug is a place, so getting it wrong puts a false location on the page.
// Add the photo to docs/CREDITS.md in the same change.
//
// It encodes through the Playwright browser already installed for the check
// scripts rather than pulling in sharp: one native dependency for a job that
// runs when a photo is added and never again is a poor trade.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

import { bukaBrowser } from "./browser.mjs";

const [asal, slug] = process.argv.slice(2);
if (!asal || !/^[a-z0-9-]+$/.test(slug ?? "")) {
  console.error("pakai: node scripts/siapkan-foto.mjs <foto asal> <slug>");
  process.exit(1);
}

const TUJUAN = "public/foto";
const SISI_MAKS = 2000;
const MUTU = 0.82;

const buf = await readFile(asal);
await mkdir(TUJUAN, { recursive: true });

const browser = await bukaBrowser();
const page = await browser.newPage();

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
  // The browser recognises the real format from the bytes, not from this label.
  {
    src: `data:image/jpeg;base64,${buf.toString("base64")}`,
    sisiMaks: SISI_MAKS,
    mutu: MUTU,
  },
);
await browser.close();

const keluar = Buffer.from(hasil.data, "base64");
const tujuan = join(TUJUAN, `${slug}.jpg`);
await writeFile(tujuan, keluar);

const kb = (n) => `${(n / 1024).toFixed(0)} KB`;
console.log(
  `${tujuan}  ${hasil.w}x${hasil.h}  ${kb(buf.length)} -> ${kb(keluar.length)}`,
);
