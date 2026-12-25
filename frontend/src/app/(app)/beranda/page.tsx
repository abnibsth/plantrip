import type { Metadata } from "next";

import { Beranda } from "@/features/beranda/beranda";

export const metadata: Metadata = { title: "Beranda" };

export default function BerandaPage() {
  return <Beranda />;
}
