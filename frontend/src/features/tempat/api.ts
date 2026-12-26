"use client";

import { useMutation, useQuery } from "@tanstack/react-query";

import { kunci, useSegarkan } from "@/features/trip/api";
import {
  apiDelete,
  apiGet,
  apiPatch,
  apiPost,
  type Place,
  type PlaceCreate,
  type PlaceResult,
  type PlaceUpdate,
} from "@/lib/api/client";

export function useTempat(tripId: string) {
  return useQuery({
    queryKey: kunci.tempat(tripId),
    queryFn: ({ signal }) => apiGet<Place[]>(`/trips/${tripId}/places`, { signal }),
  });
}

/** The trip comes with each call: it may not exist yet when this is set up. */
export function useSimpanTempat() {
  const segarkan = useSegarkan();
  return useMutation({
    mutationFn: ({ tripId, isi }: { tripId: string; isi: PlaceCreate }) =>
      apiPost<Place>(`/trips/${tripId}/places`, isi),
    onSuccess: segarkan,
  });
}

export function useUbahTempat(tripId: string) {
  const segarkan = useSegarkan();
  return useMutation({
    mutationFn: ({ id, isi }: { id: string; isi: PlaceUpdate }) =>
      apiPatch<Place>(`/trips/${tripId}/places/${id}`, isi),
    onSuccess: segarkan,
  });
}

export function useHapusTempat(tripId: string) {
  const segarkan = useSegarkan();
  return useMutation({
    mutationFn: (id: string) => apiDelete(`/trips/${tripId}/places/${id}`),
    onSuccess: segarkan,
  });
}

/**
 * Searches beyond our own catalogue. `kata` changes only when the button is
 * pressed: the provider forbids searching on every keystroke. The key stays
 * outside kunci.semua, or saving a result would search all over again.
 */
export function useCariTempat(tripId: string, kata: string) {
  return useQuery({
    queryKey: ["cari-tempat", tripId, kata],
    queryFn: ({ signal }) =>
      apiGet<PlaceResult[]>(`/trips/${tripId}/places/search?q=${encodeURIComponent(kata)}`, { signal }),
    enabled: kata !== "",
    staleTime: Infinity,
    refetchOnWindowFocus: false,
  });
}
