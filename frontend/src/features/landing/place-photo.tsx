import Image from "next/image";

import { cn } from "@/lib/cn";

/**
 * A place photo, or the stand-in for one that has not been licensed yet.
 *
 * docs/DESIGN.md section 7 only allows photos that are recorded in
 * docs/CREDITS.md with their real location, so this component treats a missing
 * `src` as the normal case rather than an error: it draws a plain gradient and
 * says nothing about where the picture was taken. A wrong place name under a
 * stock photo is exactly what section 6 forbids.
 *
 * The box keeps its aspect ratio whether or not a file is there, so swapping a
 * gradient for a real photo cannot shift the layout (section 6: CLS under 0.1).
 */
export interface PlacePhotoProps {
  /** Path under /public, e.g. "/foto/kawah-putih.jpg". Omit until licensed. */
  src?: string;
  /** What is in the picture. Required with `src`, unused without it. */
  alt?: string;
  /** Width this image occupies at each breakpoint, for the srcset. */
  sizes?: string;
  /** True only for the one image above the fold. */
  priority?: boolean;
  className?: string;
}

export function PlacePhoto({
  src,
  alt,
  sizes = "(min-width: 640px) 33vw, 78vw",
  priority = false,
  className,
}: PlacePhotoProps) {
  return (
    <div
      className={cn(
        "relative aspect-[3/2] w-full overflow-hidden",
        // Also the colour behind a photo while it decodes, so there is never a
        // white flash on a dark card.
        "bg-[linear-gradient(135deg,var(--color-rimba),var(--color-laut))]",
        className,
      )}
      // No photo yet means nothing here is content, so keep it out of the tree.
      aria-hidden={src ? undefined : "true"}
    >
      {src ? (
        <Image
          src={src}
          alt={alt ?? ""}
          fill
          sizes={sizes}
          priority={priority}
          // Everything below the fold waits its turn (section 6).
          loading={priority ? undefined : "lazy"}
          className="object-cover"
        />
      ) : null}
    </div>
  );
}
