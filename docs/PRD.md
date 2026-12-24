# PRD: PlanTrip

## 1. Masalah

Merencanakan liburan bareng biasanya tercecer: ide tempat di grup chat, jadwal di spreadsheet, tiket di email, dan patungan di catatan satu orang. Akibatnya keputusan lama diambil dan hitungan uang rawan salah.

PlanTrip menyatukan semuanya dalam satu ruang per perjalanan.

## 2. Pengguna

Grup teman atau keluarga, sekitar 2 sampai 15 orang, liburan di Indonesia.

| Peran | Siapa | Kebutuhan utama |
|---|---|---|
| **Owner** | Yang membuat trip | Mengumpulkan keputusan tanpa menagih satu-satu |
| **Editor** | Teman yang ikut | Usul tempat, voting, catat pengeluaran |
| **Viewer** | Yang cuma mau lihat | Tahu jadwal dan lokasi |

### Hak akses

| Aksi | Owner | Editor | Viewer |
|---|:-:|:-:|:-:|
| Lihat isi trip | ✅ | ✅ | ✅ |
| Ikut voting | ✅ | ✅ | ❌ |
| Ubah itinerary, tempat, checklist | ✅ | ✅ | ❌ |
| Catat pengeluaran | ✅ | ✅ | ❌ |
| Ubah atau hapus pengeluaran | Semua | Buatannya sendiri | ❌ |
| Tutup voting | ✅ | Buatannya sendiri | ❌ |
| Upload dokumen | ✅ | ✅ | ❌ |
| Undang dan atur anggota | ✅ | ❌ | ❌ |
| Ubah detail trip, hapus trip | ✅ | ❌ | ❌ |

## 3. Alur utama

Contoh: enam orang mau ke Bandung.

1. Rani membuat trip "Bandung 3 Hari" dan membagikan link undangan.
2. Lima temannya login lalu bergabung.
3. Semua mengusulkan tempat. Rani membuka voting.
4. Voting ditutup. Tempat pemenang masuk itinerary beserta perkiraan biayanya.
5. Perkiraan biaya itu otomatis terhitung di budget.
6. Saat liburan, yang membayar mencatat pengeluaran.
7. PlanTrip menunjukkan siapa harus bayar ke siapa.

## 4. Fitur

Prioritas: **P0** = MVP, **P1** = setelah MVP, **P2** = pelengkap.

### 4.1 Akun dan trip (P0)

- Login dengan Google.
- Buat trip: nama, tujuan, tanggal mulai dan selesai, foto sampul (opsional).
- Undang lewat link. Link punya peran (editor atau viewer), berlaku 7 hari, dan bisa dicabut.

**Kriteria selesai**
- Membuka link undangan saat belum login akan kembali ke undangan itu setelah login.
- Link kedaluwarsa atau dicabut menampilkan pesan jelas, tanpa membocorkan isi trip.
- Trip selalu punya tepat satu owner. Owner tidak bisa keluar sebelum memindahkan kepemilikan.

### 4.2 Itinerary (P0)

- Tampilan per hari sesuai tanggal trip.
- Item: judul, tempat (opsional), jam (opsional), catatan, perkiraan biaya total untuk grup.
- Geser item untuk mengubah urutan atau pindah hari.

**Kriteria selesai**
- Urutan tetap sama setelah halaman dimuat ulang.
- Bisa diurutkan dengan keyboard, bukan hanya mouse.
- Kalau tanggal trip dipersingkat, item di hari yang hilang pindah ke "Belum dijadwalkan", bukan terhapus.

### 4.3 Peta (P0)

- Semua tempat tampil sebagai pin bernomor sesuai urutan hari.
- Filter per hari, dengan garis urutan kunjungan.
- Klik pin menyorot item di itinerary, dan sebaliknya.
- Cari tempat lalu simpan ke trip, atau taruh pin manual.

**Kriteria selesai**
- Garis di peta diberi keterangan sebagai urutan kunjungan, bukan rute jalan.
- Peta tetap punya alternatif berupa daftar tempat untuk pengguna screen reader.

### 4.4 Voting tempat (P1)

- Buat voting dari beberapa tempat, dengan batas waktu opsional.
- Satu orang boleh memilih lebih dari satu tempat, satu suara per tempat.
- Pilihan bisa diubah selama voting masih buka.
- Saat ditutup, yang menutup memilih tempat mana yang masuk itinerary. Suara terbanyak sudah tercentang otomatis.

**Kriteria selesai**
- Hasil seri tidak diputuskan sistem. Semua yang seri ditampilkan dan penutup voting yang memilih.
- Setelah batas waktu lewat, suara baru ditolak server.
- Tempat yang sama tidak masuk itinerary dua kali dari satu voting.

### 4.5 Budget (P1)

- Target budget per trip.
- **Perkiraan** = jumlah perkiraan biaya di itinerary + biaya rencana yang ditambah manual (misalnya penginapan).
- **Terpakai** = jumlah pengeluaran nyata.
- Rincian per kategori: transportasi, penginapan, makan, wisata, belanja, lainnya.

**Kriteria selesai**
- Perkiraan dan terpakai selalu dipisah, tidak pernah dijumlahkan.
- Ada peringatan saat perkiraan atau terpakai melewati target.

### 4.6 Patungan (P1)

- Catat pengeluaran: jumlah, siapa yang bayar, dan siapa yang ikut menanggung.
- Bagi rata atau isi nominal per orang.
- Ringkasan saldo dan saran pembayaran dengan jumlah transfer yang sedikit.
- Tandai pembayaran antaranggota yang sudah dilakukan.

**Aturan bagi rata**

Bagi total dengan jumlah peserta, lalu bagikan sisa rupiahnya satu per satu ke peserta yang paling awal bergabung. Kalau waktu gabungnya sama, urutkan berdasarkan ID.

> Rp100.000 dibagi 3 orang = Rp33.334 + Rp33.333 + Rp33.333

**Aturan saldo**

`saldo = dibayar − tanggungan + pembayaran dikirim − pembayaran diterima`

Saldo positif berarti berhak menerima, negatif berarti harus membayar. Total saldo semua anggota selalu 0.

**Saran pembayaran**

Pasangkan orang dengan utang terbesar dan orang dengan piutang terbesar, ulangi sampai semua saldo 0.

> Andi membayar Rp300.000 untuk Andi, Budi, dan Citra. Saldo: Andi +200.000, Budi −100.000, Citra −100.000. Saran: Budi bayar Andi Rp100.000 dan Citra bayar Andi Rp100.000.

**Kriteria selesai**
- PlanTrip hanya mencatat. Tidak ada uang yang diproses di aplikasi, dan ini tertulis di layar patungan.
- Anggota yang sudah keluar tetap muncul di riwayat dan saldo.

### 4.7 Checklist (P1)

- Dua jenis: **bersama** (misalnya tenda, bisa ditugaskan ke seseorang) dan **pribadi** (hanya terlihat pemiliknya).
- Template awal: pantai, gunung, kota.

**Kriteria selesai**
- Item pribadi tidak pernah dikirim ke anggota lain, termasuk lewat WebSocket.

### 4.8 Real-time (P1)

- Perubahan anggota lain muncul tanpa memuat ulang.
- Terlihat siapa yang sedang membuka trip.
- Kalau dua orang mengubah teks item yang sama, penyimpan kedua mendapat pemberitahuan dan melihat versi terbaru. Tulisannya sendiri tidak hilang.

**Kriteria selesai**
- Pada koneksi normal, perubahan muncul di layar lain dalam kurang dari 1 detik.
- Setelah koneksi putus lalu tersambung lagi, data otomatis menjadi yang terbaru.

### 4.9 Tiket dan reservasi (P2)

- Upload PDF, JPG, PNG, atau WebP sampai 10 MB per file.
- Bisa dikaitkan ke item itinerary.
- Bisa diatur terlihat semua anggota atau hanya pengunggah.

**Kriteria selesai**
- File tidak punya URL publik permanen. Link unduhan berlaku 5 menit.
- Jenis file dicek dari isinya, bukan dari ekstensinya.

### 4.10 Rekomendasi AI (P2)

- Masukan: tujuan, tanggal, jumlah orang, budget, dan minat.
- Hasil: beberapa usulan tempat beserta alasannya. Pengguna memilih mana yang disimpan.

**Kriteria selesai**
- AI tidak pernah mengubah trip langsung.
- Usulan yang tidak ditemukan di layanan peta tidak ditampilkan.
- Perkiraan harga dari AI diberi label "perkiraan, cek lagi".
- Ada batas pemakaian per pengguna per hari.
- Isi dokumen, email, dan data patungan tidak dikirim ke penyedia AI.

### 4.11 Landing page (P0)

Lihat `DESIGN.md` bagian 6. Tujuannya satu: pengunjung paham fungsi PlanTrip lalu menekan "Mulai rencanain".

## 5. Tidak dikerjakan

- Pemesanan hotel atau tiket.
- Pembayaran atau dompet digital.
- Aplikasi mobile native (web harus nyaman di HP).
- Chat grup.
- Edit teks ala Google Docs per huruf.
- Mata uang selain rupiah.

## 6. Kebutuhan umum

- **Performa:** LCP landing page di bawah 2,5 detik pada koneksi 4G.
- **Aksesibilitas:** WCAG 2.2 level AA.
- **Perangkat:** dua versi terakhir Chrome, Safari, Firefox, dan Edge. Lebar mulai 360px.
- **Waktu:** simpan UTC, tampilkan sesuai zona waktu trip (WIB, WITA, atau WIT).
- **Privasi:** trip bersifat privat secara default dan tidak diindeks mesin pencari.

## 7. Ukuran keberhasilan

- Trip yang punya minimal 2 anggota aktif dalam 24 jam setelah dibuat.
- Voting yang berakhir dengan tempat masuk itinerary.
- Trip yang mencatat minimal satu pengeluaran.

Target angkanya ditentukan setelah ada data pemakaian awal.
