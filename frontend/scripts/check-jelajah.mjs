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
  const pin = bagian.locator(".pin-panorama > button");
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

  // Pins that would overlap stand together as one with a number on it.
  const isiPeta = () =>
    bagian.locator(".pin-peta").evaluateAll((els) => els.filter((el) => el.style.display !== "none").reduce((n, el) => n + Number(el.dataset.jumlah ?? 1), 0));
  const kota = (nama) => bagian.getByRole("button", { name: nama, exact: true }).click();
  await bagian.getByRole("button", { name: "Laut", exact: true }).click();
  await kota("Bandung");
  const bandung = await pin.count();
  periksa(bandung > 10, `${width}: tempat di Bandung tampil (dapat ${bandung})`);
  periksa((await bagian.locator("article").innerText()).replace(/\s+/g, " ").includes("km dari Gedung Sate"), `${width}: jarak dihitung dari Gedung Sate`);
  periksa((await bagian.getByRole("button", { name: "Laut", exact: true }).count()) === 0, `${width}: Bandung nggak menawarkan laut`);
  await page.waitForTimeout(1500);
  await periksaPin(pin, width, "Bandung");
  await foto("bandung");
  periksa(!permintaan.some((u) => /google\.com|openfreemap/.test(u)), `${width}: Google dan peta belum dihubungi sebelum diminta`);
  await bagian.getByRole("button", { name: "Peta", exact: true }).click();
  await bagian.locator(".pin-peta").first().waitFor();
  periksa((await isiPeta()) === bandung, `${width}: semua tempat Bandung ada di peta`);
  await page.waitForTimeout(3000);
  await foto("bandung-peta");
  await bagian.getByRole("button", { name: "Panorama", exact: true }).click();
  await kota("Jakarta");
  periksa((await pin.count()) === semua, `${width}: balik ke Jakarta lengkap lagi`);
  periksa((await bagian.getByRole("heading", { level: 3 }).innerText()) === "Pulau Pari", `${width}: Jakarta mulai dari Pulau Pari`);

  // Every other area: its pins fit, its photos load, and its first place shows.
  const daerah = await bagian.getByRole("group", { name: "Pilih daerah" }).getByRole("button").allInnerTexts();
  periksa(daerah.length >= 14, `${width}: daerahnya banyak (${daerah.length})`);
  for (const nama of daerah.slice(3)) {
    await kota(nama);
    const jumlah = await pin.count();
    periksa(jumlah >= 4, `${width}: ${nama} punya tempat (${jumlah})`);
    // Wait for the pins to finish growing before measuring them.
    await page.waitForTimeout(1500);
    await periksaPin(pin, width, nama);
    const aktif = await bagian.locator('.pin-panorama > button[aria-pressed="true"]').innerText();
    periksa(aktif.trim() === (await bagian.getByRole("heading", { level: 3 }).innerText()), `${width}: detail ${nama} cocok dengan pinnya`);
    const utama = bagian.locator("article img").first();
    await utama.evaluate((el) => el.scrollIntoView({ block: "center" }));
    const tampil = await utama.evaluate(async (el) => (await el.decode().catch(() => {}), el.naturalWidth > 0));
    periksa(tampil, `${width}: foto utama ${nama} tampil`);
    await bagian.locator(".panorama").evaluate((el) => window.scrollTo(0, el.getBoundingClientRect().top + scrollY - 80));
    await page.waitForTimeout(200);
    await foto(nama.toLowerCase().replace(/[^a-z]+/g, "-"));
  }
  await kota("Jakarta");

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
  await bagian.getByRole("button", { name: "Semua jenis", exact: true }).click();

  await bagian.getByRole("button", { name: "Daftar", exact: true }).click();
  periksa((await bagian.locator("section[aria-label] li > button").count()) === semua, `${width}: daftar lengkap`);
  await page.waitForTimeout(800);
  await foto("daftar");

  await bagian.getByRole("button", { name: "Peta", exact: true }).click();
  await bagian.locator(".pin-peta").first().waitFor();
  periksa((await isiPeta()) === semua, `${width}: semua tempat ada di peta`);
  await page.waitForTimeout(5000);
  await foto("peta");
  periksa(permintaan.some((u) => /openfreemap.*\.pbf/.test(u)), `${width}: peta memuat petanya`);
  const foto2 = await bagian.locator(".pin-peta").evaluateAll((els) => els.filter((el) => el.style.display !== "none").every((el) => el.querySelector("img")?.naturalWidth > 0));
  periksa(foto2, `${width}: semua pin yang kelihatan ada fotonya`);

  // The whole country: every place, on the map and in the panorama.
  await kota("Semua daerah");
  await page.waitForTimeout(3500);
  const seluruh = await isiPeta();
  periksa(seluruh > 150, `${width}: peta memuat tempat se-Indonesia (${seluruh})`);
  await foto("semua-peta");
  const tampak = () => bagian.locator(".pin-peta").evaluateAll((els) => els.filter((el) => el.style.display !== "none").length);
  const sebelum = await tampak();
  // By script: a pin at the edge may sit under a neighbour's name.
  await bagian.locator(".pin-peta[data-jumlah]").last().evaluate((el) => el.click());
  await page.waitForTimeout(4000);
  periksa((await tampak()) !== sebelum, `${width}: klik kelompok memperbesar peta`);
  await foto("semua-dekat");
  await bagian.getByRole("button", { name: "Daftar", exact: true }).click();
  periksa((await bagian.locator("section[aria-label] li > button").count()) === seluruh, `${width}: daftar memuat semua daerah`);
  await foto("semua-daftar");
  await bagian.getByRole("button", { name: "Panorama", exact: true }).click();
  await page.waitForTimeout(1500);
  const digambar = await pin.count();
  periksa(digambar > 10 && digambar < 60, `${width}: panorama hanya menggambar yang dekat (${digambar})`);
  for (let i = 0; i < 3; i++) await bagian.getByRole("button", { name: "Tempat berikutnya" }).click();
  await page.waitForTimeout(1500);
  periksa(await bagian.locator('.pin-panorama > button[aria-pressed="true"]').evaluate((el) => {
    const r = el.getBoundingClientRect();
    return r.left >= 0 && r.right <= innerWidth;
  }), `${width}: pin terpilih kelihatan di panorama panjang`);
  await foto("semua-panorama");

  const dekat = bagian.locator("article li > button");
  periksa((await dekat.count()) >= 4, `${width}: ada tempat dekat dari sini`);
  const namaDekat = await dekat.last().locator("span span").first().innerText();
  await dekat.last().click();
  periksa((await bagian.getByRole("heading", { level: 3 }).innerText()) === namaDekat, `${width}: klik tempat dekat membuka tempatnya`);

  await kota("Jakarta");
  await bagian.getByRole("button", { name: "Daftar", exact: true }).click();
  await bagian.locator("li > button", { hasText: "Gunung Parang" }).first().click();
  periksa((await bagian.getByRole("heading", { level: 3 }).innerText()) === "Gunung Parang", `${width}: klik di daftar memilih tempat`);

  await bagian.getByRole("button", { name: "Tampilkan peta Google" }).click();
  const google = await bagian.frameLocator("iframe").locator('a[href*="google.com/maps"]').first()
    .waitFor({ state: "attached" }).then(() => true, () => false);
  await page.waitForTimeout(1500);
  periksa(google, `${width}: peta Google menampilkan tempatnya`);
  await bagian.locator("article").scrollIntoViewIfNeeded();
  await foto("detail");

  const href = await bagian.getByRole("link", { name: "Simpan ke trip" }).getAttribute("href");
  periksa(href === "/masuk?next=%2Fberanda%3Fke%3Dgunung-parang", `${width}: tombol bikin trip lewat login (${href})`);

  const kecil = await bagian.locator("button:visible, article a.inline-flex").evaluateAll((els) =>
    els.filter((el) => el.getBoundingClientRect().height < 43.5).map((el) => el.textContent || el.ariaLabel),
  );
  periksa(kecil.length === 0, `${width}: area sentuh di bawah 44px: ${kecil.join(", ")}`);
  periksa(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${width}: halaman bisa digeser ke samping`);
  await page.close();
}

/** The scene moves, and holds still for people who asked for that. */
async function gerak(reducedMotion) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion });
  page.setDefaultTimeout(20_000);
  await page.goto(BASE);
  const alam = page.locator("#jelajah .panorama");
  await alam.evaluate((el) => window.scrollTo(0, el.getBoundingClientRect().top + scrollY - 160));
  await page.waitForTimeout(2500);
  const jalan = await alam.evaluate((el) =>
    [...new Set(el.getAnimations({ subtree: true }).filter((a) => a.playState === "running" && a.timeline === document.timeline).map((a) => a.animationName))],
  );
  const pudar = await alam.locator(".pin-panorama").evaluateAll((els) => els.filter((el) => getComputedStyle(el).opacity !== "1").length);
  periksa(pudar === 0, `gerak ${reducedMotion}: semua pin terlihat penuh (${pudar} pudar)`);
  if (reducedMotion === "reduce") periksa(jalan.length === 0, `gerak dikurangi: nggak ada yang jalan (${jalan.join(", ")})`);
  else for (const n of ["awan", "putar", "arus", "layar", "terbang", "balon", "goyang", "asap"]) periksa(jalan.includes(n), `gerak: ${n} jalan`);
  await page.close();
}

try {
  await Promise.all([jalan(375, 812), jalan(1440, 900)]);
  await gerak("no-preference");
  await gerak("reduce");
} catch (error) {
  masalah.push(`berhenti di tengah jalan: ${error.message.split("\n").slice(0, 5).join(" ")}`);
} finally {
  await browser.close();
}

console.log(`${lolos} pemeriksaan lolos.`);
for (const m of masalah) console.error(`  GAGAL  ${m}`);
process.exit(masalah.length ? 1 : 0);
