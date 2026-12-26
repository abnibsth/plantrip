import { CircleAlert, MapPin, Mountain } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";

import { FOTO_MASUK } from "@/features/kredit/foto";
import { safeNext } from "@/lib/next-path";

import { PanelMasuk } from "./panel-masuk";

export const metadata: Metadata = {
  title: "Masuk atau daftar",
  description: "Masuk atau daftar ke PlanTrip untuk mulai merencanakan liburan bareng.",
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

/**
 * Half photograph, half form. The picture carries on from the landing page, so
 * signing in still feels like part of the trip; the form side stays plain
 * white, because it has one job.
 *
 * Below 1024px the photo becomes a band along the top and the form is a sheet
 * that overlaps it.
 */
export default function MasukPage({ searchParams }: PageProps<"/masuk">) {
  return (
    <main className="flex min-h-svh flex-1 flex-col bg-awan lg:grid lg:grid-cols-[minmax(0,11fr)_minmax(0,9fr)]">
      <div className="relative isolate h-64 shrink-0 overflow-hidden bg-malam sm:h-80 lg:h-auto">
        <Image
          src={FOTO_MASUK.foto}
          alt=""
          fill
          priority
          sizes="(min-width: 1024px) 55vw, 100vw"
          className="-z-10 object-cover object-[50%_30%] lg:object-top"
        />
        {/* Multiplied, like the hero's, so nothing behind the text is lighter
            than langit-hero, clifftop included. Masked to the left, where the
            text is, so the sea on the right keeps its own blue. */}
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,var(--color-langit-hero)_0%,var(--color-langit-hero)_34%,transparent_56%)] mask-[linear-gradient(90deg,black_82%,transparent)] mix-blend-multiply"
        />

        <div className="flex h-full flex-col p-4 sm:p-6 lg:p-12">
          <Link
            href="/"
            className="flex min-h-11 w-fit items-center gap-2 font-display text-h3 font-extrabold text-awan"
          >
            <Mountain size={22} strokeWidth={1.75} aria-hidden="true" />
            PlanTrip
          </Link>

          <p className="mt-6 hidden max-w-[16ch] font-display text-h2 font-extrabold text-balance text-awan lg:block">
            Tempatnya udah nunggu. Tinggal ajak temannya.
          </p>

          <p className="mt-auto hidden w-fit items-center gap-1.5 rounded-full bg-malam/75 px-3 py-1 text-small font-semibold text-awan lg:flex">
            <MapPin size={14} strokeWidth={1.75} aria-hidden="true" />
            Nusa Penida, Bali
          </p>
        </div>
      </div>

      <div className="relative -mt-8 flex flex-1 flex-col items-center rounded-t-card bg-awan px-4 pt-10 pb-12 sm:px-6 lg:mt-0 lg:justify-center lg:rounded-none lg:p-12">
        <div className="w-full max-w-md">
          <h1 className="font-display text-h2 font-extrabold text-tinta">
            Masuk atau daftar
          </h1>
          <p className="mt-3 text-base text-batu">
            Belum punya akun? Pakai tombol yang sama, akunnya langsung dibuat. Tidak ada
            password yang perlu diingat.
          </p>

          {/* Everything above this point is the same for everyone, so it is
              prerendered. The buttons depend on ?next= and ?gagal=, and reading
              those outside a Suspense boundary would hold the whole page back
              until the request arrives. */}
          <Suspense fallback={<RangkaPanel />}>
            <IsiPanel searchParams={searchParams} />
          </Suspense>

          <p className="mt-8 text-small text-batu">
            Dengan masuk, kamu setuju trip dan biayanya disimpan di akun ini.
          </p>
          <p className="mt-3 text-small text-batu">
            Foto:{" "}
            <Link href="/kredit-foto" className="underline underline-offset-2 hover:text-tinta">
              {FOTO_MASUK.oleh}, {FOTO_MASUK.lisensi}
            </Link>
          </p>
        </div>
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
      <div className="h-14 animate-pulse rounded-button bg-langit-siang" />
    </div>
  );
}
