// The map inside a trip: numbers that match the list, one day at a time, pin
// and row pointing at each other, and putting down a pin by hand.
//
// Needs the Go API, the database, and the internet for the map tiles. It makes
// its own account and trip, and deletes the trip afterwards.
//
//   node scripts/check-peta-trip.mjs [http://localhost:3000] [folder for screenshots]
import { bukaBrowser } from "./browser.mjs";

const BASE = (process.argv[2] ?? "http://localhost:3000").replace(/\/$/, "");
const FOLDER = process.argv[3];
const masalah = [];
let lolos = 0;
const periksa = (ok, pesan) => (ok ? lolos++ : masalah.push(pesan));
const hari = (n) => new Date(Date.now() + n * 86_400_000).toISOString().slice(0, 10);

const browser = await bukaBrowser();

async function jalan(width, height) {
  const hp = width < 1280;
  const page = await (await browser.newContext({ viewport: { width, height } })).newPage();
  page.setDefaultTimeout(15_000);
  page.on("pageerror", (e) => masalah.push(`${width}: error di halaman: ${e.message}`));
  page.on("console", (m) => {
    if (m.type() === "error" && !m.text().startsWith("Failed to load resource")) masalah.push(`${width}: console: ${m.text().slice(0, 300)}`);
  });
  const foto = async (nama) => {
    if (FOLDER) await page.screenshot({ path: `${FOLDER}/peta-${nama}-${width}.png` });
  };
  const api = (method, path, isi) =>
    page.evaluate(
      async ([method, path, isi]) => {
        const r = await fetch(`/api/v1${path}`, { method, headers: { "Content-Type": "application/json" }, body: isi && JSON.stringify(isi) });
        if (!r.ok) throw new Error(`${method} ${path}: ${r.status} ${await r.text()}`);
        return r.status === 204 ? null : r.json();
      },
      [method, path, isi],
    );
  const tombol = (name) => page.getByRole("button", { name, exact: true });
  const pin = page.locator(".maplibregl-map .pin-peta");
  const nomor = () => pin.evaluateAll((s) => s.map((el) => el.dataset.nomor ?? "-").join(" "));
  const kartu = page.locator("[data-kartu]");
  const baris = (nama) => page.locator("li[id^=item-]").filter({ hasText: nama }).first();

  // The first page of a server that just started takes its time.
  await page.goto(`${BASE}/masuk`, { timeout: 45_000 });
  await page.getByLabel("Email").fill(`peta${width}.${Date.now().toString(36)}@contoh.test`);
  await tombol("Masuk").click();
  await page.waitForURL(/\/beranda$/);
  const trip = await api("POST", "/trips", { name: "Uji peta", destination: "Bandung", start_date: hari(5), end_date: hari(7), timezone: "Asia/Jakarta" });
  const alamat = `${BASE}/trips/${trip.id}`;
  try {
    // --- Nothing on it yet ----------------------------------------------------
    await page.goto(`${alamat}/itinerary`);
    await page.locator("#hari-1").waitFor();
    if (hp) {
      periksa((await page.locator(".maplibregl-map").count()) === 0, `${width}: peta tidak dimuat sebelum diminta`);
      await tombol("Peta").click();
    }
    periksa(await page.getByText("Belum ada tempat. Cari, atau taruh pin sendiri.").waitFor().then(() => true, () => false), `${width}: peta kosong menjelaskan langkah berikutnya`);

    const tempat = async (name, lat, lng, slug) =>
      (await api("POST", `/trips/${trip.id}/places`, { name, lat, lng, address: null, ...(slug ? { provider: "plantrip", provider_id: slug } : {}) })).id;
    const hotel = await tempat("Hotel Uji", -6.917, 107.609);
    const kawah = await tempat("Kawah Putih", -7.1662, 107.4021, "kawah-putih");
    const keraton = await tempat("Tebing Keraton", -6.8341, 107.6637, "tebing-keraton");
    await tempat("Orchid Forest", -6.7785, 107.6379, "orchid-forest");
    const giat = (title, n, start_time, place_id, note = "") =>
      api("POST", `/trips/${trip.id}/itinerary`, { title, day: hari(n), start_time, end_time: null, category: "wisata", estimated_cost: 0, note, place_id });
    await giat("Taruh koper", 5, "10:00", hotel);
    await giat("Makan siang", 5, "12:00", null);
    await giat("Kawah Putih", 5, "14:00", kawah, "Bawa jaket.\nDatang sebelum ramai.\nTiketnya di loket.");
    await giat("Lihat matahari terbit", 6, "05:00", keraton);
    await giat("Balik ke hotel", 6, "19:00", hotel);

    // --- The whole trip ---------------------------------------------------------
    await page.reload();
    await page.locator("#hari-1").waitFor();
    const diDaftar = await page.locator("li[id^=item-] button[aria-pressed]").allInnerTexts();
    periksa(diDaftar.map((t) => /\d+/.exec(t)?.[0]).join(" ") === "1 2 3 4", `${width}: daftar bernomor urut (${diDaftar})`);
    await foto("daftar");
    if (hp) await tombol("Peta").click();
    await pin.nth(3).waitFor();
    await page.waitForTimeout(2500);
    periksa((await nomor()) === "1+ 2 3 -", `${width}: nomor pin sama dengan daftar (${await nomor()})`);
    periksa(await pin.evaluateAll((s) => s.every((el) => {
      const [a, b] = [el.getBoundingClientRect(), el.closest(".maplibregl-map").getBoundingClientRect()];
      return a.left >= b.left && a.right <= b.right && a.top >= b.top && a.bottom <= b.bottom;
    })), `${width}: semua pin muat di peta`);
    periksa(await page.getByText("Garisnya urutan kunjungan, bukan rute jalan.").isVisible(), `${width}: garis diberi keterangan`);
    periksa(await page.getByText("1 tempat belum masuk jadwal.").isVisible(), `${width}: tempat tanpa jadwal disebut`);
    await foto("semua");

    // --- Pin to row, row to pin -------------------------------------------------
    await pin.filter({ hasText: "Hotel Uji" }).click();
    const isi = await kartu.innerText();
    periksa(/1\. Hari 1, 10\.00.*4\. Hari 2, 19\.00/s.test(isi), `${width}: kartu menyebut semua kunjungan (${isi.replace(/\s+/g, " ")})`);
    await page.waitForTimeout(700);
    if (hp) {
      periksa(await kartu.evaluate((el) => el.getBoundingClientRect().bottom <= innerHeight - 64), `${width}: kartu tidak tertutup menu bawah`);
      await foto("kartu");
      await tombol("Lihat di daftar").click();
    }
    periksa((await baris("Taruh koper").locator("button[aria-pressed=true]").count()) === 1, `${width}: klik pin menyorot kegiatannya`);
    periksa(await baris("Taruh koper").evaluate((el) => new Promise((s) => setTimeout(() => { const r = el.getBoundingClientRect(); s(r.top >= 0 && r.bottom <= innerHeight); }, 700))), `${width}: kegiatan yang disorot terlihat`);
    // Anywhere on the row counts, also down in its note.
    const kotak = await baris("Bawa jaket").boundingBox();
    await baris("Bawa jaket").scrollIntoViewIfNeeded();
    await baris("Bawa jaket").click({ position: { x: kotak.width / 2, y: kotak.height - 8 } });
    await page.waitForTimeout(2200);
    periksa((await kartu.locator("h2").innerText()) === "Kawah Putih", `${width}: klik kegiatan memilih pinnya`);
    periksa((await pin.and(page.locator("[aria-pressed=true]")).getAttribute("data-tempat")) === kawah, `${width}: pinnya tertanda`);
    periksa(await pin.and(page.locator("[aria-pressed=true]")).evaluate((el) => {
      const [a, b] = [el.getBoundingClientRect(), el.closest(".maplibregl-map").getBoundingClientRect()];
      return Math.abs(a.x + a.width / 2 - b.x - b.width / 2) < 6 && a.top > 0 && a.bottom < innerHeight;
    }), `${width}: peta terbang ke tempatnya`);
    await foto("terbang");

    // --- One day ------------------------------------------------------------------
    await tombol("Hari 2").click();
    await page.waitForTimeout(1500);
    periksa((await nomor()) === "3 4", `${width}: saringan hari menyisakan pin hari itu (${await nomor()})`);
    if (hp) await tombol("Daftar").click();
    periksa((await page.locator("#hari-2").isVisible()) && (await page.locator("#hari-1").count()) === 0, `${width}: daftarnya ikut tersaring`);
    if (hp) await tombol("Peta").click();
    await foto("hari");
    await tombol("Hari 3").click();
    periksa(await page.getByText("Kegiatan di hari ini belum ada tempatnya.").waitFor().then(() => true, () => false), `${width}: hari tanpa tempat dijelaskan`);
    await tombol("Semua").click();

    // --- A pin of our own, reached from the places page, with the keyboard ----------
    await page.goto(`${alamat}/tempat`);
    await tombol("Tambah tempat").click();
    await page.getByRole("dialog").getByRole("button", { name: "Taruh pin di peta" }).click();
    await page.waitForURL(/\?peta=baru$/);
    await tombol("Pakai titik ini").waitFor();
    await page.waitForTimeout(1800);
    await foto("taruh");
    periksa(await tombol("Pakai titik ini").evaluate((el, bawah) => el.getBoundingClientRect().bottom <= innerHeight - bawah, hp ? 64 : 0), `${width}: tombol taruh pin langsung terlihat`);
    const pusat = () => page.locator(".maplibregl-canvas").evaluate((el) => document.activeElement === el);
    periksa(await pusat(), `${width}: peta siap digeser dengan tombol panah`);
    await page.keyboard.press("ArrowRight");
    await page.waitForTimeout(600);
    await tombol("Pakai titik ini").click();
    const form = page.getByRole("dialog");
    await form.getByRole("button", { name: "Simpan" }).click();
    periksa(await form.getByText("Isi nama tempatnya.").waitFor().then(() => true, () => false), `${width}: pin tanpa nama ditolak`);
    await form.getByLabel("Nama tempat").fill("Warung Uji");
    await foto("nama");
    await form.getByRole("button", { name: "Simpan" }).click();
    await form.waitFor({ state: "detached" });
    await kartu.getByRole("heading", { name: "Warung Uji" }).waitFor();
    await page.waitForTimeout(500);
    const [baru, peta] = await Promise.all([pin.filter({ hasText: "Warung Uji" }).boundingBox(), page.locator(".maplibregl-map").boundingBox()]);
    periksa(Math.abs(baru.x + baru.width / 2 - peta.x - peta.width / 2) < 3 && Math.abs(baru.y + baru.height - peta.y - peta.height / 2) < 4, `${width}: pin jatuh tepat di titik yang dipilih`);
    await tombol("Masukkan ke jadwal").click();
    periksa((await form.getByLabel("Mau ngapain").inputValue()) === "Warung Uji", `${width}: pin baru bisa langsung dijadwalkan`);
    await form.getByRole("button", { name: "Tambah", exact: true }).click();
    await form.waitFor({ state: "detached" });
    await page.waitForTimeout(500);
    periksa((await nomor()) === "1+ 2 3 4 -", `${width}: pin baru dapat nomor (${await nomor()})`);

    // --- From a place to the map ------------------------------------------------------
    await page.goto(`${alamat}/tempat`);
    await page.getByRole("link", { name: "Lihat di peta : Tebing Keraton" }).or(page.getByRole("link", { name: /Lihat di peta.*Tebing Keraton/ })).first().click();
    await kartu.getByRole("heading", { name: "Tebing Keraton" }).waitFor();
    periksa(await pin.first().waitFor().then(() => true, () => false), `${width}: halaman Tempat membuka petanya`);

    const ukuran = await page.evaluate(() => ({
      geser: document.documentElement.scrollWidth > innerWidth,
      kecil: [...document.querySelectorAll("main a, main button")]
        .filter((el) => !el.closest(".maplibregl-ctrl-attrib") && el.checkVisibility())
        .map((el) => [el, el.getBoundingClientRect()])
        .filter(([, r]) => r.height < 43.5)
        .map(([el, r]) => `${el.textContent.trim().slice(0, 30)} ${Math.round(r.height)}px`),
    }));
    periksa(!ukuran.geser, `${width}: halaman bisa digeser ke samping`);
    periksa(ukuran.kecil.length === 0, `${width}: tombol terlalu kecil: ${ukuran.kecil}`);
  } catch (error) {
    await foto("berhenti");
    throw error;
  } finally {
    await api("DELETE", `/trips/${trip.id}`);
  }
}

const hasil = await Promise.allSettled([jalan(375, 812), jalan(1440, 900)]);
for (const h of hasil) if (h.status === "rejected") masalah.push(`berhenti di tengah jalan: ${h.reason.message.split("\n").slice(0, 5).join(" ")} ${h.reason.stack?.match(/check-peta-trip\.mjs:\d+/)?.[0] ?? ""}`);
await browser.close();

console.log(`${lolos} pemeriksaan lolos.`);
for (const m of masalah) console.error(`  GAGAL  ${m}`);
process.exit(masalah.length ? 1 : 0);
