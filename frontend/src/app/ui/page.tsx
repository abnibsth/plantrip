import type { Metadata } from "next";

import { Gallery } from "./gallery";

export const metadata: Metadata = {
  title: "Komponen dasar",
  description: "Galeri token warna, tipografi, dan komponen dasar PlanTrip.",
  robots: { index: false, follow: false },
};

export default function UiPage() {
  return <Gallery />;
}
