import type { Metadata } from "next";

import { DaftarTrip } from "@/features/trip/daftar-trip";

export const metadata: Metadata = { title: "Trip saya" };

export default function TripsPage() {
  return <DaftarTrip />;
}
