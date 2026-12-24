# Tugas PlanTrip

Kerjakan dari atas ke bawah. Satu nomor kira-kira satu sesi Claude Code dan satu commit. Centang setelah lint dan test lolos.

## Fase 0: Fondasi

- [x] **0.1** Siapkan monorepo: `frontend/`, `backend/`, `docker-compose.yml` untuk PostgreSQL, `Makefile`, `.env.example`, `.gitignore`.
- [x] **0.2** API Go: konfigurasi, logging, `GET /api/v1/health`, dan berhenti dengan rapi.
- [x] **0.3** Pasang goose, sqlc, oapi-codegen, dan openapi-typescript. `make gen` berjalan.
- [x] **0.4** Web: token warna, font, dan komponen dasar (tombol, input, kartu, dialog, avatar, toast).
- [x] **0.5** CI: lint, test, build, dan cek hasil generate.

**Selesai kalau:** `make dev` menyalakan semuanya dan halaman web bisa memanggil health API.

## Fase 1: MVP

- [x] **1.1** Landing page: struktur, semua teks, dan hero berlapis dengan gunung SVG sementara.
- [x] **1.2** Landing page: garis waktu, warna langit, voting yang bisa diklik, peta SVG, dan struk patungan.
- [x] **1.3** Landing page: foto asli, versi HP, `prefers-reduced-motion`, dan cek performa.
  - Sembilan foto dipasang lewat `frontend/scripts/siapkan-foto.mjs` (37,2 MB → 2,8 MB). Enam dipakai, tiga disimpan karena lokasinya belum pasti. Kolom fotografer, sumber, dan lisensi di `docs/CREDITS.md` **masih kosong** dan harus diisi sebelum rilis publik.
- [x] **1.4** Login Google, session, dan login pengembangan.
  - `GOOGLE_CLIENT_ID` dan `GOOGLE_CLIENT_SECRET` **masih kosong** di `.env`. Alur Google-nya sudah jadi dan ada test-nya, tapi `/auth/google/start` menjawab `503 not_configured` sampai kuncinya dipasang. Redirect URI yang harus didaftarkan di konsol Google: `{APP_URL}/api/v1/auth/google/callback`.
  - `frontend/scripts/check-masuk.mjs` menjalani alur masuk–keluar di browser (375px dan 1440px). Skrip ini butuh database dan API hidup, jadi belum ikut CI seperti cek landing lainnya; itu bagian tugas 1.11.
  - `(app)/trips` baru keadaan kosongnya, supaya login punya tempat mendarat. Isinya tugas 1.5.
- [ ] **1.5** Buat, lihat, ubah, dan hapus trip. Middleware hak akses beserta test-nya.
- [ ] **1.6** Link undangan, bergabung, dan pengaturan anggota.
- [ ] **1.7** Itinerary: tambah, ubah, hapus.
- [ ] **1.8** Itinerary: geser urutan dan pindah hari, termasuk dengan keyboard.
- [ ] **1.9** Cari dan simpan tempat.
- [ ] **1.10** Peta yang tersambung dengan itinerary.
- [ ] **1.11** Test E2E alur MVP.

**Selesai kalau:** dua akun bisa menyusun itinerary yang sama dan melihat hasilnya setelah memuat ulang.

## Fase 2: Fitur grup

- [ ] **2.1** Voting: buat, pilih, ubah pilihan.
- [ ] **2.2** Tutup voting dan masukkan pemenang ke itinerary.
- [ ] **2.3** Logika pembagian biaya, saldo, dan saran pembayaran. Mulai dari test.
- [ ] **2.4** Layar pengeluaran dan pembayaran.
- [ ] **2.5** Layar budget.
- [ ] **2.6** Checklist bersama, pribadi, dan template.

**Selesai kalau:** alur utama di PRD bagian 3 bisa dijalankan dari awal sampai akhir.

## Fase 3: Real-time

- [ ] **3.1** Hub WebSocket: autentikasi, langganan, ping, dan pemutusan klien lambat.
- [ ] **3.2** Siarkan event dari semua perubahan yang ada.
- [ ] **3.3** Klien: perbarui cache dan sambung ulang.
- [ ] **3.4** Presence dan layar bentrokan `409`.
- [ ] **3.5** Test dengan dua browser, termasuk saat koneksi putus.

**Selesai kalau:** kriteria PRD 4.8 terpenuhi.

## Fase 4: Pelengkap

- [ ] **4.1** Upload, unduh, dan hapus dokumen. Pilih storage S3-compatible yang masih dirawat untuk lokal.
- [ ] **4.2** Rekomendasi AI, validasi tempat, dan batas harian.
- [ ] **4.3** Pilih penyedia peta dan pencarian untuk produksi.
- [ ] **4.4** Periksa keamanan: hak akses, upload, rate limit, header, dan rahasia yang bocor.
- [ ] **4.5** Deploy, backup database yang sudah dicoba dipulihkan, dan pencatatan error.

## Contoh prompt

**Sesi pertama**

```text
Baca CLAUDE.md dan docs/TASKS.md. Kerjakan tugas 0.1 saja.
Tulis rencana singkat dulu dan tunggu persetujuan saya sebelum membuat file.
```

**Landing page**

```text
Kerjakan tugas 1.1. Baca docs/DESIGN.md seluruhnya dan lihat docs/referensi.png
untuk suasananya, jangan ditiru. Setelah selesai, cek tampilannya di 375px dan
1440px, lalu perbaiki yang kurang sebelum lapor.
```

**Sesi berikutnya**

```text
Lanjut ke tugas berikutnya yang belum dicentang di docs/TASKS.md.
Baca bagian dokumen yang relevan dulu.
```

**Sebelum commit**

```text
Tinjau perubahan ini terhadap kriteria selesai di PRD dan aturan di CLAUDE.md.
Perbaiki yang melanggar, lalu jalankan make lint dan make test.
```
