// Client because useId generates the label/error ids that tie the field
// together for screen readers, and form fields are interactive by nature.
"use client";

import type {
  InputHTMLAttributes,
  ReactNode,
  Ref,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from "react";
import { useId } from "react";

import { cn } from "@/lib/cn";

const FIELD_BASE = cn(
  "w-full rounded-input bg-awan px-3 py-2.5 text-base text-tinta",
  "min-h-11 border border-batu/30 placeholder:text-batu/70",
  "transition-colors duration-150",
  "hover:border-batu/50",
  "disabled:cursor-not-allowed disabled:bg-kabut disabled:text-batu",
);

const FIELD_INVALID = "border-bahaya hover:border-bahaya";

interface FieldShellProps {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  required?: boolean;
  children: ReactNode;
}

/** Label, hint, and error wrapper shared by every field type. */
function FieldShell({
  id,
  label,
  hint,
  error,
  required,
  children,
}: FieldShellProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-small font-semibold text-tinta">
        {label}
        {required ? (
          <span className="ml-1 text-bahaya" aria-hidden="true">
            *
          </span>
        ) : null}
      </label>

      {hint ? (
        <p id={`${id}-hint`} className="text-small text-batu">
          {hint}
        </p>
      ) : null}

      {children}

      {/* role="alert" so the message is announced when it appears, not only
          when the field is focused. */}
      {error ? (
        <p id={`${id}-error`} role="alert" className="text-small text-bahaya">
          {error}
        </p>
      ) : null}
    </div>
  );
}

function describedBy(id: string, hint?: string, error?: string) {
  const ids = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean);
  return ids.length > 0 ? ids.join(" ") : undefined;
}

export interface InputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "id"> {
  ref?: Ref<HTMLInputElement>;
  label: string;
  hint?: string;
  error?: string;
  /** Right-aligns and tabular-aligns the value, for rupiah amounts. */
  uang?: boolean;
}

export function Input({
  label,
  hint,
  error,
  uang = false,
  className,
  required,
  ...props
}: InputProps) {
  const id = useId();

  return (
    <FieldShell
      id={id}
      label={label}
      hint={hint}
      error={error}
      required={required}
    >
      <input
        id={id}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, hint, error)}
        className={cn(
          FIELD_BASE,
          error && FIELD_INVALID,
          uang && "text-right tabular",
          className,
        )}
        {...props}
      />
    </FieldShell>
  );
}

export interface TextareaProps
  extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "id"> {
  ref?: Ref<HTMLTextAreaElement>;
  label: string;
  hint?: string;
  error?: string;
}

export function Textarea({
  label,
  hint,
  error,
  className,
  required,
  rows = 4,
  ...props
}: TextareaProps) {
  const id = useId();

  return (
    <FieldShell
      id={id}
      label={label}
      hint={hint}
      error={error}
      required={required}
    >
      <textarea
        id={id}
        rows={rows}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, hint, error)}
        className={cn(FIELD_BASE, error && FIELD_INVALID, "resize-y", className)}
        {...props}
      />
    </FieldShell>
  );
}

export interface SelectProps
  extends Omit<SelectHTMLAttributes<HTMLSelectElement>, "id"> {
  ref?: Ref<HTMLSelectElement>;
  label: string;
  hint?: string;
  error?: string;
}

/** The browser's own select: on a phone nothing custom beats its picker. */
export function Select({
  label,
  hint,
  error,
  className,
  required,
  children,
  ...props
}: SelectProps) {
  const id = useId();

  return (
    <FieldShell
      id={id}
      label={label}
      hint={hint}
      error={error}
      required={required}
    >
      <select
        id={id}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, hint, error)}
        className={cn(FIELD_BASE, error && FIELD_INVALID, className)}
        {...props}
      >
        {children}
      </select>
    </FieldShell>
  );
}
