"use client";

import { useEffect, useRef, type RefObject } from "react";

/**
 * Publishes an element's scroll progress as the CSS custom property `--maju`,
 * a plain number from 0 to 1, updated at most once per frame.
 *
 * This is what replaced Motion on the landing page. docs/DESIGN.md section 6
 * holds this page to 180 KB of JavaScript, and Motion was about 49 KB of it
 * for three scroll-linked effects that are each one line of arithmetic. The
 * app still uses Motion, where the animations are real ones.
 *
 * Progress goes to CSS rather than to React state on purpose: a style
 * recalculation per frame is cheap, a re-render of the whole hero is not.
 * Anything that genuinely needs React, like which route pin is lit, comes back
 * through `onUbah`, which only fires when its own value changes.
 *
 * Nothing here checks prefers-reduced-motion. The guarantee lives in
 * globals.css, where the reduced-motion block pins `--maju` to 0 with
 * !important. A media query cannot be left stale by a hook that resolves one
 * render late, which is exactly how this page's two reduced-motion bugs got in.
 */
export function useProgresGulir(
  ref: RefObject<HTMLElement | null>,
  /**
   * Turns the element's box and the viewport height into 0..1. Read fresh
   * every frame, so it may close over anything without re-registering.
   */
  hitung: (rect: DOMRect, tinggiLayar: number) => number,
  onUbah?: (maju: number) => void,
  /**
   * Which custom property to write. The default suits anything that should
   * sit at its start when motion is reduced; an effect whose end state is the
   * right one passes `--gambar` instead. Both are pinned in globals.css.
   */
  prop: "--maju" | "--gambar" = "--maju",
) {
  // Latest-value refs, so a caller may pass inline closures without the
  // scroll listener being torn down and re-attached on every render.
  // Assigned in an effect rather than during render: a render can be thrown
  // away or replayed, and writing through a ref there is not safe.
  const hitungRef = useRef(hitung);
  const onUbahRef = useRef(onUbah);

  useEffect(() => {
    hitungRef.current = hitung;
    onUbahRef.current = onUbah;
  });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    let rafId = 0;
    let terakhir = -1;

    const ukur = () => {
      rafId = 0;
      const maju = Math.min(
        1,
        Math.max(0, hitungRef.current(el.getBoundingClientRect(), window.innerHeight)),
      );
      // Three decimals is finer than a single pixel of travel at any size we
      // support, and it keeps style recalculation off the main thread for the
      // long stretches where the number is not really moving.
      const bulat = Math.round(maju * 1000) / 1000;
      if (bulat === terakhir) return;
      terakhir = bulat;
      el.style.setProperty(prop, String(bulat));
      onUbahRef.current?.(bulat);
    };

    const onScroll = () => {
      if (rafId === 0) rafId = requestAnimationFrame(ukur);
    };

    ukur();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (rafId !== 0) cancelAnimationFrame(rafId);
    };
  }, [ref, prop]);
}

/**
 * Progress across the hero: 0 with its top at the top of the screen, 1 once it
 * has scrolled a full screen past. Motion wrote this as
 * `offset: ["start start", "end start"]`.
 */
export function majuHero(rect: DOMRect): number {
  return rect.height > 0 ? -rect.top / rect.height : 0;
}

/**
 * Progress across the route map: starts when its top reaches 85% of the way
 * down the screen and finishes when its middle reaches 40%, so the line is
 * drawn by the time the section settles rather than at the very bottom of it.
 * Motion wrote this as `offset: ["start 0.85", "center 0.4"]`.
 */
export function majuRute(rect: DOMRect, tinggiLayar: number): number {
  const mulai = 0.85 * tinggiLayar;
  const selesai = 0.4 * tinggiLayar - rect.height / 2;
  const jarak = selesai - mulai;
  return jarak === 0 ? 0 : (rect.top - mulai) / jarak;
}
