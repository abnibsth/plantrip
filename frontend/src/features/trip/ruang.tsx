"use client";

import { ArrowLeft, CalendarDays, LayoutDashboard, Lock, MapPin, Settings, Users, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { useParams, usePathname } from "next/navigation";
import { createContext, useContext, type ReactNode } from "react";

import { buttonClass } from "@/components/ui";
import { ApiProblem, type Trip } from "@/lib/api/client";
import { cn } from "@/lib/cn";

import { useTrip } from "./api";
import { GagalMuat, Kosong, Rangka, Sampul } from "./bagian";
import { hitungMundur } from "./waktu";

const TripContext = createContext<Trip | null>(null);

/** The open trip. Only below RuangTrip, which waits until there is one. */
export function useTripIni(): Trip {
  const trip = useContext(TripContext);
  if (!trip) throw new Error("useTripIni dipakai di luar RuangTrip");
  return trip;
}

const MENU = [
  { href: "", nama: "Ringkasan", Ikon: LayoutDashboard },
  { href: "/itinerary", nama: "Itinerary", Ikon: CalendarDays },
  { href: "/tempat", nama: "Tempat", Ikon: MapPin },
  { href: "/anggota", nama: "Anggota", Ikon: Users },
  { href: "/pengaturan", nama: "Pengaturan", pendek: "Atur", Ikon: Settings },
] as const satisfies readonly { href: string; nama: string; pendek?: string; Ikon: LucideIcon }[];

/** The frame around one trip: a sidebar on a desktop, a bottom bar on a phone. */
export function RuangTrip({ children }: { children: ReactNode }) {
  const { tripId } = useParams<{ tripId: string }>();
  const { data: trip, error, refetch } = useTrip(tripId);

  // A trip that stopped being ours has to go even though an old copy is still
  // cached. Any other failed refetch keeps showing what we have.
  const hilang = error instanceof ApiProblem && [400, 404].includes(error.status);

  if (hilang) {
    return (
      <Bingkai>
        <Kosong
          ikon={<Lock size={32} strokeWidth={1.75} aria-hidden="true" />}
          judul="Trip ini nggak bisa dibuka"
          aksi={
            <Link href="/trips" className={buttonClass({ className: "mt-2" })}>
              Ke trip saya
            </Link>
          }
        >
          Mungkin sudah dihapus, atau kamu bukan anggotanya. Kalau diajak teman, minta link undangan ke
          dia.
        </Kosong>
      </Bingkai>
    );
  }
  if (!trip) {
    return (
      <Bingkai>
        {error ? (
          <GagalMuat error={error} onUlang={() => void refetch()} />
        ) : (
          <div role="status" aria-label="Memuat trip" className="flex flex-col gap-6">
            <Rangka className="h-72" />
            <Rangka className="h-48" />
          </div>
        )}
      </Bingkai>
    );
  }

  return (
    <TripContext value={trip}>
      <div className="mx-auto grid w-full max-w-6xl flex-1 gap-8 px-4 pt-6 pb-28 sm:px-6 lg:grid-cols-[14rem_minmax(0,1fr)] lg:py-10">
        <aside className="hidden lg:block">
          <div className="sticky top-6">
            <Kembali />
            <Link href={`/trips/${trip.id}`} className="mt-3 block">
              <span className="relative block h-28 overflow-hidden rounded-card">
                <Sampul src={trip.cover_url} sizes="224px" />
              </span>
              <span className="mt-3 block text-base font-bold text-tinta wrap-anywhere">{trip.name}</span>
              <span className="block text-small text-batu">{hitungMundur(trip)}</span>
            </Link>
            <Navigasi trip={trip} className="mt-4 flex-col gap-1" />
          </div>
        </aside>

        <main className="min-w-0">
          <div className="mb-4 lg:hidden">
            <Kembali />
          </div>
          {children}
        </main>
      </div>

      <Navigasi
        trip={trip}
        bawah
        className="fixed inset-x-0 bottom-0 z-40 border-t border-batu/15 bg-awan px-2 pb-[env(safe-area-inset-bottom)] lg:hidden"
      />
    </TripContext>
  );
}

function Bingkai({ children }: { children: ReactNode }) {
  return <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-12 sm:px-6">{children}</main>;
}

function Kembali() {
  return (
    <Link
      href="/trips"
      className="inline-flex min-h-11 items-center gap-2 text-small font-semibold text-batu hover:text-tinta"
    >
      <ArrowLeft size={18} strokeWidth={1.75} aria-hidden="true" />
      Semua trip
    </Link>
  );
}

function Navigasi({ trip, bawah = false, className }: { trip: Trip; bawah?: boolean; className?: string }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Menu trip" className={cn("flex", className)}>
      {MENU.map(({ href, nama, Ikon, ...menu }) => {
        const alamat = `/trips/${trip.id}${href}`;
        const aktif = pathname === alamat;
        return (
          <Link
            key={href}
            href={alamat}
            aria-current={aktif ? "page" : undefined}
            className={cn(
              "flex items-center rounded-button font-semibold transition-colors duration-150",
              bawah ? "min-h-16 flex-1 flex-col justify-center gap-1 text-small" : "min-h-11 gap-3 px-3 text-base",
              aktif
                ? bawah
                  ? "text-laut"
                  : "bg-rimba text-awan"
                : "text-batu hover:bg-tinta/5 hover:text-tinta",
            )}
          >
            <Ikon size={20} strokeWidth={1.75} aria-hidden="true" />
            {/* Five menus side by side leave little room on a phone. */}
            {bawah && "pendek" in menu ? menu.pendek : nama}
          </Link>
        );
      })}
    </nav>
  );
}
