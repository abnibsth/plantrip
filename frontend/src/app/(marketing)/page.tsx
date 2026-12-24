import { Hero } from "@/features/landing/hero";
import {
  BagiBiaya,
  Penutup,
  PilihTempat,
  PitaMalam,
  SiapBerangkat,
  SusunRute,
} from "@/features/landing/sections";
import { SiteFooter } from "@/features/landing/site-footer";
import { SiteHeader } from "@/features/landing/site-header";
import { Timeline } from "@/features/landing/timeline";

/**
 * One page, one day in the Indonesian outdoors: the hero opens at dawn and
 * the footer closes at night. Scrolling moves time forward, so the page
 * itself reads like an itinerary (docs/DESIGN.md section 1).
 *
 * No animation library here. Every scroll effect on this page is a CSS custom
 * property written once per frame; see use-progres-gulir.ts for why, and
 * docs/DESIGN.md section 5, which scopes Motion to the app.
 */
export default function LandingPage() {
  return (
    <>
      <SiteHeader />
      <Timeline />
      <main>
        <Hero />
        <PilihTempat />
        <SusunRute />
        <BagiBiaya />
        <SiapBerangkat />
        <PitaMalam />
        <Penutup />
      </main>
      <SiteFooter />
    </>
  );
}
