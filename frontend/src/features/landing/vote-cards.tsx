"use client";

import { Check, Crown } from "lucide-react";
import { useMemo, useState } from "react";

import { Avatar, AvatarGroup, Card } from "@/components/ui";
import { cn } from "@/lib/cn";

import { pilihTempat } from "./content";
import { PlacePhoto } from "./place-photo";

/**
 * The three Bandung places a visitor can actually vote on
 * (docs/DESIGN.md section 6).
 *
 * Clicking adds your vote and your avatar; clicking again takes it back,
 * because that is how the real poll behaves and the page should not teach
 * something the product does not do. The card in front gets a matahari marker
 * and lifts slightly. The marker carries a crown icon and the word "Unggul"
 * as well, since section 2 forbids leaning on colour alone to show state.
 */

/**
 * Stand-in voters, so a card is not empty before anyone clicks.
 *
 * Built from each card's own vote count rather than written out per place: the
 * two used to be separate lists keyed by name, and renaming the places left
 * the lookup pointing at nothing, which took the whole page down at build
 * time. Now a card cannot be renamed into an inconsistent state.
 */
const NAMA_PEMILIH = [
  "Andi Wijaya",
  "Budi Santoso",
  "Citra Dewi",
  "Dani Pratama",
  "Eka Putri",
  "Fajar Nugroho",
];

function pemilih(jumlah: number, geser: number): { name: string }[] {
  return Array.from({ length: jumlah }, (_, i) => ({
    // Offset per card, so the three do not show the same faces in the same
    // order. Wraps, so a count above the list length still works.
    name: NAMA_PEMILIH[(i + geser) % NAMA_PEMILIH.length]!,
  }));
}

export function VoteCards() {
  const [suaraSaya, setSuaraSaya] = useState<ReadonlySet<string>>(new Set());

  const hitung = useMemo(() => {
    const map = new Map<string, number>();
    for (const kartu of pilihTempat.kartu) {
      map.set(kartu.nama, kartu.suara + (suaraSaya.has(kartu.nama) ? 1 : 0));
    }
    return map;
  }, [suaraSaya]);

  // A tie has no single leader, so nothing is marked. Picking one at random
  // would be a lie about how the poll resolves.
  const unggul = useMemo(() => {
    const nilai = [...hitung.values()];
    const maks = Math.max(...nilai);
    const seri = nilai.filter((n) => n === maks).length > 1;
    if (seri) return null;
    return [...hitung.entries()].find(([, n]) => n === maks)?.[0] ?? null;
  }, [hitung]);

  function toggle(nama: string) {
    setSuaraSaya((kini) => {
      const next = new Set(kini);
      if (next.has(nama)) next.delete(nama);
      else next.add(nama);
      return next;
    });
  }

  return (
    <>
      {/* Section 6, small screens: the cards are swiped sideways with the next
          one showing at the edge, so it is obvious there is more than one.
          The 78% basis is what leaves that sliver. Snap points stop it drifting
          between cards, and the negative margin plus matching padding let the
          row bleed to the screen edge while the first card still lines up with
          the heading above it. From sm up it is a plain three-column grid. */}
      <ul
        className={cn(
          // py-3: overflow-x also clips vertically, and the leading card is
          // lifted 8px and carries a shadow. Without the padding both get cut.
          // scroll-pl-4 matches px-4. Without it the snap port starts at the
          // container's own edge, so the browser scrolls the padding away on
          // load and the first card sits flush against the screen instead of
          // lining up under the heading.
          "-mx-4 flex snap-x snap-mandatory scroll-pl-4 gap-4 overflow-x-auto px-4 py-3",
          "[scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
          "sm:mx-0 sm:grid sm:grid-cols-3 sm:scroll-pl-0 sm:overflow-visible sm:px-0 sm:py-0",
        )}
      >
        {pilihTempat.kartu.map((kartu, i) => {
          const dipilih = suaraSaya.has(kartu.nama);
          const jumlah = hitung.get(kartu.nama)!;
          const memimpin = unggul === kartu.nama;
          const orang = [
            ...pemilih(kartu.suara, i * 2),
            ...(dipilih ? [{ name: "Kamu" }] : []),
          ];

          return (
            <li
              key={kartu.nama}
              className="w-[78%] shrink-0 snap-start sm:w-auto sm:shrink"
            >
              <Card
                melayang={memimpin}
                className={cn(
                  "relative flex h-full flex-col overflow-hidden",
                  // Section 5: transform and opacity only.
                  "transition-transform duration-200 ease-[var(--ease-masuk)]",
                  memimpin && "-translate-y-2",
                )}
              >
                {memimpin ? (
                  <p className="absolute top-3 right-3 z-10 flex items-center gap-1.5 rounded-full bg-matahari px-3 py-1 text-small font-semibold text-tinta">
                    <Crown size={14} strokeWidth={1.75} aria-hidden="true" />
                    Unggul
                  </p>
                ) : null}

                {/* Falls back to a gradient until the photo is licensed and
                    listed in docs/CREDITS.md. The box is the same size either
                    way, so dropping a file in shifts nothing. */}
                <PlacePhoto src={kartu.foto} alt={kartu.fotoAlt} />

                <div className="flex flex-1 flex-col gap-1 p-5">
                  <h3 className="text-h3 font-bold text-tinta">{kartu.nama}</h3>
                  <p className="text-small text-batu">{kartu.daerah}</p>

                  <div className="mt-4 flex items-center justify-between gap-3">
                    <AvatarGroup people={orang} size="kecil" max={4} />
                    <p
                      className="tabular text-small font-semibold text-rimba"
                      // The count changes on click, so announce it.
                      aria-live="polite"
                    >
                      {jumlah} suara
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggle(kartu.nama)}
                    aria-pressed={dipilih}
                    className={cn(
                      "mt-4 inline-flex min-h-11 items-center justify-center gap-2 rounded-button px-4 text-base font-semibold transition-colors duration-150",
                      dipilih
                        ? "bg-rimba text-awan hover:bg-rimba/90"
                        : "border border-batu/30 text-tinta hover:bg-tinta/5",
                    )}
                  >
                    {dipilih ? (
                      <>
                        <Check size={18} strokeWidth={1.75} aria-hidden="true" />
                        Kamu pilih ini
                      </>
                    ) : (
                      "Pilih tempat ini"
                    )}
                  </button>
                </div>
              </Card>
            </li>
          );
        })}
      </ul>

      <p className="mt-5 flex items-center gap-2 text-small font-semibold text-batu">
        <Avatar name="Kamu" size="kecil" />
        {pilihTempat.petunjuk}
      </p>
    </>
  );
}
