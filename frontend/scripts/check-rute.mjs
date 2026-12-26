// The map of Indonesia in the 11.30 section of the landing page: what is there
// at once, the lists beside it, and the real map that takes over.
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
  const permintaan = [];
  page.on("request", (r) => permintaan.push(r.url()));
  const bagian = page.locator("#susun-rute");
  const kartu = bagian.locator("[data-kartu]");
  const foto = async (nama) => {
    if (FOLDER) await bagian.screenshot({ path: `${FOLDER}/rute-${nama}-${width}.png` });
  };
  const tombol = (name) => bagian.getByRole("button", { name, exact: true });
  const judul = () => kartu.locator("h3").innerText();
  const angka = async (pola) => (await bagian.locator("ol > li").allInnerTexts()).map((t) => Number(pola.exec(t)[1].replace(".", "").replace(",", ".")));

  // Every place is on the map, by itself or counted in a group.
  const semua = (pin) => pin.evaluateAll((s) => s.reduce((n, el) => n + Number(el.dataset.jumlah ?? 1), 0));

  await page.goto(BASE);
  const awal = bagian.locator("[data-peta-awal]");
  const peta = awal.locator("..");

  // There before any script or tile: the whole country, with photos on it.
  await peta.evaluate((el) => el.scrollIntoView({ block: "center" }));
  const diAwal = await semua(awal.locator(".pin-peta:visible"));
  periksa(diAwal >= 176, `${width}: semua tempat langsung ada di peta (${diAwal})`);
  // Scrolling straight past must not download the map.
  await page.waitForTimeout(100);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(1000);
  periksa(!permintaan.some((u) => u.includes("openfreemap")), `${width}: peta terunduh padahal cuma dilewati`);
  await page.route("**/tiles.openfreemap.org/**", async (r) => {
    await new Promise((s) => setTimeout(s, 1500));
    await r.continue();
  });
  await peta.evaluate((el) => el.scrollIntoView({ block: "center" }));
  await page.waitForTimeout(900);
  await foto("awal");
  await page.unroute("**/tiles.openfreemap.org/**", { behavior: "ignoreErrors" });

  // The lists.
  const ulasan = await angka(/([\d.]+)\s*ulasan/);
  periksa(ulasan.length === 6 && ulasan.every((n, i) => i === 0 || n <= ulasan[i - 1]), `${width}: daftar ulasan urut (${ulasan})`);
  periksa(await bagian.getByText(/Dibaca di Google Maps, 26 Des 2026/).isVisible(), `${width}: sumber angka tertulis`);

  await tombol("Seluruh Indonesia").waitFor();
  await page.waitForTimeout(2500);
  const pin = bagian.locator(".maplibregl-map .pin-peta");
  const tampak = bagian.locator(".maplibregl-map .pin-peta:visible");
  periksa((await semua(tampak)) === diAwal && (await tampak.count()) >= 7, `${width}: peta asli menampilkan semua tempat (${await semua(tampak)} dalam ${await tampak.count()} pin)`);
  periksa(await tampak.evaluateAll((s) => s.every((el) => el.querySelector("img")?.naturalWidth > 0)), `${width}: semua pin berfoto`);
  const didalam = () =>
    tampak.evaluateAll((s) => s.filter((el) => {
      const [a, b] = [el.getBoundingClientRect(), el.closest(".maplibregl-map").getBoundingClientRect()];
      return a.left >= b.left - 12 && a.right <= b.right + 12 && a.top >= b.top && a.bottom <= b.bottom;
    }).length / s.length);
  periksa((await didalam()) === 1, `${width}: semua tempat muat di tampilan awal`);
  await foto("indonesia");

  // Dragging with a mouse moves the pins along with the map.
  const letak = () => tampak.first().evaluate((el) => el.getBoundingClientRect().x);
  const sebelum = await letak();
  const kotak = await bagian.locator(".maplibregl-canvas").boundingBox();
  const [x, y] = [kotak.x + kotak.width * 0.55, kotak.y + kotak.height * 0.2];
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x - 60, y, { steps: 6 });
  await page.mouse.up();
  await page.waitForTimeout(900);
  periksa((await letak()) < sebelum - 25, `${width}: peta bisa digeser`);
  await tombol("Seluruh Indonesia").click();
  await page.waitForTimeout(2200);
  periksa(Math.abs((await letak()) - sebelum) < 6, `${width}: tombol Seluruh Indonesia mengembalikan peta`);

  // A group opens up, a single photo tells about its place.
  const banyak = await tampak.count();
  await bagian.locator('.maplibregl-map .pin-peta[data-jumlah][data-slug="kebun-raya-bogor"]').click();
  await page.waitForTimeout(2500);
  periksa((await bagian.locator('.maplibregl-map .pin-peta[data-slug="kebun-raya-bogor"]').getAttribute("aria-label")) !== null && (await tampak.count()) !== banyak, `${width}: klik kelompok memperbesar peta`);
  await foto("kelompok");

  await tombol("Rating tertinggi").click();
  const rating = await angka(/(\d,\d)/);
  periksa(rating.length === 6 && rating.every((n, i) => i === 0 || n <= rating[i - 1]), `${width}: daftar rating urut (${rating})`);
  periksa((await judul()) === "Piaynemo", `${width}: kartu menampilkan juara rating (${await judul()})`);
  await page.waitForTimeout(2200);
  await foto("rating");
  await bagian.locator("ol > li button").nth(1).click();
  await page.waitForTimeout(3200);
  const dipilih = await judul();
  periksa(dipilih === "Pulau Padar", `${width}: klik daftar mengganti kartu (${dipilih})`);
  periksa(await pin.and(page.locator('[aria-pressed="true"]')).evaluateAll((s) => s.length === 1 && s[0].getBoundingClientRect().top > 60), `${width}: tempat yang dipilih tertanda di peta`);
  periksa(/\/masuk\?next=.*ke%3Dpulau-padar|ke%253Dpulau-padar/.test(await kartu.getByRole("link", { name: "Simpan ke trip" }).getAttribute("href")), `${width}: tombol simpan membawa tempatnya`);
  periksa(await kartu.getByText(/^Foto:/).isVisible(), `${width}: fotonya berkredit`);
  await foto("padar");

  await tombol("Contoh rute").click();
  await page.waitForTimeout(3200);
  const nomor = bagian.locator(".maplibregl-map .pin-peta[data-nomor]");
  periksa((await nomor.count()) === 3 && (await didalam()) === 1, `${width}: contoh rute dengan tiga perhentian bernomor`);
  await foto("contoh");
  await bagian.getByRole("button", { name: /Broken Beach/ }).first().click();
  await page.waitForTimeout(2800);
  periksa((await judul()) === "Broken Beach", `${width}: perhentian menampilkan detailnya`);
  await tombol("Seluruh Indonesia").click();
  await page.waitForTimeout(2400);
  periksa((await tampak.count()) === banyak && (await nomor.count()) === 0, `${width}: balik ke seluruh Indonesia dari contoh rute`);

  const kecil = await bagian.locator("button, a").evaluateAll((s) =>
    s.filter((el) => el.checkVisibility() && el.className.includes?.("min-h-11") && el.getBoundingClientRect().height < 43.5).map((el) => el.innerText));
  periksa(kecil.length === 0, `${width}: tombol terlalu kecil: ${kecil}`);
  periksa(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${width}: halaman bisa digeser ke samping`);
  await page.close();
}

const hasil = await Promise.allSettled([jalan(375, 812), jalan(1440, 900)]);
for (const h of hasil) if (h.status === "rejected") masalah.push(`berhenti di tengah jalan: ${h.reason.message.split("\n").slice(0, 5).join(" ")}`);
await browser.close();

console.log(`${lolos} pemeriksaan lolos.`);
for (const m of masalah) console.error(`  GAGAL  ${m}`);
process.exit(masalah.length ? 1 : 0);
