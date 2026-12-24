import { CircleAlert, Mountain } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { safeNext } from "@/lib/next-path";

import { PanelMasuk } from "./panel-masuk";

export const metadata: Metadata = {
  title: "Masuk",
  description: "Masuk ke PlanTrip untuk mulai merencanakan liburan bareng.",
};

/**
 * What each `?gagal=` from the Google callback means, in words the person
 * reading the screen can act on.
 *
 * The keys are produced by FinishGoogleLogin in
 * backend/internal/httpapi/auth.go. A reason this page does not recognise falls
 * back to the generic message rather than showing a bare code.
 */
const ALASAN: Record<string, string> = {
  ditolak: "Login dibatalkan di halaman Google. Coba lagi kalau mau lanjut.",
  kedaluwarsa:
    "Proses login kedaluwarsa, mungkin karena tabnya terlalu lama dibuka. Mulai lagi dari sini, ya.",
  email:
    "Alamat email Google kamu belum diverifikasi, jadi belum bisa dipakai untuk masuk.",
  "belum-siap": "Login Google belum dipasang di server ini.",
  gagal: "Login gagal di tengah jalan. Coba lagi sebentar lagi, ya.",
};

const PESAN_UMUM = "Login gagal. Coba lagi, ya.";

export default function MasukPage({ searchParams }: PageProps<"/masuk">) {
  return (
    <main className="flex min-h-full flex-1 flex-col items-center justify-center bg-kabut px-4 py-16">
      <div className="w-full max-w-md">
        <Link
          href="/"
          className="mx-auto flex w-fit items-center gap-2 font-display text-h3 font-extrabold text-rimba"
        >
          <Mountain size={22} strokeWidth={1.75} aria-hidden="true" />
          PlanTrip
        </Link>

        <div className="mt-8 rounded-card bg-awan p-6 shadow-[0_1px_2px_rgb(16_35_31_/_0.06),0_8px_24px_rgb(16_35_31_/_0.08)] sm:p-8">
          <h1 className="font-display text-h2 font-extrabold text-tinta">Masuk</h1>
          <p className="mt-2 text-base text-batu">
            Satu akun untuk semua trip kamu. Tidak ada password yang perlu diingat.
          </p>

          {/* Everything above this point is the same for everyone, so it is
              prerendered. The buttons depend on ?next= and ?gagal=, and reading
              those outside a Suspense boundary would hold the whole page back
              until the request arrives. */}
          <Suspense fallback={<RangkaPanel />}>
            <IsiPanel searchParams={searchParams} />
          </Suspense>
        </div>

        <p className="mt-6 text-center text-small text-batu">
          Dengan masuk, kamu setuju trip dan biayanya disimpan di akun ini.
        </p>
      </div>
    </main>
  );
}

async function IsiPanel({ searchParams }: Pick<PageProps<"/masuk">, "searchParams">) {
  const params = await searchParams;
  const next = safeNext(params.next);

  const kodeGagal = typeof params.gagal === "string" ? params.gagal : undefined;
  const pesanGagal = kodeGagal ? (ALASAN[kodeGagal] ?? PESAN_UMUM) : undefined;

  return (
    <>
      {pesanGagal ? (
        <p
          // role="alert" so it is announced when it streams in after the shell,
          // which is the only way someone using a screen reader hears it.
          role="alert"
          className="mt-5 flex items-start gap-2 rounded-input bg-bahaya/10 p-3 text-small text-bahaya"
        >
          <CircleAlert
            size={18}
            strokeWidth={1.75}
            className="mt-px shrink-0"
            aria-hidden="true"
          />
          {pesanGagal}
        </p>
      ) : null}

      <PanelMasuk next={next} />
    </>
  );
}

/**
 * Holds the height of the sign-in button while ?next= resolves, so the card
 * does not jump. Kept in step with the `besar` button size, 56px.
 */
function RangkaPanel() {
  return (
    <div className="mt-6" aria-hidden="true">
      <div className="h-14 animate-pulse rounded-button bg-kabut" />
    </div>
  );
}
