"use client";

import { Check, Crown, ExternalLink } from "lucide-react";
import { type CSSProperties, type ReactNode, useMemo, useState } from "react";

import { Avatar, AvatarGroup } from "@/components/ui";
import { cn } from "@/lib/cn";

import { pilihTempat } from "./content";
import { miringkan, tegakkan } from "./miring";
import { PlacePhoto } from "./place-photo";
import { type Hiasan, IsiPulau, Laut } from "./pulau-voting";

/**
 * The three places a visitor can actually vote on
 * (docs/DESIGN.md section 6).
 *
 * Clicking adds your vote and your avatar; clicking again takes it back,
 * because that is how the real poll behaves and the page should not teach
 * something the product does not do. The leader gets a matahari marker that
 * carries a crown icon and the word "Unggul" as well, since section 2 forbids
 * leaning on colour alone to show state.
 *
 * The 3D is plain CSS transforms: this page's JavaScript budget has no room for
 * a 3D library, and real DOM keeps the buttons and text usable as they are.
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

/** Awan text on every front face is at least 4.9:1. */
const WARNA: Record<Hiasan, { depan: string; samping: string; atas: string }> = {
  kebun: {
    depan: "bg-daun",
    samping: "bg-[color-mix(in_oklab,var(--color-daun)_70%,var(--color-malam))]",
    atas: "bg-pucuk",
  },
  pantai: {
    depan: "bg-laut",
    samping: "bg-[color-mix(in_oklab,var(--color-laut)_70%,var(--color-malam))]",
    atas: "bg-pasir",
  },
  candi: {
    depan: "bg-rimba",
    samping: "bg-[color-mix(in_oklab,var(--color-rimba)_70%,var(--color-malam))]",
    atas: "bg-pucuk",
  },
};

/** Rounded down, so "111 ribu+" stays true while the real number grows. */
const ribu = (n: number) => `${Math.floor(n / 1000)} ribu`;

/** As high as any island can get, with the visitor's own vote on it. */
const SUARA_TERTINGGI = Math.max(...pilihTempat.kartu.map((k) => k.suara)) + 1;

/** `sumber`: where the numbers and photos come from, written on the server. */
export function VoteCards({ sumber }: { sumber: ReactNode }) {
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
      <p className="mx-auto flex w-full max-w-6xl items-center gap-2 text-small font-semibold text-batu">
        <Avatar name="Kamu" size="kecil" />
        {pilihTempat.petunjuk}
      </p>
      <p className="mx-auto mt-2 w-full max-w-6xl text-small text-batu">{sumber}</p>

      {/* Three islands in one sea, seen from slightly above. Every vote lifts
          its island 16px further out of the water, so the height is the score.
          The camera is the `perspective` on the list: on a phone the list is
          what gets swiped, so the islands turn as they pass the middle. */}
      <div className="relative -mx-4 mt-2 overflow-hidden sm:-mx-6 lg:-mx-20">
        <ul
          className={cn(
            "mx-auto flex max-w-6xl snap-x snap-mandatory gap-6 overflow-x-auto px-[11%] pt-12 [perspective:1100px] [perspective-origin:50%_-5%] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
            "sm:grid sm:grid-cols-3 sm:gap-8 sm:overflow-visible sm:px-6 lg:gap-14 lg:px-0",
          )}
        >
          {pilihTempat.kartu.map((kartu, i) => {
            const dipilih = suaraSaya.has(kartu.nama);
            const jumlah = hitung.get(kartu.nama)!;
            const memimpin = unggul === kartu.nama;
            const orang = [
              ...(dipilih ? [{ name: "Kamu" }] : []),
              ...pemilih(kartu.suara, i * 2),
            ];
            const { depan, samping, atas } = WARNA[kartu.hiasan];

            return (
              <li
                key={kartu.nama}
                data-pulau={kartu.nama}
                className="pulau relative w-full shrink-0 snap-center transition-transform duration-500 ease-masuk [transform-style:preserve-3d] sm:w-auto"
                style={{ "--i": i, transform: `translateY(${(SUARA_TERTINGGI - jumlah) * 16}px)` } as CSSProperties}
                onPointerMove={miringkan}
                onPointerLeave={tegakkan}
              >
                {/* The photo, standing halfway back on the island. */}
                <div className="relative mx-[9%] [transform:translateZ(-48px)] [transform-style:preserve-3d]">
                  <div aria-hidden="true" className="absolute -inset-x-[9%] bottom-0 h-0 [transform:translateZ(-34px)]">
                    <IsiPulau jenis={kartu.hiasan} letak="belakang" />
                  </div>
                  <div className="kartu-miring relative" data-kartu-3d>
                    <div aria-hidden="true" className="absolute inset-0 rounded-card bg-rimba [transform:translateZ(-10px)]" />
                    <div className="relative overflow-hidden rounded-card border-[6px] border-awan bg-awan">
                      <PlacePhoto src={kartu.foto} alt={kartu.fotoAlt} className="aspect-square rounded-input" />
                      <span aria-hidden="true" className="kilau" />
                    </div>
                    {memimpin ? (
                      <p className="absolute -top-4 right-4 flex items-center gap-1.5 rounded-full bg-matahari px-3 py-1 text-small font-semibold text-tinta [transform:translateZ(36px)]">
                        <Crown size={16} strokeWidth={1.75} aria-hidden="true" />
                        Unggul
                      </p>
                    ) : null}
                  </div>
                  <div aria-hidden="true" className="pointer-events-none absolute -inset-x-[9%] bottom-0 h-0 [transform:translateZ(30px)]">
                    <IsiPulau jenis={kartu.hiasan} letak="depan" />
                  </div>
                </div>

                {/* The island: a block with a real top and sides. Its front
                    faces the reader flat on, so the text on it stays sharp. */}
                <div className="relative [transform-style:preserve-3d]">
                  <div aria-hidden="true" className={cn("absolute inset-x-0 bottom-full h-24 origin-bottom [transform:rotateX(90deg)]", atas)} />
                  <div aria-hidden="true" className={cn("absolute inset-y-0 right-full w-24 origin-right [transform:rotateY(-90deg)]", samping)} />
                  <div aria-hidden="true" className={cn("absolute inset-y-0 left-full w-24 origin-left [transform:rotateY(90deg)]", samping)} />
                  <div className={cn("relative px-5 pt-5 pb-40 text-awan sm:pb-44", depan)}>
                    <h3 className="text-h3 font-bold">{kartu.nama}</h3>
                    <p className="text-small">{kartu.daerah}</p>
                    <a
                      href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(kartu.maps)}`}
                      target="_blank"
                      rel="noreferrer"
                      data-ulasan={kartu.ulasan}
                      className="mt-3 flex min-h-11 items-center justify-between gap-2 rounded-button bg-awan/12 px-3 py-2 transition-colors duration-150 hover:bg-awan/20 focus-visible:outline-awan"
                    >
                      <span className="flex flex-col">
                        <span className="tabular font-display text-h3 font-extrabold">{ribu(kartu.ulasan)}+</span>
                        <span className="text-small">ulasan di Google Maps</span>
                      </span>
                      <ExternalLink size={18} strokeWidth={1.75} aria-hidden="true" className="shrink-0" />
                    </a>
                    <div className="mt-4 flex items-center justify-between gap-3">
                      <AvatarGroup people={orang} size="kecil" max={4} />
                      <p
                        className="tabular text-base font-bold whitespace-nowrap"
                        // The count changes on click, so announce it.
                        aria-live="polite"
                      >
                        {jumlah} suara
                      </p>
                    </div>
                    <div className="relative mt-4">
                      {dipilih ? <Letupan /> : null}
                      <button
                        type="button"
                        onClick={() => toggle(kartu.nama)}
                        aria-pressed={dipilih}
                        className={cn(
                          "relative inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-button px-4 text-base font-semibold text-tinta transition-colors duration-150 focus-visible:outline-awan",
                          dipilih ? "bg-matahari hover:bg-matahari/90" : "bg-awan hover:bg-kabut",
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
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
        <Laut />
      </div>
    </>
  );
}

/** Leaves thrown up by a vote. */
function Letupan() {
  return (
    <span aria-hidden="true" className="pointer-events-none absolute top-1/2 left-1/2">
      {Array.from({ length: 10 }, (_, i) => (
        <span
          key={i}
          className={cn("absolute size-3 animate-letup rounded-[0_100%]", ["bg-tunas", "bg-matahari", "bg-awan"][i % 3])}
          style={{ "--arah": `${i * 20 - 90}deg`, "--jauh": `${110 + (i % 3) * 30}px` } as CSSProperties}
        />
      ))}
    </span>
  );
}
