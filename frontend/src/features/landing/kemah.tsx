/**
 * The last picture of the page: camp for the night, and a car already on its
 * way (docs/DESIGN.md section 6). Drawn from the colour tokens and moved by CSS
 * alone, so it costs no JavaScript. Pure decoration.
 */

/** x and y in percent of the sky, then the radius. */
const BINTANG = [
  [4, 12, 1.5], [9, 34, 1], [13, 8, 1], [18, 52, 1.5], [22, 22, 1], [27, 44, 1], [31, 6, 2], [36, 30, 1],
  [41, 14, 1.5], [45, 48, 1], [49, 26, 1], [53, 5, 1], [57, 38, 1.5], [61, 16, 1], [65, 54, 1], [68, 28, 2],
  [72, 9, 1], [76, 46, 1], [87, 50, 1], [90, 7, 1.5], [94, 36, 1], [97, 18, 1.5], [6, 58, 1], [84, 32, 1],
] as const;

function Pinus({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 60 120" className={className}>
      <path d="M30 0 46 30H38L52 58H42L58 90H34v30h-8V90H2L18 58H8L22 30H14Z" />
    </svg>
  );
}

export function Kemah() {
  return (
    <div aria-hidden="true" data-kemah className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      <svg className="absolute inset-0 size-full fill-kabut">
        {BINTANG.map(([x, y, r], i) => (
          <circle
            key={`${x}-${y}`}
            cx={`${x}%`}
            cy={`${y}%`}
            r={r}
            className={i % 2 ? "animate-kelip" : undefined}
            style={i % 2 ? { animationDelay: `${(i % 7) * -0.7}s` } : undefined}
            opacity="0.7"
          />
        ))}
      </svg>
      <span className="absolute top-[14%] left-[74%] h-0.5 w-28 animate-meteor rounded-full bg-linear-to-r from-awan to-transparent" />

      <span className="terbit [--dari:16rem] absolute right-[9%] bottom-[21rem] size-16 rounded-full bg-pasir shadow-[0_0_70px_24px_color-mix(in_oklab,var(--color-pasir)_28%,transparent)] sm:right-[16%] sm:bottom-[26rem] sm:size-24">
        <span className="absolute top-[22%] left-[24%] size-1/5 rounded-full bg-batu/20" />
        <span className="absolute top-[52%] left-[56%] size-1/4 rounded-full bg-batu/20" />
      </span>

      {/* Two ridges, the nearer one darker, and the meadow the footer goes on. */}
      <svg viewBox="0 0 1440 320" preserveAspectRatio="none" className="terbit absolute inset-x-0 bottom-32 h-56 w-full [--dari:9rem] sm:h-80">
        <path className="fill-[color-mix(in_oklab,var(--color-laut)_38%,var(--color-malam))]" d="M0 210 170 120l90 50 190-150 60 26 50-18 210 170 130-70 150 90 190-130 200 120v220H0Z" />
        <path className="fill-pasir/30" d="m450 20 60 26 50-18 74 60-52-14-34 24-40-34-44 22-66-6Z" />
        <path className="fill-[color-mix(in_oklab,var(--color-rimba)_62%,var(--color-malam))]" d="M0 262c120-60 220-70 340-20s240 30 360-16 260-30 370 14 250 20 370-34v114H0Z" />
      </svg>
      <div className="absolute inset-x-0 bottom-0 h-34 bg-tanah" />

      <div className="terbit absolute inset-x-0 bottom-32 mx-auto [--dari:4rem] h-0 max-w-6xl fill-[color-mix(in_oklab,var(--color-rimba)_45%,var(--color-malam))]">
        <Pinus className="absolute -bottom-2 left-[3%] w-14 sm:w-24" />
        <Pinus className="absolute -bottom-3 left-[14%] w-9 sm:left-[10%] sm:w-16" />
        <Pinus className="absolute -bottom-2 left-[34%] hidden w-12 sm:block" />
        <Pinus className="absolute right-[1%] -bottom-3 w-14 sm:w-28" />
        <Pinus className="absolute right-[17%] -bottom-1 hidden w-14 sm:block" />

        {/* The camp: a lit tent, a fire, and two people in front of it. */}
        <div className="absolute right-[6%] -bottom-6 w-64 sm:right-[20%] sm:w-96">
          <span className="absolute -bottom-14 left-[-6.5%] size-40 animate-bara rounded-full bg-[radial-gradient(closest-side,color-mix(in_oklab,var(--color-matahari)_45%,transparent),transparent)] sm:-bottom-20 sm:size-60" />
          <svg viewBox="0 0 384 170" className="relative w-full">
            <path className="fill-daun" d="M250 24 370 160H172Z" />
            <path className="fill-rimba" d="M250 24 172 160h-22Z" />
            <path className="fill-matahari" d="M250 58 296 160h-84Z" />
            <path className="fill-pasir" d="M250 58 262 160h-50Z" />
            <path className="fill-none stroke-tunas" strokeWidth="3" strokeLinecap="round" d="M250 24v-12M370 160l12 4M150 160l-10 4" />
            <g className="fill-malam">
              <circle cx="28" cy="104" r="11" />
              <path className="fill-laut" d="M12 164c0-34 6-46 17-46 12 0 14 14 16 24l20 4v8H44v10Z" />
              <circle cx="158" cy="108" r="11" />
              <path className="fill-toska" d="M174 164c0-32-6-42-17-42-12 0-14 12-16 22l-18 3v8h18v9Z" />
            </g>
            <path className="stroke-batu" strokeWidth="7" strokeLinecap="round" d="m74 162 40-10M74 152l40 10" />
            <path className="origin-bottom animate-api fill-matahari [transform-box:fill-box]" d="M94 154c-20 0-22-20-12-32 4 6 6 6 6 0 0-12 4-20 12-28 0 14 14 22 14 40 0 12-8 20-20 20Z" />
            <path className="origin-bottom animate-api fill-awan [animation-delay:-0.4s] [transform-box:fill-box]" d="M95 154c-9 0-11-9-6-16 3-4 5-8 6-14 3 8 9 12 9 20 0 6-4 10-9 10Z" />
          </svg>
          {[0, 1, 2].map((i) => (
            <span key={i} className="absolute bottom-14 left-[24%] size-1 animate-percik rounded-full bg-matahari sm:bottom-20" style={{ marginLeft: `${i * 9 - 9}px`, animationDelay: `${i * -1.1}s` }} />
          ))}
        </div>
      </div>

      {/* The road, and the car that is going. */}
      <div className="absolute inset-x-0 bottom-8 h-14 bg-malam">
        <div className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 bg-[repeating-linear-gradient(90deg,color-mix(in_oklab,var(--color-kabut)_55%,transparent)_0_36px,transparent_36px_72px)]" />
      </div>
      <div data-mobil className="absolute bottom-12 left-0 w-full animate-jalan">
        <svg viewBox="0 0 330 76" className="w-64 sm:w-80">
          <path className="fill-[url(#sorot)]" d="M136 44 330 26v44L136 52Z" />
          <defs>
            <linearGradient id="sorot">
              <stop offset="0" stopColor="var(--color-matahari)" stopOpacity="0.75" />
              <stop offset="1" stopColor="var(--color-matahari)" stopOpacity="0" />
            </linearGradient>
          </defs>
          {/* Bags on the roof rack. */}
          <rect x="36" y="4" width="26" height="13" rx="3" className="fill-tunas" />
          <rect x="65" y="0" width="22" height="17" rx="3" className="fill-toska" />
          <path className="stroke-kabut" strokeWidth="3" d="M28 19h70" />
          <path className="fill-laut" d="M10 58V40c0-4 2-7 6-8l8-12h72l18 16 16 4c5 1 8 4 8 9v9Z" />
          <path className="fill-pasir" d="m30 24-6 12h34V24ZM63 24v12h40L92 24Z" />
          <circle cx="42" cy="28" r="4" className="fill-tinta" />
          <circle cx="82" cy="28" r="4" className="fill-tinta" />
          <rect x="130" y="43" width="8" height="8" rx="3" className="fill-matahari" />
          {[38, 108].map((x) => (
            <g key={x}>
              <circle cx={x} cy="59" r="12" className="fill-tinta stroke-malam" strokeWidth="3" />
              <circle cx={x} cy="59" r="5" className="fill-kabut" />
            </g>
          ))}
        </svg>
      </div>
    </div>
  );
}
