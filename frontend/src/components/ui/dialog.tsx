"use client";

import { X } from "lucide-react";
import type { ReactNode } from "react";
import { useCallback, useEffect, useId, useRef } from "react";

import { cn } from "@/lib/cn";

export interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  /** Shown under the title and wired to aria-describedby. */
  description?: string;
  /** Buttons. The confirming action goes last, nearest the thumb. */
  footer?: ReactNode;
  children?: ReactNode;
  className?: string;
}

/**
 * Modal dialog built on the native <dialog> element.
 *
 * showModal() gives focus trapping, Escape to close, inert background content,
 * and top-layer stacking from the browser, so there is no focus-management
 * code here to get wrong and no extra dependency to ship.
 */
export function Dialog({
  open,
  onClose,
  title,
  description,
  footer,
  children,
  className,
}: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    // showModal() throws if the dialog is already open, and close() on an
    // already-closed dialog fires a stray cancel event, so guard both.
    if (open && !el.open) {
      el.showModal();
    } else if (!open && el.open) {
      el.close();
    }
    // Next.js keeps the page we came from alive but hidden. A modal left open
    // there would make the new page impossible to click.
    return () => {
      if (el.open) el.close();
    };
  }, [open]);

  // Escape fires `cancel`; tell the parent so its state matches reality.
  const handleCancel = useCallback(
    (event: React.SyntheticEvent<HTMLDialogElement>) => {
      event.preventDefault();
      onClose();
    },
    [onClose],
  );

  // Clicking the backdrop lands on the <dialog> itself, never on its contents.
  const handleBackdropClick = useCallback(
    (event: React.MouseEvent<HTMLDialogElement>) => {
      if (event.target === ref.current) onClose();
    },
    [onClose],
  );

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      onCancel={handleCancel}
      onClick={handleBackdropClick}
      className={cn(
        "m-auto w-[calc(100vw-2rem)] max-w-lg rounded-card bg-awan p-0 text-tinta",
        "backdrop:bg-malam/50 open:animate-dialog-in",
        className,
      )}
    >
      <div className="flex items-start gap-4 p-6 pb-0">
        <div className="flex flex-1 flex-col gap-1">
          <h2 id={titleId} className="text-h3 font-bold text-tinta">
            {title}
          </h2>
          {description ? (
            <p id={descriptionId} className="prosa text-base text-batu">
              {description}
            </p>
          ) : null}
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup"
          // 44x44 touch target per section 4, pulled into the padding so it
          // still looks aligned with the title.
          className="-m-2.5 inline-flex size-11 shrink-0 items-center justify-center rounded-button text-batu transition-colors duration-150 hover:bg-tinta/5 hover:text-tinta"
        >
          <X size={20} strokeWidth={1.75} aria-hidden="true" />
        </button>
      </div>

      {children ? <div className="p-6">{children}</div> : <div className="h-6" />}

      {footer ? (
        <div className="flex flex-wrap items-center justify-end gap-3 px-6 pb-6">
          {footer}
        </div>
      ) : null}
    </dialog>
  );
}
