"use client";

import { useSyncExternalStore } from "react";

/**
 * Remembers that this browser was signed in, so the landing page can offer the
 * way back instead of the way in. The session cookie is HttpOnly and asking the
 * API would cost every visitor a request.
 *
 * Only a hint for a label, never a check: when it is stale, /beranda finds out
 * and sends the person to sign in.
 */
const KUNCI = "plantrip-masuk";

export function tandaiMasuk(masuk: boolean) {
  try {
    if (masuk) localStorage.setItem(KUNCI, "1");
    else localStorage.removeItem(KUNCI);
  } catch {
    // Storage is blocked: the landing page just keeps saying "Masuk".
  }
}

function baca(): boolean {
  try {
    return localStorage.getItem(KUNCI) !== null;
  } catch {
    return false;
  }
}

function langganan(beriTahu: () => void) {
  window.addEventListener("storage", beriTahu);
  return () => window.removeEventListener("storage", beriTahu);
}

export function usePernahMasuk(): boolean {
  return useSyncExternalStore(langganan, baca, () => false);
}
