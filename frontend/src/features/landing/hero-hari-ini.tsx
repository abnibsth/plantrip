import { cacheLife } from "next/cache";

import { Hero } from "./hero";
import { TEMPAT_HERO, urutanHariIni } from "./tempat-hero";

/** Cached, so the page stays static and is rebuilt at most once an hour. */
async function awalHariIni() {
  "use cache";
  cacheLife({ stale: 300, revalidate: 3600, expire: 604_800 });

  return urutanHariIni(Date.now(), TEMPAT_HERO.length);
}

/**
 * The hero, opening on a different place each day. Chosen on the server, so
 * the photo is in the first HTML and nothing swaps after loading.
 */
export async function HeroHariIni() {
  return <Hero daftar={TEMPAT_HERO} awal={await awalHariIni()} />;
}
