# Desain PlanTrip

## 1. Arah

**Ide utama: satu halaman, satu hari di alam Indonesia.** Landing page dimulai saat fajar di gunung dan berakhir malam di tepi api unggun. Scroll menggerakkan waktu, jadi halamannya sendiri terasa seperti itinerary.

Suasana: segar, luas, hangat. Foto alam jadi pemeran utama, UI tenang di atasnya.

### Soal gambar referensi

`docs/referensi.png` dipakai untuk **suasananya saja**. Jangan tiru logo, nama, teks, foto, atau tata letaknya.

| Yang diambil | Yang dibuat berbeda |
|---|---|
| Foto alam memenuhi layar | Pemandangan berlapis yang punya kedalaman |
| Nama tempat sangat besar | Nama tempat muncul dari balik punggung gunung |
| Penanda posisi vertikal | Garis waktu dengan jam yang ikut bergerak |
| Kartu destinasi | Kartu voting hidup yang memperlihatkan fungsi produk |
| Teks kecil di atas foto | Teks minimal 16px dengan kontras yang lolos AA |

## 2. Warna

Nama diambil dari alam supaya gampang diingat.

| Token | Hex | Dipakai untuk |
|---|---|---|
| `malam` | `#0B2027` | Latar gelap, footer |
| `rimba` | `#14463B` | Warna brand, header aplikasi |
| `daun` | `#3E7D4F` | Sukses, status selesai |
| `laut` | `#0F7285` | Link, fokus, info |
| `fajar` | `#FF8A5B` | Tombol utama |
| `matahari` | `#FFC857` | Suara voting, sorotan |
| `kabut` | `#EEF4F0` | Latar aplikasi |
| `awan` | `#FFFFFF` | Permukaan kartu |
| `tinta` | `#10231F` | Teks utama |
| `batu` | `#4F635D` | Teks sekunder |
| `bahaya` | `#B3372B` | Error, hapus |

### Kontras yang sudah dihitung

| Teks | Latar | Rasio |
|---|---|---|
| tinta | kabut | 14,69 |
| batu | kabut | 5,75 |
| tinta | fajar | 7,05 |
| tinta | matahari | 10,65 |
| awan | rimba | 10,67 |
| awan | laut | 5,58 |
| awan | daun | 4,94 |
| laut | kabut | 5,00 |
| kabut | malam | 15,07 |
| bahaya | kabut | 5,38 |

**Tombol `fajar` selalu memakai teks `tinta`.** Teks putih di atasnya hanya 2,32 dan tidak lolos.

Oranye hanya untuk satu aksi terpenting per layar. Jangan bergantung pada warna saja untuk status; sertakan ikon atau teks.

## 3. Tipografi

- **Judul:** Bricolage Grotesque, tebal 700 sampai 800.
- **Teks dan UI:** Plus Jakarta Sans, tebal 400 sampai 700.

Keduanya dimuat lewat `next/font`. Angka uang memakai `font-variant-numeric: tabular-nums`.

| Gaya | Ukuran | Tinggi baris |
|---|---|---|
| Nama tempat di hero | `clamp(4.5rem, 17vw, 16rem)` | 0,85 |
| H1 | `clamp(2.25rem, 5vw, 4rem)` | 1,05 |
| H2 | `clamp(1.75rem, 3.5vw, 2.75rem)` | 1,15 |
| H3 | `1.25rem` | 1,3 |
| Teks | `1rem` | 1,6 |
| Kecil | `0.875rem` | 1,5 |

Lebar paragraf maksimal 60 karakter. Tidak ada teks di bawah 14px.

## 4. Bentuk dan jarak

- Skala jarak: 4, 8, 12, 16, 24, 32, 48, 64, 96, 128.
- Radius: 8px untuk input, 12px untuk tombol, 20px untuk kartu.
- Kartu di aplikasi memakai garis tipis. Bayangan hanya untuk elemen yang mengambang atau sedang digeser.
- Ikon: Lucide, garis 1,75px.
- Area sentuh minimal 44 × 44px.

## 5. Gerak

Animasikan `transform` dan `opacity` saja.

- Respons UI: 150 sampai 200ms.
- Masuk dan pindah: 300 sampai 500ms, `cubic-bezier(0.22, 1, 0.36, 1)`.
- Jangan membajak scroll. Kecepatan scroll tetap milik pengguna.
- Kalau `prefers-reduced-motion` aktif: matikan parallax dan gerakan otomatis, tampilkan keadaan akhirnya.

### Library mana

**Aplikasi** pakai Motion. Di sana geraknya memang animasi: kartu yang digeser, dialog yang masuk, daftar yang berubah urutan.

**Landing page** tidak pakai library animasi. Seluruh geraknya CSS, lewat dua custom property yang ditulis satu kali per frame (`--maju` untuk parallax, `--tampil` dan `--gambar` untuk yang muncul saat digulir). Lihat `frontend/src/features/landing/use-progres-gulir.ts`.

Alasannya anggaran di bagian 6: halaman itu dibatasi 180 KB JavaScript, dan lantai Next 16 dengan React 19 saja sudah 135 KB. Motion menambah sekitar 49 KB, jadi totalnya 206 KB, untuk tiga efek yang masing-masing satu baris hitungan. Diukur dengan `frontend/scripts/check-performa.mjs`; tanpa Motion halaman ini 165 KB.

Ada keuntungan kedua yang tidak diduga. Karena `prefers-reduced-motion` jadi urusan stylesheet, bukan hook, keadaan diamnya tidak bisa telat satu render. Dua bug gerak di halaman ini justru datang dari `useReducedMotion` yang menjawab `null` di render pertama. Perilakunya dikunci `frontend/scripts/check-gerak.mjs`, yang mengukur keduanya: mati saat reduced-motion aktif, dan benar-benar bergerak saat tidak.

## 6. Landing page

### Elemen yang selalu ada

**Header.** Transparan di atas hero, jadi `kabut` padat setelah digulir. Isi: logo PlanTrip, Cara kerja, Fitur, Masuk, dan tombol "Mulai rencanain".

**Garis waktu.** Di tepi kiri pada layar 1024px ke atas. Garis vertikal dengan lima titik, satu per bagian, dan jam yang berubah sesuai scroll. Tiap titik adalah link ke bagiannya. Di layar lebih kecil, sembunyikan dan tampilkan jam di atas judul tiap bagian.

**Warna langit.** Latar berpindah halus mengikuti waktu: fajar jingga pucat → pagi `kabut` → siang biru laut muda → senja `fajar` → `malam`. Teks tiap bagian harus lolos kontras di seluruh rentang perpindahan warnanya.

### 05.12 · Hero

Tinggi `100svh`. Susunan lapisan dari belakang ke depan:

1. Foto tempatnya, sebagai langit dan gunung jauh sekaligus.
2. Scrim gelap di sepertiga atas, lalu kabut tipis.
3. **Nama tempat raksasa.**
4. Punggung gunung dekat yang menutupi bagian bawah huruf, maksimal 20% tingginya supaya tetap terbaca.
5. Rumput dan pepohonan di depan.
6. Teks dan tombol.

Lapisan 1 dulunya gradien fajar dan siluet gunung jauh, sebelum ada fotonya. Lapisan 4 dan 5 tetap SVG: siluet gelap di depan lanskap terang itu memang seperti itu kalau difoto saat matahari terbit, dan geometrinya harus pasti karena potongan hurufnya diukur.

Scrim di lapisan 2 bukan selera. Langit di foto kebun teh cukup terang sehingga teks `awan` butuh scrim sekitar 76% opasitas di tempat paragraf berada supaya lolos AA. Karena itu scrim-nya dipekatkan di sepertiga atas lalu habis di 58%, bukan disebar rata: separuh bawah frame, tempat nama raksasa dan punggung gunung, dibiarkan bersih. `frontend/scripts/check-hero.mjs` mengambil sampel piksel asli di belakang teks untuk ketiga foto dan gagal di bawah 4.5.

Saat scroll, tiap lapisan bergerak dengan kecepatan berbeda. Ada kabut tipis yang bergeser pelan.

Teks:

> **H1:** Liburan bareng, tanpa ribut di grup chat.
>
> **Subteks:** Pilih tempat, susun jadwal, dan bagi biaya di satu ruang yang bisa diedit semua orang.
>
> **Tombol utama:** Mulai rencanain
>
> **Tombol kedua:** Lihat cara kerjanya

**Pemilih tempat.** Tiga pilihan di kanan bawah: Bromo, Bandung, Raja Ampat. Memilih satu akan mengganti nama raksasa dan pemandangannya. Tidak berganti otomatis. Muat gambar pilihan lain setelah halaman selesai dimuat.

H1 adalah kalimat di atas, bukan nama tempat.

### 08.00 · Pilih tempat

> **H2:** Semua usul. Semua pilih.
>
> Nggak ada lagi "terserah" yang berujung bingung. Buka voting, dan tempat pemenangnya langsung masuk jadwal.

Suasana: hutan dan air terjun pagi hari.

Visual: tiga kartu tempat besar yang **bisa diklik pengunjung**. Klik menambah suara dan avatar. Kartu dengan suara terbanyak naik sedikit dan mendapat tanda `matahari`. Beri label "Coba klik".

Isinya sekarang Pulau Padar, Nusa Penida, dan Borobudur. Sebelumnya tiga tempat di Bandung, tapi foto berlisensi yang ada bukan tempat-tempat itu, dan menaruh foto Padar di kartu bernama "Kawah Putih" persis yang dilarang di bagian "Yang dilarang di landing page". Jadi daftarnya mengikuti foto, bukan sebaliknya. Kalau nanti ada foto Bandung yang jelas lisensinya, ganti saja: kartunya tidak terikat tempat tertentu.

Pemenang voting ini adalah tempat yang dipakai di bagian 11.30, supaya satu halaman menceritakan satu perjalanan: tempat yang menang masuk ke itinerary.

### 11.30 · Susun rute

> **H2:** Dari daftar tempat jadi rencana harian.
>
> Geser untuk mengatur urutan. Petanya ikut berubah.

Suasana: pesisir siang hari yang terang.

Visual: itinerary satu hari di kiri, peta bergaya ilustrasi di kanan. Garis di peta tergambar mengikuti scroll dan menyentuh pin satu per satu. Pin yang tersentuh menyorot item di daftar. Pakai SVG, jangan muat library peta di landing page.

### 15.00 · Bagi biaya

> **H2:** Yang bayar siapa, yang utang siapa. Jelas.
>
> Catat sekali, PlanTrip yang hitung pembagiannya.

Suasana: warung di tepi sawah pada sore hari.

Visual: satu struk **Rp300.000** yang terpecah menjadi tiga bagian Rp100.000. Lalu muncul hasilnya: "Budi bayar Andi Rp100.000" dan "Citra bayar Andi Rp100.000".

### 17.45 · Siap berangkat

> **H2:** Tiket, barang bawaan, dan ide dadakan di tempat yang sama.

Suasana: senja di pantai.

Visual: tata letak seperti isi tas yang digelar di atas kain, bukan grid tiga kartu seragam. Isinya tiket, checklist yang tercentang, dan usulan dari AI.

Hanya tampilkan fitur yang sudah jadi. Kalau tiket atau AI belum rilis, beri label "Segera".

### 19.30 · Penutup

> **H2:** Tinggal berangkat.
>
> **Tombol:** Bikin trip pertama

Suasana: api unggun, siluet pegunungan, dan langit berbintang. Footer menyatu dengan pemandangan malam.

### Yang dilarang di landing page

- Testimoni, jumlah pengguna, atau logo partner palsu.
- Gradien ungu, efek kaca di semua tempat, dan grid kartu ikon yang seragam.
- Emoji sebagai ikon.
- Foto dengan keterangan lokasi yang salah.

### Ukuran layar kecil

- Hero tetap berlapis, tapi cukup 3 lapisan.
- Nama tempat memenuhi lebar layar. "RAJA AMPAT" ditulis dalam dua baris.
- Kartu voting digeser ke samping dengan kartu berikutnya sedikit terlihat.
- Peta berada di atas, daftar di bawahnya.

### Performa

- Total JavaScript halaman ini di bawah 180 KB setelah kompresi.
- Gambar AVIF dengan cadangan WebP lewat `next/image`.
- Gambar hero pertama diprioritaskan. Gambar lain dimuat belakangan.
- Tidak ada pergeseran tata letak (CLS di bawah 0,1).

Diukur dengan `frontend/scripts/check-performa.mjs` terhadap server produksi, bukan ditaksir. Terakhir diukur 24 Des 2026: **165 KB JS, CLS 0,0000**. Sekitar 135 KB dari angka itu lantai Next 16 dan React 19, jadi yang benar-benar bisa diatur cuma ~30 KB. Satu library animasi saja sudah melewatinya; lihat bagian 5.

## 7. Aset foto

Pakai foto sendiri atau foto berlisensi bebas. Catat setiap foto di `docs/CREDITS.md`: nama file, fotografer, sumber, lisensi, dan lokasi sebenarnya.

Lapisan hero butuh gambar dengan latar transparan. Sebelum asetnya ada, pakai bentuk gunung SVG sebagai pengganti supaya tata letak dan geraknya bisa dikerjakan dulu.

## 8. Tampilan aplikasi

Aplikasi lebih tenang dari landing page: latar `kabut`, kartu `awan`, foto hanya di sampul trip dan kartu tempat.

| Halaman | Isi |
|---|---|
| Daftar trip | Kartu bersampul, hitung mundur, avatar anggota |
| Itinerary | Daftar per hari di kiri, peta menetap di kanan |
| Voting | Kartu tempat besar, jumlah suara, siapa yang memilih |
| Biaya | Target, perkiraan, terpakai, lalu saldo dan saran pembayaran |
| Checklist | Tab Bersama dan Pribadi |
| Dokumen | Daftar file, dikelompokkan per hari |

Navigasi: sidebar di desktop, bar bawah berisi maksimal 5 menu di HP. Di HP, itinerary dan peta memakai tombol pengalih.

### Keadaan khusus

- **Kosong:** jelaskan langkah berikutnya beserta tombolnya. Contoh: "Belum ada tempat. Usulin yang pertama."
- **Loading:** skeleton sesuai bentuk konten.
- **Error:** bilang apa yang gagal dan cara memperbaikinya.
- **Koneksi putus:** bar tipis "Koneksi terputus. Menyambungkan lagi…"

## 9. Gaya bahasa

Santai, singkat, dan jelas. Sapa pengguna dengan "kamu" atau "kalian". Tombol memakai kata kerja: "Simpan perubahan", bukan "OK". Untuk uang dan penghapusan, utamakan jelas dibanding lucu.

Format: `Rp1.250.000`, `Sab, 14 Mar 2026`, `08.30 WIB`.
