// Drags the real map of the 11.30 section around, on the landing page.
//
//   node scripts/check-rute.mjs [http://localhost:3000] [folder for screenshots]
//
// Needs the internet for the map tiles.
import { bukaBrowser } from "./browser.mjs";

const BASE = (process.argv[2] ?? "http://localhost:3000").replace(/\/$/, "");
const FOLDER = process.argv[3];
const masalah = [];
let lolos = 0;
const periksa = (ok, pesan) => (ok ? lolos++ : masalah.push(pesan));

const browser = await bukaBrowser();

async function jalan(width, height) {
  const page = await browser.newPage({ viewport: { width, height } });
  page.setDefaultTimeout(25_000);
  page.on("pageerror", (e) => masalah.push(`${width}: error di halaman: ${e.message}`));
  // A photo that comes too late leaves a bare number on the map, silently.
  page.on("console", (m) => {
    if (/^Image ".*" could not be loaded/.test(m.text())) masalah.push(`${width}: peta kehilangan gambar: ${m.text().slice(0, 60)}`);
  });
  const permintaan = [];
  page.on("request", (r) => permintaan.push(r.url()));
  const foto = async (nama) => {
    if (FOLDER) await page.screenshot({ path: `${FOLDER}/rute-${nama}-${width}.png` });
  };

  await page.goto(BASE);
  const bagian = page.locator("#susun-rute");
  const gambar = bagian.locator('img[src*="nusa-penida.svg"]');
  const tombol = (name) => bagian.getByRole("button", { name, exact: true });
  const judul = () => bagian.locator("[aria-live] span").first().innerText();

  // Scrolling straight past must not download the map.
  await gambar.evaluate((el) => el.scrollIntoView({ block: "center" }));
  await page.waitForTimeout(150);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(1000);
  periksa(!permintaan.some((u) => u.includes("openfreemap")), `${width}: peta terunduh padahal cuma dilewati`);

  await gambar.evaluate((el) => el.scrollIntoView({ block: "center" }));
  await tombol("Indonesia").waitFor();
  await page.waitForTimeout(2500);
  const nomor = bagian.locator(".pin-peta[data-nomor]");
  periksa((await nomor.count()) === 3, `${width}: tiga perhentian bernomor`);
  periksa((await nomor.first().evaluate((el) => getComputedStyle(el, "::after").content)) !== '""', `${width}: nomor perhentian terlihat`);
  await foto("dekat");

  // Dragging with a mouse moves the pins along with the map.
  const letak = () => nomor.first().evaluate((el) => el.getBoundingClientRect().x);
  const sebelum = await letak();
  const kotak = await bagian.locator(".maplibregl-canvas").boundingBox();
  const [x, y] = [kotak.x + kotak.width * 0.6, kotak.y + kotak.height * 0.5];
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x - 40, y, { steps: 6 });
  await page.mouse.up();
  await page.waitForTimeout(800);
  periksa((await letak()) < sebelum - 25, `${width}: peta bisa digeser`);

  await tombol("Indonesia").click();
  await page.waitForTimeout(3500);
  periksa(await bagian.locator('.pin-peta[data-nama="Raja Ampat"]').isVisible(), `${width}: Raja Ampat terlihat dari jauh`);
  periksa(!(await nomor.first().isVisible()), `${width}: perhentian harian bersembunyi dari jauh`);
  // Places show their photo: the pins as images, the clusters as pictures the
  // map asked for.
  periksa(await bagian.locator('.pin-peta[data-nama="Raja Ampat"] img').evaluate((i) => i.complete && i.naturalWidth > 0), `${width}: pin Raja Ampat berfoto`);
  periksa(permintaan.some((u) => u.includes("/_next/image") && u.includes("jelajah") && u.includes("w=96")), `${width}: potret tempat di peta terunduh`);
  await foto("indonesia");
  // Into the cluster around Jakarta and back, so new clusters need new photos.
  const peta = await bagian.locator(".maplibregl-canvas").boundingBox();
  await page.mouse.click(peta.x + peta.width * 0.27, peta.y + peta.height * (width < 640 ? 0.47 : 0.53));
  await page.waitForTimeout(3000);
  periksa(!(await bagian.locator('.pin-peta[data-nama="Raja Ampat"]').evaluate((el) => {
    const [a, b] = [el.getBoundingClientRect(), el.closest(".maplibregl-map").getBoundingClientRect()];
    return a.x < b.right;
  })), `${width}: klik kelompok memperbesar peta`);
  await foto("jakarta");
  await tombol("Indonesia").click();
  await page.waitForTimeout(3000);
  await bagian.locator('.pin-peta[data-nama="Raja Ampat"]').click();
  periksa((await judul()) === "Raja Ampat", `${width}: klik pin menampilkan detailnya`);
  await page.waitForTimeout(3500);
  await foto("raja-ampat");

  await bagian.getByRole("button", { name: /Broken Beach/ }).first().click();
  await page.waitForTimeout(3500);
  periksa((await judul()) === "Broken Beach", `${width}: daftar menampilkan detailnya`);
  periksa(await bagian.locator('.pin-peta[data-nama="Broken Beach"]').isVisible(), `${width}: peta terbang ke tempat yang dipilih`);

  periksa(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${width}: halaman bisa digeser ke samping`);
  await page.close();
}

try {
  await Promise.all([jalan(375, 812), jalan(1440, 900)]);
} catch (error) {
  masalah.push(`berhenti di tengah jalan: ${error.message.split("\n").slice(0, 5).join(" ")}`);
} finally {
  await browser.close();
}

console.log(`${lolos} pemeriksaan lolos.`);
for (const m of masalah) console.error(`  GAGAL  ${m}`);
process.exit(masalah.length ? 1 : 0);
