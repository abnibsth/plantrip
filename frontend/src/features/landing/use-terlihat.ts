"use client";

import { useEffect, useRef, useState, type RefObject } from "react";

/**
 * True once the element has been at least `bagian` visible, and true from then
 * on. Replaces Motion's `useInView(ref, { once: true, amount })`; see
 * use-progres-gulir.ts for why Motion left the landing page.
 *
 * Starts false on the server and on the first client render, so markup matches
 * and nothing flashes. An element already on screen at load is reported by the
 * observer on its first callback, which is immediate.
 */
export function useTerlihat(
  ref: RefObject<HTMLElement | null>,
  bagian = 0.4,
): boolean {
  const [terlihat, setTerlihat] = useState(false);
  const sudah = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || sudah.current) return;

    // No IntersectionObserver means no reveal to schedule, so show it. Better
    // a missing animation than content nobody can read.
    //
    // Deferred by a frame rather than set straight away, so this is still a
    // subscription-shaped effect and not a synchronous cascading render. One
    // frame is invisible, and the element starts hidden either way.
    if (typeof IntersectionObserver === "undefined") {
      const id = requestAnimationFrame(() => {
        sudah.current = true;
        setTerlihat(true);
      });
      return () => cancelAnimationFrame(id);
    }

    const obs = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.intersectionRatio >= bagian) {
            sudah.current = true;
            setTerlihat(true);
            obs.disconnect();
          }
        }
      },
      // An element taller than the viewport can never reach a high ratio, so
      // the lower thresholds keep it from waiting forever.
      { threshold: [0, bagian, 1] },
    );

    obs.observe(el);
    return () => obs.disconnect();
  }, [ref, bagian]);

  return terlihat;
}
