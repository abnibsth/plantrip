// Walks one trip through its life with two people in two browsers: create,
// invite, plan, clash over an edit, change dates, change roles, leave, delete.
// Every screen is also measured at 375px and 1440px for sideways scrolling and
// small touch targets.
//
// Like check-masuk, this needs the Go API and the database up, so run it behind
// `make dev`. It makes its own accounts and deletes the trip it created.
//
//   node scripts/check-trip.mjs [http://localhost:3000] [folder for screenshots]
import { bukaBrowser } from "./browser.mjs";

const BASE = (process.argv[2] ?? "http://localhost:3000").replace(/\/$/, "");
const FOLDER = process.argv[3];

const masalah = [];
let lolos = 0;
function periksa(ok, pesan) {
  if (ok) lolos++;
  else masalah.push(pesan);
}

const browser = await bukaBrowser();
const cap = Date.now().toString(36);

/** A date `n` days from now, as the date inputs want it. */
const hari = (n) => new Date(Date.now() + n * 86_400_000).toISOString().slice(0, 10);

async function orang(nama, tujuan) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  page.on("pageerror", (e) => masalah.push(`${nama}: error di halaman: ${e.message}`));
  page.on("console", (m) => {
    // The browser logs every 4xx itself, and some below are provoked on purpose.
    if (m.type() === "error" && !m.text().startsWith("Failed to load resource")) {
      masalah.push(`${nama}: console: ${m.text().slice(0, 300)}`);
    }
  });
  page.setDefaultTimeout(15_000);
  if (tujuan) {
    await page.goto(tujuan);
    await page.getByRole("button", { name: "Gabung ke trip" }).click();
    await page.waitForURL(/\/masuk\?next=/);
  } else {
    await page.goto(`${BASE}/masuk`);
  }
  await page.getByLabel("Email").fill(`${nama}.${cap}@contoh.test`);
  await page.getByRole("button", { name: "Masuk", exact: true }).click();
  return page;
}

/** Measures the current screen at both widths, and photographs it if asked. */
async function ukur(page, nama) {
  for (const width of [375, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.waitForTimeout(250);
    const hasil = await page.evaluate(() => {
      const kecil = [...document.querySelectorAll("main a, main button, main select, main input, nav a, dialog button")]
        // The credit on the map is the library's own line of text.
        .filter((el) => !el.closest(".sr-only, .maplibregl-ctrl-attrib") && !el.classList.contains("sr-only"))
        .map((el) => [el, el.getBoundingClientRect()])
        .filter(([, r]) => r.width > 0 && r.height > 0 && r.height < 43.5)
        .map(([el, r]) => `${(el.getAttribute("aria-label") ?? el.textContent).trim().slice(0, 30)} ${Math.round(r.height)}px`);
      return { geser: document.documentElement.scrollWidth > innerWidth, kecil };
    });
    periksa(!hasil.geser, `${nama} ${width}px: bisa digeser ke samping`);
    periksa(hasil.kecil.length === 0, `${nama} ${width}px: area sentuh di bawah 44px: ${hasil.kecil.join(", ")}`);
    if (FOLDER) {
      await page.waitForFunction(() => [...document.images].every((i) => i.loading === "lazy" || i.complete)).catch(() => {});
      await page.screenshot({ path: `${FOLDER}/trip-${nama}-${width}.png`, fullPage: !nama.startsWith("form") });
    }
  }
}

const terlihat = (page, teks) =>
  page.getByText(teks, { exact: true }).first().waitFor().then(() => true, () => false);

async function tambah(page, isi) {
  await page.getByRole("button", { name: "Tambah kegiatan" }).click();
  const form = page.getByRole("dialog");
  await form.getByLabel("Mau ngapain").fill(isi.judul);
  if (isi.hari !== undefined) await form.getByLabel("Hari", { exact: true }).selectOption(isi.hari);
  if (isi.jam) await form.getByLabel("Jam mulai").fill(isi.jam);
  if (isi.kategori) await form.getByLabel("Kategori").selectOption(isi.kategori);
  if (isi.biaya) await form.getByLabel("Perkiraan biaya").fill(isi.biaya);
  await form.getByRole("button", { name: "Tambah", exact: true }).click();
  await form.waitFor({ state: "detached" });
}

try {
  // --- Create ---------------------------------------------------------------
  const rani = await orang("rani");
  await rani.waitForURL(/\/beranda$/);
  periksa(await terlihat(rani, "Belum ada trip. Mulainya gampang."), "beranda akun baru menjelaskan cara mulai");
  await ukur(rani, "beranda-kosong");
  await rani.getByRole("button", { name: /^Bikin trip ke Raja Ampat/ }).click();
  const ide = rani.getByRole("dialog");
  periksa(
    (await ide.getByLabel("Tujuan").inputValue()) === "Raja Ampat, Papua Barat Daya" &&
      (await ide.getByLabel("Zona waktu").inputValue()) === "Asia/Jayapura" &&
      (await ide.locator('input[value="/foto/raja-ampat.jpg"]').isChecked()),
    "ide tujuan mengisi tujuan, zona waktu, dan sampul",
  );
  await ide.getByRole("button", { name: "Batal" }).click();
  await rani.getByRole("link", { name: "Trip saya" }).first().click();
  await rani.waitForURL(/\/trips$/);
  periksa(await terlihat(rani, "Belum ada trip"), "akun baru melihat keadaan kosong");
  await ukur(rani, "kosong");

  await rani.getByRole("button", { name: "Bikin trip pertama" }).click();
  const form = rani.getByRole("dialog");
  await form.getByRole("button", { name: "Bikin trip" }).click();
  periksa(await terlihat(rani, "Kasih nama dulu buat trip ini."), "form kosong ditolak dengan pesan");
  await form.getByLabel("Nama trip").fill("Bandung 3 Hari");
  await form.getByLabel("Tujuan").fill("Bandung, Jawa Barat");
  await form.getByLabel("Mulai").fill(hari(12));
  await form.getByLabel("Selesai").fill(hari(14));
  await ukur(rani, "form-trip");
  await form.getByRole("button", { name: "Bikin trip" }).click();
  await rani.waitForURL(/\/trips\/[0-9a-f-]{36}$/);
  const alamat = rani.url();
  periksa(await terlihat(rani, "Bandung 3 Hari"), "trip baru langsung terbuka");

  // --- Plan -----------------------------------------------------------------
  await rani.goto(`${alamat}/itinerary`);
  await tambah(rani, { judul: "Makan siang di Lembang", hari: hari(12), jam: "12:30", kategori: "makan", biaya: "350000" });
  await tambah(rani, { judul: "Kebun teh pagi-pagi", hari: hari(12), jam: "07:00", biaya: "150000" });
  await tambah(rani, { judul: "Belanja di Dago", hari: hari(14), kategori: "belanja" });
  await tambah(rani, { judul: "Angklung", hari: "" });
  const hariSatu = await rani.locator("#hari-1 li").allInnerTexts();
  periksa(
    hariSatu[0]?.includes("Kebun teh") && hariSatu[1]?.includes("Makan siang"),
    `item berjam terurut sesuai jam (dapat ${JSON.stringify(hariSatu)})`,
  );
  periksa((await rani.locator("#hari-1").innerText()).includes("Rp500.000"), "total biaya per hari benar");
  await ukur(rani, "itinerary");

  // --- Places ---------------------------------------------------------------
  await rani.goto(`${alamat}/tempat`);
  periksa(await terlihat(rani, "Belum ada tempat"), "halaman tempat menjelaskan keadaan kosong");
  await ukur(rani, "tempat-kosong");
  await rani.getByRole("button", { name: "Usulin yang pertama" }).click();
  const cari = rani.getByRole("dialog");
  await cari.getByText("Mungkin cocok buat trip ini").waitFor();
  periksa((await cari.getByRole("button", { name: /^Simpan / }).count()) === 6, "ada enam usulan dekat Bandung");
  await ukur(rani, "form-tempat");
  await cari.getByLabel("Cari tempat").fill("kawah putih");
  await cari.getByRole("button", { name: "Simpan Kawah Putih" }).click();
  periksa(await cari.getByText("Tersimpan").waitFor().then(() => true, () => false), "tempat dari Jelajah tersimpan");
  // The provider is only asked for real by hand: a check must not lean on it.
  let ditanya = 0;
  await rani.route("**/places/search?*", (route) => {
    ditanya++;
    const q = new URL(route.request().url()).searchParams.get("q");
    if (q === "gagal terus") {
      return route.fulfill({ status: 503, json: { error: { code: "service_unavailable", message: "Pencarian lagi nggak bisa dipakai. Coba lagi nanti." } } });
    }
    const isi = q === "hotel uji" ? [{ name: "Hotel Uji", address: "Jalan Braga, Bandung", lat: -6.917, lng: 107.609, provider: "nominatim", provider_id: "node/1" }] : [];
    return route.fulfill({ json: isi });
  });
  const kotak = cari.getByLabel("Cari tempat");
  await kotak.pressSequentially("xx");
  await kotak.fill("nggak ada");
  await rani.waitForTimeout(400);
  periksa(ditanya === 0, "mengetik saja tidak memanggil pencarian luar");
  await kotak.press("Enter");
  periksa(await cari.getByText(/nggak ketemu/).waitFor().then(() => true, () => false), "pencarian tanpa hasil dijelaskan");
  await kotak.fill("gagal terus");
  await kotak.press("Enter");
  periksa(await cari.getByText(/Pencarian lagi nggak bisa dipakai/).waitFor().then(() => true, () => false), "pencarian gagal dijelaskan");
  await kotak.fill("hotel uji");
  await kotak.press("Enter");
  await cari.getByRole("button", { name: "Simpan Hotel Uji" }).click();
  await cari.getByText("Tersimpan").waitFor();
  periksa(ditanya === 3, `menyimpan tidak mengulang pencarian (ditanya ${ditanya} kali)`);
  await cari.getByRole("button", { name: "Selesai" }).click();

  await rani.getByRole("button", { name: "Masukkan Kawah Putih ke jadwal" }).click();
  const jadwal = rani.getByRole("dialog");
  periksa((await jadwal.getByLabel("Mau ngapain").inputValue()) === "Kawah Putih", "nama tempat jadi judul kegiatan");
  await jadwal.getByLabel("Hari", { exact: true }).selectOption(hari(13));
  await jadwal.getByRole("button", { name: "Tambah", exact: true }).click();
  await jadwal.waitFor({ state: "detached" });
  periksa(await rani.getByRole("link", { name: "Hari 2" }).waitFor().then(() => true, () => false), "kartu tempat menyebut harinya");
  periksa(await terlihat(rani, "2 tempat disimpan, 1 sudah masuk jadwal."), "ringkasan tempat benar");
  await rani.getByRole("button", { name: "Ubah Kawah Putih" }).click();
  await rani.getByRole("dialog").getByLabel("Catatan").fill("Datang sebelum jam 7");
  await rani.getByRole("dialog").getByRole("button", { name: "Simpan perubahan" }).click();
  periksa(await terlihat(rani, "Datang sebelum jam 7"), "catatan tempat tersimpan");
  await ukur(rani, "tempat");
  await rani.goto(`${alamat}/itinerary`);
  periksa(
    await rani.locator("#hari-2").getByRole("link", { name: /Google Maps.*Kawah Putih/ }).waitFor().then(() => true, () => false),
    "kegiatan menunjukkan tempatnya",
  );
  await ukur(rani, "itinerary-tempat");
  await rani.getByRole("button", { name: "Ubah Angklung" }).click();
  await rani.getByRole("dialog").getByLabel("Tempat").selectOption({ label: "Hotel Uji" });
  await rani.getByRole("dialog").getByRole("button", { name: "Simpan perubahan" }).click();
  await rani.getByRole("dialog").waitFor({ state: "detached" });
  await rani.goto(`${alamat}/tempat`);
  await rani.getByRole("button", { name: "Hapus Hotel Uji" }).click();
  await rani.getByRole("dialog").getByRole("button", { name: "Hapus" }).click();
  await rani.getByRole("dialog").waitFor({ state: "detached" });
  periksa((await rani.getByRole("heading", { name: "Hotel Uji" }).count()) === 0, "tempat terhapus");

  // --- Invite: the second person is signed out when opening the link ---------
  await rani.goto(`${alamat}/anggota`);
  await rani.getByRole("button", { name: "Bikin link" }).click();
  const link = await rani.getByLabel("Link undangan").inputValue();
  await ukur(rani, "anggota");
  const budi = await orang("budi", link);
  await budi.waitForURL(link);
  periksa(await terlihat(budi, "Bandung 3 Hari"), "setelah login kembali ke undangan yang sama");
  await budi.getByRole("button", { name: "Gabung ke trip" }).waitFor();
  await ukur(budi, "undangan");
  await budi.getByRole("button", { name: "Gabung ke trip" }).click();
  await budi.waitForURL(alamat);
  periksa((await budi.getByRole("link", { name: "Ajak teman" }).count()) === 0, "editor tidak ditawari mengundang");

  // --- Both edit the same item -----------------------------------------------
  await budi.goto(`${alamat}/itinerary`);
  await budi.getByRole("button", { name: "Ubah Angklung" }).click();
  await rani.goto(`${alamat}/itinerary`);
  await rani.getByRole("button", { name: "Ubah Angklung" }).click();
  await rani.getByLabel("Mau ngapain").fill("Angklung Udjo");
  await rani.getByRole("button", { name: "Simpan perubahan" }).click();
  await rani.getByRole("dialog").waitFor({ state: "detached" });
  await budi.getByLabel("Mau ngapain").fill("Nonton angklung");
  await budi.getByRole("button", { name: "Simpan perubahan" }).click();
  periksa(await terlihat(budi, "Kegiatan ini baru saja diubah orang lain."), "bentrokan diberitahukan");
  periksa((await budi.getByLabel("Mau ngapain").inputValue()) === "Nonton angklung", "tulisan sendiri tidak hilang");
  await ukur(budi, "form-bentrok");
  await budi.getByRole("button", { name: "Pakai versi terbaru" }).click();
  periksa((await budi.getByLabel("Mau ngapain").inputValue()) === "Angklung Udjo", "versi terbaru bisa dipakai");
  await budi.getByRole("button", { name: "Batal" }).click();

  // --- Shorten the trip -------------------------------------------------------
  await rani.goto(`${alamat}/pengaturan`);
  await ukur(rani, "pengaturan");
  await rani.getByLabel("Selesai").fill(hari(13));
  await rani.getByRole("button", { name: "Simpan perubahan" }).click();
  await terlihat(rani, "Perubahan disimpan.");
  await rani.goto(`${alamat}/itinerary`);
  await rani.locator("#belum").waitFor();
  periksa((await rani.locator("#belum").innerText()).includes("Belanja di Dago"), "item di hari yang hilang jadi belum dijadwalkan");

  await rani.goto(alamat);
  await rani.getByText("Biaya per kategori").waitFor();
  await rani.getByText("Rp350.000").waitFor();
  await ukur(rani, "ringkasan");
  await rani.goto(`${BASE}/beranda`);
  await rani.getByText("Agenda berikutnya").waitFor();
  await rani.getByText("Kebun teh pagi-pagi").waitFor();
  await ukur(rani, "beranda");
  periksa(
    await rani.getByRole("heading", { name: "Agenda berikutnya" }).click({ trial: true, timeout: 3000 }).then(() => true, () => false),
    "kartu beranda tidak tertutup pemandangan",
  );
  periksa(
    await rani.locator("section", { hasText: "Trip di bulan ini" }).getByRole("link", { name: /Bandung 3 Hari/ }).isVisible(),
    "kalender terbuka di bulan trip terdekat",
  );

  // --- To the landing page and back --------------------------------------------
  for (const width of [375, 768]) {
    await rani.setViewportSize({ width, height: 900 });
    await rani.goto(`${BASE}/beranda`);
    await rani.getByText("Agenda berikutnya").waitFor();
    periksa(await rani.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `beranda ${width}px: bisa digeser ke samping`);
    await rani.locator('a[href="/"]:visible').click();
    await rani.waitForURL(`${BASE}/`);
    const balik = rani.locator("header").getByRole("link", { name: "Ke beranda" });
    await balik.waitFor();
    if (FOLDER) await rani.screenshot({ path: `${FOLDER}/trip-depan-${width}.png` });
    periksa((await rani.locator('a[href="/masuk"]:visible').count()) === 0, "yang sudah masuk tidak disuruh masuk lagi");
    await balik.click();
    await rani.waitForURL(/\/beranda$/);
  }
  await rani.goto(`${BASE}/#jelajah`);
  await rani.locator("#jelajah").getByRole("link", { name: "Simpan ke trip" }).click();
  await rani.waitForURL(/\/beranda\?ke=pulau-pari$/);
  const pilih = rani.getByRole("dialog", { name: "Simpan Pulau Pari" });
  await pilih.getByRole("button", { name: /Bandung 3 Hari/ }).waitFor();
  await ukur(rani, "form-pilih-trip");
  await pilih.getByRole("button", { name: "Bikin trip baru" }).click();
  periksa(
    (await rani.getByRole("dialog").getByLabel("Tujuan").inputValue()) === "Pulau Pari, Kepulauan Seribu, Jakarta",
    "tempat dari landing langsung mengisi form trip",
  );
  await rani.getByRole("dialog").getByRole("button", { name: "Batal" }).click();
  await rani.waitForURL(/\/beranda$/);
  await rani.goto(`${BASE}/beranda?ke=pulau-pari`);
  await rani.getByRole("dialog").getByRole("button", { name: /Bandung 3 Hari/ }).click();
  await rani.waitForURL(`${alamat}/tempat`);
  periksa(await rani.getByRole("heading", { name: "Pulau Pari" }).waitFor().then(() => true, () => false), "tempat dari landing masuk ke trip yang ada");
  // The page left behind must not keep its dialog open over this one.
  periksa(
    await rani.getByRole("button", { name: "Tambah tempat" }).click({ trial: true, timeout: 3000 }).then(() => true, () => false),
    "halaman baru bisa diklik setelah dialog pilih trip",
  );
  await rani.setViewportSize({ width: 1440, height: 900 });
  await rani.goto(`${BASE}/trips`);
  await rani.getByRole("link", { name: /Bandung 3 Hari/ }).waitFor();
  await ukur(rani, "daftar");
  await rani.getByRole("button", { name: "Selesai" }).click();
  periksa(await terlihat(rani, "Belum ada trip yang selesai."), "saringan Selesai kosong dengan pesan");

  // --- Roles ------------------------------------------------------------------
  await rani.goto(`${alamat}/anggota`);
  await Promise.all([
    rani.waitForResponse((r) => r.request().method() === "PATCH" && r.ok()),
    rani.getByLabel(/^Peran Budi/).selectOption("viewer"),
  ]);
  await budi.goto(`${alamat}/itinerary`);
  await budi.getByText("Kebun teh pagi-pagi").waitFor();
  periksa((await budi.getByRole("button", { name: /Tambah|Ubah|Hapus|Cari tempat|Taruh pin/ }).count()) === 0, "viewer tidak punya tombol ubah");
  await budi.goto(`${alamat}/tempat`);
  await budi.getByRole("heading", { name: "Pulau Pari" }).waitFor();
  periksa((await budi.getByRole("button", { name: /Tambah|Ubah|Hapus|Masukkan/ }).count()) === 0, "viewer tidak bisa mengubah tempat");
  await budi.goto(`${alamat}/anggota`);
  await budi.getByRole("button", { name: "Keluar dari trip" }).click();
  await budi.getByRole("dialog").getByRole("button", { name: "Keluar dari trip" }).click();
  await budi.waitForURL(/\/trips$/);
  periksa(await terlihat(budi, "Belum ada trip"), "trip hilang dari daftar setelah keluar");
  await budi.goto(alamat);
  periksa(await terlihat(budi, "Trip ini nggak bisa dibuka"), "mantan anggota tidak bisa membuka trip");
  await ukur(budi, "ditolak");
  await budi.goto(`${BASE}/undangan/bukan-token`);
  periksa(await terlihat(budi, "Undangannya nggak berlaku"), "link palsu dijelaskan");

  // --- A new trip that starts from a place ------------------------------------
  // Budi has no trips left, so there is nothing to choose from.
  await budi.goto(`${BASE}/beranda?ke=kawah-ijen`);
  const baru = budi.getByRole("dialog");
  await baru.getByLabel("Mulai").fill(hari(30));
  await baru.getByRole("button", { name: "Bikin trip" }).click();
  await budi.waitForURL(/\/trips\/[0-9a-f-]{36}\/tempat$/);
  periksa(await budi.getByRole("heading", { name: "Kawah Ijen" }).waitFor().then(() => true, () => false), "trip baru langsung berisi tempatnya");
  await budi.goto(budi.url().replace(/tempat$/, "pengaturan"));
  await budi.getByRole("button", { name: "Hapus trip" }).click();
  await budi.getByRole("button", { name: "Hapus permanen" }).click();
  await budi.waitForURL(/\/trips$/);

  // --- Delete -----------------------------------------------------------------
  await rani.goto(`${alamat}/pengaturan`);
  await rani.getByRole("button", { name: "Hapus trip" }).click();
  await rani.getByRole("button", { name: "Hapus permanen" }).click();
  await rani.waitForURL(/\/trips$/);
  periksa(await terlihat(rani, "Belum ada trip"), "trip terhapus dari daftar");

  await rani.getByRole("button", { name: "Keluar" }).click();
  await rani.waitForURL(/\/masuk/);
  await rani.goto(BASE);
  periksa(await rani.locator("header").getByRole("link", { name: "Masuk" }).isVisible(), "setelah keluar, landing kembali menawarkan masuk");
} catch (error) {
  masalah.push(`berhenti di tengah jalan: ${error.message.split("\n").slice(0, 4).join(" ")} ${error.stack?.match(/check-trip\.mjs:\d+/)?.[0] ?? ""}`);
} finally {
  await browser.close();
}

console.log(`${lolos} pemeriksaan lolos.`);
if (masalah.length > 0) {
  console.error(`${masalah.length} masalah:`);
  for (const m of masalah) console.error(`  GAGAL  ${m}`);
  process.exit(1);
}
