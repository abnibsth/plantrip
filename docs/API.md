# API PlanTrip

Ini panduan awal. Setelah `backend/openapi.yaml` dibuat, file itu yang menjadi sumber kebenaran untuk bentuk request dan response.

Semua path diawali `/api/v1`. Kolom JSON memakai `snake_case`.

## Aturan umum

- Uang dikirim sebagai integer: `"amount": 100000`.
- Tanggal `2026-03-14`, jam `08:30`, waktu lengkap RFC 3339 UTC.
- PATCH pada data yang punya `version` wajib menyertakan `version` terakhir.
- Membuat pengeluaran dan pembayaran menerima `id` UUID dari klien. Mengirim ulang `id` yang sama tidak membuat data ganda.

### Bentuk error

```json
{
  "error": {
    "code": "version_conflict",
    "message": "Data ini baru saja diubah orang lain.",
    "fields": {},
    "current": {}
  }
}
```

| Status | `code` | Kapan |
|---|---|---|
| 400 | `bad_request` | JSON rusak |
| 401 | `unauthenticated` | Belum login atau session habis |
| 403 | `forbidden` | Anggota, tapi perannya tidak cukup |
| 404 | `not_found` | Tidak ada, atau bukan anggota trip |
| 409 | `version_conflict` | `version` usang. `current` berisi data terbaru |
| 409 | `poll_closed` | Voting sudah tutup |
| 413 | `file_too_large` | Lebih dari 10 MB |
| 422 | `validation_failed` | Rincian per kolom ada di `fields` |
| 429 | `rate_limited` | Terlalu sering, atau kuota AI habis. Header `Retry-After` berisi lama menunggu dalam detik |
| 503 | `service_unavailable` | Layanan luar, misalnya pencarian tempat, sedang tidak menjawab |
| 503 | `not_configured` | Fitur ada di kode, tapi kuncinya belum dipasang di server |

## Endpoint

Kolom **Peran** adalah peran minimal.

### Akun

| Method | Path | Fungsi |
|---|---|---|
| GET | `/auth/google/start?next=/trips` | Mulai login |
| GET | `/auth/google/callback` | Selesai login |
| POST | `/auth/dev/login` | Masuk sebagai pengguna contoh. Hanya saat `DEV_LOGIN=true`, selain itu 404 |
| POST | `/auth/logout` | Keluar |
| GET | `/me` | Pengguna saat ini |

### Trip dan anggota

| Method | Path | Peran | Fungsi |
|---|---|---|---|
| GET | `/trips` | login | Daftar trip saya |
| POST | `/trips` | login | Buat trip |
| GET | `/trips/{tripId}` | viewer | Detail dan anggota |
| PATCH | `/trips/{tripId}` | owner | Ubah |
| DELETE | `/trips/{tripId}` | owner | Hapus |
| POST | `/trips/{tripId}/invites` | owner | Buat link. Token hanya tampil sekali |
| GET | `/trips/{tripId}/invites` | owner | Daftar link aktif |
| DELETE | `/trips/{tripId}/invites/{inviteId}` | owner | Cabut link |
| POST | `/invites/preview` | publik | Nama trip dan pengundang. Token di body |
| POST | `/invites/accept` | login | Gabung. Token di body |
| PATCH | `/trips/{tripId}/members/{userId}` | owner | Ubah peran |
| POST | `/trips/{tripId}/transfer` | owner | Pindahkan kepemilikan |
| DELETE | `/trips/{tripId}/members/{userId}` | owner atau diri sendiri | Keluarkan atau keluar |

`cover_url` hanya menerima foto bawaan (`/foto/….jpg`). URL luar ditolak, supaya satu anggota tidak bisa membuat browser anggota lain memanggil server pilihannya.

### Tempat dan itinerary

| Method | Path | Peran | Fungsi |
|---|---|---|---|
| GET | `/trips/{tripId}/places/search?q=` | editor | Cari tempat |
| GET, POST | `/trips/{tripId}/places` | viewer, editor | Daftar, tambah |
| PATCH, DELETE | `/trips/{tripId}/places/{placeId}` | editor | Ubah, hapus |
| GET, POST | `/trips/{tripId}/itinerary` | viewer, editor | Daftar, tambah |
| PATCH, DELETE | `/trips/{tripId}/itinerary/{itemId}` | editor | Ubah, hapus |
| POST | `/trips/{tripId}/itinerary/{itemId}/move` | editor | Pindah urutan atau hari |

Tempat yang disimpan membawa asalnya: `provider` `plantrip` (dari Jelajah, `provider_id` berisi slug) atau `nominatim` (hasil pencarian), dan kosong untuk pin manual. Menyimpan asal yang sama dua kali di satu trip menjawab `200` dengan tempat yang sudah ada, bukan membuat ganda.

Item itinerary boleh punya `place_id`, asalkan tempatnya ada di trip yang sama. Menghapus tempat tidak menghapus itemnya; `place_id`-nya jadi kosong.

Item baru yang punya jam disisipkan sesuai jamnya, dan item tanpa jam masuk paling akhir. Mengubah hari atau jam lewat PATCH menempatkan ulang item dengan aturan yang sama; mengubah isian lain tidak menggeser urutan.

Pindah urutan:

```json
{ "day": "2026-03-14", "before_item_id": null }
```

`before_item_id: null` berarti taruh paling akhir. `day: null` berarti belum dijadwalkan.

### Voting

| Method | Path | Peran | Fungsi |
|---|---|---|---|
| GET, POST | `/trips/{tripId}/polls` | viewer, editor | Daftar, buat |
| PUT | `/trips/{tripId}/polls/{pollId}/votes/me` | editor | Ganti semua pilihan saya |
| POST | `/trips/{tripId}/polls/{pollId}/close` | owner atau pembuat | Tutup |

Pilihan saya:

```json
{ "option_ids": ["…", "…"] }
```

Tutup voting, dan masukkan yang dipilih ke itinerary dalam satu transaksi:

```json
{ "winners": [{ "option_id": "…", "day": "2026-03-14" }] }
```

`winners` boleh kosong. Item baru memakai nama tempat dan `estimated_cost` dari pilihannya.

### Biaya

| Method | Path | Peran | Fungsi |
|---|---|---|---|
| GET | `/trips/{tripId}/budget` | viewer | Target, perkiraan, terpakai, per kategori |
| POST | `/trips/{tripId}/planned-costs` | editor | Tambah biaya rencana |
| PATCH, DELETE | `/trips/{tripId}/planned-costs/{id}` | editor | Ubah, hapus |
| GET, POST | `/trips/{tripId}/expenses` | viewer, editor | Daftar, catat |
| PATCH, DELETE | `/trips/{tripId}/expenses/{expenseId}` | owner atau pembuat | Ubah, hapus |
| GET | `/trips/{tripId}/balances` | viewer | Saldo dan saran pembayaran |
| POST | `/trips/{tripId}/settlements` | editor | Catat pembayaran antaranggota |
| DELETE | `/trips/{tripId}/settlements/{id}` | owner atau pembuat | Batalkan |

Catat pengeluaran dengan bagi rata:

```json
{
  "id": "2f0c6c1e-7f0b-4b55-9d0e-0a4f5f1f7c11",
  "title": "Makan siang",
  "category": "makan",
  "amount": 100000,
  "paid_by": "…",
  "spent_on": "2026-03-14",
  "split_type": "equal",
  "participant_ids": ["…", "…", "…"]
}
```

Untuk `custom`, ganti `participant_ids` dengan `splits: [{ "user_id": "…", "amount": 40000 }]`. Server menghitung pembagian rata; klien hanya menampilkan pratinjau.

### Checklist

| Method | Path | Peran | Fungsi |
|---|---|---|---|
| GET, POST | `/trips/{tripId}/checklist` | viewer, editor | Bersama dan pribadi milik saya |
| PATCH, DELETE | `/trips/{tripId}/checklist/{id}` | editor | Ubah, hapus |

### Dokumen

| Method | Path | Peran | Fungsi |
|---|---|---|---|
| GET, POST | `/trips/{tripId}/documents` | viewer, editor | Daftar, upload multipart |
| POST | `/trips/{tripId}/documents/{id}/download-url` | viewer | Signed URL 5 menit |
| DELETE | `/trips/{tripId}/documents/{id}` | owner atau pengunggah | Hapus |

Dokumen `private` hanya terlihat pengunggahnya. Untuk orang lain, termasuk owner, balasannya `404`.

### AI

| Method | Path | Peran | Fungsi |
|---|---|---|---|
| POST | `/trips/{tripId}/recommendations` | editor | Minta usulan tempat |

```json
{ "interests": ["alam", "kuliner"], "budget_per_person": 500000, "note": "bawa anak kecil" }
```

## WebSocket

Alamat: `/ws`, dengan cookie session.

Klien mengirim:

```json
{ "type": "subscribe", "trip_id": "…" }
```

Server mengirim:

```json
{
  "type": "itinerary.updated",
  "trip_id": "…",
  "actor_id": "…",
  "data": {}
}
```

| Event | Isi `data` |
|---|---|
| `trip.updated`, `trip.deleted` | Trip, atau ID |
| `member.joined`, `member.updated`, `member.left` | Anggota |
| `place.created`, `place.updated`, `place.deleted` | Tempat, atau ID |
| `itinerary.created`, `itinerary.updated`, `itinerary.deleted` | Item, atau ID |
| `itinerary.reordered` | Daftar ID per hari yang berubah |
| `poll.created`, `poll.voted`, `poll.closed` | Voting beserta hasilnya |
| `expenses.changed` | Kosong. Klien mengambil ulang biaya dan saldo |
| `checklist.changed` | Kosong. Hanya untuk item bersama |
| `documents.changed` | Kosong. Hanya untuk dokumen `trip` |
| `presence.updated` | Daftar anggota yang sedang membuka trip |
| `error` | Bentuknya sama dengan error REST |

Item pribadi dan dokumen `private` tidak pernah memicu event ke anggota lain.
