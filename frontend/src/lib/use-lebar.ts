import { useSyncExternalStore } from "react";

/** Tailwind's xl: from here on a list and a map fit side by side. */
const LEBAR = "(min-width: 80rem)";

const langganan = (beriTahu: () => void) => {
  const m = window.matchMedia(LEBAR);
  m.addEventListener("change", beriTahu);
  return () => m.removeEventListener("change", beriTahu);
};

/** For what may not even be mounted on a small screen. Prefer CSS for the rest. */
export const useLebar = () => useSyncExternalStore(langganan, () => window.matchMedia(LEBAR).matches, () => false);
