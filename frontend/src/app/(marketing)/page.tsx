import { HeroHariIni } from "@/features/landing/hero-hari-ini";
import {
  BagiBiaya,
  JelajahAlam,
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
      {/* How far the day has come: a trail along the top, walked by scrolling. */}
      <div aria-hidden="true" className="jejak">
        <div />
        <svg viewBox="0 0 24 24" preserveAspectRatio="xMinYMid meet">
          <path d="m2 21 21-9L2 3v7l12 2-12 2z" />
        </svg>
      </div>
      <main>
        <HeroHariIni />
        <JelajahAlam />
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
