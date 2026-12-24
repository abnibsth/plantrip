// Performance budget for the landing page (docs/DESIGN.md section 6).
//
//   node scripts/check-performa.mjs http://localhost:3000/
//
// Three numbers, all measured in a real browser against the production server:
//
//   JS       total compressed JavaScript, budget 180 KB
//   LCP      largest contentful paint
//   CLS      cumulative layout shift, budget 0.1
//
// CLS is measured while scrolling the whole page, because the landing page is
// a scroll experience: a shift that only happens on the way down still counts.
import { bukaBrowser } from "./browser.mjs";

const url = process.argv[2] ?? "http://localhost:3000/";

const ANGGARAN_JS = 180 * 1024;
const ANGGARAN_CLS = 0.1;

const WIDTHS = [
  { name: "375", width: 375, height: 812 },
  { name: "1440", width: 1440, height: 900 },
];

const browser = await bukaBrowser();
let gagal = false;

for (const { name, width, height } of WIDTHS) {
  // A fresh context every time, so nothing is served from a warm cache.
  const context = await browser.newContext({ viewport: { width, height } });
  const page = await context.newPage();

  await page.addInitScript(() => {
    window.__cls = 0;
    window.__lcp = 0;
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        // Shifts the user caused by interacting are not the page's fault.
        if (!entry.hadRecentInput) window.__cls += entry.value;
      }
    }).observe({ type: "layout-shift", buffered: true });
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) window.__lcp = entry.startTime;
    }).observe({ type: "largest-contentful-paint", buffered: true });
  });

  await page.goto(url, { waitUntil: "networkidle", timeout: 60_000 });
  await page.waitForTimeout(1200);

  // Walk the page so lazy work, scroll reveals and the sticky header all get a
  // chance to shift something.
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += window.innerHeight / 2) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 160));
    }
    window.scrollTo(0, 0);
    await new Promise((r) => setTimeout(r, 400));
  });
  await page.waitForTimeout(600);

  const hasil = await page.evaluate(() => {
    const sumber = performance.getEntriesByType("resource");
    let js = 0;
    let font = 0;
    let gambar = 0;
    let css = 0;
    const berkas = [];
    for (const r of sumber) {
      // transferSize is what actually crossed the wire, compression included.
      // It is 0 for a cached or cross-origin response without Timing-Allow.
      const ukuran = r.transferSize || r.encodedBodySize || 0;
      if (r.initiatorType === "script" || /\.js(\?|$)/.test(r.name)) {
        js += ukuran;
        berkas.push([r.name.split("/").pop().slice(0, 42), ukuran]);
      } else if (/\.(woff2?|ttf)(\?|$)/.test(r.name)) font += ukuran;
      else if (r.initiatorType === "img") gambar += ukuran;
      else if (/\.css(\?|$)/.test(r.name)) css += ukuran;
    }
    berkas.sort((a, b) => b[1] - a[1]);
    return {
      js,
      font,
      gambar,
      css,
      berkas: berkas.slice(0, 6),
      cls: window.__cls,
      lcp: window.__lcp,
    };
  });

  const kb = (n) => `${(n / 1024).toFixed(1)} KB`;
  const jsOk = hasil.js <= ANGGARAN_JS;
  const clsOk = hasil.cls <= ANGGARAN_CLS;
  if (!jsOk || !clsOk) gagal = true;

  console.log(`\n${name}px`);
  console.log(
    `  JS     ${kb(hasil.js).padStart(9)}  / ${kb(ANGGARAN_JS)}   ${jsOk ? "ok" : "LEWAT"}`,
  );
  console.log(`  CSS    ${kb(hasil.css).padStart(9)}`);
  console.log(`  Font   ${kb(hasil.font).padStart(9)}`);
  console.log(`  Gambar ${kb(hasil.gambar).padStart(9)}`);
  console.log(
    `  CLS    ${hasil.cls.toFixed(4).padStart(9)}  / ${ANGGARAN_CLS}       ${clsOk ? "ok" : "LEWAT"}`,
  );
  console.log(`  LCP    ${`${Math.round(hasil.lcp)} ms`.padStart(9)}`);
  console.log("  JS terbesar:");
  for (const [nama, ukuran] of hasil.berkas) {
    console.log(`    ${kb(ukuran).padStart(9)}  ${nama}`);
  }

  await context.close();
}

await browser.close();

console.log(
  gagal
    ? "\nAnggaran terlampaui."
    : `\nLolos: JS di bawah ${ANGGARAN_JS / 1024} KB dan CLS di bawah ${ANGGARAN_CLS}.`,
);
process.exit(gagal ? 1 : 0);
