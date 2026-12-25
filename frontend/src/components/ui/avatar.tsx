import Image from "next/image";

import { cn } from "@/lib/cn";

export type AvatarSize = "kecil" | "sedang" | "besar";

/* Section 3 sets a 14px floor on text, and initials are text. That floor is
   what fixes the box sizes: two letters at 14px need roughly 32px of circle
   before they start clipping. `overlap` shrinks with the box for the same
   reason — a flat -8px ate the first letter at the smallest size. */
const SIZES: Record<
  AvatarSize,
  { box: string; px: number; text: string; overlap: string }
> = {
  kecil: { box: "size-8", px: 32, text: "text-small", overlap: "-space-x-1.5" },
  sedang: { box: "size-10", px: 40, text: "text-base", overlap: "-space-x-2" },
  besar: { box: "size-14", px: 56, text: "text-h3", overlap: "-space-x-3" },
};

/* Fallback backgrounds. All four carry awan or tinta text above 4.5:1:
   awan on rimba 10.67, awan on laut 5.58, awan on daun 4.94, tinta on matahari 10.65. */
const FALLBACK_COLOURS = [
  "bg-rimba text-awan",
  "bg-laut text-awan",
  "bg-daun text-awan",
  "bg-matahari text-tinta",
];

/** First letter of the first two words: "Budi Santoso" becomes "BS". */
function initials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "?";
  return words
    .slice(0, 2)
    .map((w) => [...w][0]?.toUpperCase() ?? "")
    .join("");
}

/** Stable colour per person, so an avatar does not change between renders. */
function colourFor(name: string): string {
  let hash = 0;
  for (const char of name) hash = (hash * 31 + char.codePointAt(0)!) >>> 0;
  return FALLBACK_COLOURS[hash % FALLBACK_COLOURS.length]!;
}

export interface AvatarProps {
  name: string;
  src?: string | null;
  size?: AvatarSize;
  className?: string;
}

export function Avatar({ name, src, size = "sedang", className }: AvatarProps) {
  const { box, px, text } = SIZES[size];

  return (
    <span
      // The name is already next to the avatar in most layouts, so the image
      // itself is decorative; title gives it back on hover.
      title={name}
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full",
        box,
        !src && colourFor(name),
        className,
      )}
    >
      {src ? (
        <Image
          src={src}
          alt={name}
          width={px}
          height={px}
          className="size-full object-cover"
        />
      ) : (
        <span aria-hidden="true" className={cn("font-semibold", text)}>
          {initials(name)}
        </span>
      )}
      <span className="sr-only">{name}</span>
    </span>
  );
}

export interface AvatarGroupProps {
  /** `id` tells two people with the same name apart. */
  people: { id?: string; name: string; src?: string | null }[];
  /** Extra people collapse into a "+N" chip. */
  max?: number;
  size?: AvatarSize;
  className?: string;
}

export function AvatarGroup({
  people,
  max = 4,
  size = "sedang",
  className,
}: AvatarGroupProps) {
  const shown = people.slice(0, max);
  const hidden = people.length - shown.length;
  const { box, text, overlap } = SIZES[size];

  return (
    <div className={cn("flex items-center", overlap, className)}>
      {shown.map((person) => (
        <Avatar
          key={person.id ?? person.name}
          name={person.name}
          src={person.src}
          size={size}
          className="ring-2 ring-awan"
        />
      ))}

      {hidden > 0 ? (
        <span
          className={cn(
            "inline-flex items-center justify-center rounded-full bg-kabut font-semibold text-batu ring-2 ring-awan",
            box,
            text,
          )}
        >
          +{hidden}
        </span>
      ) : null}
    </div>
  );
}
