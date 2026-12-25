import { type CSSProperties, Fragment, type ReactNode } from "react";

import { cn } from "@/lib/cn";

export interface SectionProps {
  id: string;
  /** Clock label, e.g. "08.00". */
  jam: string;
  judul: string;
  isi?: string;
  /** The visual half. Task 1.2 replaces these with the live demos. */
  children?: ReactNode;
  /** Lets the visual run to both edges of the screen. */
  penuh?: boolean;
  /** Dark sections flip the text colours. */
  gelap?: boolean;
  /** Scenery behind the content. Must stay clear of the heading and copy. */
  latar?: ReactNode;
  className?: string;
}

/**
 * One timed section of the landing page.
 *
 * The clock is rendered inline here. On screens from 1024px up the timeline
 * rail shows it instead, so this copy hides itself at that width
 * (docs/DESIGN.md section 6). The rail itself arrives in task 1.2.
 */
export function Section({
  id,
  jam,
  judul,
  isi,
  children,
  penuh = false,
  gelap = false,
  latar,
  className,
}: SectionProps) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-judul`}
      // lg:px-20 keeps the content clear of the timeline rail.
      // scroll-mt clears the fixed 64px header when a nav link jumps here.
      className={cn("bagian relative isolate scroll-mt-20 px-4 py-20 sm:px-6 sm:py-28 lg:px-20", className)}
    >
      {latar}
      <div className="mx-auto w-full max-w-6xl">
        <p
          className={cn(
            "tabular text-small font-semibold tracking-[0.2em] lg:hidden",
            gelap ? "text-tunas" : "text-rimba",
          )}
        >
          {jam}
        </p>

        <h2
          id={`${id}-judul`}
          className={cn(
            "text-h2 mt-3 max-w-[20ch] text-balance",
            gelap ? "text-awan" : "text-tinta",
          )}
        >
          {/* Word by word, so each can swing up as the heading scrolls in. */}
          {judul.split(" ").map((kata, i) => (
            <Fragment key={i}>
              {i ? " " : null}
              <span className="kata" style={{ "--i": i } as CSSProperties}>
                {kata}
              </span>
            </Fragment>
          ))}
        </h2>

        {isi ? (
          <p
            className={cn(
              "prosa mt-4 text-base",
              gelap ? "text-kabut" : "text-batu",
            )}
          >
            {isi}
          </p>
        ) : null}

        {children && !penuh ? <div className="masuk-3d mt-10">{children}</div> : null}
      </div>
      {children && penuh ? <div className="mt-10">{children}</div> : null}
    </section>
  );
}
