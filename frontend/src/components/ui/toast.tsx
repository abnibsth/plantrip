"use client";

import { CircleAlert, CircleCheck, Info, X } from "lucide-react";
import type { ReactNode } from "react";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { cn } from "@/lib/cn";

export type ToastKind = "sukses" | "error" | "info";

export interface Toast {
  id: string;
  kind: ToastKind;
  message: string;
}

interface ToastContextValue {
  /** Shows a toast and returns its id. */
  show: (message: string, kind?: ToastKind) => string;
  dismiss: (id: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

/** How long a toast stays before it clears itself. Errors stay put. */
const AUTO_DISMISS_MS = 5000;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const timers = useRef(new Map<string, ReturnType<typeof setTimeout>>());

  const dismiss = useCallback((id: string) => {
    const timer = timers.current.get(id);
    if (timer) {
      clearTimeout(timer);
      timers.current.delete(id);
    }
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const show = useCallback(
    (message: string, kind: ToastKind = "info") => {
      const id = crypto.randomUUID();
      setToasts((current) => [...current, { id, kind, message }]);

      // Errors need an explicit dismiss: a message about money or a failed
      // save must not disappear before it has been read.
      if (kind !== "error") {
        timers.current.set(
          id,
          setTimeout(() => dismiss(id), AUTO_DISMISS_MS),
        );
      }
      return id;
    },
    [dismiss],
  );

  // Clear pending timers if the provider unmounts mid-countdown.
  useEffect(() => {
    const pending = timers.current;
    return () => {
      for (const timer of pending.values()) clearTimeout(timer);
      pending.clear();
    };
  }, []);

  const value = useMemo(() => ({ show, dismiss }), [show, dismiss]);

  return (
    <ToastContext value={value}>
      {children}
      <ToastViewport toasts={toasts} onDismiss={dismiss} />
    </ToastContext>
  );
}

export function useToast(): ToastContextValue {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast harus dipakai di dalam <ToastProvider>.");
  }
  return context;
}

const KIND_STYLES: Record<ToastKind, { box: string; Icon: typeof Info }> = {
  // awan on daun 4.94, awan on bahaya 6.00, awan on malam 16.80 — all AA.
  sukses: { box: "bg-daun text-awan", Icon: CircleCheck },
  error: { box: "bg-bahaya text-awan", Icon: CircleAlert },
  info: { box: "bg-malam text-awan", Icon: Info },
};

function ToastViewport({
  toasts,
  onDismiss,
}: {
  toasts: Toast[];
  onDismiss: (id: string) => void;
}) {
  return (
    <>
      {/* Two regions: polite for ordinary messages, assertive for errors.
          Both stay mounted so a screen reader picks up later insertions. */}
      <div
        aria-live="polite"
        aria-atomic="false"
        // Below 1024px a trip has a bar along the bottom, so stay above it.
        className="pointer-events-none fixed inset-x-4 bottom-20 z-50 flex flex-col items-center gap-2 sm:inset-x-auto sm:right-6 sm:items-end lg:bottom-6"
      >
        {toasts
          .filter((toast) => toast.kind !== "error")
          .map((toast) => (
            <ToastItem key={toast.id} toast={toast} onDismiss={onDismiss} />
          ))}
      </div>

      <div
        aria-live="assertive"
        aria-atomic="false"
        className="pointer-events-none fixed inset-x-4 top-4 z-50 flex flex-col items-center gap-2 sm:inset-x-auto sm:top-6 sm:right-6 sm:items-end"
      >
        {toasts
          .filter((toast) => toast.kind === "error")
          .map((toast) => (
            <ToastItem key={toast.id} toast={toast} onDismiss={onDismiss} />
          ))}
      </div>
    </>
  );
}

function ToastItem({
  toast,
  onDismiss,
}: {
  toast: Toast;
  onDismiss: (id: string) => void;
}) {
  const { box, Icon } = KIND_STYLES[toast.kind];

  return (
    <div
      className={cn(
        "pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-button px-4 py-3",
        "animate-toast-in shadow-[0_8px_24px_-8px_rgb(11_32_39_/_0.35)]",
        box,
      )}
    >
      {/* Section 2: never rely on colour alone, so each kind carries an icon. */}
      <Icon
        size={20}
        strokeWidth={1.75}
        aria-hidden="true"
        className="mt-0.5 shrink-0"
      />
      <p className="flex-1 text-small leading-5">{toast.message}</p>
      <button
        type="button"
        onClick={() => onDismiss(toast.id)}
        aria-label="Tutup notifikasi"
        className="-m-1.5 inline-flex size-8 shrink-0 items-center justify-center rounded-md opacity-80 transition-opacity duration-150 hover:opacity-100"
      >
        <X size={16} strokeWidth={1.75} aria-hidden="true" />
      </button>
    </div>
  );
}
