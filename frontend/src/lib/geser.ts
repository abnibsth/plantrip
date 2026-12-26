/** Brings something into view, gliding unless the visitor asked for less motion. */
export function geserKe(el: Element | null | undefined, block: ScrollLogicalPosition) {
  const diam = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  el?.scrollIntoView({ block, behavior: diam ? "auto" : "smooth" });
}
