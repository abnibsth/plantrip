import type { Metadata } from "next";

import { Ringkasan } from "@/features/trip/ringkasan";

export const metadata: Metadata = { title: "Ringkasan trip" };

export default function RingkasanPage() {
  return <Ringkasan />;
}
