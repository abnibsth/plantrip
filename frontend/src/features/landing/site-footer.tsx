import { Mountain } from "lucide-react";

import { footer, nav } from "./content";

/**
 * The footer carries on from the Penutup section's night sky rather than
 * starting a new block, so the page ends in the same scene it ends the day in
 * (docs/DESIGN.md section 6).
 */
export function SiteFooter() {
  return (
    <footer className="relative bg-malam px-4 pt-10 pb-12 sm:px-6">
      {/* Star field. Fixed positions, so it is identical on server and client
          and cannot shift the layout. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <svg viewBox="0 0 1440 220" preserveAspectRatio="xMidYMin slice" className="size-full">
          {[
            [120, 34], [260, 72], [398, 28], [540, 58], [690, 24],
            [820, 66], [960, 36], [1098, 70], [1244, 30], [1372, 62],
          ].map(([cx, cy]) => (
            <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="1.5" fill="var(--color-kabut)" opacity="0.35" />
          ))}
        </svg>
      </div>

      <div className="relative mx-auto flex w-full max-w-6xl flex-col gap-8 border-t border-kabut/15 pt-10 sm:flex-row sm:justify-between">
        <div className="flex flex-col gap-2">
          <p className="flex items-center gap-2 font-display text-h3 font-extrabold text-awan">
            <Mountain size={22} strokeWidth={1.75} aria-hidden="true" />
            {nav.brand}
          </p>
          <p className="prosa text-base text-kabut/80">{footer.tagline}</p>
        </div>

        {footer.kolom.map((kolom) => (
          <nav key={kolom.judul} aria-label={kolom.judul} className="flex flex-col gap-3">
            <p className="text-small font-semibold tracking-wide text-kabut/60">
              {kolom.judul}
            </p>
            {kolom.tautan.map((tautan) => (
              <a
                key={tautan.href}
                href={tautan.href}
                className="text-base text-kabut transition-colors duration-150 hover:text-awan"
              >
                {tautan.label}
              </a>
            ))}
          </nav>
        ))}
      </div>

      <p className="relative mx-auto mt-10 w-full max-w-6xl text-small text-kabut/60">
        {footer.hakCipta}
      </p>
    </footer>
  );
}
