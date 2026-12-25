import type { ButtonHTMLAttributes, ReactNode } from "react";

import { cn } from "@/lib/cn";

export type ButtonVariant = "utama" | "kedua" | "halus" | "bahaya";
export type ButtonSize = "sedang" | "besar";

/* docs/DESIGN.md section 2: tunas always carries tinta text, because white on
   tunas is only 1.69:1. Bright green is for the single most important action on a
   screen, so `utama` is deliberately the variant you reach for least often. */
const VARIANTS: Record<ButtonVariant, string> = {
  utama: "bg-tunas text-tinta hover:brightness-95 active:brightness-90",
  kedua: "bg-rimba text-awan hover:bg-rimba/90 active:bg-rimba/95",
  halus:
    "bg-transparent text-tinta border border-batu/30 hover:bg-tinta/5 active:bg-tinta/10",
  bahaya: "bg-bahaya text-awan hover:bg-bahaya/90 active:bg-bahaya/95",
};

/* Section 4: touch targets are at least 44x44px, so even `sedang` is 44px tall. */
const SIZES: Record<ButtonSize, string> = {
  sedang: "min-h-11 px-5 text-base",
  besar: "min-h-14 px-7 text-base",
};

/**
 * The classes behind a button, so a link that has to look like one can wear
 * them too. An anchor is the right element whenever the action is a navigation
 * -- middle-click, open in a new tab, and the browser's own status bar all stop
 * working if a button is scripted to navigate instead.
 */
export function buttonClass({
  variant = "kedua",
  size = "sedang",
  className,
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
} = {}): string {
  return cn(
    "inline-flex items-center justify-center gap-2 rounded-button font-sans font-semibold",
    // Section 5: UI responses are 150-200ms, transform and opacity only.
    "transition-[filter,background-color,opacity] duration-150",
    "disabled:cursor-not-allowed disabled:opacity-50",
    "aria-disabled:cursor-not-allowed aria-disabled:opacity-70",
    VARIANTS[variant],
    SIZES[size],
    className,
  );
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Shows a spinner and blocks input. Keeps its width so nothing shifts. */
  loading?: boolean;
  /** Lucide icon, 1.75px stroke per section 4. */
  icon?: ReactNode;
  children?: ReactNode;
}

export function Button({
  variant = "kedua",
  size = "sedang",
  loading = false,
  icon,
  className,
  children,
  disabled,
  type = "button",
  // onClick must be pulled out here. Left in `props`, the spread below would
  // put the original handler back and the loading guard would do nothing.
  onClick,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      // A loading button stays focusable so a screen reader does not lose it,
      // but aria-disabled plus the click guard keeps it inert.
      aria-disabled={disabled || loading || undefined}
      aria-busy={loading || undefined}
      disabled={disabled}
      onClick={loading ? undefined : onClick}
      className={buttonClass({ variant, size, className })}
      {...props}
    >
      {loading ? <Spinner /> : icon}
      {children}
    </button>
  );
}

function Spinner() {
  return (
    <svg
      className="size-4 animate-spin"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
    >
      <circle
        cx="8"
        cy="8"
        r="6.5"
        stroke="currentColor"
        strokeOpacity="0.25"
        strokeWidth="1.75"
      />
      <path
        d="M14.5 8A6.5 6.5 0 0 0 8 1.5"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
    </svg>
  );
}
