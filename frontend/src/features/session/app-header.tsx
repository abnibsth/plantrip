"use client";

import { LogOut, Mountain } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { Avatar, Button } from "@/components/ui";
import { logout } from "@/lib/api/client";

import { useSession } from "./session";

/**
 * The bar across every signed-in page: where you are, who you are, and the way
 * out.
 */
export function AppHeader() {
  const user = useSession();
  const router = useRouter();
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
    router.replace("/masuk");
    router.refresh();
  }

  return (
    <header className="border-b border-batu/15 bg-awan">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center gap-3 px-4 sm:px-6">
        <Link
          href="/trips"
          className="flex items-center gap-2 font-display text-h3 font-extrabold text-rimba"
        >
          <Mountain size={22} strokeWidth={1.75} aria-hidden="true" />
          PlanTrip
        </Link>

        <div className="ml-auto flex items-center gap-3">
          <span className="hidden text-base font-semibold text-tinta sm:inline">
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
            <span className="hidden sm:inline">Keluar</span>
          </Button>
        </div>
      </div>
    </header>
  );
}
