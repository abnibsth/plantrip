import type { TempatHero } from "./tempat-hero";

/**
 * The ridge line that crops the giant name in the hero.
 *
 * It is never painted. The hero uses it to cut a second copy of the photograph,
 * so what stands in front of the letters is the real landscape.
 *
 * Paths are drawn in a 1440x320 box stretched to the ridge's box, so every y is
 * a fixed fraction of its height. That carries a hard constraint: section 6 of
 * docs/DESIGN.md caps the crop at 20% of the letter height, which works out as
 * keeping every y between 34 and 60. Lower numbers crop deeper.
 */
const VIEW_BOX = "0 0 1440 320";

const PUNGGUNG: Record<TempatHero["lanskap"], string> = {
  // Volcanic ridge: angular.
  gunung:
    "M0 320 L0 58 L132 44 L248 60 L366 40 L430 34 L494 42 L612 58 L736 46 L858 60 L978 40 L1100 58 L1222 42 L1342 60 L1440 48 L1440 320 Z",
  // Rounder hills: tea, rice terraces, lake shores.
  bukit:
    "M0 320 L0 58 C 150 40 268 60 400 48 C 540 36 650 34 780 44 C 910 54 1020 60 1150 48 C 1270 38 1360 54 1440 46 L1440 320 Z",
  // Karst islands: steep sides, flat-ish tops.
  karst:
    "M0 320 L0 60 L76 60 C 110 36 158 34 194 58 L354 60 C 392 36 446 34 484 58 L650 60 C 688 38 736 36 772 58 L944 60 C 982 34 1034 34 1072 58 L1248 60 C 1284 38 1328 36 1362 58 L1440 60 L1440 320 Z",
  // Shoreline: long and nearly level.
  pantai:
    "M0 320 L0 48 C 210 34 330 42 520 54 C 700 60 820 36 1010 38 C 1180 46 1290 58 1440 52 L1440 320 Z",
};

/**
 * The ridge as a CSS `mask-image` value. The slight vertical blur lets the
 * letters sink into the foliage instead of ending on a knife edge.
 */
export function maskPunggung(scene: TempatHero["lanskap"]): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${VIEW_BOX}" preserveAspectRatio="none"><filter id="b"><feGaussianBlur stdDeviation="0 2.5"/></filter><path filter="url(#b)" d="${PUNGGUNG[scene]}"/></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

/** The same outline as an element, invisible, so it can be measured. */
export function GarisPunggung({
  scene,
  className,
}: {
  scene: TempatHero["lanskap"];
  className?: string;
}) {
  return (
    <svg
      viewBox={VIEW_BOX}
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <path d={PUNGGUNG[scene]} fill="none" />
    </svg>
  );
}
