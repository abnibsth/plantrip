"use client";

import { ArrowRight, CalendarDays, MapPin, Plus } from "lucide-react";
import Link from "next/link";

import { AvatarGroup, Button, buttonClass } from "@/components/ui";
import { useSession } from "@/features/session/session";
import { Sampul } from "@/features/trip/bagian";
import { wajah } from "@/features/trip/kartu";
import { hitungMundur, salam } from "@/features/trip/waktu";
import type { Trip } from "@/lib/api/client";
import { formatRentang } from "@/lib/format";

const PEMANDANGAN = "/foto/bandung.jpg";

/**
 * The view out of the window: the next trip's cover, edge to edge, with hills
 * in the page colour in front of it. The words sit on a solid panel, because
 * the owner picks the photograph.
 */
export function Pembuka({
  trip,
  keterangan,
  onBikin,
}: {
  trip?: Trip;
  keterangan: string;
  onBikin?: () => void;
}) {
  const user = useSession();
  return (
    <section className="relative">
      <div className="absolute inset-x-0 top-0 h-64 overflow-hidden sm:h-full">
        <Sampul src={trip?.cover_url ?? PEMANDANGAN} sizes="100vw" priority />
        <svg
          viewBox="0 0 1440 120"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="absolute inset-x-0 -bottom-px h-14 w-full sm:h-28"
        >
          <path className="fill-pucuk/70" d="M0 120V70C180 10 330 20 520 66S860 96 1030 40s300-30 410 10v70Z" />
          <path className="fill-kabut" d="M0 120V96c200-44 380-36 600-6s420 14 560-18 210-14 280 2v46Z" />
        </svg>
      </div>

      <div className="relative mx-auto w-full max-w-6xl px-4 pt-44 sm:px-6 sm:pt-14 sm:pb-32">
        <div className="rounded-card bg-rimba p-6 text-awan sm:max-w-lg lg:p-8">
          <h1 className={trip ? "text-h3 font-bold wrap-anywhere" : "text-h2 font-extrabold wrap-anywhere"}>
            {salam(new Date().getHours())}, {user.name.split(" ")[0]}
          </h1>
          <p className="mt-1 text-base">{keterangan}</p>

          {trip ? (
            <div className="mt-6 border-t border-awan/20 pt-6">
              <p className="w-fit rounded-full bg-matahari px-3 py-1 text-small font-bold text-tinta">
                {hitungMundur(trip)}
              </p>
              <h2 className="mt-3 text-h2 font-extrabold text-balance wrap-anywhere">{trip.name}</h2>
              <p className="mt-3 flex items-start gap-2 text-base">
                <MapPin size={18} strokeWidth={1.75} className="mt-1 shrink-0" aria-hidden="true" />
                <span className="wrap-anywhere">{trip.destination}</span>
              </p>
              <p className="mt-1 flex items-center gap-2 text-base">
                <CalendarDays size={18} strokeWidth={1.75} className="shrink-0" aria-hidden="true" />
                {formatRentang(trip.start_date, trip.end_date)}
              </p>
              <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                <AvatarGroup people={wajah(trip)} max={5} />
                <Link
                  href={`/trips/${trip.id}`}
                  className={buttonClass({ className: "bg-awan text-rimba hover:bg-kabut active:bg-kabut" })}
                >
                  Buka trip
                  <ArrowRight size={18} strokeWidth={1.75} aria-hidden="true" />
                </Link>
              </div>
            </div>
          ) : onBikin ? (
            <Button
              variant="utama"
              className="mt-6"
              icon={<Plus size={20} strokeWidth={1.75} aria-hidden="true" />}
              onClick={onBikin}
            >
              Bikin trip
            </Button>
          ) : null}
        </div>
      </div>
    </section>
  );
}
