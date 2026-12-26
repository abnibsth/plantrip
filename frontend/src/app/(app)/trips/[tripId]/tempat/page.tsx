import type { Metadata } from "next";

import { TempatTrip } from "@/features/tempat/tempat-trip";

export const metadata: Metadata = { title: "Tempat" };

export default function TempatPage() {
  return <TempatTrip />;
}
