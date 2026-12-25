/**
 * What stands on each voting island: flat cut-outs at different depths, like a
 * pop-up book. Pure decoration, drawn from the colour tokens.
 */
export type Hiasan = "kebun" | "pantai" | "candi";

function Kelapa({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 60 80" className={className}>
      <path className="fill-none stroke-rimba" strokeWidth="4" strokeLinecap="round" d="M28 80q-2-30 6-54" />
      <path className="fill-daun" d="M34 27Q18 12 2 24q18-4 32 3Zm0 0Q30 6 12 2q16 10 22 25Zm0 0Q44 6 58 10 42 14 34 27Zm0 0q18-5 24 12-10-12-24-12Zm0 0Q16 28 12 44q8-14 22-17Z" />
    </svg>
  );
}

function Pinus({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 36 60" className={className}>
      <path className="fill-rimba" d="M18 0 34 28H26L36 48H20v12h-4V48H0L10 28H2Z" />
    </svg>
  );
}

/** One tower of Prambanan: stepped stone with small bells along each step. */
function Menara({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 60 120" className={className}>
      <path className="fill-batu" d="M30 0l5 12 4 14h4l2 16h4l2 18h4l2 22h5v38H2V82h5l2-22h4l2-18h4l2-16h4l4-14Z" />
      <path className="fill-none stroke-kabut/50" strokeWidth="2" d="M20 26h20M15 42h30M11 60h38M7 82h46" />
      <path className="fill-malam/70" d="M24 120V98q6-9 12 0v22Z" />
    </svg>
  );
}

function Rumput({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 60 30" className={className}>
      <path className="fill-daun" d="M4 30Q4 14 0 6q9 8 10 22 1-18 9-26-2 14-1 26 5-14 15-20-6 10-7 20 9-12 20-13-11 7-13 15Z" />
    </svg>
  );
}

/** `depan` stands before the photo, `belakang` behind it. */
export function IsiPulau({ jenis, letak }: { jenis: Hiasan; letak: "depan" | "belakang" }) {
  const depan = letak === "depan";
  if (jenis === "kebun")
    return depan ? (
      <>
        <Rumput className="absolute bottom-0 left-[4%] w-12" />
        <Rumput className="absolute right-[6%] bottom-0 w-16 -scale-x-100" />
      </>
    ) : (
      <Pinus className="absolute right-0 bottom-0 w-12" />
    );
  if (jenis === "pantai")
    return depan ? (
      <>
        <Kelapa className="absolute bottom-0 left-0 w-16 -scale-x-100" />
        <Rumput className="absolute right-[4%] bottom-0 w-12" />
      </>
    ) : (
      <Kelapa className="absolute right-0 bottom-0 w-24" />
    );
  return depan ? (
    <>
      <Menara className="absolute right-0 bottom-0 w-12" />
      <Rumput className="absolute bottom-0 left-[4%] w-12" />
    </>
  ) : (
    <Menara className="absolute bottom-0 -left-2 w-20" />
  );
}

/** The sea the islands stand in, ending in the next section's own colour. */
export function Laut() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-20 overflow-hidden sm:h-24">
      <svg viewBox="0 0 1600 96" preserveAspectRatio="none" className="absolute -left-[10%] h-full w-[120%] animate-ombak">
        <path className="fill-toska/70" d="M0 18q50-18 100 0t100 0 100 0 100 0 100 0 100 0 100 0 100 0 100 0 100 0 100 0 100 0 100 0 100 0 100 0 100 0v78H0Z" />
      </svg>
      <svg viewBox="0 0 1600 96" preserveAspectRatio="none" className="absolute -left-[10%] h-full w-[120%] animate-ombak [animation-direction:alternate-reverse] [animation-duration:7s]">
        <path className="fill-laut" d="M0 42q40-14 80 0t80 0 80 0 80 0 80 0 80 0 80 0 80 0 80 0 80 0 80 0 80 0 80 0 80 0 80 0 80 0 80 0 80 0 80 0 80 0v54H0Z" />
      </svg>
      <svg viewBox="0 0 1440 40" preserveAspectRatio="none" className="absolute inset-x-0 -bottom-px h-6 w-full sm:h-8">
        <path className="fill-langit-pagi" d="M0 40V18c200 24 380 18 600 4s380-16 540 4 220 14 300-2v16Z" />
      </svg>
    </div>
  );
}
