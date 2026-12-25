import type { PointerEvent } from "react";

/**
 * Turns whatever is inside toward the mouse, through --miring-x and --miring-y
 * (globals.css). Touch has the swipe instead.
 */
export function miringkan(e: PointerEvent<HTMLElement>) {
  if (e.pointerType !== "mouse") return;
  const el = e.currentTarget;
  const r = el.getBoundingClientRect();
  el.style.setProperty("--miring-x", String((e.clientX - r.left) / r.width - 0.5));
  el.style.setProperty("--miring-y", String(Math.min(1, (e.clientY - r.top) / r.width) - 0.5));
}

export function tegakkan(e: PointerEvent<HTMLElement>) {
  e.currentTarget.style.removeProperty("--miring-x");
  e.currentTarget.style.removeProperty("--miring-y");
}
