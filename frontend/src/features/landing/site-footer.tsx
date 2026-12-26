import { Mountain } from "lucide-react";

import { footer, nav } from "./content";
import { TombolMulai } from "./tombol-mulai";

const TAUTAN = "flex min-h-11 items-center text-base text-kabut transition-colors duration-150 hover:text-awan";

/**
 * The footer is the ground the camp above stands on, so the page ends in the
 * same scene it ends the day in (docs/DESIGN.md section 6).
 */
export function SiteFooter() {
  return (
    <footer className="relative overflow-hidden bg-tanah px-4 pt-10 sm:px-6 lg:px-20">
      <div className="relative mx-auto flex w-full max-w-6xl flex-col gap-8 sm:flex-row sm:justify-between">
        <div className="flex flex-col gap-2">
          <p className="flex items-center gap-2 font-display text-h3 font-extrabold text-awan">
            <Mountain size={22} strokeWidth={1.75} aria-hidden="true" />
            {nav.brand}
          </p>
          <p className="prosa text-base text-kabut/80">{footer.tagline}</p>
          <p className="mt-2 text-small text-kabut/80">{footer.hakCipta}</p>
        </div>

        <div className="flex flex-wrap gap-x-16 gap-y-8">
          {footer.kolom.map((kolom) => (
            <nav key={kolom.judul} aria-label={kolom.judul} className="flex flex-col">
              <p className="mb-1 text-small font-semibold text-tunas">{kolom.judul}</p>
              {kolom.tautan.map((tautan) =>
                tautan.href === "/masuk" ? (
                  <TombolMulai key={tautan.href} label={tautan.label} className={TAUTAN} />
                ) : (
                  <a key={tautan.href} href={tautan.href} className={TAUTAN}>
                    {tautan.label}
                  </a>
                ),
              )}
            </nav>
          ))}
        </div>
      </div>

      {/* The name once more, sunk into the ground. */}
      <p
        aria-hidden="true"
        className="relative mx-auto mt-6 -mb-[0.24em] w-full max-w-6xl text-center font-display text-[clamp(4.5rem,21vw,19rem)] leading-none font-extrabold tracking-tight text-rimba select-none"
      >
        {nav.brand}
      </p>
    </footer>
  );
}
