// Draws public/peta/indonesia.svg, the first thing seen in the 11.30 section
// while the real map is on its way, and all there is without WebGL2.
//
//   node scripts/buat-peta.mjs [saved ne_50m_admin_0_countries.geojson]
//
// The frame and the projection come from src/features/landing/peta.ts, which
// the pins and the real map use as well.
//
// Data: Natural Earth, public domain.
import { mkdir, readFile, writeFile } from "node:fs/promises";

import { GAMBAR, proyeksi } from "../src/features/landing/peta.ts";

const SUMBER = "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/v5.1.2/geojson/ne_50m_admin_0_countries.geojson";
/** Pixels per frame width. */
const SKALA = 1000;
const LEBAR = SKALA * GAMBAR.lebar;
const TINGGI = SKALA * GAMBAR.tinggi;

async function ambil() {
  if (process.argv[2]) return JSON.parse(await readFile(process.argv[2], "utf8"));
  const res = await fetch(SUMBER, { headers: { "User-Agent": "static-map-builder/1.0" }, signal: AbortSignal.timeout(55_000) });
  if (!res.ok) throw new Error(`Natural Earth menjawab ${res.status}`);
  return res.json();
}

// Colours come from the design tokens, so the picture cannot drift from them.
const css = await readFile("src/app/globals.css", "utf8");
const token = (nama) => {
  const m = css.match(new RegExp(`--color-${nama}:\\s*(#[0-9a-f]{6})`, "i"));
  if (!m) throw new Error(`token --color-${nama} tidak ada`);
  return m[1];
};

/** Ramer-Douglas-Peucker: drops points that do not change the line's shape. */
function sederhanakan(titik, batas) {
  if (titik.length < 3) return titik;
  const [a, b] = [titik[0], titik.at(-1)];
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
  const panjang = Math.hypot(dx, dy);
  let jauh = 0;
  let di = 0;
  for (let i = 1; i < titik.length - 1; i++) {
    const [px, py] = [titik[i][0] - a[0], titik[i][1] - a[1]];
    const d = panjang ? Math.abs(px * dy - py * dx) / panjang : Math.hypot(px, py);
    if (d > jauh) [jauh, di] = [d, i];
  }
  if (jauh <= batas) return [a, b];
  return [...sederhanakan(titik.slice(0, di + 1), batas).slice(0, -1), ...sederhanakan(titik.slice(di), batas)];
}

/** Sutherland-Hodgman against the frame, so far countries cost nothing. */
function potong(titik) {
  const m = 20;
  const sisi = [
    [(p) => p[0] + m, 0, -m], [(p) => LEBAR + m - p[0], 0, LEBAR + m],
    [(p) => p[1] + m, 1, -m], [(p) => TINGGI + m - p[1], 1, TINGGI + m],
  ];
  let hasil = titik;
  for (const [dalam] of sisi) {
    const masuk = hasil;
    hasil = [];
    for (let i = 0; i < masuk.length; i++) {
      const [a, b] = [masuk.at(i - 1), masuk[i]];
      const [da, db] = [dalam(a), dalam(b)];
      if (da >= 0 !== db >= 0) hasil.push([a[0] + ((b[0] - a[0]) * da) / (da - db), a[1] + ((b[1] - a[1]) * da) / (da - db)]);
      if (db >= 0) hasil.push(b);
    }
  }
  return hasil;
}

const jalur = (feature) =>
  (feature.geometry.type === "Polygon" ? [feature.geometry.coordinates] : feature.geometry.coordinates)
    .flat()
    .map((cincin) =>
      potong(
        cincin.map(([lng, lat]) => {
          const { x, y } = proyeksi(Math.max(-80, Math.min(80, lat)), lng);
          return [x * SKALA + LEBAR / 2, y * SKALA + TINGGI / 2];
        }),
      ),
    )
    .filter((c) => c.length > 3)
    .map((c) => sederhanakan(c, 0.5))
    .filter((c) => c.length > 3)
    .map((c) => `M${c.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L")}Z`)
    .join("");

const { features } = await ambil();
const indonesia = features.filter((f) => f.properties.ADMIN === "Indonesia").map(jalur).join("");
const tetangga = features.filter((f) => f.properties.ADMIN !== "Indonesia").map(jalur).join("");

const awan = token("awan");
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${LEBAR} ${TINGGI}">
<!-- Dibuat oleh scripts/buat-peta.mjs. Data: Natural Earth, domain publik. -->
<defs><path id="i" d="${indonesia}"/><path id="t" d="${tetangga}"/></defs>
<rect width="${LEBAR}" height="${TINGGI}" fill="${token("toska")}"/>
<g stroke-linejoin="round" stroke="${awan}">
<g stroke-width="16" stroke-opacity=".16"><use href="#i"/><use href="#t"/></g>
<g stroke-width="7" stroke-opacity=".28"><use href="#i"/><use href="#t"/></g>
</g>
<use href="#t" fill="${token("langit-sore")}"/>
<use href="#i" fill="${token("pucuk")}" stroke="${token("pasir")}" stroke-width="1.2" stroke-linejoin="round"/>
</svg>
`;
await mkdir("public/peta", { recursive: true });
await writeFile("public/peta/indonesia.svg", svg);
console.log(`${(svg.length / 1024).toFixed(0)} KB`);
