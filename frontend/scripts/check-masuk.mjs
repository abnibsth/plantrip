// Walks the sign-in flow in a real browser: the landing page, the sign-in
// page at both widths, the development login, and signing out again.
//
// This one needs the Go API and the database up, not just `npm start`, so it is
// not part of the web job in CI the way check-performa and friends are. Run it
// behind `make dev`. The end-to-end suite that CI will run is task 1.11.
//
//   node scripts/check-masuk.mjs [http://localhost:3000]
import { bukaBrowser } from "./browser.mjs";

const BASE = (process.argv[2] ?? "http://localhost:3000").replace(/\/$/, "");
const LEBAR = [375, 1440];

const masalah = [];
const catatan = [];

function periksa(ok, pesan) {
  if (ok) catatan.push(`  ok   ${pesan}`);
  else masalah.push(pesan);
}

const browser = await bukaBrowser();

try {
  // --- 1. The sign-in page itself, at both widths -------------------------
  for (const width of LEBAR) {
    const context = await browser.newContext({ viewport: { width, height: 900 } });
    const page = await context.newPage();
    await page.goto(`${BASE}/masuk`, { waitUntil: "networkidle" });

    const tombol = page.locator('a[href^="/api/v1/auth/google/start"]');
    periksa(
      (await tombol.count()) === 1,
      `${width}px: ada tepat satu tombol "Lanjut dengan Google"`,
    );

    // A sign-in button has to be reachable without scrolling sideways, and at
    // 375 the card is the first thing that would overflow.
    const { scrollWidth, clientWidth } = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
    }));
    periksa(
      scrollWidth <= clientWidth + 1,
      `${width}px: tidak ada scroll ke samping (${scrollWidth} vs ${clientWidth})`,
    );

    // Touch target, docs/DESIGN.md section 4.
    const kotak = await tombol.first().boundingBox();
    periksa(
      kotak !== null && kotak.height >= 44,
      `${width}px: tinggi tombol masuk ${Math.round(kotak?.height ?? 0)}px, minimal 44`,
    );

    await context.close();
  }

  // --- 2. ?next= survives into the link, ?gagal= is explained -------------
  {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();

    await page.goto(`${BASE}/masuk?next=%2Ftrips%2Fabc&gagal=ditolak`, {
      waitUntil: "networkidle",
    });
    const href = await page
      .locator('a[href^="/api/v1/auth/google/start"]')
      .first()
      .getAttribute("href");
    periksa(
      href === "/api/v1/auth/google/start?next=%2Ftrips%2Fabc",
      `tujuan setelah login ikut ke tombol (dapat ${href})`,
    );
    periksa(
      (await page.getByRole("alert").count()) > 0,
      "alasan gagal dari Google ditampilkan",
    );

    // The open-redirect guard, from the browser's side.
    await page.goto(`${BASE}/masuk?next=https%3A%2F%2Fevil.example`, {
      waitUntil: "networkidle",
    });
    const hrefJahat = await page
      .locator('a[href^="/api/v1/auth/google/start"]')
      .first()
      .getAttribute("href");
    periksa(
      hrefJahat === "/api/v1/auth/google/start?next=%2Ftrips",
      `tujuan ke luar situs diabaikan (dapat ${hrefJahat})`,
    );

    await context.close();
  }

  // --- 3. A signed-out visitor to /trips is sent to sign in ---------------
  {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    await page.goto(`${BASE}/trips`, { waitUntil: "networkidle" });
    await page.waitForURL(/\/masuk/, { timeout: 10_000 }).catch(() => {});

    const url = new URL(page.url());
    periksa(url.pathname === "/masuk", `/trips tanpa session pindah ke /masuk (${url})`);
    periksa(
      url.searchParams.get("next") === "/trips",
      `alamat asal dibawa sebagai ?next (${url.searchParams.get("next")})`,
    );
    await context.close();
  }

  // --- 4. Development login, then signing out -----------------------------
  {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    await page.goto(`${BASE}/masuk`, { waitUntil: "networkidle" });

    const panel = page.getByRole("form").or(page.locator("form")).first();
    periksa((await panel.count()) > 0, "panel login pengembangan ada di build dev");

    await page.getByRole("button", { name: "Masuk", exact: true }).click();
    await page.waitForURL(/\/trips/, { timeout: 15_000 });

    // The URL changes before SessionProvider has an answer from /me, so the
    // page is still showing "Memuat…" at this point. Wait for the heading
    // itself rather than for the address bar.
    const judul = page.getByRole("heading", { name: "Trip saya" });
    await judul.waitFor({ state: "visible", timeout: 15_000 }).catch(() => {});
    periksa(await judul.isVisible(), "login pengembangan mendarat di /trips");
    periksa(
      await page.getByText("Budi Santoso").first().isVisible(),
      "nama pengguna contoh tampil di header",
    );
    periksa(
      await page.getByText("Belum ada trip").isVisible(),
      "keadaan kosong tampil di /trips",
    );

    const cookies = await context.cookies();
    const sesi = cookies.find((c) => c.name === "plantrip_session");
    periksa(sesi !== undefined, "cookie session dipasang");
    periksa(sesi?.httpOnly === true, "cookie session HttpOnly");
    periksa(sesi?.sameSite === "Lax", `cookie session SameSite=${sesi?.sameSite}`);

    // Signing out has to end the session, not just leave the page.
    await page.getByRole("button", { name: "Keluar" }).click();
    await page.waitForURL(/\/masuk/, { timeout: 15_000 });
    const setelah = (await context.cookies()).find((c) => c.name === "plantrip_session");
    periksa(setelah === undefined, "cookie session hilang setelah keluar");

    await page.goto(`${BASE}/trips`, { waitUntil: "networkidle" });
    await page.waitForURL(/\/masuk/, { timeout: 10_000 }).catch(() => {});
    periksa(
      new URL(page.url()).pathname === "/masuk",
      "setelah keluar, /trips kembali minta login",
    );

    await context.close();
  }
} finally {
  await browser.close();
}

console.log(catatan.join("\n"));
if (masalah.length > 0) {
  console.error(`\n${masalah.length} masalah:`);
  for (const m of masalah) console.error(`  GAGAL  ${m}`);
  process.exit(1);
}
console.log("\nAlur masuk dan keluar jalan di 375px dan 1440px.");
