/**
 * Placeholder scenery for the hero, as SVG silhouettes.
 *
 * docs/DESIGN.md section 7: real cut-out photography replaces these in task
 * 1.3. Until then these shapes exist so the layering, the parallax, and the
 * way the near ridge crops the giant name can all be built and checked.
 *
 * Each scene has three depths:
 *   jauh   - far mountains, palest, moves least
 *   dekat  - near ridge; this is the layer that crops the giant name
 *   depan  - grass and trees in front
 */

export type SceneId = "bromo" | "bandung" | "raja-ampat";
export type Depth = "jauh" | "dekat" | "depan";

/** Paths are drawn in a 1440x320 box and sliced, so they never squash. */
const VIEW_BOX = "0 0 1440 320";

/*
 * The `dekat` paths carry a hard constraint. Their box is positioned so that
 * the top edge of the viewBox lands above the giant name's baseline, and the
 * ridge line then crops the feet of the letters. Section 6 caps that crop at
 * 20% of the letter height, which works out as: keep every y in these paths
 * between 34 and 60. Lower numbers crop deeper. Going below 34 breaks the cap.
 */
const PATHS: Record<SceneId, Record<Depth, string>> = {
  bromo: {
    // Volcanic cones with a caldera rim and a plume shoulder.
    jauh: "M0 320 L0 214 L168 150 L286 198 L404 118 L520 186 L612 142 L742 206 L858 150 L980 196 L1098 134 L1216 188 L1330 152 L1440 198 L1440 320 Z",
    dekat:
      "M0 320 L0 58 L132 44 L248 60 L366 40 L430 34 L494 42 L612 58 L736 46 L858 60 L978 40 L1100 58 L1222 42 L1342 60 L1440 48 L1440 320 Z",
    depan:
      "M0 320 L0 64 C 118 24 232 92 348 58 C 466 24 578 88 698 62 C 816 36 928 96 1046 64 C 1164 32 1288 90 1440 56 L1440 320 Z",
  },
  bandung: {
    // Rounder tea-plantation hills, no sharp cones.
    jauh: "M0 320 L0 228 C 150 186 268 216 400 196 C 540 174 652 212 790 198 C 930 184 1046 214 1180 196 C 1300 180 1370 206 1440 194 L1440 320 Z",
    dekat:
      "M0 320 L0 58 C 150 40 268 60 400 48 C 540 36 650 34 780 44 C 910 54 1020 60 1150 48 C 1270 38 1360 54 1440 46 L1440 320 Z",
    depan:
      "M0 320 L0 70 C 138 34 238 94 358 62 C 484 30 576 92 698 66 C 824 40 916 98 1042 70 C 1168 42 1298 92 1440 60 L1440 320 Z",
  },
  "raja-ampat": {
    // Karst islands: steep sides, flat-ish tops, separated by water.
    jauh: "M0 320 L0 250 L96 248 C 124 196 160 190 190 246 L320 248 C 352 192 392 188 420 246 L556 250 C 586 198 626 196 652 248 L812 250 C 842 200 880 198 908 248 L1060 250 C 1090 196 1128 194 1156 248 L1304 250 C 1332 204 1368 202 1396 248 L1440 250 L1440 320 Z",
    dekat:
      "M0 320 L0 60 L76 60 C 110 36 158 34 194 58 L354 60 C 392 36 446 34 484 58 L650 60 C 688 38 736 36 772 58 L944 60 C 982 34 1034 34 1072 58 L1248 60 C 1284 38 1328 36 1362 58 L1440 60 L1440 320 Z",
    depan:
      "M0 320 L0 58 C 158 90 298 30 438 66 C 588 100 698 36 848 68 C 998 98 1118 34 1268 64 C 1348 80 1398 52 1440 62 L1440 320 Z",
  },
};

/* Fills come from the palette in docs/DESIGN.md section 2: the far ridge is
   the palest so it reads as distance, the foreground is near-black so the
   hero text above it always clears AA. */
/* These sit in front of a photograph now, not in front of a flat gradient,
   so they read as land in shadow rather than as drawn hills. That means near
   black and fully opaque: a half-transparent navy let the photo show through
   and the ridge stopped looking like something the light had not reached. */
const FILLS: Record<Depth, string> = {
  jauh: "var(--color-rimba)",
  dekat: "var(--color-tinta)",
  depan: "var(--color-tinta)",
};

const OPACITY: Record<Depth, number> = {
  jauh: 0.38,
  dekat: 0.97,
  depan: 1,
};

/*
 * Only the near ridge needs exact geometry, because the crop of the giant
 * name is measured against it. It therefore uses "none", where every y in the
 * path maps to a fixed fraction of the box height.
 *
 * The other two use "slice". Squeezing a 1440-unit path into a 375px phone
 * compresses it almost four times and turns soft hills into needles; slicing
 * keeps the shape and crops the sides instead.
 */
const ASPECT: Record<Depth, string> = {
  jauh: "xMidYMax slice",
  dekat: "none",
  depan: "xMidYMax slice",
};

export interface MountainLayerProps {
  scene: SceneId;
  depth: Depth;
  className?: string;
}

export function MountainLayer({ scene, depth, className }: MountainLayerProps) {
  return (
    <svg
      viewBox={VIEW_BOX}
      preserveAspectRatio={ASPECT[depth]}
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <path d={PATHS[scene][depth]} fill={FILLS[depth]} opacity={OPACITY[depth]} />
    </svg>
  );
}

/**
 * Soft mist band that sits between the far mountains and the giant name.
 *
 * Section 6 asks for thin mist that drifts slowly, and this is it. It is much
 * weaker than it was: the photographs behind it carry their own haze, two
 * of them a whole sea of cloud, and the band at its old strength read as a
 * milky film over the picture rather than as air.
 */
export function MistLayer({ className }: { className?: string }) {
  return (
    <svg
      viewBox={VIEW_BOX}
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <defs>
        <linearGradient id="kabut-hero" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--color-kabut)" stopOpacity="0" />
          <stop offset="55%" stopColor="var(--color-kabut)" stopOpacity="0.2" />
          <stop offset="100%" stopColor="var(--color-kabut)" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect x="0" y="120" width="1440" height="150" fill="url(#kabut-hero)" />
    </svg>
  );
}
