import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";

import { ToastProvider } from "@/components/ui";
import { AppHeader } from "@/features/session/app-header";
import { Memuat, SessionProvider } from "@/features/session/session";

// Trips are private (docs/PRD.md section 6).
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

/**
 * The shell every signed-in page sits in. SessionProvider resolves /me once
 * here rather than in each page, so the header and the page below it can never
 * disagree about who is signed in.
 *
 * ToastProvider lives here and not in the root layout: the landing page raises
 * no toasts, and putting it there shipped the toast runtime in every route's
 * shared chunk.
 *
 * The props are typed by hand rather than with LayoutProps. A route group is
 * invisible in the URL, so `(app)` collapses to "/", which the root layout
 * already owns -- Next therefore never generates a route name for this layout.
 */
export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <ToastProvider>
      {/* SessionProvider reads the pathname, which on /trips/[tripId] is only
          known once there is a request. */}
      <Suspense fallback={<Memuat />}>
        <SessionProvider>
          <AppHeader />
          {children}
        </SessionProvider>
      </Suspense>
    </ToastProvider>
  );
}
