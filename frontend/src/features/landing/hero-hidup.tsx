import type { CSSProperties } from "react";

/** Where each bird flies in the flock, in px, and its size. */
const KAWANAN = [[0, 0, 40], [-52, 24, 30], [-96, 52, 34], [-46, -28, 28], [-142, 78, 24]] as const;

/** A flock crossing the morning sky. Dark on purpose: text sits above it. */
export function Burung() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-[22%] -z-10 animate-terbang">
      {KAWANAN.map(([x, y, lebar], i) => (
        <svg key={x} viewBox="0 0 40 16" width={lebar} className="absolute fill-none stroke-malam" style={{ left: x, top: y }}>
          <path
            className="origin-center animate-kepak"
            style={{ animationDelay: `${i * -0.17}s` } as CSSProperties}
            strokeWidth="3"
            strokeLinecap="round"
            d="M2 4q10-4 18 8Q28 0 38 4"
          />
        </svg>
      ))}
    </div>
  );
}

/** Two banks of mist drifting past each other, over the feet of the name. */
export function Kabut() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 z-35 h-[calc(0.8*var(--text-hero))]"
      style={{ bottom: "calc(var(--nama-bawah) - 0.32 * var(--text-hero))" }}
    >
      <div className="kabut-hero absolute -inset-x-1/4 inset-y-0 animate-kabut" />
      <div className="kabut-hero absolute -inset-x-1/4 inset-y-0 animate-kabut -scale-x-100 [animation-direction:alternate-reverse] [animation-duration:31s]" />
    </div>
  );
}
