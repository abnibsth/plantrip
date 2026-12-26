"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  apiDelete,
  apiGet,
  apiPatch,
  apiPost,
  type Invite,
  type InviteCreated,
  type InvitePreview,
  type InviteRole,
  type Trip,
  type TripCreate,
  type TripUpdate,
} from "@/lib/api/client";

/** Everything about trips sits under one prefix, so one call refreshes it all. */
export const kunci = {
  semua: ["trips"] as const,
  trip: (id: string) => ["trips", id] as const,
  undangan: (id: string) => ["trips", id, "invites"] as const,
  itinerary: (id: string) => ["trips", id, "itinerary"] as const,
  tempat: (id: string) => ["trips", id, "places"] as const,
};

export function useTrips() {
  return useQuery({
    queryKey: kunci.semua,
    queryFn: ({ signal }) => apiGet<Trip[]>("/trips", { signal }),
  });
}

export function useTrip(id: string) {
  return useQuery({
    queryKey: kunci.trip(id),
    queryFn: ({ signal }) => apiGet<Trip>(`/trips/${id}`, { signal }),
  });
}

/** Refetches trip data on screen. Awaited, so a form closes on fresh data. */
export function useSegarkan() {
  const client = useQueryClient();
  return () => client.invalidateQueries({ queryKey: kunci.semua });
}

export function useBuatTrip() {
  const segarkan = useSegarkan();
  return useMutation({
    mutationFn: (isi: TripCreate) => apiPost<Trip>("/trips", isi),
    onSuccess: segarkan,
  });
}

export function useUbahTrip(id: string) {
  const segarkan = useSegarkan();
  return useMutation({
    mutationFn: (isi: TripUpdate) => apiPatch<Trip>(`/trips/${id}`, isi),
    onSuccess: segarkan,
  });
}

export function useHapusTrip(id: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: () => apiDelete(`/trips/${id}`),
    // Only the list: refetching the trip itself would flash a 404 on the page
    // that is still open while the browser moves away.
    onSuccess: () => client.invalidateQueries({ queryKey: kunci.semua, exact: true }),
  });
}

export function useUndangan(id: string, aktif: boolean) {
  return useQuery({
    queryKey: kunci.undangan(id),
    queryFn: ({ signal }) => apiGet<Invite[]>(`/trips/${id}/invites`, { signal }),
    enabled: aktif,
  });
}

export function useBuatUndangan(id: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (role: InviteRole) => apiPost<InviteCreated>(`/trips/${id}/invites`, { role }),
    onSuccess: () => client.invalidateQueries({ queryKey: kunci.undangan(id) }),
  });
}

export function useCabutUndangan(id: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (inviteId: string) => apiDelete(`/trips/${id}/invites/${inviteId}`),
    onSettled: () => client.invalidateQueries({ queryKey: kunci.undangan(id) }),
  });
}

export function useUbahPeran(id: string) {
  const segarkan = useSegarkan();
  return useMutation({
    mutationFn: ({ userId, role }: { userId: string; role: InviteRole }) =>
      apiPatch<Trip>(`/trips/${id}/members/${userId}`, { role }),
    onSettled: segarkan,
  });
}

export function useKeluarkan(id: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ userId }: { userId: string; diriSendiri: boolean }) =>
      apiDelete(`/trips/${id}/members/${userId}`),
    onSuccess: (_, { diriSendiri }) =>
      // Someone who just left cannot read the trip any more.
      client.invalidateQueries({ queryKey: kunci.semua, exact: diriSendiri }),
  });
}

export function usePindahOwner(id: string) {
  const segarkan = useSegarkan();
  return useMutation({
    mutationFn: (userId: string) => apiPost<Trip>(`/trips/${id}/transfer`, { user_id: userId }),
    onSettled: segarkan,
  });
}

export function lihatUndangan(token: string, signal?: AbortSignal): Promise<InvitePreview> {
  return apiPost<InvitePreview>("/invites/preview", { token }, { signal });
}

export function gabungTrip(token: string): Promise<Trip> {
  return apiPost<Trip>("/invites/accept", { token });
}
