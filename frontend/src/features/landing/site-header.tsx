"use client";

import { Mountain } from "lucide-react";
import { useEffect, useState } from "react";

import { buttonClass } from "@/components/ui";
import { cn } from "@/lib/cn";
import { usePernahMasuk } from "@/lib/tanda-masuk";

import { nav } from "./content";
import { TombolMulai } from "./tombol-mulai";

/**
 * Transparent over the hero, solid kabut once the page has scrolled
 * (docs/DESIGN.md section 6). The two states need different text colours,
 * because kabut-on-kabut would vanish and awan-on-kabut fails contrast.
 */
export function SiteHeader() {
  const [padat, setPadat] = useState(false);
  const masuk = usePernahMasuk();

  useEffect(() => {
    // A sentinel plus IntersectionObserver instead of a scroll listener: the
    // browser does the work off the main thread and there is nothing to
    // throttle.
    //
    // The sentinel is as tall as the header. It stops intersecting only once
    // the page has scrolled past that, which is the moment the header stops
    // sitting over the hero. An earlier version used a 1px sentinel with a
    // -64px rootMargin, which put it outside the root from the very first
    // frame, so the header was solid before anyone scrolled at all.
    const sentinel = document.createElement("div");
    sentinel.style.cssText =
      "position:absolute;top:0;left:0;height:64px;width:1px;pointer-events:none;visibility:hidden";
    document.body.prepend(sentinel);

    const observer = new IntersectionObserver(([entry]) =>
      setPadat(!entry!.isIntersecting),
    );
    observer.observe(sentinel);

    return () => {
      observer.disconnect();
      sentinel.remove();
    };
  }, []);

  useEffect(() => {
    // Every "#section" link on the page glides there instead of jumping. The
    // browser still does the navigating, so the address, the back button and
    // the keyboard's place on the page keep working. Only switched on for the
    // click: as a permanent style it would also slow down reloads and going
    // back. Reduced motion wins, because its rule in globals.css is !important.
    let t = 0;
    const akar = document.documentElement;
    const klik = (e: MouseEvent) => {
      if (!(e.target as Element).closest?.('a[href^="#"]')) return;
      akar.style.scrollBehavior = "smooth";
      window.clearTimeout(t);
      t = window.setTimeout(() => akar.style.removeProperty("scroll-behavior"), 1000);
    };
    document.addEventListener("click", klik);
    return () => {
      document.removeEventListener("click", klik);
      window.clearTimeout(t);
      akar.style.removeProperty("scroll-behavior");
    };
  }, []);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-100 transition-colors duration-200",
        padat ? "bg-kabut shadow-[0_1px_0_rgb(16_35_31_/_0.08)]" : "bg-transparent",
      )}
    >
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center gap-6 px-4 sm:px-6 lg:max-w-[82rem] lg:px-20">
        <a
          href="#"
          className={cn(
            "flex items-center gap-2 font-display text-h3 font-extrabold transition-colors duration-200",
            padat ? "text-rimba" : "text-awan",
          )}
        >
          <Mountain size={22} strokeWidth={1.75} aria-hidden="true" />
          {nav.brand}
        </a>

        <nav aria-label="Utama" className="ml-auto hidden items-center gap-6 md:flex">
          {nav.links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className={cn(
                "inline-flex min-h-11 items-center text-base font-semibold transition-colors duration-200",
                padat ? "text-batu hover:text-tinta" : "text-kabut hover:text-awan",
              )}
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Plain anchors, not next/link. Link would pull the client router's
            prefetching into this page's bundle for 9.5 KB, and docs/DESIGN.md
            section 6 caps the landing page at 180 KB. Leaving the landing page
            is a full navigation either way, which is what it should be: /masuk
            is a different section of the site. */}
        <div className={cn("flex items-center gap-2", "ml-auto md:ml-0")}>
          <a
            href="/masuk"
            className={cn(
              "hidden min-h-11 items-center rounded-button px-4 text-base font-semibold transition-colors duration-200",
              !masuk && "sm:inline-flex",
              padat ? "text-rimba hover:bg-tinta/5" : "text-awan hover:bg-awan/10",
            )}
          >
            {nav.masuk}
          </a>
          {/* Both end up at sign-in: there is nothing to start without an
              account, so "Mulai" is the same door with a louder label. */}
          <TombolMulai label={nav.mulai} className={buttonClass({ variant: "utama" })} />
        </div>
      </div>
    </header>
  );
}
