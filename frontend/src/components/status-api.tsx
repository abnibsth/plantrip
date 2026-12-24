"use client";

import { CircleAlert, CircleCheck, Loader } from "lucide-react";
import { useEffect, useState } from "react";

import type { components } from "@/lib/api/schema.gen";

// The response type comes from backend/openapi.yaml via `make gen`. If the
// contract changes and this component is not updated, the typecheck fails.
type Health = components["schemas"]["Health"];

type State =
  | { status: "memuat" }
  | { status: "hidup"; health: Health }
  | { status: "mati"; reason: string };

/**
 * Calls the Go API from the browser through the Next.js /api/* rewrite.
 * This is what proves web and API share one origin, which is what lets the
 * session cookie stay simple. See docs/ARCHITECTURE.md section 5.
 */
export function StatusApi() {
  const [state, setState] = useState<State>({ status: "memuat" });

  useEffect(() => {
    const controller = new AbortController();

    fetch("/api/v1/health", { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return (await response.json()) as Health;
      })
      .then((health) => setState({ status: "hidup", health }))
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setState({
          status: "mati",
          reason: error instanceof Error ? error.message : "Nggak kebaca",
        });
      });

    return () => controller.abort();
  }, []);

  if (state.status === "memuat") {
    return (
      <p className="flex items-center gap-2 text-base text-batu">
        <Loader size={18} strokeWidth={1.75} className="animate-spin" aria-hidden="true" />
        Ngecek API…
      </p>
    );
  }

  if (state.status === "mati") {
    return (
      <p className="flex items-center gap-2 text-base text-bahaya">
        <CircleAlert size={18} strokeWidth={1.75} aria-hidden="true" />
        API nggak kejangkau ({state.reason}). Jalanin <code>make dev</code>, ya.
      </p>
    );
  }

  return (
    <p className="flex items-center gap-2 text-base text-daun">
      <CircleCheck size={18} strokeWidth={1.75} aria-hidden="true" />
      API hidup · env <strong className="font-semibold">{state.health.env}</strong>
    </p>
  );
}
