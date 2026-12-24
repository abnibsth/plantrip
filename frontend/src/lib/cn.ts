import { type ClassValue, clsx } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

/**
 * tailwind-merge only knows Tailwind's stock scales. Our type scale and radii
 * come from docs/DESIGN.md, so it has to be told about them.
 *
 * This is not cosmetic. `text-*` is ambiguous between a font size and a text
 * colour, and an unknown value falls through to the colour group. That made
 * `cn("text-h2", "text-tinta")` resolve as two competing colours and drop
 * `text-h2` entirely, so every section heading on the landing page rendered at
 * the inherited 16px instead of its own size. Same trap for text-hero, text-h1,
 * text-h3 and text-small.
 */
const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      "font-size": [{ text: ["hero", "h1", "h2", "h3", "small"] }],
      rounded: [{ rounded: ["input", "button", "card"] }],
    },
  },
});

/**
 * Joins class names and lets a caller's class win over the component's own.
 * Without the merge step, `<Button className="bg-rimba">` would emit two
 * competing background classes and the winner would depend on CSS order.
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
