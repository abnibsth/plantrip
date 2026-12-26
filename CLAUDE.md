# PlanTrip

Aplikasi web untuk merencanakan liburan bareng dalam satu ruang bersama. Alur intinya: **voting tempat → masuk itinerary → biaya dibagi**.

Monorepo: `frontend/` (Next.js, TypeScript) dan `backend/` (Go). Database PostgreSQL.

## Dokumen

Baca dokumen yang relevan sebelum mengerjakan sesuatu. Jangan baca semuanya sekaligus.

| Kalau mengerjakan | Baca |
|---|---|
| Fitur apa pun | `docs/PRD.md` di bagian fitur itu |
| Tampilan atau landing page | `docs/DESIGN.md` |
| Struktur folder, auth, real-time, file, AI | `docs/ARCHITECTURE.md` |
| Tabel, query, migration | `docs/DATABASE.md` |
| Endpoint atau event WebSocket | `docs/API.md` |
| Server, Docker, backup, atau rilis | `docs/DEPLOY.md` |
| Menentukan langkah berikutnya | `docs/TASKS.md` |

Kalau dokumen dan kode bertentangan, tanya dulu. Kalau keputusan berubah, perbarui dokumennya di perubahan yang sama.

## Perintah

Semua lewat `Makefile` di root. Target ini dibuat di Fase 0.

```bash
make dev        # database, api (:8081), dan web (:3000)
make migrate    # jalankan migration
make gen        # generate kode dari openapi.yaml dan query SQL
make test       # test Go dan web
make lint       # golangci-lint, eslint, tsc --noEmit
```

## Aturan wajib

**Uang**
- Simpan sebagai integer rupiah (`BIGINT` / `int64`). Jangan pernah pakai float.
- Jumlah pembagian harus sama persis dengan total pengeluaran.

**Keamanan**
- Setiap endpoint di bawah `/trips/{tripId}` wajib mengecek keanggotaan dan peran di server. Bukan anggota mendapat `404`, bukan `403`.
- ID anak (item, poll, dokumen, dan lain-lain) selalu di-query bersama `trip_id`.
- API key tidak boleh ada di `frontend/` atau di variabel `NEXT_PUBLIC_*`, kecuali URL style peta.
- Jangan commit `.env`. Perbarui `.env.example` setiap ada variabel baru.

**API**
- `backend/openapi.yaml` adalah sumber kebenaran. Ubah file itu dulu, jalankan `make gen`, baru tulis kodenya.
- Jangan edit file hasil generate.
- Perubahan data selalu lewat REST. WebSocket hanya untuk menyiarkan perubahan dan presence.

**Frontend**
- Pakai token warna dari `docs/DESIGN.md`. Jangan tulis kode hex langsung di komponen.
- Server Component secara default. Pakai `"use client"` hanya kalau butuh interaksi.
- Semua teks UI berbahasa Indonesia. Nama variabel, komentar, dan commit berbahasa Inggris.
- Setiap halaman data punya keadaan loading, kosong, dan error.

**Backend**
- Alur kode: handler → service → store. Aturan bisnis ada di service.
- SQL ditulis lewat sqlc, tanpa ORM.
- Operasi yang mengubah lebih dari satu tabel memakai transaksi.

## Cara kerja

1. Kerjakan satu tugas dari `docs/TASKS.md` dalam satu waktu, sesuai urutan.
2. Untuk tugas yang menyentuh banyak file, tulis rencana singkat dulu.
3. Jalankan `make lint` dan `make test` sebelum bilang selesai.
4. Untuk perubahan tampilan, cek di lebar 375px dan 1440px.
5. Centang tugasnya di `docs/TASKS.md`.

Jangan menambah library besar atau fitur di luar PRD tanpa bertanya. Pakai versi stabil terbaru, dan cek dokumentasi resminya kalau ragu soal API sebuah library.
