import { Compass } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Trip saya",
};

/**
 * Where sign-in lands.
 *
 * Deliberately only the empty state for now: creating, listing, and opening
 * trips is task 1.5 in docs/TASKS.md. The loading and error states for this
 * section live one level up, in SessionProvider, because until we know who is
 * signed in there is no list to ask for.
 */
export default function TripsPage() {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-12 sm:px-6">
      <h1 className="font-display text-h1 font-extrabold text-tinta">Trip saya</h1>

      <div className="mt-8 flex flex-col items-center gap-3 rounded-card border border-dashed border-batu/30 bg-awan/60 px-6 py-16 text-center">
        <Compass size={28} strokeWidth={1.75} className="text-batu" aria-hidden="true" />
        <p className="text-h3 font-semibold text-tinta">Belum ada trip</p>
        <p className="max-w-sm text-base text-batu">
          Begitu trip pertama dibuat, dia muncul di sini bareng teman-teman yang
          kamu ajak.
        </p>
      </div>
    </main>
  );
}
