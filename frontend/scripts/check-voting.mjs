// Votes in the 3D scene of "Pilih tempat" and checks that the islands follow.
//
//   node scripts/check-voting.mjs [http://localhost:3000]
import { bukaBrowser } from "./browser.mjs";

const BASE = (process.argv[2] ?? "http://localhost:3000").replace(/\/$/, "");
const masalah = [];
let lolos = 0;
const periksa = (ok, pesan) => (ok ? lolos++ : masalah.push(pesan));

const browser = await bukaBrowser();

async function jalan(width, height, reducedMotion = "no-preference") {
  const nama = `${width}${reducedMotion === "reduce" ? " tanpa gerak" : ""}`;
  const page = await browser.newPage({ viewport: { width, height }, reducedMotion });
  page.setDefaultTimeout(20_000);
  page.on("pageerror", (e) => masalah.push(`${nama}: error di halaman: ${e.message}`));
  await page.goto(BASE);
  const bagian = page.locator("#pilih-tempat");
  const pulau = bagian.locator("[data-pulau]");
  await bagian.scrollIntoViewIfNeeded();
  await page.waitForTimeout(800);
  const tinggi = (el) => el.evaluate((e) => new DOMMatrixReadOnly(getComputedStyle(e).transform).m42);
  const unggul = () => bagian.locator("[data-pulau]", { hasText: "Unggul" }).evaluateAll((els) => els.map((e) => e.dataset.pulau));

  periksa((await pulau.count()) === 3, `${nama}: ada tiga pulau`);
  periksa((await unggul()).join() === "Candi Prambanan", `${nama}: Candi Prambanan unggul di awal`);
  // The island with the most reviews starts highest, and says so in thousands.
  const ulasan = await pulau.evaluateAll((els) =>
    els
      .map((e) => ({ y: new DOMMatrixReadOnly(getComputedStyle(e).transform).m42, n: Number(e.querySelector("[data-ulasan]").dataset.ulasan), teks: e.querySelector("[data-ulasan]").innerText }))
      .sort((a, b) => a.y - b.y),
  );
  periksa(ulasan.every((u, i) => i === 0 || u.n < ulasan[i - 1].n), `${nama}: tinggi pulau tidak mengikuti jumlah ulasan`);
  periksa(ulasan.every((u) => u.teks.includes(`${Math.floor(u.n / 1000)} ribu+`)), `${nama}: angka ulasan tidak tertulis`);

  for (const p of await pulau.all()) {
    const siapa = await p.getAttribute("data-pulau");
    const tombol = p.getByRole("button");
    await tombol.evaluate((el) => el.scrollIntoView({ block: "center", inline: "center" }));
    await page.waitForTimeout(600);
    // In 3D something in front can quietly swallow the click.
    const kena = await tombol.evaluate((el) => {
      const r = el.getBoundingClientRect();
      const di = (x, y) => el.contains(document.elementFromPoint(x, y));
      const y = r.top + r.height / 2;
      return { ok: di(r.left + 12, y) && di(r.left + r.width / 2, y) && di(r.right - 12, y), tinggi: r.height };
    });
    periksa(kena.ok, `${nama}: tombol ${siapa} tertutup sesuatu`);
    periksa(kena.tinggi >= 43.5, `${nama}: tombol ${siapa} terlalu kecil (${kena.tinggi})`);
    const sebelum = await tinggi(p);
    await tombol.click();
    await page.waitForTimeout(600);
    periksa((await tinggi(p)) < sebelum, `${nama}: ${siapa} naik setelah dipilih`);
    periksa((await tombol.getAttribute("aria-pressed")) === "true", `${nama}: ${siapa} tercatat dipilih`);
    await tombol.click();
    await page.waitForTimeout(600);
    periksa((await tinggi(p)) === sebelum, `${nama}: ${siapa} turun lagi setelah dibatalkan`);
  }

  if (width > 640) {
    const kartu = pulau.first().locator("[data-kartu-3d]");
    const putaran = () => kartu.evaluate((e) => new DOMMatrixReadOnly(getComputedStyle(e).transform).m13);
    await kartu.locator("img").hover({ position: { x: 20, y: 40 } });
    await page.waitForTimeout(400);
    const miring = Math.abs(await putaran());
    periksa(reducedMotion === "reduce" ? miring < 0.001 : miring > 0.05, `${nama}: foto ${reducedMotion === "reduce" ? "diam" : "miring"} (${miring})`);
  }
  periksa(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${nama}: halaman bisa digeser ke samping`);
  await page.close();
}

try {
  await Promise.all([jalan(375, 812), jalan(1440, 900), jalan(1440, 900, "reduce")]);
} catch (error) {
  masalah.push(`berhenti di tengah jalan: ${error.message.split("\n").slice(0, 5).join(" ")}`);
} finally {
  await browser.close();
}

console.log(`${lolos} pemeriksaan lolos.`);
for (const m of masalah) console.error(`  GAGAL  ${m}`);
process.exit(masalah.length ? 1 : 0);
