"use client";

import { QueryCache, QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";

import { ApiProblem } from "./api/client";

function makeClient(): QueryClient {
  return new QueryClient({
    queryCache: new QueryCache({
      onError(error) {
        // The session ran out while the page was open.
        if (error instanceof ApiProblem && error.needsLogin) {
          const next = encodeURIComponent(window.location.pathname);
          // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- drops the stale cache too
          window.location.assign(`/masuk?next=${next}`);
        }
      },
    }),
    defaultOptions: {
      queries: {
        // Until changes are broadcast (phase 3), coming back to the tab is what
        // brings in other people's edits, so data goes stale quickly.
        staleTime: 10_000,
        // Only a request that never arrived is worth repeating. A 403 or 404
        // would just say the same thing again, later.
        retry: (count, error) =>
          count < 1 && error instanceof ApiProblem && error.code === "jaringan",
      },
    },
  });
}

/** Holds server data for the signed-in part of the site. */
export function QueryProvider({ children }: { children: ReactNode }) {
  const [client] = useState(makeClient);
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}
