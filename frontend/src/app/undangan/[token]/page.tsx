import type { Metadata } from "next";
import { Suspense } from "react";

import { Undangan } from "@/features/trip/undangan";

export const metadata: Metadata = {
  title: "Undangan trip",
  robots: { index: false, follow: false },
  // The address is the invitation. It must not travel to other sites.
  referrer: "same-origin",
};

export default function UndanganPage() {
  return (
    // The token is only known once there is a request.
    <Suspense>
      <Undangan />
    </Suspense>
  );
}
