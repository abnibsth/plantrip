import type { Metadata } from "next";

import { Pengaturan } from "@/features/trip/pengaturan";

export const metadata: Metadata = { title: "Pengaturan trip" };

export default function PengaturanPage() {
  return <Pengaturan />;
}
