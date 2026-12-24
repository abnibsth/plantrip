"use client";

import { MapPin } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { Card } from "@/components/ui";
import { cn } from "@/lib/cn";

import { susunRute } from "./content";
import { majuRute, useProgresGulir } from "./use-progres-gulir";

/**
 * Illustrated route map for the 11.30 section (docs/DESIGN.md section 6).
 *
 * The line draws itself as the section scrolls and touches each pin in turn;
 * the pin it reaches lights up the matching row in the list. Plain SVG, no map
 * library: the landing page has a 180 KB JavaScript budget and MapLibre alone
 * would eat it several times over. The real map lives in the app.
 */

const VIEW = { w: 520, h: 420 };

/** Pins in viewBox space, in the order the day visits them. */
const PIN = [
  { x: 108, y: 92 },
  { x: 342, y: 176 },
  { x: 196, y: 330 },
];

/** A single stroke through all three pins, with a bend between each. */
const RUTE = `M ${PIN[0]!.x} ${PIN[0]!.y} C 210 70 260 120 ${PIN[1]!.x} ${PIN[1]!.y} C 408 250 292 252 ${PIN[2]!.x} ${PIN[2]!.y}`;

/** Where along the stroke each pin sits, as a share of its length. */
const PIN_DI = [0, 0.5, 1];

export function RouteMap() {
  const ref = useRef<HTMLDivElement>(null);
  // How many pins the line has reached. The only part of this that needs
  // React: the stroke itself is drawn straight from --maju in CSS.
  const [sampai, setSampai] = useState(0);

  // A small lead on each pin, so it lights up as the stroke arrives rather
  // than just after it. This callback keeps reporting real scroll position
  // even under reduced motion, since the stylesheet cannot reach it;
  // `aktifSampai` below is what reconciles the list with the drawn stroke.
  useProgresGulir(
    ref,
    majuRute,
    (maju) => {
      setSampai(PIN_DI.filter((p) => maju >= p - 0.02).length);
    },
    // --gambar, not --maju: reduced motion pins this one to 1, the finished
    // line, where pinning --maju to 0 would hide the route entirely.
    "--gambar",
  );

  // With reduced motion the stroke is drawn in full from the start, so every
  // pin has been reached by definition and the list must agree with it.
  //
  // matchMedia inside an effect, not a render-time hook: the stale-null read
  // that broke this page twice came from a hook that answers one render late.
  // This one starts false, matching the server, and corrects itself on mount.
  const [diam, setDiam] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const baca = () => setDiam(mq.matches);
    baca();
    mq.addEventListener("change", baca);
    return () => mq.removeEventListener("change", baca);
  }, []);

  const aktifSampai = diam ? PIN.length : sampai;

  return (
    <div ref={ref} className="grid gap-6 lg:grid-cols-2">
      <ol className="flex flex-col gap-3 lg:order-1">
        <li className="text-small font-semibold text-batu">{susunRute.hari}</li>
        {susunRute.item.map((item, i) => {
          const nyala = i < aktifSampai;
          return (
            <li key={item.nama}>
              <Card
                className={cn(
                  "flex items-start gap-4 p-4 transition-colors duration-200",
                  nyala ? "border-laut/50 bg-awan" : "bg-awan/70",
                )}
              >
                <span
                  className={cn(
                    "tabular shrink-0 text-small font-semibold transition-colors duration-200",
                    nyala ? "text-laut" : "text-batu",
                  )}
                >
                  {item.jam}
                </span>
                <span className="flex flex-col gap-0.5">
                  <span className="text-base font-semibold text-tinta">{item.nama}</span>
                  <span className="text-small text-batu">{item.catatan}</span>
                </span>
              </Card>
            </li>
          );
        })}
      </ol>

      {/* Section 6, small screens: map on top, list underneath. */}
      <div className="order-first lg:order-2">
        <svg
          viewBox={`0 0 ${VIEW.w} ${VIEW.h}`}
          role="img"
          aria-label={`Peta rute ${susunRute.hari}: ${susunRute.item.map((i) => i.nama).join(", ")}`}
          className="w-full rounded-card border border-batu/15 bg-[linear-gradient(160deg,var(--color-peta),var(--color-langit-siang))]"
        >
          {/* Coastline and a river, so the route has something to sit on. */}
          <g aria-hidden="true" fill="none" stroke="var(--color-laut)" strokeOpacity="0.18">
            <path d="M-10 268 C 90 250 150 296 244 282 C 340 268 408 306 530 290" strokeWidth="18" />
            <path d="M60 -10 C 92 90 52 150 96 232 C 130 296 108 360 136 430" strokeWidth="8" />
          </g>
          <g aria-hidden="true" fill="var(--color-daun)" fillOpacity="0.14">
            <circle cx="420" cy="88" r="52" />
            <circle cx="372" cy="128" r="34" />
            <circle cx="92" cy="382" r="44" />
          </g>

          {/* The route. The dashed copy underneath is the path not yet walked. */}
          <path
            d={RUTE}
            fill="none"
            stroke="var(--color-batu)"
            strokeOpacity="0.3"
            strokeWidth="3"
            strokeDasharray="7 9"
            strokeLinecap="round"
          />
          <path
            // Read by scripts/check-gerak.mjs, which checks the stroke is
            // already drawn when prefers-reduced-motion is on.
            data-rute-garis=""
            d={RUTE}
            fill="none"
            stroke="var(--color-fajar)"
            strokeWidth="4"
            strokeLinecap="round"
            // pathLength normalises the stroke to 1 unit, so the dash numbers
            // do not have to know how long the curve actually is.
            pathLength={1}
            strokeDasharray={1}
            // 1 - gambar is the stroke drawing itself on. The * 1px matters:
            // stroke-dashoffset is a length, and a bare calc() with no unit
            // is invalid, which silently leaves the whole stroke hidden.
            // Reduced motion pins --gambar to 1 in globals.css, so this lands
            // on 0 and the finished route is what gets painted.
            style={{ strokeDashoffset: "calc((1 - var(--gambar)) * 1px)" }}
          />

          {PIN.map((pin, i) => {
            const nyala = i < aktifSampai;
            return (
              <g key={`${pin.x}-${pin.y}`} aria-hidden="true">
                <circle
                  cx={pin.x}
                  cy={pin.y}
                  r={nyala ? 15 : 11}
                  fill={nyala ? "var(--color-fajar)" : "var(--color-awan)"}
                  stroke="var(--color-malam)"
                  strokeOpacity={nyala ? 0.9 : 0.25}
                  strokeWidth="2"
                  style={{ transition: "r 200ms var(--ease-masuk)" }}
                />
                <text
                  x={pin.x}
                  y={pin.y + 4}
                  textAnchor="middle"
                  className="font-sans text-[11px] font-bold"
                  fill={nyala ? "var(--color-tinta)" : "var(--color-batu)"}
                >
                  {i + 1}
                </text>
              </g>
            );
          })}
        </svg>

        <p className="mt-3 flex items-center gap-2 text-small text-batu">
          <MapPin size={14} strokeWidth={1.75} aria-hidden="true" />
          Peta ilustrasi. Peta sungguhan ada di dalam aplikasi.
        </p>
      </div>
    </div>
  );
}
