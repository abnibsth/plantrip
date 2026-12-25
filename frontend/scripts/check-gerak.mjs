// prefers-reduced-motion check for the landing page (docs/DESIGN.md section 5:
// "matikan parallax dan gerakan otomatis, tampilkan keadaan akhirnya").
//
//   node scripts/check-gerak.mjs http://localhost:3000/
//
// Every case is measured twice, once with reduced motion on and once with it
// off, and both halves have to hold:
//
//   reduced on   the end state is already showing and nothing moves on scroll
//   reduced off  it really does move, so the check cannot pass by accident
//                because a feature quietly stopped working for everyone
import { bukaBrowser } from "./browser.mjs";

const url = process.argv[2] ?? "http://localhost:3000/";
const browser = await bukaBrowser();

/** Reads the three things section 5 says must settle. */
async function ukur(reducedMotion) {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    reducedMotion,
  });
  const page = await context.newPage();
  await page.goto(url, { waitUntil: "networkidle", timeout: 60_000 });
  await page.waitForTimeout(900);

  // Read the reveal-on-scroll states while they are still below the fold. If
  // they are already finished here, they never needed the scroll.
  const sebelum = await page.evaluate(() => {
    const garis = document.querySelector("[data-rute-garis]");
    const baris = document.querySelector("[data-struk-baris]");
    // parseFloat, not Number: stroke-dashoffset computes to a length with a
    // unit ("0.998px"), which Number() turns straight into NaN.
    return {
      rute: garis ? parseFloat(getComputedStyle(garis).strokeDashoffset) : null,
      kata: parseFloat(getComputedStyle(document.querySelector("#jelajah .kata")).opacity),
      jejak: getComputedStyle(document.querySelector(".jejak")).display,
      struk: baris ? parseFloat(getComputedStyle(baris).opacity) : null,
    };
  });

  // Then the parallax: scroll a third of the way down the hero and see whether
  // its layers have moved relative to the page.
  const lapis = await page.evaluate(async () => {
    const baca = () =>
      [...document.querySelectorAll("[data-hero-lapis]")].map(
        (el) => new DOMMatrixReadOnly(getComputedStyle(el).transform).m42,
      );
    const awal = baca();
    window.scrollTo(0, window.innerHeight / 3);
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    await new Promise((r) => setTimeout(r, 250));
    const akhir = baca();
    window.scrollTo(0, 0);
    return awal.map((y, i) => Math.abs((akhir[i] ?? 0) - y));
  });

  await context.close();
  return { ...sebelum, geser: Math.max(0, ...lapis), lapisan: lapis.length };
}

const diam = await ukur("reduce");
const gerak = await ukur("no-preference");
await browser.close();

const kasus = [
  {
    nama: "parallax hero",
    ok: diam.geser < 1 && gerak.geser >= 1,
    detail: `diam ${diam.geser.toFixed(1)}px, normal ${gerak.geser.toFixed(1)}px (${diam.lapisan} lapisan)`,
  },
  {
    nama: "garis rute",
    ok: diam.rute === 0 && gerak.rute !== 0,
    detail: `diam offset ${diam.rute}, normal offset ${gerak.rute}`,
  },
  {
    nama: "judul per kata",
    ok: diam.kata === 1 && gerak.kata < 1,
    detail: `diam opacity ${diam.kata}, normal opacity ${gerak.kata}`,
  },
  {
    nama: "jejak scroll",
    ok: diam.jejak === "none" && gerak.jejak === "block",
    detail: `diam ${diam.jejak}, normal ${gerak.jejak}`,
  },
  {
    nama: "struk patungan",
    ok: diam.struk === 1 && gerak.struk !== 1,
    detail: `diam opacity ${diam.struk}, normal opacity ${gerak.struk}`,
  },
];

let gagal = false;
for (const k of kasus) {
  if (!k.ok) gagal = true;
  console.log(`  ${k.nama.padEnd(16)} ${k.ok ? "ok   " : "GAGAL"}  ${k.detail}`);
}

console.log(
  gagal
    ? "\nAda gerak yang tidak mati saat prefers-reduced-motion aktif."
    : "\nSemua gerak mati dan keadaan akhirnya langsung tampil.",
);
process.exit(gagal ? 1 : 0);
