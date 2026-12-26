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
| `tunas` | `#8EDB5C` | Tombol utama |
| `matahari` | `#FFD93D` | Suara voting, sorotan |
| `kabut` | `#EEF4F0` | Latar aplikasi |
| `awan` | `#FFFFFF` | Permukaan kartu |
| `tinta` | `#10231F` | Teks utama |
| `batu` | `#4F635D` | Teks sekunder |
| `bahaya` | `#B3372B` | Error, hapus |
| `toska` | `#5CC4BF` | Hiasan alam: laut dangkal |
| `pucuk` | `#A9D18E` | Hiasan alam: daun muda, daratan di peta ilustrasi |
| `pasir` | `#F3E3C3` | Hiasan alam: pantai |
| `bata` | `#D9694A` | Hiasan alam: balon udara, payung pantai |
| `kayu` | `#7A5A3C` | Hiasan alam: perahu, batang pohon |
| `tanah` | `#0F2F2A` | Padang rumput malam: kemah 19.30 dan footer |

Tiga warna terakhir hanya untuk pemandangan dan ilustrasi, bukan untuk teks.

### Kontras yang sudah dihitung

| Teks | Latar | Rasio |
|---|---|---|
| tinta | kabut | 14,69 |
| batu | kabut | 5,75 |
| tinta | tunas | 9,70 |
| tinta | matahari | 11,89 |
| awan | rimba | 10,67 |
| awan | laut | 5,58 |
| awan | daun | 4,94 |
| laut | kabut | 5,00 |
| kabut | malam | 15,07 |
| bahaya | kabut | 5,38 |

**Tombol `tunas` selalu memakai teks `tinta`.** Teks putih di atasnya hanya 1,69 dan tidak lolos.

Hijau `tunas` hanya untuk satu aksi terpenting per layar. Jangan pakai oranye, terakota, atau krem sebagai warna UI. Jangan bergantung pada warna saja untuk status; sertakan ikon atau teks.

## 3. Tipografi

- **Judul:** Baloo 2, tebal 700 sampai 800. Bulat dan ramah, supaya terasa liburan.
- **Teks dan UI:** Nunito, tebal 400 sampai 800. `font-semibold` berarti 700 dan `font-bold` 800, karena Nunito tampak lebih tipis dari angkanya. Ujung hurufnya sama-sama bulat.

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

Gerak yang terikat scroll di luar hero memakai *scroll-driven animations* bawaan browser (`animation-timeline`), tanpa JavaScript: judul berdiri per kata, panel datang miring 3D lalu tegak, pulau voting naik dari laut, foto lebar mengecil perlahan, gunung dan bulan di kemah terbit, dan pesawat kertas di tepi atas menunjukkan sejauh mana halaman sudah dibaca. Keadaan dasarnya adalah keadaan akhir, jadi browser yang belum mendukung dan pengguna `prefers-reduced-motion` langsung melihat halaman jadi. Semua gerak selesai sebelum bloknya sampai setengah layar, supaya tidak ada tombol yang masih bergerak saat diklik.

Alasannya anggaran di bagian 6: halaman itu dibatasi 180 KB JavaScript, dan lantai Next 16 dengan React 19 saja sudah 135 KB. Motion menambah sekitar 49 KB, jadi totalnya 206 KB, untuk tiga efek yang masing-masing satu baris hitungan. Diukur dengan `frontend/scripts/check-performa.mjs`; tanpa Motion halaman ini 165 KB.

Ada keuntungan kedua yang tidak diduga. Karena `prefers-reduced-motion` jadi urusan stylesheet, bukan hook, keadaan diamnya tidak bisa telat satu render. Dua bug gerak di halaman ini justru datang dari `useReducedMotion` yang menjawab `null` di render pertama. Perilakunya dikunci `frontend/scripts/check-gerak.mjs`, yang mengukur keduanya: mati saat reduced-motion aktif, dan benar-benar bergerak saat tidak.

## 6. Landing page

### Elemen yang selalu ada

**Header.** Transparan di atas hero, jadi `kabut` padat setelah digulir. Isi: logo PlanTrip, Jelajah, Cara kerja, Fitur, Masuk, dan tombol "Mulai rencanain". Link ke bagian halaman, di header maupun di garis waktu, meluncur ke tujuannya dan tidak melompat, kecuali kalau pengunjung meminta gerak dikurangi.

**Garis waktu.** Di tepi kiri pada layar 1024px ke atas. Garis vertikal dengan enam titik, satu per bagian, dan jam yang berubah sesuai scroll. Tiap titik adalah link ke bagiannya. Di layar lebih kecil, sembunyikan dan tampilkan jam di atas judul tiap bagian.

**Warna langit.** Latar berpindah halus mengikuti waktu: hijau embun → pagi `kabut` → siang biru laut muda → sore hijau daun muda → biru petang pucat → `malam`. Semuanya warna muda yang diambil dari fotonya, supaya halaman terasa segar dan teks tetap terbaca. Perpindahan senja ke malam dibawa foto, bukan gradien polos. Teks tiap bagian harus lolos kontras di seluruh rentang perpindahan warnanya.

### 05.12 · Hero

Tinggi `100svh`. Susunan lapisan dari belakang ke depan:

1. Foto tempatnya, tanpa blok warna di atasnya.
2. Scrim biru di belakang teks.
3. **Nama tempat raksasa.**
4. Foto yang sama sekali lagi, dipotong mengikuti garis punggung bukit. Lapisan ini menutupi bagian bawah huruf, maksimal 20% tingginya supaya tetap terbaca.
5. Teks dan tombol.

Lapisan 4 menempel persis di atas lapisan 1, jadi hurufnya tampak tenggelam di lanskap aslinya. Sebelumnya bagian ini siluet SVG gelap, dan akibatnya seperlima bawah layar jadi blok hitam kosong. Garis potongnya tetap SVG karena geometrinya harus pasti.

Scrim di lapisan 2 memakai `mix-blend-mode: multiply` dengan warna `langit-hero`. Awan putih berubah jadi langit biru, bukan abu-abu, dan tidak ada piksel di belakang teks yang bisa lebih terang dari warna itu. Scrim penuh sampai 36% tinggi hero lalu habis di 62%, jadi separuh bawah foto bersih. `frontend/scripts/check-hero.mjs` mengambil sampel piksel asli di belakang teks untuk setiap foto dan gagal di bawah 4.5.

Di bawah scrim ada satu lapisan `mix-blend-mode: color` dengan warna yang sama, supaya langit kuning tidak berubah hijau.

Nama dua kata seperti RAJA AMPAT ditulis satu baris dengan huruf lebih kecil di layar 640px ke atas (`nama-panjang`), karena dua baris ukuran penuh akan menabrak tombol.

Saat scroll, foto dan nama tempat bergerak dengan kecepatan berbeda: kamera maju ke dalam lembah dan nama tempatnya rebah ke belakang. Di komputer, pemandangan dan nama ikut menoleh ke arah mouse. Saat halaman dibuka atau tempat diganti, hurufnya berdiri satu per satu. Ada kabut tipis di kaki huruf dan kawanan burung di langit (`hero-hidup.tsx`); burungnya gelap supaya teks di depannya tetap lolos kontras.

Teks:

> **H1:** Liburan bareng, tanpa ribut di grup chat.
>
> **Subteks:** Pilih tempat, susun jadwal, dan bagi biaya di satu ruang yang bisa diedit semua orang.
>
> **Tombol utama:** Mulai rencanain
>
> **Tombol kedua:** Cari tempat jalan-jalan

**Pemilih tempat.** Sepuluh pilihan dari barat ke timur: Toba, Belitung, Bandung, Dieng, Bromo, Bali, Rinjani, Padar, Derawan, Raja Ampat. Bentuknya deretan foto kecil di kanan bawah dengan panah di kedua sisi; di HP deretannya bisa digeser. Nama tempat tidak ditulis di sana karena sudah jadi huruf raksasa. Memilih satu akan mengganti nama raksasa dan pemandangannya, begitu fotonya selesai diunduh.

Pemandangan pembuka berganti setiap hari, tengah malam WIB, dan dipilih di server. Selama halaman terbuka, tidak ada yang berganti otomatis. Setelah halaman selesai dimuat, hanya foto tetangga kiri dan kanan yang ikut diunduh.

Letak tempat dan kredit fotonya tampil di kiri bawah (di HP: di atas deretan foto). Datanya di `frontend/src/features/landing/tempat-hero.ts`. Menambah tempat berarti menambah satu baris di sana, satu foto berlisensi bebas, dan satu baris di `docs/CREDITS.md`.

H1 adalah kalimat di atas, bukan nama tempat.

### 06.30 · Jelajah

> **H2:** Dari laut ke gunung, dari Sumatera sampai Papua.
>
> Pilih daerahnya, terus geser. Makin ke kanan makin tinggi. Klik tempatnya buat lihat ceritanya, letaknya di Google Maps, dan langsung simpan ke trip kamu.

Visual: tempat wisata alam berdiri di satu panorama yang bisa digeser, satu panorama per daerah. Ada 16 daerah dan 176 tempat. Tanah di bawah tiap tempat digambar dari ketinggian aslinya. Ada saringan jenis, tombol "Pilihin dong", dan tiga tampilan: Panorama, Peta, dan Daftar. Datanya di `frontend/src/features/jelajah/`: `tempat.ts` (Jakarta), `bandung.ts`, dan satu file per daerah di `daerah/`. Daftar daerahnya, beserta zona waktunya, di `kota.ts`.

- Jarak dihitung dari patokan tiap daerah, misalnya Monas untuk Jakarta dan Bandara Ngurah Rai untuk Bali. Saringan hanya menawarkan jenis yang ada di daerah itu, jadi Bandung tidak punya "Laut".
- **Gerak** di panorama: sinar matahari berputar, awan, burung, balon udara, dan asap gunung di langit; ombak dan perahu di laut; pohon, payung pantai, dan air terjun di samping pin sesuai jenis tempatnya. Pin tumbuh dari tanah satu per satu saat pertama terlihat dan setiap ganti daerah atau saringan. Gunung jauh bergeser lebih pelan saat panorama digeser. Semuanya CSS dan berhenti kalau pengunjung meminta gerak dikurangi. Gambarnya di `suasana.tsx`, dibuat di server supaya tidak menambah JavaScript.
- **Semua daerah** menampilkan seluruh tempat sekaligus. Panoramanya hanya menggambar pin yang dekat dengan layar, dan daftarnya dikelompokkan per daerah di kotak yang bisa digulir sendiri.
- **Peta** memakai MapLibre dan OpenFreeMap. Librarynya baru dimuat setelah tombol Peta ditekan. Tiap pin berupa foto bulat dengan cincin warna sesuai jenis tempatnya. Pin yang bertumpuk digabung dengan angka, dan mengekliknya memperbesar peta. Tempat yang dipilih selalu tampil.
- **Kartu detail**: foto besar yang pelan-pelan mendekat, cerita, jarak sebagai garis yang ditempuh sebuah titik, ketinggian sebagai bendera di gunung (penuh = Rinjani, 3.726 m), lalu "Dekat dari sini" berisi empat tempat terdekat di daerah yang dipilih.
- **Galeri**: sampai empat foto per tempat, dipilih lewat cetakan kecil di atas foto. Datanya di `galeri.ts`. Kreditnya mengikuti foto yang sedang tampil.
- **Google Maps** disematkan di kartu detail, dan baru dihubungi setelah pengunjung memintanya. Foto, rating, dan ulasan Google tidak disalin, karena syaratnya melarang. Satu-satunya pengecualian, atas permintaan pemilik proyek: jumlah ulasan di bagian 08.00, serta rating dan jumlah ulasan di bagian 11.30. Angkanya dibaca dan ditulis dengan tangan, dan selalu tampil bersama tanggal ceknya.
- Setiap tempat wajib punya foto berlisensi bebas yang sudah dilihat dan benar lokasinya, plus kreditnya.
- "Simpan ke trip" menanyakan mau disimpan ke trip yang mana. Yang belum punya trip langsung dapat form trip baru yang sudah terisi. Lewat halaman masuk kalau perlu.

`frontend/scripts/check-jelajah.mjs` menjalani semuanya di 375px dan 1440px.

### 08.00 · Pilih tempat

> **H2:** Semua usul. Semua pilih.
>
> Nggak ada lagi "terserah" yang berujung bingung. Buka voting, dan tempat pemenangnya langsung masuk jadwal.

Suasana: hutan dan air terjun pagi hari.

Visual: tiga pulau 3D di satu laut, yang **bisa dipilih pengunjung**. Foto tempatnya berdiri di atas pulau, dan nama, avatar, jumlah suara, serta tombolnya ada di sisi depan pulau. Tiap suara mengangkat pulaunya 16px dari air, jadi tinggi pulau adalah hasil votingnya. Pulau dengan suara terbanyak mendapat tanda `matahari` "Unggul".

- 3D-nya CSS murni (`perspective` dan `preserve-3d`), bukan library: anggaran 180 KB di bagian ini tidak cukup untuk itu. Sisi depan pulau selalu tegak lurus ke pembaca, supaya teksnya tajam.
- Foto miring mengikuti mouse. Di HP pulaunya digeser ke samping, dan sudut pandangnya berubah sambil digeser.
- Hiasan tiap pulau berbeda: rumput dan pinus, kelapa, atau menara candi (`pulau-voting.tsx`).
- Saat `prefers-reduced-motion` aktif, foto tidak miring dan ombaknya diam.

`frontend/scripts/check-voting.mjs` menjalani semuanya di 375px dan 1440px.

Isinya Kebun Raya Bogor, Candi Prambanan, dan Tanah Lot: kebun, candi, dan pantai dengan ulasan Google Maps terbanyak dari 27 tempat yang dicek 25 Des 2026 (`docs/CREDITS.md`). Jumlah ulasannya tertulis di pulau, dibulatkan ke bawah ("111 ribu+"), dengan tanggal cek dan link ke Google Maps. Angkanya disalin dengan tangan, jadi perlu dicek ulang berkala. Suara awalnya mengikuti urutan yang sama, jadi pulau tertinggi adalah yang paling banyak diulas.

### 11.30 · Susun rute

> **H2:** Mau liburan ke mana? Semuanya ada di peta.
>
> Klik fotonya buat lihat tempatnya. Kalau bingung, mulai dari yang paling ramai atau yang ratingnya paling tinggi.

Suasana: pesisir siang hari yang terang.

Visual: peta seluruh Indonesia di kanan dengan foto tempat wisatanya, dan daftar peringkat di kiri. Keduanya berada di satu lembar `awan` di atas foto teluk. Di HP urutannya peta, kartu tempat, lalu daftar.

- **Daftar** punya tiga tab: "Ulasan terbanyak" (terbuka lebih dulu), "Rating tertinggi", dan "Contoh rute". Dua yang pertama berisi enam tempat dari bagian Jelajah; juaranya tampil dengan foto lebar. "Rating tertinggi" hanya menghitung tempat dengan minimal 1.000 ulasan. Urutannya dihitung di `peringkat.ts` dari angka di `ulasan.ts`.
- Angkanya disalin dengan tangan dari Google Maps, jadi tanggal ceknya wajib tertulis di bawah daftar dan perlu dicek ulang berkala. Sebut "wisata alam": Prambanan, Borobudur, dan Tanah Lot ulasannya juga banyak, tapi tidak ada di Jelajah.
- **Contoh rute** adalah satu hari di Nusa Penida, dengan pin bernomor dan garis urutan kunjungan.
- **Peta pertama** (`peta-awal.tsx`) dibuat di server: gambar `indonesia.svg` dari `frontend/scripts/buat-peta.mjs` dengan foto-foto di atasnya. Jadi petanya langsung ada, dan tetap tampil di perangkat tanpa WebGL2.
- **Peta asli** (MapLibre dan OpenFreeMap, `peta-tujuan.tsx`) terbuka di tampilan yang sama persis dan menggantikannya setelah pengunjung berhenti di bagian ini sekitar 0,7 detik. Bisa digeser dan diperbesar, dengan tombol "Seluruh Indonesia" untuk kembali. Pinnya sama dengan peta bagian Jelajah (`pin-kelompok.ts`), dan tempat yang lebih terkenal tampil di depan kelompoknya.
- **Kartu tempat** menampilkan foto, rating, cerita, "Simpan ke trip", link Google Maps, dan kredit foto, tepat di bawah peta. Di HP, memilih dari daftar membawa layar kembali ke petanya.
- Warna laut dan daratan peta memakai token kita, dan nama tempat di peta selalu berhuruf Latin (`lib/peta-dasar.ts`).

Library petanya di luar anggaran 180 KB, karena tidak diunduh oleh pengunjung yang hanya lewat. `frontend/scripts/check-rute.mjs` memeriksa itu dan isi bagian ini di 375px dan 1440px.

### 15.00 · Bagi biaya

> **H2:** Yang bayar siapa, yang utang siapa. Jelas.
>
> Catat sekali, PlanTrip yang hitung pembagiannya.

Suasana: danau di antara bukit hijau pada sore hari.

Visual: struk **Rp300.000** berdiri miring di meja kayu di tepi danau, dan uangnya jadi dua belas koin yang terbagi ke tumpukan tiap orang. Awalnya tiga orang, masing-masing Rp100.000, dengan hasil "Budi ke Andi" dan "Citra ke Andi" di struk. **Pengunjung bisa mengklik orangnya** untuk ikut atau tidak: koin berpindah dan utangnya dihitung ulang, selalu pas dengan total. Orang terakhir tidak bisa keluar.

### 17.45 · Siap berangkat

> **H2:** Tiket, barang bawaan, dan ide dadakan di tempat yang sama.

Suasana: senja di pantai.

Visual: tas terbuka dengan tiga benda yang nongol dari dalamnya: tiket kapal, checklist, dan usulan dari AI, masing-masing dengan bentuk dan warna sendiri. Bendanya miring 3D dan tegak saat disentuh. Checklist bisa dicentang sampai stempel "Siap jalan!" turun, dan usulan bisa dimasukkan ke rute. Semuanya tanpa JavaScript: checkbox asli dan CSS.

Hanya tampilkan fitur yang sudah jadi. Kalau tiket atau AI belum rilis, beri label "Segera".

### 19.30 · Penutup

> **H2:** Tinggal berangkat.
>
> **Tombol:** Bikin trip pertama

Suasana: lautan awan di bawah gunung saat senja, yang menggelap jadi langit berbintang. Foto senjanya tidak memuat teks. Di bawah tombolnya ada kemah malam: bulan, bintang, tenda, api unggun, dan mobil yang berangkat (`kemah.tsx`, SVG dan CSS tanpa JavaScript). Footer adalah tanah tempat kemah itu berdiri (`tanah`).

`frontend/scripts/check-akhir.mjs` mencoba bagian 15.00 sampai 19.30.

### Yang dilarang di landing page

- Testimoni, jumlah pengguna, atau logo partner palsu.
- Gradien ungu, efek kaca di semua tempat, dan grid kartu ikon yang seragam.
- Emoji sebagai ikon.
- Foto dengan keterangan lokasi yang salah.

### Ukuran layar kecil

- Hero memakai lapisan yang sama dengan desktop.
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

Aplikasi lebih tenang dari landing page: latar `kabut`, kartu `awan`, foto hanya di halaman masuk, sampul trip, dan kartu tempat.

| Halaman | Isi |
|---|---|
| Masuk | Foto Nusa Penida di kiri, form putih di kanan dengan tombol `langit-hero`. Di bawah 1024px fotonya jadi pita di atas |
| Beranda | Halaman pertama setelah masuk. Sampul trip terdekat selebar layar dengan bukit di depannya dan sapaan di panel `rimba`. Di bawahnya agenda berikutnya, persiapan, kalender, perkiraan biaya, tiga trip lain, dan ide tujuan yang mengisi form trip baru |
| Daftar trip | Semua trip: kartu bersampul, hitung mundur, avatar anggota, saringan |
| Ringkasan trip | Sampul, agenda berikutnya, persiapan, biaya per kategori, siapa saja yang ikut |
| Itinerary | Daftar per hari di kiri, peta menetap di kanan mulai lebar 1280px. Di bawah itu bergantian lewat tombol Daftar dan Peta. Saringan hari berlaku untuk keduanya |
| Tempat | Kartu berfoto untuk tiap tempat yang disimpan, hari jadwalnya, dan catatan. Fotonya hanya untuk tempat dari Jelajah, beserta kreditnya; tempat lain memakai latar polos. Dialog tambah berisi usulan di sekitar tujuan, pencarian, dan jalan ke taruh pin manual. Tiap kartu punya "Lihat di peta" |
| Voting | Kartu tempat besar, jumlah suara, siapa yang memilih |
| Biaya | Target, perkiraan, terpakai, lalu saldo dan saran pembayaran |
| Checklist | Tab Bersama dan Pribadi |
| Dokumen | Daftar file, dikelompokkan per hari |

Navigasi utama (Beranda, Trip saya, Halaman depan) ada di header; di HP jadi bar bawah. Di landing page, tombol masuk berubah jadi "Ke beranda" untuk yang sudah masuk. Di dalam trip: sidebar di desktop, bar bawah berisi maksimal 5 menu di HP. Di HP, itinerary dan peta memakai tombol pengalih.

**Peta trip.** Nomor pin berurutan sepanjang trip dan tidak mulai lagi dari 1 tiap hari, jadi nomor 5 di daftar sama dengan pin 5 di peta, juga saat hanya satu hari yang tampil. Satu tempat punya satu pin; kalau didatangi lebih dari sekali, nomornya diberi tanda `+` dan kartunya menyebut semua kunjungan. Tempat yang belum masuk jadwal tampil tanpa nomor. Tiap hari punya garis putus-putusnya sendiri, dengan keterangan bahwa itu urutan kunjungan, bukan rute jalan. Seluruh baris kegiatan bisa diklik untuk menunjukkan pinnya, dan klik pin menyorot barisnya. Pin manual ditaruh dengan menggeser peta di bawah pin yang diam di tengah, supaya bisa tepat di HP dan bisa memakai tombol panah. Daftar kegiatan dan halaman Tempat adalah alternatif petanya untuk pengguna screen reader.

Teks di samping sampul selalu berada di atas blok `rimba` atau `awan`, tidak pernah langsung di atas foto, karena pemilik trip bebas memilih sampulnya.

Menu hanya memuat fitur yang sudah jadi. Voting, Biaya, dan lainnya ditambahkan saat tugasnya selesai.

### Keadaan khusus

- **Kosong:** jelaskan langkah berikutnya beserta tombolnya. Contoh: "Belum ada tempat. Usulin yang pertama."
- **Loading:** skeleton sesuai bentuk konten.
- **Error:** bilang apa yang gagal dan cara memperbaikinya.
- **Koneksi putus:** bar tipis "Koneksi terputus. Menyambungkan lagi…"

## 9. Gaya bahasa

Santai, singkat, dan jelas. Sapa pengguna dengan "kamu" atau "kalian". Tombol memakai kata kerja: "Simpan perubahan", bukan "OK". Untuk uang dan penghapusan, utamakan jelas dibanding lucu.

Format: `Rp1.250.000`, `Sab, 14 Mar 2026`, `08.30 WIB`.
