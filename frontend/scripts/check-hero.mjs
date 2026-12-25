// Measures the hero against the hard numbers in docs/DESIGN.md section 6:
//
//   1. the near ridge covers at most 20% of the giant name's letter height
//   2. the hero text never overlaps the giant name
//   3. the place picker never covers the giant name
//   4. no horizontal page scroll at any width
//   5. the hero text holds AA contrast over every one of the three photos
//
// Eyeballing a screenshot cannot settle (1) or (5), so this reads the real
// geometry and the real pixels out of the browser. Run against a server that
// is already up:
//
//   node scripts/check-hero.mjs http://localhost:3000/
import { bukaBrowser } from "./browser.mjs";

const url = process.argv[2] ?? "http://localhost:3000/";
const WIDTHS = [375, 768, 1024, 1440, 1920];
const BATAS = 20; // percent, from DESIGN.md section 6
const BATAS_KONTRAS = 4.5; // WCAG AA, DESIGN.md section 2

/** sRGB channel to its linear value, per WCAG. */
function linear(c) {
  const s = c / 255;
  return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
}

function luminansi([r, g, b]) {
  return 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
}

function kontras(a, b) {
  const la = luminansi(a);
  const lb = luminansi(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

const browser = await bukaBrowser();
let gagal = 0;

for (const width of WIDTHS) {
  // Reduced motion holds the name still: a click on the picker is also a mouse
  // move, and that tilts it.
  const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: "reduce" });
  await page.goto(url, { waitUntil: "load", timeout: 60_000 });
  await page.waitForTimeout(1200);

  // Every place, not just the first: a longer name is a different layout.
  for (const t of await page.locator("[data-hero-pemilih] button").all()) {
  const tempat = (await t.textContent())?.trim() ?? "?";
  await t.click();
  await page.waitForTimeout(200);

  const hasil = await page.evaluate(() => {
    const nama = document.querySelector("[data-hero-nama]");
    const punggung = document.querySelector("[data-hero-punggung]");
    const teks = document.querySelector("[data-hero-teks]");
    const pemilih = document.querySelector("[data-hero-pemilih]");
    if (!nama || !punggung || !teks || !pemilih) return null;

    const n = nama.getBoundingClientRect();
    const p = punggung.getBoundingClientRect();
    const t = teks.getBoundingClientRect();
    const k = pemilih.getBoundingClientRect();

    // Measure the painted ridge, not its box. The box reaches higher than the
    // silhouette inside it, so measuring the box overstates the crop. With
    // preserveAspectRatio="none" a viewBox y maps straight onto the box.
    const path = punggung.querySelector("path");
    const bbox = path.getBBox();
    const viewBoxH = Number(
      path.ownerSVGElement.getAttribute("viewBox").split(/\s+/)[3],
    );
    const puncak = p.top + (bbox.y / viewBoxH) * p.height;

    // Measure the real font, do not assume its metrics. An earlier version of
    // this script guessed a 0.72em cap height and a 0.175em baseline offset,
    // and reported 17% while the screenshot plainly showed about 31%.
    const gaya = getComputedStyle(nama);
    const fontSize = parseFloat(gaya.fontSize);
    const lineHeight = parseFloat(gaya.lineHeight) || fontSize;

    const ctx = document.createElement("canvas").getContext("2d");
    ctx.font = `${gaya.fontWeight} ${fontSize}px ${gaya.fontFamily}`;
    const m = ctx.measureText(nama.textContent.trim() || "BROMO");

    // Where the baseline falls inside the line box: CSS splits the leftover
    // leading evenly above and below the font's own ascent and descent. With
    // line-height below 1 the leading is negative and the glyphs overhang.
    const setengahLeading =
      (lineHeight - (m.fontBoundingBoxAscent + m.fontBoundingBoxDescent)) / 2;
    // Counted from the bottom, because a name may run to two lines and only
    // the last one meets the ridge.
    const baseline = n.bottom - lineHeight + setengahLeading + m.fontBoundingBoxAscent;

    // Ink height of the actual letters, not the em box.
    const tinggiHuruf = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;

    return {
      // How far the highest point of the ridge rises above the baseline:
      // the deepest crop anywhere along the width.
      tutupMaks: ((baseline - puncak) / tinggiHuruf) * 100,
      tabrakan: t.bottom > n.top,
      // The picker is drawn above the name, so any overlap hides letters.
      tabrakanPemilih: k.top < n.bottom && k.bottom > n.top && k.left < n.right && k.right > n.left,
      scrollX:
        document.documentElement.scrollWidth > document.documentElement.clientWidth,
    };
  });

  if (!hasil) {
    console.log(`${width}px  TIDAK TERUKUR - penanda data-hero-* tidak ketemu`);
    gagal++;
  } else {
    const okTutup = hasil.tutupMaks <= BATAS && hasil.tutupMaks > 0;
    const ok =
      okTutup && !hasil.tabrakan && !hasil.tabrakanPemilih && !hasil.scrollX;
    if (!ok) gagal++;
    console.log(
      `${String(width).padStart(5)}px  ${tempat.padEnd(10)}  tutup ${hasil.tutupMaks.toFixed(1).padStart(5)}%` +
        `  ${okTutup ? "ok  " : "GAGAL"}` +
        `  teks: ${hasil.tabrakan ? "TABRAKAN" : "ok"}` +
        `  pemilih: ${hasil.tabrakanPemilih ? "TABRAKAN" : "ok"}` +
        `  scroll-x: ${hasil.scrollX ? "ADA (GAGAL)" : "tidak"}`,
    );
  }

  }

  await page.close();
}

// Contrast of the hero text over each photograph.
//
// Sampled from a real screenshot rather than computed from the tokens: the
// background behind that text is a photograph under a gradient scrim, and
// there is no colour value anywhere in the stylesheet that describes it.
// Checked at 375 and 1440, because the scrim is a share of the hero's height
// and the text sits at a different point in it on a phone.
console.log("");
for (const width of [375, 1440]) {
  const page = await browser.newPage({ viewport: { width, height: 900 } });
  await page.goto(url, { waitUntil: "load", timeout: 60_000 });
  await page.waitForTimeout(1500);

  const tombol = await page.locator("[data-hero-pemilih] button").all();

  for (const [i, t] of tombol.entries()) {
    const nama = (await t.textContent())?.trim() ?? `#${i}`;
    await t.click();
    // Let the cross-fade finish and the newly shown photo decode.
    await page.waitForTimeout(900);

    const kotak = await page.evaluate(() => {
      const teks = document.querySelector("[data-hero-teks]");
      const h1 = teks.querySelector("h1");
      const p = teks.querySelector("p.prosa");
      const r = (el) => {
        const b = el.getBoundingClientRect();
        return { x: b.x, y: b.y, width: b.width, height: b.height };
      };
      return { h1: r(h1), isi: r(p) };
    });

    // The text is painted over the background we want to measure, so hide it
    // for the shot. Visibility, not display, so nothing moves.
    await page.addStyleTag({
      content: "[data-hero-teks] h1, [data-hero-teks] p { visibility: hidden }",
    });

    const hasil = {};
    for (const [label, box] of Object.entries(kotak)) {
      const png = await page.screenshot({ clip: box });
      // Decode in the page: the browser already has a PNG decoder, and this
      // avoids a dependency for the sake of reading pixels back.
      const nilai = await page.evaluate(async (b64) => {
        const img = new Image();
        img.src = `data:image/png;base64,${b64}`;
        await img.decode();
        const c = document.createElement("canvas");
        c.width = img.width;
        c.height = img.height;
        const ctx = c.getContext("2d");
        ctx.drawImage(img, 0, 0);
        const { data } = ctx.getImageData(0, 0, c.width, c.height);
        // Keep every pixel, not an average: a bright cloud behind one word is
        // what breaks readability, and a mean would hide it.
        const piksel = [];
        for (let i = 0; i < data.length; i += 4) {
          piksel.push([data[i], data[i + 1], data[i + 2]]);
        }
        return piksel;
      }, png.toString("base64"));

      // awan on everything in that box; report the worst pixel.
      let min = Infinity;
      for (const p of nilai) min = Math.min(min, kontras([255, 255, 255], p));
      hasil[label] = min;
    }

    // Undo the hiding before the next place.
    await page.reload({ waitUntil: "load" });
    await page.waitForTimeout(600);

    const okJudul = hasil.h1 >= BATAS_KONTRAS;
    const okIsi = hasil.isi >= BATAS_KONTRAS;
    if (!okJudul || !okIsi) gagal++;
    console.log(
      `${String(width).padStart(5)}px  ${nama.padEnd(12)}` +
        `  judul ${hasil.h1.toFixed(2).padStart(6)} ${okJudul ? "ok   " : "GAGAL"}` +
        `  isi ${hasil.isi.toFixed(2).padStart(6)} ${okIsi ? "ok" : "GAGAL"}`,
    );
  }

  await page.close();
}

await browser.close();

if (gagal > 0) {
  console.error(`\n${gagal} pemeriksaan gagal memenuhi DESIGN.md bagian 6.`);
  process.exit(1);
}
console.log(
  `\nSemua lolos. Batas tutup huruf ${BATAS}%, kontras teks hero ${BATAS_KONTRAS}.`,
);
