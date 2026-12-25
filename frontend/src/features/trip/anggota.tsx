"use client";

import { Check, Copy, Link2, LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { Avatar, Button, Select, useToast } from "@/components/ui";
import { useSession } from "@/features/session/session";
import type { InviteRole, Member } from "@/lib/api/client";
import { formatTanggal } from "@/lib/format";

import {
  useBuatUndangan,
  useCabutUndangan,
  useKeluarkan,
  usePindahOwner,
  useUbahPeran,
  useUndangan,
} from "./api";
import { GagalMuat, Konfirmasi, PERAN, pesanError, PesanGagal, Rangka } from "./bagian";
import { useTripIni } from "./ruang";

export function Anggota() {
  const trip = useTripIni();
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-h2 font-extrabold text-tinta">Anggota</h1>
        <p className="mt-1 text-base text-batu">
          Editor bisa ikut mengubah rencana. Viewer cuma bisa lihat.
        </p>
      </div>
      {trip.role === "owner" ? <Undangan /> : null}
      <Daftar />
    </div>
  );
}

function Undangan() {
  const trip = useTripIni();
  const [peran, setPeran] = useState<InviteRole>("editor");
  const [tersalin, setTersalin] = useState(false);
  const buat = useBuatUndangan(trip.id);
  const cabut = useCabutUndangan(trip.id);
  const { data: aktif, error, refetch } = useUndangan(trip.id, true);

  const link = buat.data ? `${window.location.origin}/undangan/${buat.data.token}` : "";

  async function salin() {
    try {
      await navigator.clipboard.writeText(link);
      setTersalin(true);
    } catch {
      // Clipboard access can be refused. The link is selectable in its field.
      setTersalin(false);
    }
  }

  return (
    <section className="rounded-card border border-batu/15 bg-awan p-5 sm:p-6">
      <h2 className="text-h3 font-bold text-tinta">Ajak teman</h2>
      <p className="mt-1 text-base text-batu">
        Bikin link, lalu kirim ke grup. Siapa pun yang punya link bisa gabung, dan link mati sendiri
        setelah 7 hari.
      </p>

      <div className="mt-4 flex flex-wrap items-end gap-3">
        <div className="min-w-48 flex-1 sm:flex-none">
          <Select
            label="Yang gabung jadi"
            value={peran}
            onChange={(e) => setPeran(e.target.value as InviteRole)}
          >
            <option value="editor">Editor, bisa mengubah</option>
            <option value="viewer">Viewer, cuma lihat</option>
          </Select>
        </div>
        <Button
          variant="utama"
          loading={buat.isPending}
          icon={<Link2 size={18} strokeWidth={1.75} aria-hidden="true" />}
          onClick={() => {
            setTersalin(false);
            buat.mutate(peran);
          }}
        >
          Bikin link
        </Button>
      </div>

      {buat.error ? (
        <div className="mt-4">
          <PesanGagal>{pesanError(buat.error)}</PesanGagal>
        </div>
      ) : null}

      {buat.data ? (
        <div className="mt-4 rounded-button bg-langit-siang/60 p-4">
          <p role="status" className="text-small font-semibold text-tinta">
            Link {PERAN[buat.data.role].toLowerCase()} siap. Salin sekarang, karena nggak akan
            ditampilkan lagi.
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            <input
              readOnly
              value={link}
              aria-label="Link undangan"
              onFocus={(e) => e.target.select()}
              className="min-h-11 min-w-0 flex-1 basis-56 rounded-input border border-batu/30 bg-awan px-3 text-base text-tinta"
            />
            <Button
              icon={
                tersalin ? (
                  <Check size={18} strokeWidth={1.75} aria-hidden="true" />
                ) : (
                  <Copy size={18} strokeWidth={1.75} aria-hidden="true" />
                )
              }
              onClick={() => void salin()}
            >
              {tersalin ? "Tersalin" : "Salin link"}
            </Button>
          </div>
        </div>
      ) : null}

      <h3 className="mt-6 text-base font-bold text-tinta">Link yang masih aktif</h3>
      {cabut.error ? <PesanGagal>{pesanError(cabut.error)}</PesanGagal> : null}
      {error && !aktif ? (
        <GagalMuat error={error} onUlang={() => void refetch()} />
      ) : !aktif ? (
        <Rangka className="mt-2 h-14" />
      ) : aktif.length === 0 ? (
        <p className="mt-1 text-base text-batu">Belum ada.</p>
      ) : (
        <ul className="mt-1 flex flex-col divide-y divide-batu/15">
          {aktif.map((inv) => (
            <li key={inv.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
              <span className="text-base text-tinta">
                Link {PERAN[inv.role].toLowerCase()}
                <span className="block text-small text-batu">
                  Berlaku sampai {formatTanggal(new Date(inv.expires_at))}
                </span>
              </span>
              <Button
                variant="halus"
                className="text-bahaya"
                loading={cabut.isPending && cabut.variables === inv.id}
                onClick={() => {
                  // The link on screen would no longer work.
                  if (buat.data?.id === inv.id) buat.reset();
                  cabut.mutate(inv.id);
                }}
              >
                Cabut
              </Button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

type Aksi = { jenis: "keluarkan" | "owner" | "keluar"; siapa: Member };

function Daftar() {
  const trip = useTripIni();
  const user = useSession();
  const router = useRouter();
  const toast = useToast();
  const [aksi, setAksi] = useState<Aksi | null>(null);
  const peran = useUbahPeran(trip.id);
  const keluarkan = useKeluarkan(trip.id);
  const pindah = usePindahOwner(trip.id);
  const owner = trip.role === "owner";

  const buka = (a: Aksi) => {
    keluarkan.reset();
    pindah.reset();
    setAksi(a);
  };

  function jalankan() {
    if (!aksi) return;
    const { jenis, siapa } = aksi;
    if (jenis === "owner") {
      pindah.mutate(siapa.user_id, {
        onSuccess: () => {
          setAksi(null);
          toast.show(`${siapa.name} sekarang owner trip ini.`, "sukses");
        },
      });
      return;
    }
    keluarkan.mutate(
      { userId: siapa.user_id, diriSendiri: jenis === "keluar" },
      {
        onSuccess: () => {
          setAksi(null);
          if (jenis === "keluar") router.push("/trips");
          toast.show(jenis === "keluar" ? `Kamu keluar dari ${trip.name}.` : `${siapa.name} dikeluarkan.`, "sukses");
        },
      },
    );
  }

  return (
    <section className="rounded-card border border-batu/15 bg-awan p-5 sm:p-6">
      <h2 className="text-h3 font-bold text-tinta">Yang ikut ({trip.members.length})</h2>
      {peran.error ? (
        <div className="mt-3">
          <PesanGagal>{pesanError(peran.error)}</PesanGagal>
        </div>
      ) : null}

      <ul className="mt-2 flex flex-col divide-y divide-batu/15">
        {trip.members.map((m) => {
          const saya = m.user_id === user.id;
          return (
            <li key={m.user_id} className="flex flex-wrap items-center gap-x-4 gap-y-3 py-4">
              <Avatar name={m.name} src={m.avatar_url} />
              <div className="min-w-0 flex-1 basis-40">
                <p className="text-base font-semibold text-tinta wrap-anywhere">
                  {m.name}
                  {saya ? <span className="font-normal text-batu"> (kamu)</span> : null}
                </p>
                <p className="text-small text-batu">
                  {PERAN[m.role]} · gabung {formatTanggal(new Date(m.joined_at))}
                </p>
              </div>

              {owner && !saya ? (
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    aria-label={`Peran ${m.name}`}
                    value={m.role}
                    disabled={peran.isPending}
                    onChange={(e) => peran.mutate({ userId: m.user_id, role: e.target.value as InviteRole })}
                    className="min-h-11 rounded-button border border-batu/30 bg-awan px-3 text-base text-tinta"
                  >
                    <option value="editor">Editor</option>
                    <option value="viewer">Viewer</option>
                  </select>
                  <Button variant="halus" onClick={() => buka({ jenis: "owner", siapa: m })}>
                    Jadikan owner
                  </Button>
                  <Button
                    variant="halus"
                    className="text-bahaya"
                    onClick={() => buka({ jenis: "keluarkan", siapa: m })}
                  >
                    Keluarkan
                  </Button>
                </div>
              ) : null}

              {saya && !owner ? (
                <Button
                  variant="halus"
                  className="text-bahaya"
                  icon={<LogOut size={18} strokeWidth={1.75} aria-hidden="true" />}
                  onClick={() => buka({ jenis: "keluar", siapa: m })}
                >
                  Keluar dari trip
                </Button>
              ) : null}
            </li>
          );
        })}
      </ul>

      {aksi ? (
        <Konfirmasi
          open
          {...TEKS[aksi.jenis](aksi.siapa.name)}
          bahaya={aksi.jenis !== "owner"}
          loading={keluarkan.isPending || pindah.isPending}
          error={keluarkan.error ?? pindah.error}
          onYa={jalankan}
          onBatal={() => setAksi(null)}
        />
      ) : null}
    </section>
  );
}

const TEKS: Record<Aksi["jenis"], (nama: string) => { judul: string; isi: string; tombol: string }> = {
  keluarkan: (nama) => ({
    judul: `Keluarkan ${nama}?`,
    isi: "Dia nggak bisa membuka trip ini lagi. Yang sudah dia tambahkan tetap ada.",
    tombol: "Keluarkan",
  }),
  owner: (nama) => ({
    judul: `Jadikan ${nama} owner?`,
    isi: "Kamu jadi editor, dan cuma dia yang bisa mengembalikannya.",
    tombol: "Pindahkan kepemilikan",
  }),
  keluar: () => ({
    judul: "Keluar dari trip ini?",
    isi: "Kamu perlu link undangan baru kalau mau gabung lagi.",
    tombol: "Keluar dari trip",
  }),
};
