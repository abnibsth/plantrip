import type { Metadata } from "next";

import { Anggota } from "@/features/trip/anggota";

export const metadata: Metadata = { title: "Anggota" };

export default function AnggotaPage() {
  return <Anggota />;
}
