// Walks the "Jelajah" section of the landing page: panorama, filters, map,
// list, Google's embed, and the link into the new-trip form.
//
//   node scripts/check-jelajah.mjs [http://localhost:3000] [folder for screenshots]
//
// Needs the internet for the map tiles and for Google's embed.
import { bukaBrowser } from "./browser.mjs";

const BASE = (process.argv[2] ?? "http://localhost:3000").replace(/\/$/, "");
const FOLDER = process.argv[3];

const masalah = [];
let lolos = 0;
const periksa = (ok, pesan) => (ok ? lolos++ : masalah.push(pesan));

const browser = await bukaBrowser();

/** Labels and photos may not cover each other, or a tap lands on a neighbour. */
async function periksaPin(pin, width, nama) {
  const tabrakan = await pin.evaluateAll((els) => {
    const r = els.map((el) => el.children[0].getBoundingClientRect());
    const f = els.map((el) => el.children[1].getBoundingClientRect());
    const kena = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
    return els.flatMap((el, i) =>
      i && (kena(r[i], r[i - 1]) || kena(r[i], f[i - 1]) || kena(f[i], r[i - 1])) ? [el.textContent] : [],
    );
  });
  periksa(tabrakan.length === 0, `${width}: label ${nama} bertabrakan: ${tabrakan.join(", ")}`);
  const terpotong = await pin.evaluateAll((els) => {
    const atas = els[0].closest(".isolate").getBoundingClientRect().top;
    return els.filter((el) => el.getBoundingClientRect().top < atas).map((el) => el.textContent);
  });
  periksa(terpotong.length === 0, `${width}: pin ${nama} terpotong di atas: ${terpotong.join(", ")}`);
}

async function jalan(width, height) {
  const page = await browser.newPage({ viewport: { width, height } });
  page.setDefaultTimeout(20_000);
  page.on("pageerror", (e) => masalah.push(`${width}: error di halaman: ${e.message}`));
  const permintaan = [];
  page.on("request", (r) => permintaan.push(r.url()));
  const foto = async (nama) => {
    if (FOLDER) await page.screenshot({ path: `${FOLDER}/jelajah-${nama}-${width}.png` });
  };

  await page.goto(BASE);
  const bagian = page.locator("#jelajah");
  await bagian.scrollIntoViewIfNeeded();
  const pin = bagian.locator("li > button");
  const semua = await pin.count();
  periksa(semua > 30, `${width}: semua tempat tampil (dapat ${semua})`);

  await periksaPin(pin, width, "Jakarta");

  await bagian.evaluate((el) => window.scrollTo(0, el.getBoundingClientRect().top + scrollY));
  await page.waitForTimeout(1500);
  await foto("panorama");

  const kecilan = bagian.getByRole("button", { name: /^Foto \d dari/ });
  const banyak = await kecilan.count();
  periksa(banyak > 1, `${width}: ada galeri foto (${banyak})`);
  const kredit = () => bagian.locator("article p", { hasText: "Foto:" }).locator("a").first().getAttribute("href");
  const kreditAwal = await kredit();
  await kecilan.nth(1).click();
  periksa((await kredit()) !== kreditAwal, `${width}: kredit ikut foto yang dipilih`);

  const kota = (nama) => bagian.getByRole("button", { name: nama, exact: true }).click();
  await bagian.getByRole("button", { name: "Laut", exact: true }).click();
  await kota("Bandung");
  const bandung = await pin.count();
  periksa(bandung > 10, `${width}: tempat di Bandung tampil (dapat ${bandung})`);
  periksa((await bagian.locator("article").innerText()).includes("km dari Gedung Sate"), `${width}: jarak dihitung dari Gedung Sate`);
  periksa((await bagian.getByRole("button", { name: "Laut", exact: true }).count()) === 0, `${width}: Bandung nggak menawarkan laut`);
  await page.waitForTimeout(1500);
  await periksaPin(pin, width, "Bandung");
  await foto("bandung");
  periksa(!permintaan.some((u) => /google\.com|openfreemap/.test(u)), `${width}: Google dan peta belum dihubungi sebelum diminta`);
  await bagian.getByRole("button", { name: "Peta", exact: true }).click();
  await bagian.locator(".pin-peta").first().waitFor();
  periksa((await bagian.locator(".pin-peta").count()) === bandung, `${width}: semua tempat Bandung ada di peta`);
  await page.waitForTimeout(3000);
  await foto("bandung-peta");
  await bagian.getByRole("button", { name: "Panorama", exact: true }).click();
  await kota("Jakarta");
  periksa((await pin.count()) === semua, `${width}: balik ke Jakarta lengkap lagi`);
  periksa((await bagian.getByRole("heading", { level: 3 }).innerText()) === "Pulau Pari", `${width}: Jakarta mulai dari Pulau Pari`);

  await bagian.getByRole("button", { name: "Tempat berikutnya" }).click();
  periksa(!(await bagian.getByRole("heading", { level: 3 }).innerText()).includes("Pulau Pari"), `${width}: panah pindah tempat`);

  await bagian.getByRole("button", { name: "Air terjun" }).click();
  const curug = await pin.count();
  periksa(curug > 0 && curug < semua, `${width}: saringan mengurangi daftar (${curug})`);
  periksa((await bagian.locator("article").innerText()).includes("Air terjun"), `${width}: detail ikut saringan`);
  await foto("curug");
  await bagian.getByRole("button", { name: "Laut", exact: true }).click();
  await page.waitForTimeout(800);
  await foto("laut");
  await bagian.getByRole("button", { name: "Semua", exact: true }).click();

  await bagian.getByRole("button", { name: "Daftar", exact: true }).click();
  periksa((await bagian.locator("li button").count()) === semua, `${width}: daftar lengkap`);
  await page.waitForTimeout(800);
  await foto("daftar");

  await bagian.getByRole("button", { name: "Peta", exact: true }).click();
  await bagian.locator(".pin-peta").first().waitFor();
  periksa((await bagian.locator(".pin-peta").count()) === semua, `${width}: semua tempat ada di peta`);
  await page.waitForTimeout(5000);
  periksa(permintaan.some((u) => /openfreemap.*\.pbf/.test(u)), `${width}: peta memuat petanya`);
  await bagian.locator('.pin-peta[data-slug="gunung-parang"]').click();
  periksa((await bagian.getByRole("heading", { level: 3 }).innerText()) === "Gunung Parang", `${width}: klik pin di peta memilih tempat`);
  await foto("peta");

  await bagian.getByRole("button", { name: "Tampilkan peta Google" }).click();
  const google = await bagian.frameLocator("iframe").locator('a[href*="google.com/maps"]').first()
    .waitFor({ state: "attached" }).then(() => true, () => false);
  await page.waitForTimeout(1500);
  periksa(google, `${width}: peta Google menampilkan tempatnya`);
  await bagian.locator("article").scrollIntoViewIfNeeded();
  await foto("detail");

  const href = await bagian.getByRole("link", { name: "Bikin trip ke sini" }).getAttribute("href");
  periksa(href === "/masuk?next=%2Fberanda%3Fke%3Dgunung-parang", `${width}: tombol bikin trip lewat login (${href})`);

  const kecil = await bagian.locator("button:visible, article a.inline-flex").evaluateAll((els) =>
    els.filter((el) => el.getBoundingClientRect().height < 43.5).map((el) => el.textContent || el.ariaLabel),
  );
  periksa(kecil.length === 0, `${width}: area sentuh di bawah 44px: ${kecil.join(", ")}`);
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
