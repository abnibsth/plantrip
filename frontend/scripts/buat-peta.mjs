// Draws public/peta/nusa-penida.svg from OpenStreetMap data.
//
//   node scripts/buat-peta.mjs [saved-overpass-answer.json]
//
// The landing page has a 180 KB JavaScript budget and a map library alone is
// larger than that, so the map is drawn once, here, and shipped as an image.
// The coast and the roads are the real ones. The frame and the projection come
// from src/features/landing/peta.ts, which the pins use as well.
//
// Data: (c) OpenStreetMap contributors, ODbL. The credit under the map is
// required by that licence; see docs/CREDITS.md.
import { mkdir, readFile, writeFile } from "node:fs/promises";

import { LEBAR, TINGGI, proyeksi } from "../src/features/landing/peta.ts";

const KUERI = `[out:json][timeout:50][bbox:-8.86,115.40,-8.64,115.66];
(way["natural"="coastline"];way["highway"~"^(primary|secondary|tertiary|unclassified)$"];);
out geom tags;`;

async function ambil() {
  if (process.argv[2]) return JSON.parse(await readFile(process.argv[2], "utf8"));
  const res = await fetch("https://overpass-api.de/api/interpreter", {
    method: "POST",
    headers: { "User-Agent": "static-map-builder/1.0" },
    body: new URLSearchParams({ data: KUERI }),
    signal: AbortSignal.timeout(55_000),
  });
  if (!res.ok) throw new Error(`Overpass menjawab ${res.status}`);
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
  return [
    ...sederhanakan(titik.slice(0, di + 1), batas).slice(0, -1),
    ...sederhanakan(titik.slice(di), batas),
  ];
}

const keTitik = (w) =>
  w.geometry.map((g) => {
    const { x, y } = proyeksi(g.lat, g.lon);
    return [x, y];
  });
const d = (titik) => "M" + titik.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L");
const sama = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.01;

const { elements } = await ambil();

// Coastline arrives as loose ways; join them end to start into closed islands.
const sisa = elements.filter((e) => e.tags?.natural === "coastline").map(keTitik);
const pulau = [];
while (sisa.length) {
  let cincin = sisa.pop();
  while (!sama(cincin[0], cincin.at(-1))) {
    const i = sisa.findIndex((w) => sama(w[0], cincin.at(-1)));
    if (i < 0) break;
    cincin = cincin.concat(sisa.splice(i, 1)[0].slice(1));
  }
  if (!sama(cincin[0], cincin.at(-1))) {
    console.warn("garis pantai yang tidak tertutup dilewati");
    continue;
  }
  const xs = cincin.map((p) => p[0]);
  // Rocks smaller than a few pixels are noise at this size.
  if (Math.max(...xs) - Math.min(...xs) > 4) pulau.push(cincin);
}

const darat = pulau.map((c) => d(sederhanakan(c, 0.35)) + "Z").join("");
const jalan = (jenis, batas) =>
  elements
    .filter((e) => jenis.includes(e.tags?.highway))
    .map((e) => d(sederhanakan(keTitik(e), batas)))
    .join("");

const awan = token("awan");
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${LEBAR} ${TINGGI}">
<!-- Dibuat oleh scripts/buat-peta.mjs. Data (c) OpenStreetMap contributors, ODbL. -->
<defs><path id="p" d="${darat}"/></defs>
<rect width="${LEBAR}" height="${TINGGI}" fill="${token("toska")}"/>
<g stroke-linejoin="round" stroke="${awan}">
<use href="#p" stroke-width="34" stroke-opacity=".16"/>
<use href="#p" stroke-width="16" stroke-opacity=".28"/>
</g>
<use href="#p" fill="${token("pucuk")}" stroke="${token("pasir")}" stroke-width="3" stroke-linejoin="round"/>
<g fill="none" stroke="${awan}" stroke-linecap="round" stroke-linejoin="round">
<path stroke-width=".9" stroke-opacity=".6" d="${jalan(["unclassified"], 0.6)}"/>
<path stroke-width="2" d="${jalan(["primary", "secondary", "tertiary"], 0.4)}"/>
</g>
</svg>
`;
await mkdir("public/peta", { recursive: true });
await writeFile("public/peta/nusa-penida.svg", svg);
console.log(`${pulau.length} pulau, ${(svg.length / 1024).toFixed(0)} KB`);
