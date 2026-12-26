// Screenshots a page at the two widths CLAUDE.md requires.
//
//   node scripts/shoot.mjs http://localhost:3000/        landing
//   node scripts/shoot.mjs http://localhost:3000/ui ui   component gallery
import { bukaBrowser } from "./browser.mjs";
import { mkdir } from "node:fs/promises";

const url = process.argv[2] ?? "http://localhost:3000/";
const tag = process.argv[3] ?? "page";
const outDir = "tmp-shots";

const WIDTHS = [
  { name: "375", width: 375, height: 812 },
  { name: "1440", width: 1440, height: 900 },
];

const browser = await bukaBrowser();
await mkdir(outDir, { recursive: true });

for (const { name, width, height } of WIDTHS) {
  const page = await browser.newPage({ viewport: { width, height } });
  await page.goto(url, { waitUntil: "load", timeout: 60_000 });
  // Let the webfonts settle so the shot shows the real one, not the fallback.
  await page.waitForTimeout(1500);

  // Above the fold first: the hero is the whole point at this size.
  await page.screenshot({ path: `${outDir}/${tag}-${name}-atas.png` });

  // A fullPage shot is captured beyond the viewport without scrolling, so an
  // IntersectionObserver below the fold never fires and every scroll-revealed
  // element lands in the file at opacity 0. Walk the page once first: the
  // reveals are `once`, so they stay open for the capture.
  const stops = await page.evaluate(async () => {
    const seen = [];
    for (let y = 0; y < document.body.scrollHeight; y += window.innerHeight / 2) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 180));
      seen.push(Math.round(y));
    }
    window.scrollTo(0, 0);
    await new Promise((r) => setTimeout(r, 400));
    return seen.length;
  });
  await page.waitForTimeout(600);

  // Then the whole page, to check section rhythm and the footer.
  await page.screenshot({ path: `${outDir}/${tag}-${name}-penuh.png`, fullPage: true });

  // And each section on its own, at viewport size, which is how it is read.
  for (const id of await page.evaluate(() =>
    [...document.querySelectorAll("main > section[id]")].map((s) => s.id),
  )) {
    await page.locator(`#${id}`).scrollIntoViewIfNeeded();
    await page.waitForTimeout(700);
    await page.screenshot({ path: `${outDir}/${tag}-${name}-${id}.png` });
  }

  console.log(`shot ${tag} ${name}px (${stops} stops)`);
  await page.close();
}

await browser.close();
