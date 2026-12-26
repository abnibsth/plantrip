# PlanTrip

Aplikasi web untuk merencanakan liburan bareng dalam satu ruang bersama.

Rencana liburan grup biasanya tercecer: ide tempat di grup chat, jadwal di spreadsheet, tiket di email, dan patungan di catatan satu orang. Keputusan jadi lama diambil, dan hitungan uangnya rawan salah.

PlanTrip menyatukan semuanya per perjalanan, dengan satu alur inti:

> **voting tempat → masuk itinerary → biaya dibagi**

Tempat yang menang voting langsung jadi item itinerary beserta perkiraan biayanya. Perkiraan itu masuk ke budget. Saat liburan, yang membayar tinggal mencatat pengeluaran, dan PlanTrip menghitung siapa harus transfer ke siapa.

---

## Status

**Masih dibangun.** Fase 1 (MVP) sedang jalan. Yang sudah ada:

| | Keadaan |
|---|---|
| Fondasi: monorepo, Makefile, migration, generate kode, CI | ✅ Selesai |
| Landing page | ✅ Selesai |
| Login Google, session, login pengembangan | ✅ Selesai |
| Trip, undangan, itinerary, peta | 🚧 Berikutnya |
| Voting, budget, patungan, checklist | ⬜ Fase 2 |
| Real-time dan presence | ⬜ Fase 3 |
| Dokumen, rekomendasi AI, deploy | ⬜ Fase 4 |

Daftar lengkapnya ada di [`docs/TASKS.md`](docs/TASKS.md).

## Teknologi

| Bagian | Pilihan |
|---|---|
| Web | Next.js 16 App Router, React 19, TypeScript strict, Tailwind CSS v4 |
| Data di klien | TanStack Query |
| Peta | MapLibre GL JS |
| API | Go 1.27, Chi, oapi-codegen |
| Database | PostgreSQL 17, pgx, sqlc, goose |
| Real-time | WebSocket (coder/websocket) |
| Test | `go test`, Vitest, Playwright |

Kontrak API ditulis sekali di [`backend/openapi.yaml`](backend/openapi.yaml). `make gen` membuat interface server Go dan tipe TypeScript dari sana, jadi frontend dan backend tidak bisa diam-diam berbeda pendapat.

## Menjalankan di lokal

**Yang dibutuhkan:** Go 1.27+, Node 20+, Docker (untuk PostgreSQL), dan GNU Make.

```bash
git clone <repo-ini>
cd PlanTrip

cp .env.example .env     # isi seperlunya, lihat catatan di bawah
make dev                 # database + API (:8081) + web (:3000)
```

Di terminal lain, siapkan tabelnya:

```bash
make migrate
```

Buka <http://localhost:3000>. Untuk masuk tanpa menyiapkan Google dulu, pastikan `DEV_LOGIN=true` di `.env` — halaman `/masuk` akan menampilkan panel **Login pengembangan** yang membuatkan akun contoh. Isi emailnya kalau mau berpura-pura jadi orang kedua.

Port yang dipakai: web **3000**, API **8081**, PostgreSQL **5434**.

### Login Google

Opsional selama pengembangan. Untuk menyalakannya, buat OAuth client di Google Cloud Console, lalu:

- Redirect URI yang didaftarkan: `http://localhost:3000/api/v1/auth/google/callback`
- Isi `GOOGLE_CLIENT_ID` dan `GOOGLE_CLIENT_SECRET` di `.env`

Selama kosong, `/auth/google/start` menjawab `503 not_configured` dan tombolnya memberi tahu kenapa.

## Perintah

Semuanya lewat `Makefile` di root. `make` tanpa argumen menampilkan daftarnya.

| Perintah | Fungsi |
|---|---|
| `make dev` | Database, API, dan web sekaligus |
| `make migrate` | Jalankan migration |
| `make migrate-new name=...` | Buat file migration baru |
| `make gen` | Generate kode dari `openapi.yaml` dan query SQL |
| `make test` | Test Go dan web |
| `make lint` | golangci-lint, eslint, dan `tsc --noEmit` |
| `make db-reset` | Hapus volume database dan mulai dari nol |

Selain itu ada beberapa skrip pemeriksa di `frontend/scripts/` yang menjalankan browser sungguhan: budget performa landing page, kontras teks di atas foto, `prefers-reduced-motion`, dan alur masuk–keluar. Sebagian besar ikut CI.

## Struktur

```text
backend/            API Go
  openapi.yaml        sumber kebenaran bentuk request dan response
  cmd/server/         entry point
  db/                 migration (goose) dan query (sqlc)
  internal/           config, httpapi, auth, store, dan seterusnya
frontend/           Next.js
  src/app/            route
  src/components/ui/  komponen dasar
  src/features/       fitur per bagian
  scripts/            pemeriksa berbasis browser
deploy/             berkas server produksi: Docker, Caddy, backup
docs/               PRD, arsitektur, database, API, desain, daftar tugas
```

## Dokumen

| File | Isi |
|---|---|
| [`docs/PRD.md`](docs/PRD.md) | Masalah, pengguna, hak akses, dan semua fitur beserta kriteria selesainya |
| [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) | Struktur folder, kontrak API, login, real-time, file, AI |
| [`docs/DATABASE.md`](docs/DATABASE.md) | Tabel, indeks, dan aturan query |
| [`docs/API.md`](docs/API.md) | Daftar endpoint dan bentuk error |
| [`docs/DESIGN.md`](docs/DESIGN.md) | Token warna, tipografi, gerak, dan rancangan landing page |
| [`docs/DEPLOY.md`](docs/DEPLOY.md) | Menaruh PlanTrip di server, memperbarui, dan backup |
| [`docs/TASKS.md`](docs/TASKS.md) | Urutan pengerjaan |
| [`CLAUDE.md`](CLAUDE.md) | Aturan yang berlaku untuk siapa pun yang menulis kode di sini |

## Aturan yang tidak dinegosiasikan

Beberapa keputusan yang sengaja dipegang ketat, karena melanggarnya menimbulkan bug yang sulit dilihat:

- **Uang disimpan sebagai integer rupiah** (`BIGINT` / `int64`), tidak pernah float. Jumlah pembagian harus sama persis dengan total pengeluaran.
- **Setiap endpoint di bawah `/trips/{tripId}` memeriksa keanggotaan di server.** Bukan anggota mendapat `404`, bukan `403`, supaya keberadaan sebuah trip tidak bocor.
- **ID anak selalu di-query bersama `trip_id`.**
- **Token session tidak pernah disimpan utuh.** Hanya hash SHA-256-nya yang masuk database, jadi dump database tidak bisa dipakai masuk.
- **API key tidak boleh ada di `frontend/` atau `NEXT_PUBLIC_*`,** kecuali URL style peta.
- **File hasil generate tidak diedit tangan.** Ubah `openapi.yaml` atau query SQL-nya, lalu `make gen`.

## Catatan

Kredit foto dicatat di [`docs/CREDITS.md`](docs/CREDITS.md) dan tampil di halaman `/kredit-foto`. Setiap foto baru harus punya fotografer, sumber, dan lisensi di kedua tempat itu.
