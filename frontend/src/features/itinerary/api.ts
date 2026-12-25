"use client";

import { useMutation, useQuery } from "@tanstack/react-query";

import { kunci, useSegarkan } from "@/features/trip/api";
import {
  apiDelete,
  apiGet,
  apiPatch,
  apiPost,
  type ItineraryItem,
  type ItineraryItemCreate,
  type ItineraryItemUpdate,
} from "@/lib/api/client";

export function useItinerary(tripId: string) {
  return useQuery({
    queryKey: kunci.itinerary(tripId),
    queryFn: ({ signal }) => apiGet<ItineraryItem[]>(`/trips/${tripId}/itinerary`, { signal }),
  });
}

/** Creates an item, or updates the one named by `id`. */
export function useSimpanItem(tripId: string) {
  // The trip too, not just the list: its totals count these items.
  const segarkan = useSegarkan();
  return useMutation({
    mutationFn: ({ id, isi }: { id?: string; isi: ItineraryItemCreate & { version?: number } }) =>
      id
        ? apiPatch<ItineraryItem>(`/trips/${tripId}/itinerary/${id}`, isi as ItineraryItemUpdate)
        : apiPost<ItineraryItem>(`/trips/${tripId}/itinerary`, isi),
    onSuccess: segarkan,
  });
}

export function useHapusItem(tripId: string) {
  const segarkan = useSegarkan();
  return useMutation({
    mutationFn: (id: string) => apiDelete(`/trips/${tripId}/itinerary/${id}`),
    onSuccess: segarkan,
  });
}
