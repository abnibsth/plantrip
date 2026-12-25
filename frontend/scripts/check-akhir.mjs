// Plays with the last three sections of the landing page: splitting the bill,
// packing the bag, and the camp at night.
//
//   node scripts/check-akhir.mjs [http://localhost:3000]
import { bukaBrowser } from "./browser.mjs";

const BASE = (process.argv[2] ?? "http://localhost:3000").replace(/\/$/, "");
const masalah = [];
let lolos = 0;
const periksa = (ok, pesan) => (ok ? lolos++ : masalah.push(pesan));

const browser = await bukaBrowser();

async function jalan(width, height, reducedMotion = "no-preference") {
  const diam = reducedMotion === "reduce";
  const nama = `${width}${diam ? " tanpa gerak" : ""}`;
  const page = await browser.newPage({ viewport: { width, height }, reducedMotion });
  page.setDefaultTimeout(20_000);
  page.on("pageerror", (e) => masalah.push(`${nama}: error di halaman: ${e.message}`));
  await page.goto(BASE);
  // In 3D something in front can quietly swallow the click.
  const terbuka = (el) =>
    el.evaluate((e) => {
      const r = e.getBoundingClientRect();
      const di = (x) => e.contains(document.elementFromPoint(x, r.top + r.height / 2));
      return di(r.left + r.width * 0.15) && di(r.left + r.width / 2) && di(r.right - r.width * 0.15);
    });
  const tengah = async (el) => {
    await el.evaluate((e) => e.scrollIntoView({ block: "center", behavior: "instant" }));
    await page.waitForTimeout(500);
  };

  // The bill.
  const biaya = page.locator("#bagi-biaya");
  const orang = (n) => biaya.getByRole("button", { name: new RegExp(n) });
  const angka = (t) => Number(t.replace(/\D/g, ""));
  const koin = (n) => biaya.locator(`[data-koin="${n}"]`).count();
  await tengah(orang("Dani"));
  await page.waitForTimeout(1200);
  const cek = async (siapa, berapa) => {
    let total = 0;
    for (const n of siapa) {
      const rupiah = angka(await orang(n).locator(".tabular").innerText());
      periksa(rupiah === berapa, `${nama}: ${n} kena ${rupiah}, bukan ${berapa}`);
      periksa((await koin(n)) * 25_000 === rupiah, `${nama}: tumpukan koin ${n} tidak cocok`);
      total += rupiah;
    }
    periksa(total === 300_000, `${nama}: jumlah bagian ${total}`);
    const baris = await biaya.locator("[data-struk] li strong.tabular").allInnerTexts();
    const penerima = siapa.includes("Andi") ? siapa.length - 1 : siapa.length;
    periksa(baris.length === penerima && baris.every((b) => angka(b) === berapa), `${nama}: utang di struk ${baris}`);
  };
  await cek(["Andi", "Budi", "Citra"], 100_000);
  for (const n of ["Andi", "Budi", "Citra", "Dani"]) periksa(await terbuka(orang(n)), `${nama}: tombol ${n} tertutup sesuatu`);
  const tinggi = () => biaya.evaluate((e) => e.offsetHeight);
  const awal = await tinggi();
  await orang("Dani").click();
  await cek(["Andi", "Budi", "Citra", "Dani"], 75_000);
  for (const n of ["Budi", "Citra", "Dani"]) await orang(n).click();
  await cek(["Andi"], 300_000);
  periksa(await orang("Andi").isDisabled(), `${nama}: orang terakhir masih bisa keluar`);
  periksa((await tinggi()) === awal, `${nama}: tinggi bagian berubah`);

  // The bag.
  const tas = page.locator("#siap-berangkat");
  periksa((await tas.locator("[data-benda]").filter({ hasText: "Segera" }).count()) === 3, `${nama}: ketiganya berlabel Segera`);
  const daftar = tas.locator("[data-benda]").nth(1);
  const cap = daftar.getByText("Siap jalan!");
  const terang = (el) => el.evaluate((e) => Number(getComputedStyle(e).opacity));
  await tengah(daftar);
  periksa((await terang(cap)) === 0, `${nama}: stempel muncul terlalu cepat`);
  for (const label of await daftar.locator("label").all()) {
    periksa(await terbuka(label), `${nama}: "${await label.innerText()}" tertutup sesuatu`);
    periksa((await label.boundingBox()).height >= 43.5, `${nama}: baris bawaan terlalu kecil`);
    if (!(await label.locator("input").isChecked())) await label.click();
  }
  await page.waitForTimeout(500);
  periksa((await terang(cap)) === 1, `${nama}: stempel tidak muncul`);
  const usul = tas.locator("label", { hasText: "Masukin ke rute" });
  await tengah(usul);
  periksa(await terbuka(usul), `${nama}: tombol usulan tertutup sesuatu`);
  await usul.click();
  periksa(await usul.locator("input").isChecked(), `${nama}: usulan tidak bisa dipilih`);

  // The camp.
  const mobil = page.locator("[data-mobil]");
  await tengah(mobil);
  const x = () => mobil.evaluate((e) => new DOMMatrixReadOnly(getComputedStyle(e).transform).m41);
  const x1 = await x();
  await page.waitForTimeout(600);
  periksa(diam ? (await x()) === x1 : (await x()) > x1, `${nama}: mobil ${diam ? "bergerak" : "tidak jalan"}`);
  const tombol = await page.locator("#penutup a").boundingBox();
  const tenda = await page.locator("[data-kemah] svg .fill-daun").first().boundingBox();
  periksa(tombol.y + tombol.height < tenda.y, `${nama}: tombol menimpa kemah`);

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
