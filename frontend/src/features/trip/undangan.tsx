"use client";

import { Loader, Mountain, TicketX } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { Button, buttonClass } from "@/components/ui";
import { ApiProblem, type InvitePreview } from "@/lib/api/client";

import { gabungTrip, lihatUndangan } from "./api";
import { PERAN, pesanError, PesanGagal } from "./bagian";

type State =
  | { status: "memuat" }
  | { status: "ada"; undangan: InvitePreview }
  | { status: "gagal"; mati: boolean; pesan: string };

/**
 * Where an invite link lands. It works signed out, showing only what the owner
 * chose to share by sending the link: the trip's name and who is asking.
 */
export function Undangan() {
  const { token } = useParams<{ token: string }>();
  const router = useRouter();
  const [state, setState] = useState<State>({ status: "memuat" });
  const [coba, setCoba] = useState(0);
  const [gabung, setGabung] = useState<"diam" | "kirim">("diam");
  const [salah, setSalah] = useState<string>();

  useEffect(() => {
    const controller = new AbortController();
    lihatUndangan(token, controller.signal)
      .then((undangan) => setState({ status: "ada", undangan }))
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setState({
          status: "gagal",
          mati: error instanceof ApiProblem && error.code === "not_found",
          pesan: pesanError(error),
        });
      });
    return () => controller.abort();
  }, [token, coba]);

  async function terima() {
    setGabung("kirim");
    setSalah(undefined);
    try {
      const trip = await gabungTrip(token);
      router.push(`/trips/${trip.id}`);
    } catch (error) {
      if (error instanceof ApiProblem && error.needsLogin) {
        // Signing in brings them straight back here (docs/PRD.md 4.1), and Next
        // keeps this page's state while it is away, so the button has to be
        // released first or it would still be spinning on return.
        setGabung("diam");
        router.push(`/masuk?next=${encodeURIComponent(`/undangan/${token}`)}`);
        return;
      }
      setSalah(pesanError(error));
      setGabung("diam");
    }
  }

  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-8 px-4 py-12">
      <p className="flex items-center gap-2 font-display text-h3 font-extrabold text-rimba">
        <Mountain size={22} strokeWidth={1.75} aria-hidden="true" />
        PlanTrip
      </p>
      <div className="w-full max-w-md rounded-card border border-batu/15 bg-awan p-6 text-center sm:p-8">
        {state.status === "memuat" ? (
          <p role="status" className="flex items-center justify-center gap-2 text-base text-batu">
            <Loader size={18} strokeWidth={1.75} className="animate-spin" aria-hidden="true" />
            Membuka undangan…
          </p>
        ) : state.status === "gagal" ? (
          <div role="alert" className="flex flex-col items-center gap-3">
            <TicketX size={32} strokeWidth={1.75} className="text-batu" aria-hidden="true" />
            <h1 className="text-h3 font-bold text-tinta">
              {state.mati ? "Undangannya nggak berlaku" : "Undangannya gagal dibuka"}
            </h1>
            <p className="text-base text-batu">{state.pesan}</p>
            {state.mati ? (
              <Link href="/trips" className={buttonClass({ variant: "halus", className: "mt-2" })}>
                Ke trip saya
              </Link>
            ) : (
              <Button
                variant="halus"
                className="mt-2"
                onClick={() => {
                  setState({ status: "memuat" });
                  setCoba((n) => n + 1);
                }}
              >
                Coba lagi
              </Button>
            )}
          </div>
        ) : (
          <>
            <p className="text-base text-batu">{state.undangan.inviter_name} ngajak kamu ke</p>
            <h1 className="mt-2 text-h2 font-extrabold text-tinta wrap-anywhere">{state.undangan.trip_name}</h1>
            <p className="mt-3 text-base text-batu">
              Kamu gabung sebagai {PERAN[state.undangan.role].toLowerCase()}:{" "}
              {state.undangan.role === "editor"
                ? "bisa ikut menyusun rencananya."
                : "bisa lihat semua rencananya."}
            </p>
            {salah ? (
              <div className="mt-4 text-left">
                <PesanGagal>{salah}</PesanGagal>
              </div>
            ) : null}
            <Button
              variant="utama"
              size="besar"
              className="mt-6 w-full"
              loading={gabung === "kirim"}
              onClick={() => void terima()}
            >
              Gabung ke trip
            </Button>
            <p className="mt-3 text-small text-batu">Belum masuk? Kamu diarahkan login dulu, lalu balik ke sini.</p>
          </>
        )}
      </div>
    </main>
  );
}
