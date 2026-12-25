"use client";

import { Compass, Home, LogOut, Map, Mountain } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

import { Avatar, Button } from "@/components/ui";
import { logout } from "@/lib/api/client";
import { cn } from "@/lib/cn";
import { tandaiMasuk } from "@/lib/tanda-masuk";

import { useSession } from "./session";

/**
 * The bar across every signed-in page: where you are, who you are, and the way
 * out.
 */
export function AppHeader() {
  const user = useSession();
  const pathname = usePathname();
  const [keluar, setKeluar] = useState(false);

  async function signOut() {
    setKeluar(true);
    try {
      await logout();
    } catch {
      // Nothing useful to say: the cookie may already be gone, and the next
      // page load resolves it either way. Going to the sign-in page is the
      // right end state whether or not the call got through.
    }
    tandaiMasuk(false);
    // A full page load, not a client navigation: it drops every trip still held
    // in memory, so the next person on this browser cannot be shown any of it.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- see above
    window.location.assign("/masuk");
  }

  return (
    <header className="border-b border-batu/15 bg-awan">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center gap-3 px-4 sm:px-6">
        <Link
          href="/beranda"
          className="flex items-center gap-2 font-display text-h3 font-extrabold text-rimba"
        >
          <Mountain size={22} strokeWidth={1.75} aria-hidden="true" />
          PlanTrip
        </Link>

        <MenuUtama className="ml-6 hidden gap-1 md:flex" />

        <div className="ml-auto flex items-center gap-3">
          <span className="hidden text-base font-semibold text-tinta lg:inline">
            {user.name}
          </span>
          <Avatar name={user.name} src={user.avatar_url} size="kecil" />
          <Button
            variant="halus"
            loading={keluar}
            onClick={() => void signOut()}
            // The label is hidden on a phone, where the icon has to carry it
            // alone, so the accessible name is spelled out either way.
            aria-label="Keluar"
            icon={<LogOut size={18} strokeWidth={1.75} aria-hidden="true" />}
          >
            <span className="hidden lg:inline">Keluar</span>
          </Button>
        </div>
      </div>
      {/* Inside a trip the bottom of a phone belongs to that trip's own menu. */}
      {MENU.some(({ href }) => href === pathname) ? (
        <MenuUtama
          bawah
          className="fixed inset-x-0 bottom-0 z-40 flex border-t border-batu/15 bg-awan px-2 pb-[env(safe-area-inset-bottom)] md:hidden"
        />
      ) : null}
    </header>
  );
}

const MENU = [
  { href: "/beranda", nama: "Beranda", Ikon: Home },
  { href: "/trips", nama: "Trip saya", Ikon: Map },
  // The landing page. Its header offers the way back.
  { href: "/", nama: "Halaman depan", Ikon: Compass },
] as const;

function MenuUtama({ bawah = false, className }: { bawah?: boolean; className: string }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Menu utama" className={className}>
      {MENU.map(({ href, nama, Ikon }) => {
        const aktif = pathname === href || pathname.startsWith(`${href}/`);
        return (
          <Link
            key={href}
            href={href}
            prefetch={href === "/" ? false : undefined}
            aria-current={pathname === href ? "page" : undefined}
            className={cn(
              "flex items-center rounded-button font-semibold transition-colors duration-150",
              bawah ? "min-h-16 flex-1 flex-col justify-center gap-1 text-small" : "min-h-11 gap-2 px-3 text-base",
              aktif ? "text-laut" : "text-batu hover:bg-tinta/5 hover:text-tinta",
              aktif && !bawah && "bg-kabut",
            )}
          >
            <Ikon size={20} strokeWidth={1.75} aria-hidden="true" />
            {nama}
          </Link>
        );
      })}
    </nav>
  );
}
