# Arsitektur PlanTrip

## 1. Gambaran

```text
Browser
  ├── halaman ──────────► Next.js (frontend)
  ├── /api/v1/* ────────► Go (backend) ──► PostgreSQL
  └── /ws ──────────────► Go (backend)    ├──► Storage S3-compatible
                                        ├──► Layanan pencarian tempat
                                        └──► Penyedia AI
```

Go memegang semua logika bisnis dan data. Next.js hanya untuk tampilan. Jangan akses database dari Next.js.

## 2. Teknologi

| Bagian | Pilihan |
|---|---|
| Web | Next.js App Router, TypeScript strict, Tailwind CSS |
| Data di klien | TanStack Query |
| Form | React Hook Form dan Zod |
| Geser item | dnd-kit |
| Animasi | Motion, di aplikasi saja. Landing page pakai CSS, lihat DESIGN.md bagian 5 |
| Peta | MapLibre GL JS |
| API | Go, Chi, oapi-codegen |
| Database | PostgreSQL, pgx, sqlc, goose |
| WebSocket | coder/websocket |
| Test | `go test`, Vitest, Playwright |

## 3. Struktur folder

```text
plantrip/
├── CLAUDE.md
├── Makefile
├── docker-compose.yml      # database untuk pengembangan
├── deploy/                 # server produksi: Docker, Caddy, backup
├── .env.example
├── docs/
├── backend/
│   ├── openapi.yaml
│   ├── cmd/server/main.go
│   ├── db/
│   │   ├── migrations/
│   │   └── queries/
│   └── internal/
│       ├── config/
│       ├── httpapi/        # router, middleware, handler
│       ├── auth/
│       ├── trip/           # trip, anggota, undangan
│       ├── place/
│       ├── itinerary/
│       ├── poll/
│       ├── expense/        # budget dan patungan
│       ├── checklist/
│       ├── document/
│       ├── ai/
│       ├── realtime/       # hub WebSocket
│       └── store/          # hasil generate sqlc
└── frontend/
    ├── public/images/
    └── src/
        ├── app/
        │   ├── (marketing)/page.tsx
        │   ├── undangan/[token]/page.tsx
        │   └── (app)/trips/
        │       ├── page.tsx
        │       └── [tripId]/
        ├── components/ui/      # komponen dasar
        ├── features/           # itinerary, poll, expense, dan lain-lain
        └── lib/api/            # client dan tipe hasil generate
```

Buat folder saat dibutuhkan. Jangan membuat semuanya kosong di awal.

## 4. Kontrak API

1. Tulis perubahan di `backend/openapi.yaml`.
2. `make gen` membuat interface server Go lewat oapi-codegen dan tipe TypeScript lewat openapi-typescript.
3. Implementasikan.

CI menjalankan `make gen` lalu gagal kalau ada perbedaan file.

## 5. Login

- Google OAuth, authorization code flow dengan PKCE dan `state`, ditangani Go.
- Setelah berhasil, Go membuat session. Token acak 32 byte disimpan di cookie, dan hanya hash SHA-256-nya yang disimpan di database.
- Cookie: `HttpOnly`, `Secure` (di produksi), `SameSite=Lax`, berlaku 30 hari.
- Permintaan selain GET wajib punya header `Origin` yang sesuai `APP_URL`.
- Tujuan setelah login hanya boleh path internal, untuk mencegah open redirect.

Untuk pengembangan, `DEV_LOGIN=true` menyediakan login pengguna contoh. Server harus menolak menyala kalau opsi ini aktif saat `APP_ENV=production`.

### Alamat

Web dan API harus terlihat sebagai satu origin supaya cookie sederhana.

- **Lokal:** Next.js meneruskan `/api/*` ke `localhost:8081` lewat `rewrites`. WebSocket tersambung langsung ke `ws://localhost:8081/ws`.
- **Produksi:** Caddy mengarahkan `/api/*` ke Go dan sisanya ke Next.js. Berkasnya di `deploy/`, langkahnya di `docs/DEPLOY.md`. Jalur `/ws` ditambahkan bersama fitur real-time (Fase 3).

**Batas permintaan ada di Go, per alamat, di memori.** Hanya ada satu proses API, jadi tidak perlu Redis. `X-Forwarded-For` cuma dipercaya kalau datang dari alamat privat, yaitu Caddy, dan yang dibaca cuma isian terakhirnya. Di `development` batas ini mati, karena skrip pemeriksa login berulang kali.

### Keputusan saat membangunnya

Empat hal yang tidak kelihatan dari daftar di atas, tapi menentukan bentuk kodenya.

**`state` dan code verifier disimpan di cookie pendek, bukan di tabel.** Cookienya `HttpOnly`, umurnya 10 menit, dan `state` di dalamnya dibandingkan dengan `state` yang dipantulkan Google di URL. Penyerang yang tidak bisa memasang cookie kita juga tidak bisa membuat callback yang kita terima — persis jaminan yang diberikan tabel sementara, tanpa tabel yang harus dibuat, diindeks, dan disapu.

**Profil dibaca dari endpoint `userinfo`, bukan dari `id_token`.** Memverifikasi ID token dengan benar berarti mengambil JWKS Google, menyimpannya, mengikuti rotasi kunci, lalu memeriksa tanda tangan, issuer, audience, dan masa berlaku. Imbalannya cuma hemat satu kali jalan-pergi HTTPS saat login, dan tidak ada yang dipakai ulang setelahnya. Jalan-perginya lebih murah daripada risiko salahnya.

**Akun yang emailnya sudah ada akan disambungkan, bukan ditolak.** `UpsertUserByGoogleSub` hanya tahu cara menyelesaikan bentrok di `google_sub`, jadi baris lama dengan email yang sama tapi tanpa `google_sub` — buatan `DEV_LOGIN`, misalnya — akan jatuh di indeks `users_email_idx`. Google sudah memverifikasi alamatnya, jadi itu orang yang sama dan trip-nya harus tetap miliknya.

**Panel login pengembangan menanyakan `/health`, bukan `NODE_ENV`.** Build produksi Next adalah yang dijalankan `npm start` saat menguji di laptop, jadi `NODE_ENV` di frontend bicara soal build, bukan soal server. `/health` sudah melaporkan `env` milik API dan terbuka untuk umum, jadi satu panggilan menjawabnya tanpa menyalin `DEV_LOGIN` ke konfigurasi frontend.

## 6. Real-time

Semua perubahan lewat REST. Setelah transaksi berhasil di-commit, API menyiarkan event ke anggota yang membuka trip itu.

```text
Klien A ── PATCH item ──► API ──► commit ──► hub ──► Klien B, C
```

**Koneksi**
- Autentikasi memakai cookie session. Cek `Origin` saat handshake.
- Cek keanggotaan saat klien berlangganan ke trip.
- Kalau anggota dikeluarkan, putuskan langganannya saat itu juga.
- Server mengirim ping tiap 30 detik. Klien yang lambat diputus, jangan sampai menahan yang lain.

**Klien**
- Event memperbarui cache TanStack Query.
- Setelah putus, sambung lagi dengan jeda yang makin panjang dan sedikit acak, lalu ambil ulang data trip. Server tidak menyimpan riwayat event.
- Abaikan event yang `version`-nya sama atau lebih lama dari yang ada di cache.

**Bentrokan**

| Jenis perubahan | Penanganan |
|---|---|
| Teks, jam, biaya | Klien mengirim `version`. Kalau sudah usang, API membalas `409` berisi data terbaru |
| Urutan item | Server memproses satu per satu dengan mengunci baris trip. Yang terakhir berlaku |
| Centang dan suara | Yang terakhir berlaku |

Saat mendapat `409`, UI menampilkan versi terbaru dan tulisan pengguna berdampingan, lalu pengguna memilih.

Hub disimpan di memori, jadi cukup untuk satu instance API. Kalau nanti lebih dari satu, tambahkan Redis pub/sub di belakang interface yang sama.

## 7. Peta dan pencarian tempat

- Gaya peta diatur lewat `NEXT_PUBLIC_MAP_STYLE_URL`. Atribusi OpenStreetMap wajib tampil.
- Pencarian selalu lewat Go, di belakang interface:

```go
type PlaceSearcher interface {
    Search(ctx context.Context, query string, near *Point) ([]PlaceResult, error)
}
```

- Untuk pengembangan boleh memakai Nominatim publik. Aturannya: maksimal 1 permintaan per detik, `User-Agent` yang jelas, hasil di-cache, dan **tidak boleh untuk autocomplete**. Jadi pencarian berjalan saat tombol ditekan.
- Hasil disimpan di memori server selama 24 jam. Antrean lebih dari 4 detik dijawab `429`. Pencarian dibatasi ke Indonesia dan mengutamakan sekitar tempat pertama yang disimpan di trip.
- Dialog tambah tempat mencari di data Jelajah sendiri sambil diketik, tanpa memanggil server. Nominatim baru dipanggil saat tombol Cari ditekan.
- Sebelum rilis, pilih penyedia yang syarat pemakaiannya cocok, dan cek aturan penyimpanan datanya.

## 8. File

- Upload lewat API, dibatasi 10 MB dengan `http.MaxBytesReader`.
- Jenis file dicek dari byte awalnya. Yang diterima: PDF, JPG, PNG, WebP.
- Nama objek: `trips/{tripId}/{uuid}`. Nama asli hanya disimpan di database.
- Bucket privat. Unduhan memakai signed URL 5 menit setelah hak akses dicek, dengan `Content-Disposition: attachment`.
- Kalau dokumen atau trip dihapus, objek filenya juga dihapus. Kegagalan dicatat supaya bisa dibersihkan ulang.

## 9. AI

- Penyedia berada di belakang interface `Recommender`, sehingga bisa diganti.
- Minta output JSON dengan skema tetap, lalu validasi di Go. Kalau gagal, ulangi sekali, lalu tampilkan error.
- Cocokkan setiap usulan ke `PlaceSearcher`. Buang yang tidak ditemukan atau terlalu jauh dari tujuan.
- Catatan pengguna yang ikut dikirim diperlakukan sebagai data, bukan instruksi.
- Batas waktu 30 detik dan batas harian per pengguna dari `AI_DAILY_LIMIT`.

## 10. Variabel lingkungan

```dotenv
APP_ENV=development
APP_URL=http://localhost:3000
API_PORT=8081
DATABASE_URL=postgres://plantrip:plantrip@localhost:5434/plantrip?sslmode=disable
DEV_LOGIN=true

GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=

S3_ENDPOINT=
S3_REGION=
S3_BUCKET=
S3_ACCESS_KEY_ID=
S3_SECRET_ACCESS_KEY=

PLACES_PROVIDER=nominatim
PLACES_API_KEY=
PLACES_USER_AGENT=trip-planner-dev/1.0

AI_PROVIDER=
AI_API_KEY=
AI_MODEL=
AI_DAILY_LIMIT=10

API_ORIGIN=http://localhost:8081

NEXT_PUBLIC_WS_URL=ws://localhost:8081/ws
NEXT_PUBLIC_MAP_STYLE_URL=
```

Produksi memakai `deploy/.env`, contohnya di `deploy/.env.example`.

Server memvalidasi konfigurasi saat menyala dan menyebut variabel mana yang kurang. Variabel untuk fitur yang belum aktif boleh kosong.

API memakai port 8081 dan PostgreSQL memakai port 5434 di host, bukan 8080 dan 5432, supaya tidak bentrok dengan layanan lain yang biasa memakai port bawaan itu. Di dalam jaringan Docker, PostgreSQL tetap mendengarkan di 5432.

## 11. Pengujian

Yang wajib punya test:

- Pembagian biaya: sisa pembagian, nominal khusus, dan total yang selalu cocok.
- Saldo dan saran pembayaran: jumlah saldo selalu 0.
- Hak akses: tiap endpoint dicoba oleh owner, editor, viewer, dan bukan anggota.
- Pemindahan urutan itinerary, termasuk antarhari.
- Penutupan voting: seri, lewat batas waktu, dan ditutup dua kali.
- E2E: buat trip → undang → voting → itinerary → patungan.

Test database memakai PostgreSQL sungguhan, bukan mock.
