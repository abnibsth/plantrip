import type { Metadata } from "next";

import { Itinerary } from "@/features/itinerary/itinerary";

export const metadata: Metadata = { title: "Itinerary" };

export default function ItineraryPage() {
  return <Itinerary />;
}
