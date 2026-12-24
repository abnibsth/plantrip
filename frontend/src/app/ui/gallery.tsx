"use client";

import { MapPin, Plus, Trash2 } from "lucide-react";
import { useState } from "react";

import {
  Avatar,
  AvatarGroup,
  Button,
  Card,
  CardBody,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Dialog,
  Input,
  Textarea,
  useToast,
} from "@/components/ui";
import { StatusApi } from "@/components/status-api";
import { formatJam, formatRupiah, formatTanggal } from "@/lib/format";

/** Reference list so a swatch cannot drift from docs/DESIGN.md section 2. */
const TOKENS: { name: string; box: string; label: string }[] = [
  { name: "malam", box: "bg-malam", label: "text-kabut" },
  { name: "rimba", box: "bg-rimba", label: "text-awan" },
  { name: "daun", box: "bg-daun", label: "text-awan" },
  { name: "laut", box: "bg-laut", label: "text-awan" },
  { name: "fajar", box: "bg-fajar", label: "text-tinta" },
  { name: "matahari", box: "bg-matahari", label: "text-tinta" },
  { name: "kabut", box: "bg-kabut", label: "text-tinta" },
  { name: "awan", box: "bg-awan", label: "text-tinta" },
  { name: "tinta", box: "bg-tinta", label: "text-kabut" },
  { name: "batu", box: "bg-batu", label: "text-awan" },
  { name: "bahaya", box: "bg-bahaya", label: "text-awan" },
];

const ANGGOTA = [
  { name: "Budi Santoso" },
  { name: "Andi Wijaya" },
  { name: "Citra Dewi" },
  { name: "Dani Pratama" },
  { name: "Eka Putri" },
  { name: "Fajar Nugroho" },
];

export function Gallery() {
  const toast = useToast();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [hapusOpen, setHapusOpen] = useState(false);

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-12 px-4 py-12 sm:px-6">
      <header className="flex flex-col gap-2">
        <h1 className="text-h1">Komponen dasar</h1>
        <p className="prosa text-base text-batu">
          Galeri token dan komponen dari <code>docs/DESIGN.md</code>. Halaman ini
          buat ngecek tampilan, bukan bagian dari produk.
        </p>
      </header>

      <Section title="Status API">
        <StatusApi />
      </Section>

      <Section title="Warna">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {TOKENS.map((token) => (
            <div
              key={token.name}
              className={`flex min-h-20 flex-col justify-end rounded-card border border-batu/15 p-3 ${token.box}`}
            >
              <span className={`text-small font-semibold ${token.label}`}>
                {token.name}
              </span>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Tipografi">
        <div className="flex flex-col gap-4">
          <p className="text-h1">Judul H1 Bricolage</p>
          <p className="text-h2">Judul H2 Bricolage</p>
          <p className="text-h3">Judul H3 Bricolage</p>
          <p className="prosa text-base">
            Teks isi Plus Jakarta Sans. Lebar paragraf dibatasi sekitar 60
            karakter supaya nyaman dibaca, dan tidak ada teks di bawah 14px.
          </p>
          <p className="text-small text-batu">Teks kecil 14px untuk keterangan.</p>
          <p className="tabular text-h3">
            {formatRupiah(1250000)} · {formatTanggal("2026-03-14")} ·{" "}
            {formatJam("08:30")}
          </p>
        </div>
      </Section>

      <Section title="Tombol">
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="utama" icon={<Plus size={18} strokeWidth={1.75} />}>
            Mulai rencanain
          </Button>
          <Button variant="kedua">Lihat cara kerjanya</Button>
          <Button variant="halus">Batal</Button>
          <Button variant="bahaya" icon={<Trash2 size={18} strokeWidth={1.75} />}>
            Hapus trip
          </Button>
          <Button variant="kedua" loading>
            Menyimpan
          </Button>
          <Button variant="kedua" disabled>
            Nonaktif
          </Button>
          <Button variant="utama" size="besar">
            Bikin trip pertama
          </Button>
        </div>
      </Section>

      <Section title="Input">
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Nama trip" placeholder="Liburan ke Bromo" required />
          <Input
            label="Tujuan"
            hint="Kota atau nama tempatnya."
            placeholder="Probolinggo"
          />
          <Input
            label="Target budget"
            uang
            inputMode="numeric"
            defaultValue="1250000"
          />
          <Input
            label="Email"
            error="Formatnya belum benar. Contoh: budi@email.com"
            defaultValue="budi@"
          />
          <Input label="Tanggal mulai" type="date" disabled />
          <Textarea label="Catatan" placeholder="Bawa jaket, dingin banget." />
        </div>
      </Section>

      <Section title="Kartu">
        <div className="grid gap-4 sm:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Kawah Putih</CardTitle>
              <CardDescription>
                Danau kawah di Ciwidey. Dingin, jadi bawa jaket.
              </CardDescription>
            </CardHeader>
            <CardBody className="pt-4">
              <p className="flex items-center gap-2 text-small text-batu">
                <MapPin size={16} strokeWidth={1.75} aria-hidden="true" />
                Bandung, Jawa Barat
              </p>
            </CardBody>
            <CardFooter>
              <Button variant="kedua">Tambah ke jadwal</Button>
              <span className="tabular text-small text-batu">
                {formatRupiah(35000)} / orang
              </span>
            </CardFooter>
          </Card>

          <Card melayang>
            <CardHeader>
              <CardTitle>Kartu melayang</CardTitle>
              <CardDescription>
                Bayangan hanya dipakai saat kartunya mengambang atau sedang
                digeser.
              </CardDescription>
            </CardHeader>
            <CardBody className="pt-4">
              <AvatarGroup people={ANGGOTA} />
            </CardBody>
          </Card>
        </div>
      </Section>

      <Section title="Avatar">
        <div className="flex flex-wrap items-center gap-6">
          <Avatar name="Budi Santoso" size="kecil" />
          <Avatar name="Andi Wijaya" size="sedang" />
          <Avatar name="Citra Dewi" size="besar" />
          <AvatarGroup people={ANGGOTA} max={4} />
          <AvatarGroup people={ANGGOTA.slice(0, 2)} size="kecil" />
        </div>
      </Section>

      <Section title="Dialog">
        <div className="flex flex-wrap gap-3">
          <Button variant="kedua" onClick={() => setDialogOpen(true)}>
            Buka dialog
          </Button>
          <Button variant="bahaya" onClick={() => setHapusOpen(true)}>
            Dialog konfirmasi
          </Button>
        </div>

        <Dialog
          open={dialogOpen}
          onClose={() => setDialogOpen(false)}
          title="Undang teman"
          description="Siapa pun yang punya link ini bisa gabung ke trip kamu."
          footer={
            <>
              <Button variant="halus" onClick={() => setDialogOpen(false)}>
                Batal
              </Button>
              <Button
                variant="utama"
                onClick={() => {
                  setDialogOpen(false);
                  toast.show("Link undangan udah disalin.", "sukses");
                }}
              >
                Salin link
              </Button>
            </>
          }
        >
          <Input label="Link undangan" readOnly defaultValue="plantrip.id/u/x7k2" />
        </Dialog>

        <Dialog
          open={hapusOpen}
          onClose={() => setHapusOpen(false)}
          title="Hapus trip ini?"
          description="Semua jadwal, voting, dan catatan biaya ikut kehapus. Ini nggak bisa dibatalkan."
          footer={
            <>
              <Button variant="halus" onClick={() => setHapusOpen(false)}>
                Batal
              </Button>
              <Button
                variant="bahaya"
                onClick={() => {
                  setHapusOpen(false);
                  toast.show("Trip gagal dihapus. Coba lagi bentar.", "error");
                }}
              >
                Hapus trip
              </Button>
            </>
          }
        />
      </Section>

      <Section title="Toast">
        <div className="flex flex-wrap gap-3">
          <Button
            variant="kedua"
            onClick={() => toast.show("Jadwal udah kesimpan.", "sukses")}
          >
            Sukses
          </Button>
          <Button
            variant="kedua"
            onClick={() =>
              toast.show("Gagal nyimpen. Cek koneksi kamu, ya.", "error")
            }
          >
            Error (nggak hilang sendiri)
          </Button>
          <Button
            variant="kedua"
            onClick={() => toast.show("Andi baru gabung ke trip.", "info")}
          >
            Info
          </Button>
        </div>
      </Section>
    </main>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-h3 border-b border-batu/15 pb-2">{title}</h2>
      {children}
    </section>
  );
}
