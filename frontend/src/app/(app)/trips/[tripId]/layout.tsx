import type { ReactNode } from "react";

import { RuangTrip } from "@/features/trip/ruang";

export default function TripLayout({ children }: { children: ReactNode }) {
  return <RuangTrip>{children}</RuangTrip>;
}
