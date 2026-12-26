# Kredit foto

Setiap foto di repo ini tercatat di sini, sesuai `docs/DESIGN.md` bagian 7.
Baris ditambahkan di perubahan yang sama dengan filenya.

## Aturan

- Pakai foto sendiri atau foto berlisensi bebas. Simpan bukti lisensinya.
- **Lokasi harus benar.** `docs/DESIGN.md` melarang foto dengan keterangan
  lokasi yang salah, dan itu termasuk nama tempat di kartu voting maupun nama
  raksasa di hero. Kalau lokasinya tidak bisa dipastikan, jangan dipakai untuk
  menamai tempat.
- Simpan di `frontend/public/foto/<slug>.jpg`. `next/image` yang mengurus
  AVIF, WebP, dan ukuran turunannya.
- Berkas aslinya diperkecil dari `frontend/` dengan `node
  scripts/siapkan-foto.mjs <foto asal> <slug>`: sisi terpanjang maksimal
  2000px, JPEG mutu 82.

Delapan foto di bawah juga bisa dipilih sebagai sampul trip. Di sana namanya
menggambarkan isinya ("Kebun teh", "Danau"), bukan tempatnya.

`bandung.jpg`, `bromo.jpg`, `raja-ampat.jpg`, `padar.jpg`, dan `nusa-penida.jpg` juga dipakai
di ide tujuan pada beranda, dengan nama tempatnya.

## Hero

Semua dari Wikimedia Commons, diperkecil ke 1920px. Kreditnya tampil di hero.
`bandung.jpg`, `bromo.jpg`, dan `raja-ampat.jpg` juga dipakai di peta 11.30,
ide tujuan di beranda, dan sampul trip.

| File | Pilihan | Lokasi | Fotografer | Sumber | Lisensi | Diubah |
|---|---|---|---|---|---|---|
| `hero/danau-toba.jpg` | TOBA | Danau Toba, Sumatera Utara | Yurianto76 | https://commons.wikimedia.org/w/index.php?curid=132671401 | CC BY-SA 4.0 | ukuran saja |
| `hero/belitung.jpg` | BELITUNG | Pantai Tanjung Tinggi, Belitung | Raflinoer32 | https://commons.wikimedia.org/w/index.php?curid=141671305 | CC BY-SA 4.0 | ukuran saja |
| `bandung.jpg` | BANDUNG | Kebun Teh Rancabali, Kabupaten Bandung, Jawa Barat | Kerildoank | https://commons.wikimedia.org/w/index.php?curid=59618068 | CC BY-SA 4.0 | dipotong |
| `hero/dieng.jpg` | DIENG | Telaga Warna, Dieng, Jawa Tengah | Ganjarmustika1904 | https://commons.wikimedia.org/w/index.php?curid=106146712 | CC BY-SA 4.0 | ukuran saja |
| `hero/bromo.jpg`, `bromo.jpg` | BROMO | Gunung Bromo dari Penanjakan, Jawa Timur | Prianto Puji Anggriawan | https://commons.wikimedia.org/w/index.php?curid=72804938 | CC BY-SA 3.0 | dicerahkan, warnanya dikurangi |
| `hero/bali.jpg` | BALI | Sawah Jatiluwih, Tabanan, Bali | Jorge Franganillo | https://commons.wikimedia.org/w/index.php?curid=93681259 | CC BY 2.0 | ukuran saja |
| `hero/rinjani.jpg` | RINJANI | Danau Segara Anak dari puncak Rinjani, Lombok | Suryasriyama | https://commons.wikimedia.org/w/index.php?curid=90794229 | CC BY-SA 4.0 | ukuran saja |
| `hero/padar.jpg` | PADAR | Pulau Padar, Taman Nasional Komodo, Nusa Tenggara Timur | Cems77 | https://commons.wikimedia.org/w/index.php?curid=90961315 | CC BY-SA 4.0 | dicerahkan |
| `hero/derawan.jpg` | DERAWAN | Pulau Derawan, Berau, Kalimantan Timur | consigliere ivan | https://commons.wikimedia.org/w/index.php?curid=76182434 | CC BY 2.0 | digelapkan sedikit |
| `hero/raja-ampat.jpg`, `raja-ampat.jpg` | RAJA AMPAT | Pulau Wayag, Raja Ampat, Papua Barat Daya | Rolandandika | https://commons.wikimedia.org/w/index.php?curid=90458094 | CC BY-SA 4.0 | ukuran saja |

## Suasana, sampul trip, dan ide tujuan

Semua dari Wikimedia Commons, diperkecil ke 1920px. Di tempatnya tampil, foto
ini tidak punya ruang untuk keterangan. Kreditnya ada di halaman `/kredit-foto`,
yang ditautkan dari footer, halaman masuk, beranda, dan form trip. Datanya di
`frontend/src/features/kredit/foto.ts`.

| File | Lokasi | Dipakai di | Fotografer | Sumber | Lisensi |
|---|---|---|---|---|---|
| `nusa-penida.jpg` | Tebing Kelingking, Nusa Penida, Bali | Halaman masuk, ide tujuan, sampul | Chainwit. | https://commons.wikimedia.org/w/index.php?curid=163365350 | CC BY 4.0 |
| `lombok.jpg` | Teluk Tanjung Aan, Lombok, Nusa Tenggara Barat | Latar 11.30, sampul | Dhika Ayu Agustin Cahyani | https://commons.wikimedia.org/w/index.php?curid=60531496 | CC BY-SA 4.0 |
| `dieng.jpg` | Puncak Sikunir, Dieng, Jawa Tengah | Senja menuju 19.30, sampul | Gomboto | https://commons.wikimedia.org/w/index.php?curid=171045813 | CC BY 4.0 |
| `toba.jpg` | Sama dengan `hero/danau-toba.jpg` | Foto 15.00, sampul | Yurianto76 | https://commons.wikimedia.org/w/index.php?curid=132671401 | CC BY-SA 4.0 |
| `padar.jpg` | Sama dengan `hero/padar.jpg` | Ide tujuan, sampul | Cems77 | https://commons.wikimedia.org/w/index.php?curid=90961315 | CC BY-SA 4.0 |

### Kartu voting 08.00

Kreditnya tampil di atas pulau. Kebun Raya Bogor memakai foto bagian Jelajah
(`jelajah/kebun-raya-bogor.jpg`).

| File | Lokasi | Fotografer | Sumber | Lisensi |
|---|---|---|---|---|
| `prambanan.jpg` | Candi Prambanan | Umar Khatab Eko Putrawan | https://commons.wikimedia.org/w/index.php?curid=73147398 | CC BY-SA 4.0 |
| `tanah-lot.jpg` | Pura Tanah Lot | CEphoto, Uwe Aranas | https://commons.wikimedia.org/w/index.php?curid=38846610 | CC BY-SA 3.0 |

Jumlah ulasannya dibaca di Google Maps pada 25 Des 2026: Prambanan 111.558,
Kebun Raya Bogor 105.860, Tanah Lot 103.703. Yang juga dicek: Monas 122.983 dan
Ragunan 118.202 (lebih tinggi, tapi monumen kota dan kebun binatang), serta
Borobudur 104.755.

### Foto tempat di peta 11.30

Ada di `frontend/public/foto/tempat/`. Semuanya berlisensi Creative Commons
dan diperkecil ke sisi terpanjang 1200px; di halaman tampil terpotong.
Kreditnya wajib tampil di samping foto. Jangan ambil foto dari Google Maps:
syarat pemakaiannya melarang foto itu disalin.

| File | Lokasi | Fotografer | Sumber | Lisensi |
|---|---|---|---|---|
| `kelingking.jpg` | Kelingking Beach | Dini Rosyadah Tridya | https://commons.wikimedia.org/w/index.php?curid=106149388 | CC BY-SA 4.0 |
| `broken-beach.jpg` | Broken Beach | Bex.Walton | https://www.flickr.com/photos/7831824@N04/52462687775 | CC BY 2.0 |
| `crystal-bay.jpg` | Crystal Bay | Panina Manina | https://commons.wikimedia.org/w/index.php?curid=61994534 | CC BY-SA 4.0 |
| `diamond-beach.jpg` | Diamond Beach | www.tiket2.com | https://www.flickr.com/photos/61713368@N07/51858075610 | CC BY 2.0 |
| `goa-giri-putri.jpg` | Pura Goa Giri Putri | Sasuke shinozawa | https://commons.wikimedia.org/w/index.php?curid=76717999 | CC BY-SA 4.0 |
| `dream-beach.jpg` | Dream Beach, Nusa Lembongan | Sgroey | https://commons.wikimedia.org/w/index.php?curid=199159349 | CC BY-SA 4.0 |

Bukit Teletubbies dan Tembeling belum punya foto berlisensi bebas. Foto-foto ini
dipakai di tab "Contoh rute"; peta Indonesianya memakai foto bagian Jelajah di bawah.

Rating dan jumlah ulasan di daftar 11.30 dibaca dengan tangan di Google Maps pada
25 dan 26 Des 2026 untuk 45 tempat bagian Jelajah. Semua angkanya ada di
`frontend/src/features/jelajah/ulasan.ts`. Tempat yang di Google Maps punya
beberapa titik, atau titiknya tidak jelas, sengaja tidak dimasukkan: Hutan Kota
GBK, Pulau Komodo, Bunaken, Lembah Harau, Tanjung Aan, Rammang-Rammang,
Bantimurung, Derawan, Ngarai Sianok, Kebun Teh Gunung Mas, dan Telaga Warna Dieng.

### Foto tempat di bagian Jelajah

Ada di `frontend/public/foto/jelajah/`, dari Wikimedia Commons, diperkecil ke
sisi terpanjang 1200px (960px untuk daerah di luar Jakarta dan Bandung), atau 1000px untuk foto galeri (`<nama>-2.jpg` dan seterusnya). Tiap foto sudah dilihat satu per satu: hasil pencarian
"Pulau Bidadari" misalnya ternyata pulau di Labuan Bajo, jadi tidak dipakai.
Koordinatnya dari OpenStreetMap dan Wikimedia, ketinggiannya dari data SRTM,
kecuali puncak gunung yang memakai angka resminya, misalnya Gunung Gede (2.958 m) dan Rinjani (3.726 m). Selain angka di bagian 08.00 dan 11.30, rating dan ulasan tidak disalin dari
Google Maps; yang tampil adalah sematan resminya, dan baru dimuat setelah
pengunjung memintanya.

| File | Lokasi | Fotografer | Sumber | Lisensi |
|---|---|---|---|---|
| `pulau-harapan.jpg` | Pulau Harapan, Kepulauan Seribu, Jakarta | Mujiyono SPt | https://commons.wikimedia.org/w/index.php?curid=106173515 | CC BY-SA 4.0 |
| `pulau-pramuka.jpg` | Pulau Pramuka, Kepulauan Seribu, Jakarta | AGUS SUPRATMAN | https://commons.wikimedia.org/w/index.php?curid=59588387 | CC BY-SA 4.0 |
| `pulau-pari.jpg` | Pulau Pari, Kepulauan Seribu, Jakarta | Lucky Christiawan | https://commons.wikimedia.org/w/index.php?curid=90791862 | CC BY-SA 4.0 |
| `pulau-kelor.jpg` | Pulau Kelor, Kepulauan Seribu, Jakarta | Cheers321 | https://commons.wikimedia.org/w/index.php?curid=90493323 | CC BY-SA 4.0 |
| `pulau-peucang.jpg` | Pulau Peucang, Ujung Kulon, Banten | Ewal Jr | https://commons.wikimedia.org/w/index.php?curid=117658469 | CC BY-SA 4.0 |
| `anyer.jpg` | Pantai Anyer, Serang, Banten | Teuku Adamsyah Muhammad Pasha | https://commons.wikimedia.org/w/index.php?curid=59653708 | CC BY-SA 4.0 |
| `tanjung-lesung.jpg` | Tanjung Lesung, Pandeglang, Banten | Bukhoriiksan | https://commons.wikimedia.org/w/index.php?curid=59023773 | CC BY-SA 4.0 |
| `sawarna.jpg` | Sawarna, Lebak, Banten | Irhanz | https://commons.wikimedia.org/w/index.php?curid=106121604 | CC BY-SA 4.0 |
| `mangrove-angke.jpg` | Mangrove Angke, Penjaringan, Jakarta Utara | Cklaauwt | https://commons.wikimedia.org/w/index.php?curid=196569110 | CC BY-SA 4.0 |
| `hutan-kota-gbk.jpg` | Hutan Kota GBK, Senayan, Jakarta Pusat | Medelam | https://commons.wikimedia.org/w/index.php?curid=158715648 | CC0 |
| `tebet-eco-park.jpg` | Tebet Eco Park, Tebet, Jakarta Selatan | RasyaAbhirama13 | https://commons.wikimedia.org/w/index.php?curid=139286003 | CC BY-SA 3.0 |
| `curug-cikaso.jpg` | Curug Cikaso, Surade, Sukabumi | Kerildoank | https://commons.wikimedia.org/w/index.php?curid=59618066 | CC BY-SA 4.0 |
| `setu-babakan.jpg` | Setu Babakan, Jagakarsa, Jakarta Selatan | Herryz | https://commons.wikimedia.org/w/index.php?curid=115537186 | CC BY-SA 4.0 |
| `curug-cimarinjung.jpg` | Curug Cimarinjung, Geopark Ciletuh, Sukabumi | Eurekalabdawara | https://commons.wikimedia.org/w/index.php?curid=60484993 | CC BY-SA 4.0 |
| `waduk-jatiluhur.jpg` | Waduk Jatiluhur, Purwakarta | Ocyid | https://commons.wikimedia.org/w/index.php?curid=59840150 | CC BY-SA 4.0 |
| `kebun-raya-bogor.jpg` | Kebun Raya Bogor, Kota Bogor | Cep Budhi Darma | https://commons.wikimedia.org/w/index.php?curid=78686824 | CC BY-SA 4.0 |
| `danau-lido.jpg` | Danau Lido, Cigombong, Bogor | Mareroadi | https://commons.wikimedia.org/w/index.php?curid=59753384 | CC BY-SA 4.0 |
| `taman-bunga-nusantara.jpg` | Taman Bunga Nusantara, Sukaresmi, Cianjur | Moch Ikhsan Abdulatip | https://commons.wikimedia.org/w/index.php?curid=90020824 | CC BY-SA 4.0 |
| `gunung-batu.jpg` | Gunung Batu, Sukamakmur, Bogor | YOVAN OKTA ANANDA | https://commons.wikimedia.org/w/index.php?curid=60255101 | CC BY-SA 4.0 |
| `gunung-parang.jpg` | Gunung Parang, Purwakarta | Ocyid | https://commons.wikimedia.org/w/index.php?curid=59840143 | CC BY-SA 4.0 |
| `curug-nangka.jpg` | Curug Nangka, Tamansari, Bogor | Muhammad Malik Ali | https://commons.wikimedia.org/w/index.php?curid=89841372 | CC BY-SA 4.0 |
| `situ-gunung.jpg` | Situ Gunung, Kadudampit, Sukabumi | Kerildoank | https://commons.wikimedia.org/w/index.php?curid=59618079 | CC BY-SA 4.0 |
| `jembatan-situ-gunung.jpg` | Jembatan Situ Gunung, Kadudampit, Sukabumi | Afrogindahood | https://commons.wikimedia.org/w/index.php?curid=116091803 | CC BY-SA 4.0 |
| `curug-sawer.jpg` | Curug Sawer, Kadudampit, Sukabumi | FauzieRoom | https://commons.wikimedia.org/w/index.php?curid=150873095 | CC BY-SA 4.0 |
| `kebun-teh-gunung-mas.jpg` | Kebun Teh Gunung Mas, Puncak, Bogor | Jonathan | https://commons.wikimedia.org/w/index.php?curid=59862580 | CC BY-SA 4.0 |
| `curug-ciherang.jpg` | Curug Ciherang, Sukamakmur, Bogor | Irfan Arrasyid | https://commons.wikimedia.org/w/index.php?curid=82960000 | CC BY-SA 4.0 |
| `kawah-ratu.jpg` | Kawah Ratu, Gunung Salak, Bogor | Afrogindahood | https://commons.wikimedia.org/w/index.php?curid=151106952 | CC BY 4.0 |
| `kebun-raya-cibodas.jpg` | Kebun Raya Cibodas, Cipanas, Cianjur | Eonk e | https://commons.wikimedia.org/w/index.php?curid=59876984 | CC BY-SA 4.0 |
| `telaga-warna.jpg` | Telaga Warna, Puncak, Bogor | Manarulmarmar | https://commons.wikimedia.org/w/index.php?curid=78608239 | CC BY-SA 4.0 |
| `curug-cibeureum.jpg` | Curug Cibeureum, Cibodas, Cianjur | Ramada Febrian | https://commons.wikimedia.org/w/index.php?curid=89948858 | CC BY-SA 4.0 |
| `gunung-salak.jpg` | Gunung Salak, Bogor dan Sukabumi | Afrogindahood | https://commons.wikimedia.org/w/index.php?curid=132859282 | CC BY-SA 4.0 |
| `suryakencana.jpg` | Suryakencana, Gunung Gede, Cianjur | Afrogindahood | https://commons.wikimedia.org/w/index.php?curid=133031588 | CC BY-SA 4.0 |
| `gunung-gede.jpg` | Gunung Gede, Bogor, Cianjur, Sukabumi | Lo2asinamura | https://commons.wikimedia.org/w/index.php?curid=90822378 | CC BY-SA 4.0 |
| `babakan-siliwangi.jpg` | Babakan Siliwangi, Coblong, Kota Bandung | Iqbalfauzn | https://commons.wikimedia.org/w/index.php?curid=59584372 | CC BY-SA 4.0 |
| `curug-dago.jpg` | Curug Dago, Dago, Kota Bandung | Pijri Paijar | https://commons.wikimedia.org/w/index.php?curid=155658950 | CC BY-SA 4.0 |
| `tahura-djuanda.jpg` | Tahura Djuanda, Dago Pakar, Bandung | Devitapra | https://commons.wikimedia.org/w/index.php?curid=59144506 | CC BY-SA 3.0 |
| `tebing-keraton.jpg` | Tebing Keraton, Dago Pakar, Bandung | Cep Budhi Darma | https://commons.wikimedia.org/w/index.php?curid=78683222 | CC BY-SA 4.0 |
| `bukit-moko.jpg` | Bukit Moko, Cimenyan, Kabupaten Bandung | Panji Nugnugroho | https://commons.wikimedia.org/w/index.php?curid=60480816 | CC BY-SA 4.0 |
| `curug-omas.jpg` | Curug Omas, Maribaya, Lembang | Aswaralif | https://commons.wikimedia.org/w/index.php?curid=59862791 | CC BY-SA 4.0 |
| `orchid-forest.jpg` | Orchid Forest, Cikole, Lembang | OsamaAbdillah | https://commons.wikimedia.org/w/index.php?curid=77657715 | CC BY-SA 4.0 |
| `curug-cimahi.jpg` | Curug Cimahi, Cisarua, Bandung Barat | Husni Mubarok | https://commons.wikimedia.org/w/index.php?curid=57741815 | CC BY-SA 2.0 |
| `tangkuban-parahu.jpg` | Tangkuban Parahu, Lembang dan Subang | Arabsalam | https://commons.wikimedia.org/w/index.php?curid=49733405 | CC BY-SA 4.0 |
| `stone-garden.jpg` | Stone Garden, Padalarang, Bandung Barat | KontibutorCommons | https://commons.wikimedia.org/w/index.php?curid=58505360 | CC BY-SA 4.0 |
| `sanghyang-kenit.jpg` | Sanghyang Kenit, Cipatat, Bandung Barat | Ardiishere | https://commons.wikimedia.org/w/index.php?curid=175728368 | CC0 |
| `sanghyang-heuleut.jpg` | Sanghyang Heuleut, Cipatat, Bandung Barat | Ganjarmustika1904 | https://commons.wikimedia.org/w/index.php?curid=106146859 | CC BY-SA 4.0 |
| `curug-malela.jpg` | Curug Malela, Rongga, Bandung Barat | Eko ph | https://commons.wikimedia.org/w/index.php?curid=60523304 | CC BY-SA 4.0 |
| `gunung-puntang.jpg` | Gunung Puntang, Cimaung, Kabupaten Bandung | Abah Aep Siliwangi | https://commons.wikimedia.org/w/index.php?curid=107613729 | CC BY-SA 4.0 |
| `kebun-teh-malabar.jpg` | Kebun Teh Malabar, Pangalengan, Kabupaten Bandung | Priskamarsila29 | https://commons.wikimedia.org/w/index.php?curid=195573950 | CC BY-SA 4.0 |
| `situ-cileunca.jpg` | Situ Cileunca, Pangalengan, Kabupaten Bandung | Ilham jayakesuma | https://commons.wikimedia.org/w/index.php?curid=117661244 | CC BY-SA 4.0 |
| `situ-cisanti.jpg` | Situ Cisanti, Kertasari, Kabupaten Bandung | Satria Budiana Tresna | https://commons.wikimedia.org/w/index.php?curid=59814253 | CC BY-SA 4.0 |
| `situ-patenggang.jpg` | Situ Patenggang, Rancabali, Ciwidey | Duduh Sadarachmat | https://commons.wikimedia.org/w/index.php?curid=60209953 | CC BY-SA 4.0 |
| `kebun-teh-rancabali.jpg` | Kebun Teh Rancabali, Rancabali, Ciwidey | Kerildoank | https://commons.wikimedia.org/w/index.php?curid=59618068 | CC BY-SA 4.0 |
| `ranca-upas.jpg` | Ranca Upas, Rancabali, Ciwidey | Reizka Dwidianto | https://commons.wikimedia.org/w/index.php?curid=60533672 | CC BY-SA 4.0 |
| `kawah-rengganis.jpg` | Kawah Rengganis, Rancabali, Ciwidey | Ilham jayakesuma | https://commons.wikimedia.org/w/index.php?curid=117661336 | CC BY-SA 4.0 |
| `kawah-putih.jpg` | Kawah Putih, Ciwidey, Kabupaten Bandung | Galeri ega | https://commons.wikimedia.org/w/index.php?curid=170113360 | CC BY-SA 4.0 |
| `gunung-papandayan.jpg` | Gunung Papandayan, Cisurupan, Garut | Dadi Hernada12 | https://commons.wikimedia.org/w/index.php?curid=171019629 | CC BY-SA 4.0 |
| `pulau-harapan-2.jpg` | Pulau Harapan, Kepulauan Seribu, Jakarta | Mujiyono SPt | https://commons.wikimedia.org/w/index.php?curid=106175631 | CC BY-SA 4.0 |
| `pulau-harapan-3.jpg` | Pulau Harapan, Kepulauan Seribu, Jakarta | Mujiyono SPt | https://commons.wikimedia.org/w/index.php?curid=106426890 | CC BY-SA 4.0 |
| `pulau-pari-2.jpg` | Pulau Pari, Kepulauan Seribu, Jakarta | Sasmitaayunani | https://commons.wikimedia.org/w/index.php?curid=79242154 | CC BY-SA 4.0 |
| `pulau-pari-3.jpg` | Pulau Pari, Kepulauan Seribu, Jakarta | Ramada Febrian | https://commons.wikimedia.org/w/index.php?curid=89948872 | CC BY-SA 4.0 |
| `pulau-pari-4.jpg` | Pulau Pari, Kepulauan Seribu, Jakarta | Hilman 27 | https://commons.wikimedia.org/w/index.php?curid=90115703 | CC BY-SA 4.0 |
| `pulau-kelor-2.jpg` | Pulau Kelor, Kepulauan Seribu, Jakarta | 22Kartika | https://commons.wikimedia.org/w/index.php?curid=26041410 | CC BY-SA 3.0 |
| `pulau-kelor-3.jpg` | Pulau Kelor, Kepulauan Seribu, Jakarta | Andy lesmana | https://commons.wikimedia.org/w/index.php?curid=29347325 | CC BY-SA 3.0 |
| `pulau-kelor-4.jpg` | Pulau Kelor, Kepulauan Seribu, Jakarta | Phetoy6 | https://commons.wikimedia.org/w/index.php?curid=197508393 | CC0 |
| `pulau-peucang-2.jpg` | Pulau Peucang, Ujung Kulon, Banten | NiaKurniawati11 | https://commons.wikimedia.org/w/index.php?curid=59878946 | CC BY-SA 4.0 |
| `pulau-peucang-3.jpg` | Pulau Peucang, Ujung Kulon, Banten | Dewicilay | https://commons.wikimedia.org/w/index.php?curid=90802581 | CC BY-SA 4.0 |
| `pulau-peucang-4.jpg` | Pulau Peucang, Ujung Kulon, Banten | Pertiwiputami | https://commons.wikimedia.org/w/index.php?curid=79004455 | CC BY-SA 4.0 |
| `tanjung-lesung-2.jpg` | Tanjung Lesung, Pandeglang, Banten | Bukhoriiksan | https://commons.wikimedia.org/w/index.php?curid=59023710 | CC BY-SA 4.0 |
| `tanjung-lesung-3.jpg` | Tanjung Lesung, Pandeglang, Banten | Novembrizthar | https://commons.wikimedia.org/w/index.php?curid=60526147 | CC BY-SA 4.0 |
| `tanjung-lesung-4.jpg` | Tanjung Lesung, Pandeglang, Banten | Rizky derian | https://commons.wikimedia.org/w/index.php?curid=60468490 | CC BY-SA 4.0 |
| `sawarna-2.jpg` | Sawarna, Lebak, Banten | Husni Mubarok | https://commons.wikimedia.org/w/index.php?curid=57696839 | CC BY-SA 2.0 |
| `sawarna-3.jpg` | Sawarna, Lebak, Banten | nugroho.dewanto | https://commons.wikimedia.org/w/index.php?curid=53731274 | CC BY 3.0 |
| `sawarna-4.jpg` | Sawarna, Lebak, Banten | Webyyolannisa | https://commons.wikimedia.org/w/index.php?curid=59519241 | CC BY-SA 4.0 |
| `mangrove-angke-2.jpg` | Mangrove Angke, Penjaringan, Jakarta Utara | Macipul | https://commons.wikimedia.org/w/index.php?curid=89160566 | CC BY-SA 4.0 |
| `mangrove-angke-3.jpg` | Mangrove Angke, Penjaringan, Jakarta Utara | Cklaauwt | https://commons.wikimedia.org/w/index.php?curid=196569111 | CC BY-SA 4.0 |
| `mangrove-angke-4.jpg` | Mangrove Angke, Penjaringan, Jakarta Utara | Macipul | https://commons.wikimedia.org/w/index.php?curid=88204454 | CC BY-SA 4.0 |
| `hutan-kota-gbk-2.jpg` | Hutan Kota GBK, Senayan, Jakarta Pusat | Masayujuwairia | https://commons.wikimedia.org/w/index.php?curid=157778109 | CC0 |
| `hutan-kota-gbk-3.jpg` | Hutan Kota GBK, Senayan, Jakarta Pusat | Baqotun0023 | https://commons.wikimedia.org/w/index.php?curid=150027301 | CC BY-SA 4.0 |
| `hutan-kota-gbk-4.jpg` | Hutan Kota GBK, Senayan, Jakarta Pusat | Baqotun0023 | https://commons.wikimedia.org/w/index.php?curid=150027358 | CC BY-SA 4.0 |
| `tebet-eco-park-2.jpg` | Tebet Eco Park, Tebet, Jakarta Selatan | Zhmila | https://commons.wikimedia.org/w/index.php?curid=168740891 | CC0 |
| `tebet-eco-park-3.jpg` | Tebet Eco Park, Tebet, Jakarta Selatan | Irvan Ary Maulana | https://commons.wikimedia.org/w/index.php?curid=149997065 | CC BY-SA 4.0 |
| `tebet-eco-park-4.jpg` | Tebet Eco Park, Tebet, Jakarta Selatan | RasyaAbhirama13 | https://commons.wikimedia.org/w/index.php?curid=144303069 | CC BY-SA 4.0 |
| `curug-cikaso-2.jpg` | Curug Cikaso, Surade, Sukabumi | Wilgisandes | https://commons.wikimedia.org/w/index.php?curid=59597913 | CC BY-SA 4.0 |
| `curug-cikaso-3.jpg` | Curug Cikaso, Surade, Sukabumi | Gink Abay | https://commons.wikimedia.org/w/index.php?curid=163902364 | CC BY-SA 4.0 |
| `curug-cikaso-4.jpg` | Curug Cikaso, Surade, Sukabumi | Mahmur marganti | https://commons.wikimedia.org/w/index.php?curid=26428394 | CC BY-SA 3.0 |
| `curug-cimarinjung-2.jpg` | Curug Cimarinjung, Geopark Ciletuh, Sukabumi | Eurekalabdawara | https://commons.wikimedia.org/w/index.php?curid=60484992 | CC BY-SA 4.0 |
| `curug-cimarinjung-3.jpg` | Curug Cimarinjung, Geopark Ciletuh, Sukabumi | Aavisena | https://commons.wikimedia.org/w/index.php?curid=170608827 | CC BY-SA 4.0 |
| `setu-babakan-2.jpg` | Setu Babakan, Jagakarsa, Jakarta Selatan | RasyaAbhirama13 | https://commons.wikimedia.org/w/index.php?curid=195350680 | CC BY-SA 4.0 |
| `setu-babakan-3.jpg` | Setu Babakan, Jagakarsa, Jakarta Selatan | Ariearlu | https://commons.wikimedia.org/w/index.php?curid=112226726 | CC BY-SA 4.0 |
| `setu-babakan-4.jpg` | Setu Babakan, Jagakarsa, Jakarta Selatan | RasyaAbhirama13 | https://commons.wikimedia.org/w/index.php?curid=195330479 | CC BY-SA 4.0 |
| `waduk-jatiluhur-2.jpg` | Waduk Jatiluhur, Purwakarta | Cep Budhi Darma | https://commons.wikimedia.org/w/index.php?curid=78679592 | CC BY-SA 4.0 |
| `waduk-jatiluhur-3.jpg` | Waduk Jatiluhur, Purwakarta | Herusutimbul | https://commons.wikimedia.org/w/index.php?curid=113863681 | CC BY-SA 4.0 |
| `waduk-jatiluhur-4.jpg` | Waduk Jatiluhur, Purwakarta | Ocyid | https://commons.wikimedia.org/w/index.php?curid=59840147 | CC BY-SA 4.0 |
| `kebun-raya-bogor-2.jpg` | Kebun Raya Bogor, Kota Bogor | Arabsalam | https://commons.wikimedia.org/w/index.php?curid=49730741 | CC BY-SA 4.0 |
| `kebun-raya-bogor-3.jpg` | Kebun Raya Bogor, Kota Bogor | Arabsalam | https://commons.wikimedia.org/w/index.php?curid=49731085 | CC BY-SA 4.0 |
| `kebun-raya-bogor-4.jpg` | Kebun Raya Bogor, Kota Bogor | Arabsalam | https://commons.wikimedia.org/w/index.php?curid=49729430 | CC BY-SA 4.0 |
| `situ-gunung-2.jpg` | Situ Gunung, Kadudampit, Sukabumi | Kerildoank | https://commons.wikimedia.org/w/index.php?curid=59618472 | CC BY-SA 4.0 |
| `situ-gunung-3.jpg` | Situ Gunung, Kadudampit, Sukabumi | Pipingrkt | https://commons.wikimedia.org/w/index.php?curid=59794207 | CC BY-SA 4.0 |
| `situ-gunung-4.jpg` | Situ Gunung, Kadudampit, Sukabumi | Rizal Muhaemin 3 | https://commons.wikimedia.org/w/index.php?curid=164955072 | CC BY-SA 4.0 |
| `kebun-raya-cibodas-2.jpg` | Kebun Raya Cibodas, Cipanas, Cianjur | Hullie | https://commons.wikimedia.org/w/index.php?curid=1393110 | CC BY 2.5 |
| `kebun-raya-cibodas-3.jpg` | Kebun Raya Cibodas, Cipanas, Cianjur | Ariq Jauhardian | https://commons.wikimedia.org/w/index.php?curid=106135891 | CC BY-SA 4.0 |
| `kebun-raya-cibodas-4.jpg` | Kebun Raya Cibodas, Cipanas, Cianjur | SunDawn | https://commons.wikimedia.org/w/index.php?curid=122423996 | CC BY-SA 4.0 |
| `curug-cibeureum-2.jpg` | Curug Cibeureum, Cibodas, Cianjur | Toni Wöhrl | https://commons.wikimedia.org/w/index.php?curid=49593414 | CC BY-SA 4.0 |
| `curug-cibeureum-3.jpg` | Curug Cibeureum, Cibodas, Cianjur | Eko Raharjo | https://commons.wikimedia.org/w/index.php?curid=59601126 | CC BY-SA 4.0 |
| `curug-cibeureum-4.jpg` | Curug Cibeureum, Cibodas, Cianjur | Adebagja | https://commons.wikimedia.org/w/index.php?curid=148765573 | CC BY-SA 4.0 |
| `gunung-salak-2.jpg` | Gunung Salak, Bogor dan Sukabumi | Ehamberg | https://commons.wikimedia.org/w/index.php?curid=19391553 | CC BY-SA 3.0 |
| `gunung-salak-3.jpg` | Gunung Salak, Bogor dan Sukabumi | Edward Stefanus Murdani | https://commons.wikimedia.org/w/index.php?curid=48906446 | CC BY-SA 4.0 |
| `gunung-salak-4.jpg` | Gunung Salak, Bogor dan Sukabumi | Hiroshi sanjuro | https://commons.wikimedia.org/w/index.php?curid=48907038 | CC BY-SA 4.0 |
| `gunung-gede-2.jpg` | Gunung Gede, Bogor, Cianjur, Sukabumi | Fahri Rizki Hamdani | https://commons.wikimedia.org/w/index.php?curid=78700531 | CC BY-SA 4.0 |
| `gunung-gede-3.jpg` | Gunung Gede, Bogor, Cianjur, Sukabumi | Rintojiang | https://commons.wikimedia.org/w/index.php?curid=49723931 | CC BY-SA 4.0 |
| `gunung-gede-4.jpg` | Gunung Gede, Bogor, Cianjur, Sukabumi | YOVAN OKTA ANANDA | https://commons.wikimedia.org/w/index.php?curid=60254876 | CC BY-SA 4.0 |
| `babakan-siliwangi-2.jpg` | Babakan Siliwangi, Coblong, Kota Bandung | Naufal Farras | https://commons.wikimedia.org/w/index.php?curid=93037680 | CC BY-SA 4.0 |
| `babakan-siliwangi-3.jpg` | Babakan Siliwangi, Coblong, Kota Bandung | Pijri Paijar | https://commons.wikimedia.org/w/index.php?curid=155660094 | CC BY-SA 4.0 |
| `curug-dago-2.jpg` | Curug Dago, Dago, Kota Bandung | Pijri Paijar | https://commons.wikimedia.org/w/index.php?curid=155658952 | CC BY-SA 4.0 |
| `curug-dago-3.jpg` | Curug Dago, Dago, Kota Bandung | M.M.Minderhoud (Michiel1972) | https://commons.wikimedia.org/w/index.php?curid=29123011 | CC BY-SA 3.0 |
| `tahura-djuanda-2.jpg` | Tahura Djuanda, Dago Pakar, Bandung | Devitapra | https://commons.wikimedia.org/w/index.php?curid=59144484 | CC BY-SA 3.0 |
| `tahura-djuanda-3.jpg` | Tahura Djuanda, Dago Pakar, Bandung | Devitapra | https://commons.wikimedia.org/w/index.php?curid=59144421 | CC BY-SA 3.0 |
| `tahura-djuanda-4.jpg` | Tahura Djuanda, Dago Pakar, Bandung | Devitapra | https://commons.wikimedia.org/w/index.php?curid=59144478 | CC BY-SA 3.0 |
| `tebing-keraton-2.jpg` | Tebing Keraton, Dago Pakar, Bandung | Cep Budhi Darma | https://commons.wikimedia.org/w/index.php?curid=78683185 | CC BY-SA 4.0 |
| `tebing-keraton-3.jpg` | Tebing Keraton, Dago Pakar, Bandung | Muhammad Fridho Damora Harahap | https://commons.wikimedia.org/w/index.php?curid=87782866 | CC BY-SA 4.0 |
| `tebing-keraton-4.jpg` | Tebing Keraton, Dago Pakar, Bandung | Cep Budhi Darma | https://commons.wikimedia.org/w/index.php?curid=78683220 | CC BY-SA 4.0 |
| `bukit-moko-2.jpg` | Bukit Moko, Cimenyan, Kabupaten Bandung | Alda 77 | https://commons.wikimedia.org/w/index.php?curid=60144331 | CC BY-SA 4.0 |
| `bukit-moko-3.jpg` | Bukit Moko, Cimenyan, Kabupaten Bandung | Farid Rafif | https://commons.wikimedia.org/w/index.php?curid=52170412 | CC BY-SA 4.0 |
| `bukit-moko-4.jpg` | Bukit Moko, Cimenyan, Kabupaten Bandung | Maxthemagi | https://commons.wikimedia.org/w/index.php?curid=60488494 | CC BY-SA 4.0 |
| `orchid-forest-2.jpg` | Orchid Forest, Cikole, Lembang | Pijri Paijar | https://commons.wikimedia.org/w/index.php?curid=128415493 | CC BY-SA 4.0 |
| `orchid-forest-3.jpg` | Orchid Forest, Cikole, Lembang | Raflinoer32 | https://commons.wikimedia.org/w/index.php?curid=128416948 | CC BY-SA 4.0 |
| `orchid-forest-4.jpg` | Orchid Forest, Cikole, Lembang | Raflinoer32 | https://commons.wikimedia.org/w/index.php?curid=128417415 | CC BY-SA 4.0 |
| `curug-cimahi-2.jpg` | Curug Cimahi, Cisarua, Bandung Barat | Cep Budhi Darma | https://commons.wikimedia.org/w/index.php?curid=183908085 | CC BY-SA 4.0 |
| `curug-cimahi-3.jpg` | Curug Cimahi, Cisarua, Bandung Barat | Cep Budhi Darma | https://commons.wikimedia.org/w/index.php?curid=183908078 | CC BY-SA 4.0 |
| `curug-cimahi-4.jpg` | Curug Cimahi, Cisarua, Bandung Barat | Cep Budhi Darma | https://commons.wikimedia.org/w/index.php?curid=183908063 | CC BY-SA 4.0 |
| `tangkuban-parahu-2.jpg` | Tangkuban Parahu, Lembang dan Subang | Glasreifen | https://commons.wikimedia.org/w/index.php?curid=48805109 | CC BY-SA 4.0 |
| `tangkuban-parahu-3.jpg` | Tangkuban Parahu, Lembang dan Subang | Cyb54m | https://commons.wikimedia.org/w/index.php?curid=59647900 | CC BY-SA 4.0 |
| `tangkuban-parahu-4.jpg` | Tangkuban Parahu, Lembang dan Subang | ReginaSalsabila | https://commons.wikimedia.org/w/index.php?curid=79310021 | CC BY-SA 4.0 |
| `stone-garden-2.jpg` | Stone Garden, Padalarang, Bandung Barat | Kontributorcommons | https://commons.wikimedia.org/w/index.php?curid=58598777 | CC BY-SA 4.0 |
| `stone-garden-3.jpg` | Stone Garden, Padalarang, Bandung Barat | Nba.shf | https://commons.wikimedia.org/w/index.php?curid=87466521 | CC BY-SA 4.0 |
| `sanghyang-kenit-2.jpg` | Sanghyang Kenit, Cipatat, Bandung Barat | Ardiishere | https://commons.wikimedia.org/w/index.php?curid=175728371 | CC0 |
| `sanghyang-kenit-3.jpg` | Sanghyang Kenit, Cipatat, Bandung Barat | Ardiishere | https://commons.wikimedia.org/w/index.php?curid=175728366 | CC0 |
| `sanghyang-kenit-4.jpg` | Sanghyang Kenit, Cipatat, Bandung Barat | Ardiishere | https://commons.wikimedia.org/w/index.php?curid=175728367 | CC0 |
| `sanghyang-heuleut-2.jpg` | Sanghyang Heuleut, Cipatat, Bandung Barat | Uzi herang | https://commons.wikimedia.org/w/index.php?curid=64026250 | CC BY-SA 4.0 |
| `sanghyang-heuleut-3.jpg` | Sanghyang Heuleut, Cipatat, Bandung Barat | NFarras | https://commons.wikimedia.org/w/index.php?curid=152479338 | CC BY-SA 4.0 |
| `sanghyang-heuleut-4.jpg` | Sanghyang Heuleut, Cipatat, Bandung Barat | NFarras | https://commons.wikimedia.org/w/index.php?curid=152479330 | CC BY-SA 4.0 |
| `curug-malela-2.jpg` | Curug Malela, Rongga, Bandung Barat | Priskamarsila29 | https://commons.wikimedia.org/w/index.php?curid=195571171 | CC BY-SA 4.0 |
| `curug-malela-3.jpg` | Curug Malela, Rongga, Bandung Barat | Harry.r.sumartono | https://commons.wikimedia.org/w/index.php?curid=59670942 | CC BY-SA 4.0 |
| `gunung-puntang-2.jpg` | Gunung Puntang, Cimaung, Kabupaten Bandung | YogiYY | https://commons.wikimedia.org/w/index.php?curid=77656011 | CC BY-SA 4.0 |
| `gunung-puntang-3.jpg` | Gunung Puntang, Cimaung, Kabupaten Bandung | PutriAM | https://commons.wikimedia.org/w/index.php?curid=77660089 | CC BY-SA 4.0 |
| `gunung-puntang-4.jpg` | Gunung Puntang, Cimaung, Kabupaten Bandung | Ilham jayakesuma | https://commons.wikimedia.org/w/index.php?curid=117661245 | CC BY-SA 4.0 |
| `kebun-teh-malabar-2.jpg` | Kebun Teh Malabar, Pangalengan, Kabupaten Bandung | DANIEL JULIE | https://commons.wikimedia.org/w/index.php?curid=17235784 | CC BY 2.0 |
| `kebun-teh-malabar-3.jpg` | Kebun Teh Malabar, Pangalengan, Kabupaten Bandung | DANIEL JULIE | https://commons.wikimedia.org/w/index.php?curid=17235843 | CC BY 2.0 |
| `situ-cileunca-2.jpg` | Situ Cileunca, Pangalengan, Kabupaten Bandung | Ilham jayakesuma | https://commons.wikimedia.org/w/index.php?curid=117655580 | CC BY-SA 4.0 |
| `situ-cileunca-3.jpg` | Situ Cileunca, Pangalengan, Kabupaten Bandung | kharistama | https://commons.wikimedia.org/w/index.php?curid=38327044 | CC BY 3.0 |
| `situ-cisanti-2.jpg` | Situ Cisanti, Kertasari, Kabupaten Bandung | Ilham jayakesuma | https://commons.wikimedia.org/w/index.php?curid=117655653 | CC BY-SA 4.0 |
| `situ-cisanti-3.jpg` | Situ Cisanti, Kertasari, Kabupaten Bandung | Awsd24 | https://commons.wikimedia.org/w/index.php?curid=79200882 | CC BY-SA 4.0 |
| `situ-patenggang-2.jpg` | Situ Patenggang, Rancabali, Ciwidey | Tanobel | https://commons.wikimedia.org/w/index.php?curid=86797718 | CC BY-SA 4.0 |
| `situ-patenggang-3.jpg` | Situ Patenggang, Rancabali, Ciwidey | Crisco 1492 | https://commons.wikimedia.org/w/index.php?curid=35051217 | CC BY-SA 4.0 |
| `situ-patenggang-4.jpg` | Situ Patenggang, Rancabali, Ciwidey | Cep Budhi Darma | https://commons.wikimedia.org/w/index.php?curid=78686083 | CC BY-SA 4.0 |
| `kebun-teh-rancabali-2.jpg` | Kebun Teh Rancabali, Rancabali, Ciwidey | Felicia Tejo | https://commons.wikimedia.org/w/index.php?curid=60061167 | CC BY-SA 4.0 |
| `kebun-teh-rancabali-3.jpg` | Kebun Teh Rancabali, Rancabali, Ciwidey | Iqbalfauzn | https://commons.wikimedia.org/w/index.php?curid=59584371 | CC BY-SA 4.0 |
| `kebun-teh-rancabali-4.jpg` | Kebun Teh Rancabali, Rancabali, Ciwidey | Felicia Tejo | https://commons.wikimedia.org/w/index.php?curid=60061165 | CC BY-SA 4.0 |
| `ranca-upas-2.jpg` | Ranca Upas, Rancabali, Ciwidey | Nursa Sherli Yoanita | https://commons.wikimedia.org/w/index.php?curid=79373295 | CC BY-SA 4.0 |
| `ranca-upas-3.jpg` | Ranca Upas, Rancabali, Ciwidey | Reizka Dwidianto | https://commons.wikimedia.org/w/index.php?curid=60533668 | CC BY-SA 4.0 |
| `ranca-upas-4.jpg` | Ranca Upas, Rancabali, Ciwidey | Gilang Nzoom | https://commons.wikimedia.org/w/index.php?curid=89960139 | CC BY-SA 4.0 |
| `kawah-rengganis-2.jpg` | Kawah Rengganis, Rancabali, Ciwidey | Ilham jayakesuma | https://commons.wikimedia.org/w/index.php?curid=117637004 | CC BY-SA 4.0 |
| `kawah-rengganis-3.jpg` | Kawah Rengganis, Rancabali, Ciwidey | Yudi Zakaria | https://commons.wikimedia.org/w/index.php?curid=90203050 | CC BY-SA 4.0 |
| `kawah-putih-2.jpg` | Kawah Putih, Ciwidey, Kabupaten Bandung | Galeri ega | https://commons.wikimedia.org/w/index.php?curid=169673387 | CC BY-SA 4.0 |
| `kawah-putih-3.jpg` | Kawah Putih, Ciwidey, Kabupaten Bandung | Glasreifen | https://commons.wikimedia.org/w/index.php?curid=48790830 | CC BY-SA 4.0 |
| `kawah-putih-4.jpg` | Kawah Putih, Ciwidey, Kabupaten Bandung | Iban.sakuragi | https://commons.wikimedia.org/w/index.php?curid=78713612 | CC BY-SA 4.0 |
| `gunung-papandayan-2.jpg` | Gunung Papandayan, Cisurupan, Garut | Hugo Rio Aditya | https://commons.wikimedia.org/w/index.php?curid=60439591 | CC BY-SA 4.0 |
| `gunung-papandayan-3.jpg` | Gunung Papandayan, Cisurupan, Garut | Eko Raharjo | https://commons.wikimedia.org/w/index.php?curid=60341703 | CC BY-SA 4.0 |
| `gunung-papandayan-4.jpg` | Gunung Papandayan, Cisurupan, Garut | Hugo Rio Aditya | https://commons.wikimedia.org/w/index.php?curid=60439595 | CC BY-SA 4.0 |
| `taman-bunga-nusantara-2.jpg` | Taman Bunga Nusantara, Sukaresmi, Cianjur | brigitta | https://commons.wikimedia.org/w/index.php?curid=59984531 | CC BY-SA 4.0 |
| `taman-bunga-nusantara-3.jpg` | Taman Bunga Nusantara, Sukaresmi, Cianjur | A2613 | https://commons.wikimedia.org/w/index.php?curid=161337738 | CC BY-SA 4.0 |
| `taman-bunga-nusantara-4.jpg` | Taman Bunga Nusantara, Sukaresmi, Cianjur | Raflinoer32 | https://commons.wikimedia.org/w/index.php?curid=159607241 | CC BY-SA 4.0 |
| `gunung-parang-2.jpg` | Gunung Parang, Purwakarta | Ivan kurnia07 | https://commons.wikimedia.org/w/index.php?curid=55012334 | CC BY-SA 4.0 |
| `gunung-parang-3.jpg` | Gunung Parang, Purwakarta | Ocyid | https://commons.wikimedia.org/w/index.php?curid=59840158 | CC BY-SA 4.0 |
| `gunung-parang-4.jpg` | Gunung Parang, Purwakarta | Ocyid | https://commons.wikimedia.org/w/index.php?curid=59840150 | CC BY-SA 4.0 |
| `curug-nangka-2.jpg` | Curug Nangka, Tamansari, Bogor | SulthanRA | https://commons.wikimedia.org/w/index.php?curid=60057113 | CC BY-SA 4.0 |
| `curug-nangka-3.jpg` | Curug Nangka, Tamansari, Bogor | SulthanRA | https://commons.wikimedia.org/w/index.php?curid=60057114 | CC BY-SA 4.0 |
| `curug-nangka-4.jpg` | Curug Nangka, Tamansari, Bogor | Muhammad Malik Ali | https://commons.wikimedia.org/w/index.php?curid=90820589 | CC BY-SA 4.0 |
| `curug-sawer-2.jpg` | Curug Sawer, Kadudampit, Sukabumi | Afrogindahood | https://commons.wikimedia.org/w/index.php?curid=116232468 | CC BY-SA 4.0 |
| `curug-sawer-3.jpg` | Curug Sawer, Kadudampit, Sukabumi | Muhammad Syahroyni | https://commons.wikimedia.org/w/index.php?curid=78735805 | CC BY-SA 4.0 |
| `kebun-teh-gunung-mas-2.jpg` | Kebun Teh Gunung Mas, Puncak, Bogor | Emille Ilmansyah from Jakarta, Indonesia | https://commons.wikimedia.org/w/index.php?curid=72882250 | CC BY-SA 2.0 |
| `telaga-warna-2.jpg` | Telaga Warna, Puncak, Bogor | Aavisena | https://commons.wikimedia.org/w/index.php?curid=170726407 | CC BY-SA 4.0 |
| `telaga-warna-3.jpg` | Telaga Warna, Puncak, Bogor | Rizky derian | https://commons.wikimedia.org/w/index.php?curid=60336797 | CC BY-SA 4.0 |
| `telaga-warna-4.jpg` | Telaga Warna, Puncak, Bogor | Aavisena | https://commons.wikimedia.org/w/index.php?curid=170726402 | CC BY-SA 4.0 |
| `suryakencana-2.jpg` | Suryakencana, Gunung Gede, Cianjur | Pompyjunus | https://commons.wikimedia.org/w/index.php?curid=105167451 | CC BY-SA 4.0 |
| `suryakencana-3.jpg` | Suryakencana, Gunung Gede, Cianjur | M Sandi Abdul Aziz | https://commons.wikimedia.org/w/index.php?curid=90597707 | CC BY-SA 4.0 |
| `curug-omas-2.jpg` | Curug Omas, Maribaya, Lembang | Raflinoer32 | https://commons.wikimedia.org/w/index.php?curid=165056780 | CC BY-SA 4.0 |
| `jembatan-situ-gunung-2.jpg` | Jembatan Situ Gunung, Kadudampit, Sukabumi | Kerildoank | https://commons.wikimedia.org/w/index.php?curid=59618079 | CC BY-SA 4.0 |
| `gunung-merapi.jpg` | Gunung Merapi, Sleman, Yogyakarta | Fahmi Widayat | https://commons.wikimedia.org/w/index.php?curid=136360297 | CC BY-SA 4.0 |
| `gunung-merapi-2.jpg` | Gunung Merapi, Sleman, Yogyakarta | Nekomong | https://commons.wikimedia.org/w/index.php?curid=59586425 | CC BY-SA 4.0 |
| `hutan-pinus-mangunan.jpg` | Hutan Pinus Mangunan, Dlingo, Bantul | Nefrit Lazurit | https://commons.wikimedia.org/w/index.php?curid=109541003 | CC BY-SA 4.0 |
| `hutan-pinus-mangunan-2.jpg` | Hutan Pinus Mangunan, Dlingo, Bantul | 4ulia | https://commons.wikimedia.org/w/index.php?curid=60461150 | CC BY-SA 4.0 |
| `hutan-pinus-mangunan-3.jpg` | Hutan Pinus Mangunan, Dlingo, Bantul | Elvinamonica | https://commons.wikimedia.org/w/index.php?curid=60482388 | CC BY-SA 4.0 |
| `kebun-buah-mangunan.jpg` | Kebun Buah Mangunan, Dlingo, Bantul | Erlyndita Setyawardani | https://commons.wikimedia.org/w/index.php?curid=107873289 | CC BY-SA 4.0 |
| `kebun-buah-mangunan-2.jpg` | Kebun Buah Mangunan, Dlingo, Bantul | Nerissa Lyra | https://commons.wikimedia.org/w/index.php?curid=173764323 | CC BY-SA 4.0 |
| `parangtritis.jpg` | Pantai Parangtritis, Kretek, Bantul | Cecee ch | https://commons.wikimedia.org/w/index.php?curid=114790861 | CC BY-SA 4.0 |
| `parangtritis-2.jpg` | Pantai Parangtritis, Kretek, Bantul | Jones Averino | https://commons.wikimedia.org/w/index.php?curid=60331871 | CC BY-SA 4.0 |
| `gumuk-pasir.jpg` | Gumuk Pasir Parangkusumo, Kretek, Bantul | Dede2008 | https://commons.wikimedia.org/w/index.php?curid=117093124 | CC BY-SA 4.0 |
| `gumuk-pasir-2.jpg` | Gumuk Pasir Parangkusumo, Kretek, Bantul | Elvinamonica | https://commons.wikimedia.org/w/index.php?curid=60482407 | CC BY-SA 4.0 |
| `pantai-indrayanti.jpg` | Pantai Indrayanti, Tepus, Gunungkidul | Irals23 | https://commons.wikimedia.org/w/index.php?curid=79009327 | CC BY-SA 4.0 |
| `pantai-indrayanti-2.jpg` | Pantai Indrayanti, Tepus, Gunungkidul | PaPa PaPaRoony | https://commons.wikimedia.org/w/index.php?curid=48367289 | CC BY-SA 4.0 |
| `pantai-indrayanti-3.jpg` | Pantai Indrayanti, Tepus, Gunungkidul | Candra Krisjayanti | https://commons.wikimedia.org/w/index.php?curid=77910623 | CC BY-SA 4.0 |
| `pantai-timang.jpg` | Pantai Timang, Tepus, Gunungkidul | Yasuspade | https://commons.wikimedia.org/w/index.php?curid=107015945 | CC BY-SA 4.0 |
| `pantai-timang-2.jpg` | Pantai Timang, Tepus, Gunungkidul | Gajahsolo | https://commons.wikimedia.org/w/index.php?curid=107043130 | CC BY-SA 4.0 |
| `kalibiru.jpg` | Kalibiru, Kokap, Kulon Progo | Theasaphira | https://commons.wikimedia.org/w/index.php?curid=59691535 | CC BY-SA 4.0 |
| `nglanggeran.jpg` | Nglanggeran, Patuk, Gunungkidul | Sarwono.sf | https://commons.wikimedia.org/w/index.php?curid=78904515 | CC BY-SA 4.0 |
| `nglanggeran-2.jpg` | Nglanggeran, Patuk, Gunungkidul | Nung29 | https://commons.wikimedia.org/w/index.php?curid=59915061 | CC BY-SA 4.0 |
| `nglanggeran-3.jpg` | Nglanggeran, Patuk, Gunungkidul | JV06Nofi Andari | https://commons.wikimedia.org/w/index.php?curid=22889156 | CC BY-SA 3.0 |
| `sri-gethuk.jpg` | Air Terjun Sri Gethuk, Playen, Gunungkidul | JV06Nofi Andari | https://commons.wikimedia.org/w/index.php?curid=21400825 | CC BY-SA 3.0 |
| `goa-jomblang.jpg` | Goa Jomblang, Semanu, Gunungkidul | Arie Bas | https://commons.wikimedia.org/w/index.php?curid=106059010 | CC BY-SA 4.0 |
| `goa-jomblang-2.jpg` | Goa Jomblang, Semanu, Gunungkidul | Arie Basuki | https://commons.wikimedia.org/w/index.php?curid=106076656 | CC BY-SA 4.0 |
| `goa-jomblang-3.jpg` | Goa Jomblang, Semanu, Gunungkidul | Ranahpersada | https://commons.wikimedia.org/w/index.php?curid=79107483 | CC BY-SA 4.0 |
| `sikunir.jpg` | Bukit Sikunir, Kejajar, Wonosobo | Ake Widyastomo Putro | https://commons.wikimedia.org/w/index.php?curid=150653638 | CC BY 4.0 |
| `sikunir-2.jpg` | Bukit Sikunir, Kejajar, Wonosobo | Gomboto | https://commons.wikimedia.org/w/index.php?curid=171045813 | CC BY 4.0 |
| `telaga-warna-dieng.jpg` | Telaga Warna, Dieng, Wonosobo | Ganjarmustika1904 | https://commons.wikimedia.org/w/index.php?curid=106146712 | CC BY-SA 4.0 |
| `telaga-warna-dieng-2.jpg` | Telaga Warna, Dieng, Wonosobo | Haridi123 | https://commons.wikimedia.org/w/index.php?curid=118504421 | CC BY-SA 4.0 |
| `telaga-warna-dieng-3.jpg` | Telaga Warna, Dieng, Wonosobo | Jendul | https://commons.wikimedia.org/w/index.php?curid=60318321 | CC BY-SA 4.0 |
| `kawah-sikidang.jpg` | Kawah Sikidang, Dieng, Banjarnegara | Kondephy | https://commons.wikimedia.org/w/index.php?curid=18666043 | CC BY-SA 3.0 |
| `kawah-sikidang-2.jpg` | Kawah Sikidang, Dieng, Banjarnegara | Arabsalam | https://commons.wikimedia.org/w/index.php?curid=50060212 | CC BY-SA 4.0 |
| `gunung-prau.jpg` | Gunung Prau, Dieng, Wonosobo | Muhammad Rinandar | https://commons.wikimedia.org/w/index.php?curid=60142852 | CC BY-SA 4.0 |
| `gunung-prau-2.jpg` | Gunung Prau, Dieng, Wonosobo | Ymushaffa | https://commons.wikimedia.org/w/index.php?curid=105524385 | CC BY-SA 4.0 |
| `gunung-prau-3.jpg` | Gunung Prau, Dieng, Wonosobo | Majid Al Abdu | https://commons.wikimedia.org/w/index.php?curid=117571443 | CC BY-SA 4.0 |
| `telaga-menjer.jpg` | Telaga Menjer, Garung, Wonosobo | Dare2Leap | https://commons.wikimedia.org/w/index.php?curid=170429473 | CC BY-SA 4.0 |
| `telaga-menjer-2.jpg` | Telaga Menjer, Garung, Wonosobo | Dare2Leap | https://commons.wikimedia.org/w/index.php?curid=170429469 | CC BY-SA 4.0 |
| `rawa-pening.jpg` | Rawa Pening, Ambarawa, Semarang | Crisco 1492 | https://commons.wikimedia.org/w/index.php?curid=57176775 | CC BY-SA 4.0 |
| `rawa-pening-2.jpg` | Rawa Pening, Ambarawa, Semarang | Andra | https://commons.wikimedia.org/w/index.php?curid=59607804 | CC BY-SA 4.0 |
| `gunung-ungaran.jpg` | Gunung Ungaran, Kabupaten Semarang | Zidnyirfan | https://commons.wikimedia.org/w/index.php?curid=104925431 | CC BY-SA 4.0 |
| `karimunjawa.jpg` | Karimunjawa, Jepara, Jawa Tengah | Ismi09 | https://commons.wikimedia.org/w/index.php?curid=106136923 | CC BY-SA 4.0 |
| `karimunjawa-2.jpg` | Karimunjawa, Jepara, Jawa Tengah | patargogo | https://commons.wikimedia.org/w/index.php?curid=54624027 | CC BY 3.0 |
| `umbul-sidomukti.jpg` | Umbul Sidomukti, Bandungan, Semarang | Paninalone | https://commons.wikimedia.org/w/index.php?curid=78856718 | CC BY-SA 4.0 |
| `gunung-merbabu.jpg` | Gunung Merbabu, Boyolali, Jawa Tengah | Eonk e | https://commons.wikimedia.org/w/index.php?curid=59907037 | CC BY-SA 4.0 |
| `gunung-merbabu-2.jpg` | Gunung Merbabu, Boyolali, Jawa Tengah | Yohanes defri | https://commons.wikimedia.org/w/index.php?curid=79270716 | CC BY-SA 4.0 |
| `gunung-bromo.jpg` | Gunung Bromo, Probolinggo, Jawa Timur | Tino Nur Riyadi | https://commons.wikimedia.org/w/index.php?curid=113828412 | CC BY-SA 4.0 |
| `gunung-bromo-2.jpg` | Gunung Bromo, Probolinggo, Jawa Timur | Kars Alfrink | https://commons.wikimedia.org/w/index.php?curid=171639872 | CC BY 2.0 |
| `gunung-bromo-3.jpg` | Gunung Bromo, Probolinggo, Jawa Timur | Ake Widyastomo Putro | https://commons.wikimedia.org/w/index.php?curid=132148736 | CC BY-SA 4.0 |
| `gunung-semeru.jpg` | Gunung Semeru, Lumajang, Jawa Timur | M Joko Apriyo Putro | https://commons.wikimedia.org/w/index.php?curid=118297069 | CC BY-SA 4.0 |
| `ranu-kumbolo.jpg` | Ranu Kumbolo, Lumajang, Jawa Timur | Herdik.herlambang | https://commons.wikimedia.org/w/index.php?curid=60445241 | CC BY-SA 4.0 |
| `ranu-kumbolo-2.jpg` | Ranu Kumbolo, Lumajang, Jawa Timur | Herdik.herlambang | https://commons.wikimedia.org/w/index.php?curid=60445239 | CC BY-SA 4.0 |
| `ranu-kumbolo-3.jpg` | Ranu Kumbolo, Lumajang, Jawa Timur | Tuwuh | https://commons.wikimedia.org/w/index.php?curid=59567505 | CC BY-SA 4.0 |
| `tumpak-sewu.jpg` | Tumpak Sewu, Perbatasan Malang dan Lumajang | Irsam24 | https://commons.wikimedia.org/w/index.php?curid=118443843 | CC BY-SA 4.0 |
| `tumpak-sewu-2.jpg` | Tumpak Sewu, Perbatasan Malang dan Lumajang | HarfiBimantara | https://commons.wikimedia.org/w/index.php?curid=106146815 | CC BY-SA 4.0 |
| `tumpak-sewu-3.jpg` | Tumpak Sewu, Perbatasan Malang dan Lumajang | Mcbobgorge | https://commons.wikimedia.org/w/index.php?curid=203108323 | CC0 |
| `coban-rondo.jpg` | Coban Rondo, Pujon, Malang | Ivuvisual | https://commons.wikimedia.org/w/index.php?curid=117724496 | CC BY-SA 4.0 |
| `balekambang.jpg` | Pantai Balekambang, Bantur, Malang | Maulana Yusuf | https://commons.wikimedia.org/w/index.php?curid=59713963 | CC BY-SA 4.0 |
| `balekambang-2.jpg` | Pantai Balekambang, Bantur, Malang | ci pung | https://commons.wikimedia.org/w/index.php?curid=57121255 | CC BY-SA 3.0 |
| `pulau-sempu.jpg` | Pulau Sempu, Sumbermanjing Wetan, Malang | Triy Purnama | https://commons.wikimedia.org/w/index.php?curid=59640348 | CC BY-SA 4.0 |
| `madakaripura.jpg` | Madakaripura, Lumbang, Probolinggo | Godogali | https://commons.wikimedia.org/w/index.php?curid=72965782 | CC BY-SA 4.0 |
| `madakaripura-2.jpg` | Madakaripura, Lumbang, Probolinggo | Christography82 | https://commons.wikimedia.org/w/index.php?curid=59523100 | CC BY-SA 4.0 |
| `gunung-banyak.jpg` | Gunung Banyak, Kota Batu, Jawa Timur | Prayitno | https://commons.wikimedia.org/w/index.php?curid=75354684 | CC BY 2.0 |
| `gunung-banyak-2.jpg` | Gunung Banyak, Kota Batu, Jawa Timur | Prayitno | https://commons.wikimedia.org/w/index.php?curid=75354788 | CC BY 2.0 |
| `ranu-regulo.jpg` | Ranu Regulo, Senduro, Lumajang | Davibromo | https://commons.wikimedia.org/w/index.php?curid=107089812 | CC BY-SA 4.0 |
| `ranu-regulo-2.jpg` | Ranu Regulo, Senduro, Lumajang | Rizki Farrakhan | https://commons.wikimedia.org/w/index.php?curid=90507633 | CC BY-SA 4.0 |
| `ranu-regulo-3.jpg` | Ranu Regulo, Senduro, Lumajang | Apryaje | https://commons.wikimedia.org/w/index.php?curid=59881965 | CC BY-SA 4.0 |
| `kebun-teh-wonosari.jpg` | Kebun Teh Wonosari, Lawang, Malang | Fishynila | https://commons.wikimedia.org/w/index.php?curid=178966692 | CC BY-SA 4.0 |
| `kebun-teh-wonosari-2.jpg` | Kebun Teh Wonosari, Lawang, Malang | Fishynila | https://commons.wikimedia.org/w/index.php?curid=178931261 | CC BY 4.0 |
| `kawah-ijen.jpg` | Kawah Ijen, Licin, Banyuwangi | CEphoto, Uwe Aranas | https://commons.wikimedia.org/w/index.php?curid=38529480 | CC BY-SA 3.0 |
| `kawah-ijen-2.jpg` | Kawah Ijen, Licin, Banyuwangi | Oakenchips | https://commons.wikimedia.org/w/index.php?curid=42026461 | CC BY-SA 4.0 |
| `kawah-ijen-3.jpg` | Kawah Ijen, Licin, Banyuwangi | Prianto Puji Anggriawan | https://commons.wikimedia.org/w/index.php?curid=72804948 | CC BY-SA 3.0 |
| `baluran.jpg` | Savana Baluran, Banyuputih, Situbondo | Muhammad Farhan Atmawinanda | https://commons.wikimedia.org/w/index.php?curid=106139523 | CC BY-SA 4.0 |
| `baluran-2.jpg` | Savana Baluran, Banyuputih, Situbondo | Candra Firmansyah | https://commons.wikimedia.org/w/index.php?curid=59926988 | CC BY-SA 4.0 |
| `baluran-3.jpg` | Savana Baluran, Banyuputih, Situbondo | Hurin saputri | https://commons.wikimedia.org/w/index.php?curid=174800807 | CC BY-SA 4.0 |
| `pantai-bama.jpg` | Pantai Bama, Banyuputih, Situbondo | Hurin saputri | https://commons.wikimedia.org/w/index.php?curid=174800790 | CC BY-SA 4.0 |
| `pantai-bama-2.jpg` | Pantai Bama, Banyuputih, Situbondo | Pinerineks | https://commons.wikimedia.org/w/index.php?curid=91226891 | CC BY-SA 4.0 |
| `pulau-merah.jpg` | Pantai Pulau Merah, Pesanggaran, Banyuwangi | Clarence 2004 | https://commons.wikimedia.org/w/index.php?curid=78496791 | CC BY-SA 4.0 |
| `pulau-merah-2.jpg` | Pantai Pulau Merah, Pesanggaran, Banyuwangi | Triy Purnama | https://commons.wikimedia.org/w/index.php?curid=59640359 | CC BY-SA 4.0 |
| `pulau-merah-3.jpg` | Pantai Pulau Merah, Pesanggaran, Banyuwangi | Ulumarifah | https://commons.wikimedia.org/w/index.php?curid=128392447 | CC BY-SA 4.0 |
| `plengkung.jpg` | Pantai Plengkung, Alas Purwo, Banyuwangi | Curly robertson | https://commons.wikimedia.org/w/index.php?curid=9805669 | CC BY 3.0 |
| `teluk-hijau.jpg` | Teluk Hijau, Pesanggaran, Banyuwangi | Jeremyyohanes2 | https://commons.wikimedia.org/w/index.php?curid=89868818 | CC BY-SA 4.0 |
| `teluk-hijau-2.jpg` | Teluk Hijau, Pesanggaran, Banyuwangi | Abdurrozaqf | https://commons.wikimedia.org/w/index.php?curid=59689416 | CC BY-SA 4.0 |
| `teluk-hijau-3.jpg` | Teluk Hijau, Pesanggaran, Banyuwangi | Jeremyyohanes2 | https://commons.wikimedia.org/w/index.php?curid=89868813 | CC BY-SA 4.0 |
| `sadengan.jpg` | Sadengan, Alas Purwo, Banyuwangi | Buyung Sukananda | https://commons.wikimedia.org/w/index.php?curid=90806904 | CC BY-SA 4.0 |
| `sadengan-2.jpg` | Sadengan, Alas Purwo, Banyuwangi | Buyung Sukananda | https://commons.wikimedia.org/w/index.php?curid=90847610 | CC BY-SA 4.0 |
| `sadengan-3.jpg` | Sadengan, Alas Purwo, Banyuwangi | Winsonchu95 | https://commons.wikimedia.org/w/index.php?curid=118211050 | CC BY-SA 4.0 |
| `de-djawatan.jpg` | De Djawatan, Cluring, Banyuwangi | Jeremyyohanes2 | https://commons.wikimedia.org/w/index.php?curid=89869003 | CC BY-SA 4.0 |
| `de-djawatan-2.jpg` | De Djawatan, Cluring, Banyuwangi | Jeremyyohanes2 | https://commons.wikimedia.org/w/index.php?curid=89869004 | CC BY-SA 4.0 |
| `de-djawatan-3.jpg` | De Djawatan, Cluring, Banyuwangi | Jeremyyohanes2 | https://commons.wikimedia.org/w/index.php?curid=89869008 | CC BY-SA 4.0 |
| `danau-toba.jpg` | Danau Toba, Sumatera Utara | Franklin Daniel Situmorang | https://commons.wikimedia.org/w/index.php?curid=118230231 | CC BY-SA 4.0 |
| `danau-toba-2.jpg` | Danau Toba, Sumatera Utara | Lattecupoftea | https://commons.wikimedia.org/w/index.php?curid=151004154 | CC BY 4.0 |
| `samosir.jpg` | Pulau Samosir, Samosir, Sumatera Utara | Preddy Silitonga | https://commons.wikimedia.org/w/index.php?curid=157604362 | CC0 |
| `samosir-2.jpg` | Pulau Samosir, Samosir, Sumatera Utara | Naomi Pardede | https://commons.wikimedia.org/w/index.php?curid=59549228 | CC BY-SA 4.0 |
| `samosir-3.jpg` | Pulau Samosir, Samosir, Sumatera Utara | Wardi sagala | https://commons.wikimedia.org/w/index.php?curid=51870408 | CC BY-SA 4.0 |
| `sipisopiso.jpg` | Air Terjun Sipiso-piso, Merek, Karo | Hendypernando | https://commons.wikimedia.org/w/index.php?curid=59448140 | CC BY-SA 4.0 |
| `sipisopiso-2.jpg` | Air Terjun Sipiso-piso, Merek, Karo | Nugraha | https://commons.wikimedia.org/w/index.php?curid=118508646 | CC BY-SA 4.0 |
| `sipisopiso-3.jpg` | Air Terjun Sipiso-piso, Merek, Karo | Airil anuar | https://commons.wikimedia.org/w/index.php?curid=28521847 | CC BY-SA 3.0 |
| `gunung-sibayak.jpg` | Gunung Sibayak, Merdeka, Karo | Palma Bernardo Alexius Hutabarat | https://commons.wikimedia.org/w/index.php?curid=67191421 | CC BY 2.0 |
| `gunung-sibayak-2.jpg` | Gunung Sibayak, Merdeka, Karo | swifant | https://commons.wikimedia.org/w/index.php?curid=67191677 | CC BY-SA 2.0 |
| `gunung-sinabung.jpg` | Gunung Sinabung, Naman Teran, Karo | Kennedy Thomas | https://commons.wikimedia.org/w/index.php?curid=94648612 | CC BY-SA 4.0 |
| `gunung-sinabung-2.jpg` | Gunung Sinabung, Naman Teran, Karo | Arteri Project | https://commons.wikimedia.org/w/index.php?curid=78603196 | CC BY-SA 4.0 |
| `gunung-sinabung-3.jpg` | Gunung Sinabung, Naman Teran, Karo | DNO7 | https://commons.wikimedia.org/w/index.php?curid=124609916 | CC BY-SA 4.0 |
| `bukit-lawang.jpg` | Bukit Lawang, Bahorok, Langkat | Madeleine Holland | https://commons.wikimedia.org/w/index.php?curid=26560032 | CC BY 2.0 |
| `bukit-lawang-2.jpg` | Bukit Lawang, Bahorok, Langkat | Zslavc | https://commons.wikimedia.org/w/index.php?curid=36827106 | CC BY-SA 4.0 |
| `tangkahan.jpg` | Tangkahan, Batang Serangan, Langkat | Juleebrarian | https://commons.wikimedia.org/w/index.php?curid=106074699 | CC BY-SA 4.0 |
| `tangkahan-2.jpg` | Tangkahan, Batang Serangan, Langkat | kusuma wijaya | https://commons.wikimedia.org/w/index.php?curid=100552310 | CC BY-SA 4.0 |
| `tangkahan-3.jpg` | Tangkahan, Batang Serangan, Langkat | Andreiromario | https://commons.wikimedia.org/w/index.php?curid=90827843 | CC BY-SA 4.0 |
| `teh-sidamanik.jpg` | Kebun Teh Sidamanik, Simalungun, Sumatera Utara | Ning Gusti | https://commons.wikimedia.org/w/index.php?curid=143727306 | CC0 |
| `efrata.jpg` | Air Terjun Efrata, Harian, Samosir | IHLubis | https://commons.wikimedia.org/w/index.php?curid=155148107 | CC BY-SA 4.0 |
| `efrata-2.jpg` | Air Terjun Efrata, Harian, Samosir | IHLubis | https://commons.wikimedia.org/w/index.php?curid=155148110 | CC BY-SA 4.0 |
| `danau-maninjau.jpg` | Danau Maninjau, Agam, Sumatera Barat | Arif Zanielgo | https://commons.wikimedia.org/w/index.php?curid=198330763 | CC BY-SA 4.0 |
| `danau-maninjau-2.jpg` | Danau Maninjau, Agam, Sumatera Barat | Wahyudi Muharman | https://commons.wikimedia.org/w/index.php?curid=90077077 | CC BY-SA 4.0 |
| `danau-singkarak.jpg` | Danau Singkarak, Solok dan Tanah Datar | Firzafp | https://commons.wikimedia.org/w/index.php?curid=96248145 | CC BY-SA 4.0 |
| `danau-singkarak-2.jpg` | Danau Singkarak, Solok dan Tanah Datar | Andrika_Dwi_Nanda | https://commons.wikimedia.org/w/index.php?curid=72743867 | CC BY-SA 3.0 |
| `danau-singkarak-3.jpg` | Danau Singkarak, Solok dan Tanah Datar | Firzafp | https://commons.wikimedia.org/w/index.php?curid=96248137 | CC BY-SA 4.0 |
| `lembah-harau.jpg` | Lembah Harau, Lima Puluh Kota | algenta | https://commons.wikimedia.org/w/index.php?curid=12430669 | CC BY 2.0 |
| `lembah-harau-2.jpg` | Lembah Harau, Lima Puluh Kota | patargogo | https://commons.wikimedia.org/w/index.php?curid=54624080 | CC BY 3.0 |
| `lembah-harau-3.jpg` | Lembah Harau, Lima Puluh Kota | Viola Oktiandari | https://commons.wikimedia.org/w/index.php?curid=79190716 | CC BY-SA 4.0 |
| `lembah-anai.jpg` | Air Terjun Lembah Anai, Tanah Datar, Sumatera Barat | Astari28 | https://commons.wikimedia.org/w/index.php?curid=103118595 | CC BY-SA 4.0 |
| `lembah-anai-2.jpg` | Air Terjun Lembah Anai, Tanah Datar, Sumatera Barat | Frank Stamford from Australia | https://commons.wikimedia.org/w/index.php?curid=163610508 | CC BY 2.0 |
| `gunung-marapi.jpg` | Gunung Marapi, Agam dan Tanah Datar | Julnaidi | https://commons.wikimedia.org/w/index.php?curid=198563603 | CC BY-SA 4.0 |
| `ngarai-sianok.jpg` | Ngarai Sianok, Bukittinggi, Sumatera Barat | Utari Soraya Putri | https://commons.wikimedia.org/w/index.php?curid=59659442 | CC BY-SA 4.0 |
| `ngarai-sianok-2.jpg` | Ngarai Sianok, Bukittinggi, Sumatera Barat | Indonesiagood | https://commons.wikimedia.org/w/index.php?curid=138215478 | CC BY 3.0 |
| `danau-diatas.jpg` | Danau Diatas, Alahan Panjang, Solok | Pretpretty | https://commons.wikimedia.org/w/index.php?curid=197993333 | CC BY-SA 4.0 |
| `danau-diatas-2.jpg` | Danau Diatas, Alahan Panjang, Solok | Naila Fathinah | https://commons.wikimedia.org/w/index.php?curid=198331539 | CC BY-SA 4.0 |
| `danau-diatas-3.jpg` | Danau Diatas, Alahan Panjang, Solok | Adhmi | https://commons.wikimedia.org/w/index.php?curid=132138206 | CC BY-SA 4.0 |
| `pulau-pasumpahan.jpg` | Pulau Pasumpahan, Bungus, Padang | Ucyamellia | https://commons.wikimedia.org/w/index.php?curid=78904887 | CC BY-SA 4.0 |
| `pulau-pasumpahan-2.jpg` | Pulau Pasumpahan, Bungus, Padang | NOVA BARUS | https://commons.wikimedia.org/w/index.php?curid=78604022 | CC BY-SA 4.0 |
| `pantai-air-manis.jpg` | Pantai Air Manis, Padang Selatan, Padang | Ajearda1501 | https://commons.wikimedia.org/w/index.php?curid=198538923 | CC BY-SA 4.0 |
| `pantai-air-manis-2.jpg` | Pantai Air Manis, Padang Selatan, Padang | Theanann | https://commons.wikimedia.org/w/index.php?curid=197211293 | CC BY-SA 4.0 |
| `pantai-air-manis-3.jpg` | Pantai Air Manis, Padang Selatan, Padang | Rhmtdns | https://commons.wikimedia.org/w/index.php?curid=119456357 | CC BY-SA 4.0 |
| `mandeh.jpg` | Mandeh, Pesisir Selatan | Muhamri | https://commons.wikimedia.org/w/index.php?curid=165055190 | CC0 |
| `mandeh-2.jpg` | Mandeh, Pesisir Selatan | Muhamad Izzul Fiqih | https://commons.wikimedia.org/w/index.php?curid=118284373 | CC BY-SA 4.0 |
| `teh-kayu-aro.jpg` | Kebun Teh Kayu Aro, Kerinci, Jambi | Muhamad Izzul Fiqih | https://commons.wikimedia.org/w/index.php?curid=131736751 | CC BY-SA 4.0 |
| `teh-kayu-aro-2.jpg` | Kebun Teh Kayu Aro, Kerinci, Jambi | Ardi Ryan Dirza | https://commons.wikimedia.org/w/index.php?curid=90833335 | CC BY-SA 4.0 |
| `teh-kayu-aro-3.jpg` | Kebun Teh Kayu Aro, Kerinci, Jambi | Zhilal Darma | https://commons.wikimedia.org/w/index.php?curid=75677159 | CC BY-SA 4.0 |
| `tanjung-tinggi.jpg` | Pantai Tanjung Tinggi, Sijuk, Belitung | Raflinoer32 | https://commons.wikimedia.org/w/index.php?curid=141671352 | CC BY-SA 4.0 |
| `tanjung-tinggi-2.jpg` | Pantai Tanjung Tinggi, Sijuk, Belitung | Raflinoer32 | https://commons.wikimedia.org/w/index.php?curid=141671305 | CC BY-SA 4.0 |
| `tanjung-tinggi-3.jpg` | Pantai Tanjung Tinggi, Sijuk, Belitung | Ayufib | https://commons.wikimedia.org/w/index.php?curid=59483956 | CC BY-SA 4.0 |
| `pulau-lengkuas.jpg` | Pulau Lengkuas, Sijuk, Belitung | Tesatj | https://commons.wikimedia.org/w/index.php?curid=79334920 | CC BY-SA 4.0 |
| `pulau-lengkuas-2.jpg` | Pulau Lengkuas, Sijuk, Belitung | Haryanti | https://commons.wikimedia.org/w/index.php?curid=59522151 | CC BY-SA 4.0 |
| `pulau-lengkuas-3.jpg` | Pulau Lengkuas, Sijuk, Belitung | Christine Anggeline | https://commons.wikimedia.org/w/index.php?curid=59535956 | CC BY-SA 4.0 |
| `tanjung-kelayang.jpg` | Tanjung Kelayang, Sijuk, Belitung | Raflinoer32 | https://commons.wikimedia.org/w/index.php?curid=141670745 | CC BY-SA 4.0 |
| `tanjung-kelayang-2.jpg` | Tanjung Kelayang, Sijuk, Belitung | Raflinoer32 | https://commons.wikimedia.org/w/index.php?curid=141669759 | CC BY-SA 4.0 |
| `tanjung-kelayang-3.jpg` | Tanjung Kelayang, Sijuk, Belitung | Raflinoer32 | https://commons.wikimedia.org/w/index.php?curid=141670631 | CC BY-SA 4.0 |
| `danau-kaolin.jpg` | Danau Kaolin, Tanjung Pandan, Belitung | Ayufib | https://commons.wikimedia.org/w/index.php?curid=59485886 | CC BY-SA 4.0 |
| `danau-kaolin-2.jpg` | Danau Kaolin, Tanjung Pandan, Belitung | Paninalone | https://commons.wikimedia.org/w/index.php?curid=78856720 | CC BY-SA 4.0 |
| `derawan.jpg` | Pulau Derawan, Berau, Kalimantan Timur | consigliere ivan from Bontang, Indonesia | https://commons.wikimedia.org/w/index.php?curid=76182434 | CC BY 2.0 |
| `derawan-2.jpg` | Pulau Derawan, Berau, Kalimantan Timur | Riza Nugraha from Utrecht, The Netherlands | https://commons.wikimedia.org/w/index.php?curid=10591072 | CC BY 2.0 |
| `maratua.jpg` | Pulau Maratua, Berau, Kalimantan Timur | Deffy Kuswanto | https://commons.wikimedia.org/w/index.php?curid=59481274 | CC BY-SA 4.0 |
| `maratua-2.jpg` | Pulau Maratua, Berau, Kalimantan Timur | Deffy Kuswanto | https://commons.wikimedia.org/w/index.php?curid=59481289 | CC BY-SA 4.0 |
| `kakaban.jpg` | Pulau Kakaban, Berau, Kalimantan Timur | Riza Nugraha from Singapore, Singapore | https://commons.wikimedia.org/w/index.php?curid=3499474 | CC BY 2.0 |
| `kakaban-2.jpg` | Pulau Kakaban, Berau, Kalimantan Timur | Edelweiss blogger | https://commons.wikimedia.org/w/index.php?curid=192128274 | CC BY 4.0 |
| `sangalaki.jpg` | Pulau Sangalaki, Berau, Kalimantan Timur | Nanosanchez | https://commons.wikimedia.org/w/index.php?curid=41713919 | CC BY-SA 4.0 |
| `labuan-cermin.jpg` | Labuan Cermin, Biduk-Biduk, Berau | EvanTech10 | https://commons.wikimedia.org/w/index.php?curid=202138677 | CC BY-SA 4.0 |
| `labuan-cermin-2.jpg` | Labuan Cermin, Biduk-Biduk, Berau | EvanTech10 | https://commons.wikimedia.org/w/index.php?curid=202138675 | CC BY-SA 4.0 |
| `labuan-cermin-3.jpg` | Labuan Cermin, Biduk-Biduk, Berau | EvanTech10 | https://commons.wikimedia.org/w/index.php?curid=202138676 | CC BY-SA 4.0 |
| `biduk-biduk.jpg` | Pantai Biduk-Biduk, Berau, Kalimantan Timur | Kukuh sih widura | https://commons.wikimedia.org/w/index.php?curid=78758390 | CC BY-SA 4.0 |
| `gunung-batur.jpg` | Gunung Batur, Kintamani, Bangli | Syselpunk | https://commons.wikimedia.org/w/index.php?curid=78796449 | CC BY-SA 4.0 |
| `gunung-batur-2.jpg` | Gunung Batur, Kintamani, Bangli | Arabsalam | https://commons.wikimedia.org/w/index.php?curid=26509988 | CC BY-SA 3.0 |
| `gunung-agung.jpg` | Gunung Agung, Karangasem, Bali | Curtis Foreman | https://commons.wikimedia.org/w/index.php?curid=62678306 | CC BY 2.0 |
| `gunung-agung-2.jpg` | Gunung Agung, Karangasem, Bali | Tiket2 | https://commons.wikimedia.org/w/index.php?curid=85714721 | CC BY 2.0 |
| `danau-beratan.jpg` | Danau Beratan, Bedugul, Tabanan | Anandajoti | https://commons.wikimedia.org/w/index.php?curid=146639850 | CC BY-SA 4.0 |
| `danau-beratan-2.jpg` | Danau Beratan, Bedugul, Tabanan | Anandajoti | https://commons.wikimedia.org/w/index.php?curid=146639855 | CC BY-SA 4.0 |
| `danau-tamblingan.jpg` | Danau Tamblingan, Banjar, Buleleng | Hendri Suhandi | https://commons.wikimedia.org/w/index.php?curid=88205606 | CC BY-SA 4.0 |
| `danau-tamblingan-2.jpg` | Danau Tamblingan, Banjar, Buleleng | Stefan Fussan | https://commons.wikimedia.org/w/index.php?curid=139358083 | CC BY-SA 3.0 |
| `danau-tamblingan-3.jpg` | Danau Tamblingan, Banjar, Buleleng | Zexsen Xie | https://commons.wikimedia.org/w/index.php?curid=170668105 | CC BY 2.0 |
| `jatiluwih.jpg` | Jatiluwih, Penebel, Tabanan | Jorge Franganillo | https://commons.wikimedia.org/w/index.php?curid=93681259 | CC BY 2.0 |
| `jatiluwih-2.jpg` | Jatiluwih, Penebel, Tabanan | Jorge Franganillo | https://commons.wikimedia.org/w/index.php?curid=93681255 | CC BY 2.0 |
| `jatiluwih-3.jpg` | Jatiluwih, Penebel, Tabanan | Paxson Woelber | https://commons.wikimedia.org/w/index.php?curid=36533895 | CC BY-SA 4.0 |
| `tegalalang.jpg` | Sawah Tegallalang, Tegallalang, Gianyar | Stefan Fussan | https://commons.wikimedia.org/w/index.php?curid=144428885 | CC BY-SA 4.0 |
| `tegalalang-2.jpg` | Sawah Tegallalang, Tegallalang, Gianyar | Philip Nalangan | https://commons.wikimedia.org/w/index.php?curid=147560729 | CC BY 4.0 |
| `tegalalang-3.jpg` | Sawah Tegallalang, Tegallalang, Gianyar | Philip Nalangan | https://commons.wikimedia.org/w/index.php?curid=147560727 | CC BY 4.0 |
| `tegenungan.jpg` | Air Terjun Tegenungan, Blahbatuh, Gianyar | John Ellis | https://commons.wikimedia.org/w/index.php?curid=71405918 | CC BY 3.0 |
| `tegenungan-2.jpg` | Air Terjun Tegenungan, Blahbatuh, Gianyar | Magul | https://commons.wikimedia.org/w/index.php?curid=61951404 | CC BY-SA 4.0 |
| `tegenungan-3.jpg` | Air Terjun Tegenungan, Blahbatuh, Gianyar | Lasthib | https://commons.wikimedia.org/w/index.php?curid=52488005 | CC BY-SA 4.0 |
| `kelingking.jpg` | Pantai Kelingking, Nusa Penida, Klungkung | Chainwit. | https://commons.wikimedia.org/w/index.php?curid=163365350 | CC BY 4.0 |
| `kelingking-2.jpg` | Pantai Kelingking, Nusa Penida, Klungkung | Matahari sol | https://commons.wikimedia.org/w/index.php?curid=60352014 | CC BY-SA 4.0 |
| `nusa-lembongan.jpg` | Nusa Lembongan, Klungkung, Bali | Sasuke shinozawa | https://commons.wikimedia.org/w/index.php?curid=76496933 | CC BY-SA 4.0 |
| `nusa-lembongan-2.jpg` | Nusa Lembongan, Klungkung, Bali | Tomasz Baranowski from Lelystad, Holland | https://commons.wikimedia.org/w/index.php?curid=83503439 | CC BY 2.0 |
| `nusa-lembongan-3.jpg` | Nusa Lembongan, Klungkung, Bali | AkbarWilliams | https://commons.wikimedia.org/w/index.php?curid=59550636 | CC BY-SA 4.0 |
| `pantai-pandawa.jpg` | Pantai Pandawa, Kuta Selatan, Badung | Sri Handhayani | https://commons.wikimedia.org/w/index.php?curid=60099701 | CC BY-SA 4.0 |
| `padang-padang.jpg` | Pantai Padang Padang, Kuta Selatan, Badung | TMFalkner | https://commons.wikimedia.org/w/index.php?curid=79127956 | CC BY-SA 4.0 |
| `padang-padang-2.jpg` | Pantai Padang Padang, Kuta Selatan, Badung | TMFalkner | https://commons.wikimedia.org/w/index.php?curid=79127955 | CC BY-SA 4.0 |
| `padang-padang-3.jpg` | Pantai Padang Padang, Kuta Selatan, Badung | Rantemario | https://commons.wikimedia.org/w/index.php?curid=49622253 | CC BY-SA 4.0 |
| `gunung-rinjani.jpg` | Gunung Rinjani, Lombok, Nusa Tenggara Barat | Petter Lindgren | https://commons.wikimedia.org/w/index.php?curid=24402654 | CC BY-SA 3.0 |
| `gunung-rinjani-2.jpg` | Gunung Rinjani, Lombok, Nusa Tenggara Barat | Petter Lindgren | https://commons.wikimedia.org/w/index.php?curid=24402669 | CC BY-SA 3.0 |
| `gunung-rinjani-3.jpg` | Gunung Rinjani, Lombok, Nusa Tenggara Barat | Felix Dance | https://commons.wikimedia.org/w/index.php?curid=113588251 | CC BY 2.0 |
| `segara-anak.jpg` | Danau Segara Anak, Rinjani, Lombok | Ruslan Hidayat | https://commons.wikimedia.org/w/index.php?curid=59717756 | CC BY-SA 4.0 |
| `segara-anak-2.jpg` | Danau Segara Anak, Rinjani, Lombok | Suryasriyama | https://commons.wikimedia.org/w/index.php?curid=90794229 | CC BY-SA 4.0 |
| `segara-anak-3.jpg` | Danau Segara Anak, Rinjani, Lombok | Nuctuslasheca | https://commons.wikimedia.org/w/index.php?curid=59924832 | CC BY-SA 4.0 |
| `tiu-kelep.jpg` | Air Terjun Tiu Kelep, Senaru, Lombok Utara | Jordy Meow | https://commons.wikimedia.org/w/index.php?curid=12817785 | CC BY 3.0 |
| `tiu-kelep-2.jpg` | Air Terjun Tiu Kelep, Senaru, Lombok Utara | JVan | https://commons.wikimedia.org/w/index.php?curid=23280923 | CC BY-SA 3.0 |
| `tiu-kelep-3.jpg` | Air Terjun Tiu Kelep, Senaru, Lombok Utara | Yon illahi | https://commons.wikimedia.org/w/index.php?curid=60506063 | CC BY-SA 4.0 |
| `gili-trawangan.jpg` | Gili Trawangan, Lombok Utara | Jorge Láscar from Melbourne, Australia | https://commons.wikimedia.org/w/index.php?curid=66236249 | CC BY 2.0 |
| `gili-trawangan-2.jpg` | Gili Trawangan, Lombok Utara | Wokshots | https://commons.wikimedia.org/w/index.php?curid=50234148 | CC BY-SA 4.0 |
| `gili-air.jpg` | Gili Air, Lombok Utara | Felix Dance | https://commons.wikimedia.org/w/index.php?curid=113588231 | CC BY 2.0 |
| `gili-air-2.jpg` | Gili Air, Lombok Utara | Laurent Bigué | https://commons.wikimedia.org/w/index.php?curid=34417410 | CC BY-SA 3.0 |
| `gili-air-3.jpg` | Gili Air, Lombok Utara | Felix Dance | https://commons.wikimedia.org/w/index.php?curid=113588232 | CC BY 2.0 |
| `gili-meno.jpg` | Gili Meno, Lombok Utara | Phil Whitehouse | https://commons.wikimedia.org/w/index.php?curid=157892201 | CC BY 2.0 |
| `gili-meno-2.jpg` | Gili Meno, Lombok Utara | Vyacheslav Argenberg | https://commons.wikimedia.org/w/index.php?curid=152522107 | CC BY 4.0 |
| `tanjung-aan.jpg` | Pantai Tanjung Aan, Pujut, Lombok Tengah | Dhika Ayu Agustin Cahyani | https://commons.wikimedia.org/w/index.php?curid=60531496 | CC BY-SA 4.0 |
| `tanjung-aan-2.jpg` | Pantai Tanjung Aan, Pujut, Lombok Tengah | Suryanata budi | https://commons.wikimedia.org/w/index.php?curid=60432230 | CC BY-SA 4.0 |
| `tanjung-aan-3.jpg` | Pantai Tanjung Aan, Pujut, Lombok Tengah | Putrinabilagh | https://commons.wikimedia.org/w/index.php?curid=73680470 | CC BY-SA 4.0 |
| `selong-belanak.jpg` | Pantai Selong Belanak, Praya Barat, Lombok Tengah | Afifahdpl | https://commons.wikimedia.org/w/index.php?curid=107124341 | CC BY-SA 4.0 |
| `selong-belanak-2.jpg` | Pantai Selong Belanak, Praya Barat, Lombok Tengah | Cath1406 | https://commons.wikimedia.org/w/index.php?curid=60534118 | CC BY-SA 4.0 |
| `bukit-merese.jpg` | Bukit Merese, Pujut, Lombok Tengah | Rina Harpani | https://commons.wikimedia.org/w/index.php?curid=178607842 | CC BY-SA 4.0 |
| `bukit-merese-2.jpg` | Bukit Merese, Pujut, Lombok Tengah | Pradnyanandana | https://commons.wikimedia.org/w/index.php?curid=78881082 | CC BY-SA 4.0 |
| `sembalun.jpg` | Sembalun, Lombok Timur | Wiki nashpod | https://commons.wikimedia.org/w/index.php?curid=90829044 | CC BY-SA 4.0 |
| `sembalun-2.jpg` | Sembalun, Lombok Timur | Chafidwahyu | https://commons.wikimedia.org/w/index.php?curid=90827974 | CC BY-SA 4.0 |
| `sembalun-3.jpg` | Sembalun, Lombok Timur | Chafidwahyu | https://commons.wikimedia.org/w/index.php?curid=90827133 | CC BY-SA 4.0 |
| `pulau-padar.jpg` | Pulau Padar, Taman Nasional Komodo | Cems77 | https://commons.wikimedia.org/w/index.php?curid=90961315 | CC BY-SA 4.0 |
| `pulau-padar-2.jpg` | Pulau Padar, Taman Nasional Komodo | Jefri Yunikson Beeh | https://commons.wikimedia.org/w/index.php?curid=89702198 | CC BY-SA 4.0 |
| `pulau-komodo.jpg` | Pulau Komodo, Taman Nasional Komodo | Mufidqa91 | https://commons.wikimedia.org/w/index.php?curid=100489513 | CC BY-SA 4.0 |
| `pulau-komodo-2.jpg` | Pulau Komodo, Taman Nasional Komodo | Michael Day | https://commons.wikimedia.org/w/index.php?curid=24689852 | CC BY 2.0 |
| `pulau-rinca.jpg` | Pulau Rinca, Taman Nasional Komodo | Arbasbarong | https://commons.wikimedia.org/w/index.php?curid=90729592 | CC BY-SA 4.0 |
| `pulau-rinca-2.jpg` | Pulau Rinca, Taman Nasional Komodo | Felix Dance | https://commons.wikimedia.org/w/index.php?curid=113588489 | CC BY 2.0 |
| `pantai-pink.jpg` | Pantai Merah Padar, Taman Nasional Komodo | Jakub Hałun | https://commons.wikimedia.org/w/index.php?curid=176129841 | CC BY 4.0 |
| `pantai-pink-2.jpg` | Pantai Merah Padar, Taman Nasional Komodo | Devagonal | https://commons.wikimedia.org/w/index.php?curid=105247326 | CC BY-SA 4.0 |
| `pantai-pink-3.jpg` | Pantai Merah Padar, Taman Nasional Komodo | Jakub Hałun | https://commons.wikimedia.org/w/index.php?curid=176129844 | CC BY 4.0 |
| `pulau-kanawa.jpg` | Pulau Kanawa, Labuan Bajo, Manggarai Barat | SunDawn | https://commons.wikimedia.org/w/index.php?curid=105984570 | CC BY-SA 4.0 |
| `pulau-kanawa-2.jpg` | Pulau Kanawa, Labuan Bajo, Manggarai Barat | Jordy Meow | https://commons.wikimedia.org/w/index.php?curid=13152912 | CC BY 3.0 |
| `pulau-kanawa-3.jpg` | Pulau Kanawa, Labuan Bajo, Manggarai Barat | Stepgun | https://commons.wikimedia.org/w/index.php?curid=60536104 | CC BY-SA 4.0 |
| `pulau-kelor-bajo.jpg` | Pulau Kelor, Labuan Bajo, Manggarai Barat | AuroZephyr | https://commons.wikimedia.org/w/index.php?curid=196561688 | CC BY-SA 4.0 |
| `pulau-kelor-bajo-2.jpg` | Pulau Kelor, Labuan Bajo, Manggarai Barat | AuroZephyr | https://commons.wikimedia.org/w/index.php?curid=196561724 | CC BY-SA 4.0 |
| `wae-rebo.jpg` | Wae Rebo, Satar Mese Barat, Manggarai | AsdarMunandar | https://commons.wikimedia.org/w/index.php?curid=78934429 | CC BY-SA 4.0 |
| `wae-rebo-2.jpg` | Wae Rebo, Satar Mese Barat, Manggarai | Wayan Yatika | https://commons.wikimedia.org/w/index.php?curid=108227865 | CC BY-SA 4.0 |
| `wae-rebo-3.jpg` | Wae Rebo, Satar Mese Barat, Manggarai | Wayan Yatika | https://commons.wikimedia.org/w/index.php?curid=110703014 | CC BY-SA 4.0 |
| `sawah-lingko.jpg` | Sawah Lingko, Cancar, Manggarai | Jan Markiewicz | https://commons.wikimedia.org/w/index.php?curid=57038535 | CC BY-SA 3.0 |
| `rammang-rammang.jpg` | Rammang-Rammang, Maros, Sulawesi Selatan | Chafidwahyu | https://commons.wikimedia.org/w/index.php?curid=90656981 | CC BY-SA 4.0 |
| `rammang-rammang-2.jpg` | Rammang-Rammang, Maros, Sulawesi Selatan | rahmatrahimnur | https://commons.wikimedia.org/w/index.php?curid=90833126 | CC BY-SA 4.0 |
| `rammang-rammang-3.jpg` | Rammang-Rammang, Maros, Sulawesi Selatan | Chafidwahyu | https://commons.wikimedia.org/w/index.php?curid=90656980 | CC BY-SA 4.0 |
| `bantimurung.jpg` | Air Terjun Bantimurung, Maros, Sulawesi Selatan | Midori | https://commons.wikimedia.org/w/index.php?curid=18762812 | CC BY 3.0 |
| `bantimurung-2.jpg` | Air Terjun Bantimurung, Maros, Sulawesi Selatan | rahmatrahimnur | https://commons.wikimedia.org/w/index.php?curid=90833125 | CC BY-SA 4.0 |
| `bantimurung-3.jpg` | Air Terjun Bantimurung, Maros, Sulawesi Selatan | Yuswimar makki | https://commons.wikimedia.org/w/index.php?curid=60203933 | CC BY-SA 4.0 |
| `malino.jpg` | Malino, Gowa, Sulawesi Selatan | Irfak | https://commons.wikimedia.org/w/index.php?curid=59606215 | CC BY-SA 4.0 |
| `malino-2.jpg` | Malino, Gowa, Sulawesi Selatan | Irfak | https://commons.wikimedia.org/w/index.php?curid=59606329 | CC BY-SA 4.0 |
| `tanjung-bira.jpg` | Pantai Tanjung Bira, Bulukumba, Sulawesi Selatan | Superhickish | https://commons.wikimedia.org/w/index.php?curid=57948651 | CC BY-SA 4.0 |
| `tanjung-bira-2.jpg` | Pantai Tanjung Bira, Bulukumba, Sulawesi Selatan | Midori | https://commons.wikimedia.org/w/index.php?curid=19926563 | CC BY 3.0 |
| `tanjung-bira-3.jpg` | Pantai Tanjung Bira, Bulukumba, Sulawesi Selatan | Muhammad Imam Adly | https://commons.wikimedia.org/w/index.php?curid=74012820 | CC BY-SA 4.0 |
| `tana-toraja.jpg` | Tana Toraja, Sulawesi Selatan | Ekaawidiantz | https://commons.wikimedia.org/w/index.php?curid=60360621 | CC BY-SA 4.0 |
| `bunaken.jpg` | Pulau Bunaken, Kota Manado | Sakurai Midori | https://commons.wikimedia.org/w/index.php?curid=4505478 | CC BY-SA 3.0 |
| `bunaken-2.jpg` | Pulau Bunaken, Kota Manado | (WT-shared) Jpatokal at wts wikivoyage | https://commons.wikimedia.org/w/index.php?curid=22933664 | CC BY-SA 3.0 |
| `bunaken-3.jpg` | Pulau Bunaken, Kota Manado | Pavel Kirillov from St.Petersburg, Russia | https://commons.wikimedia.org/w/index.php?curid=46853576 | CC BY-SA 2.0 |
| `siladen.jpg` | Pulau Siladen, Kota Manado | Fabio Achilli from Milano, Italy | https://commons.wikimedia.org/w/index.php?curid=109959473 | CC BY 2.0 |
| `siladen-2.jpg` | Pulau Siladen, Kota Manado | Fabio Achilli from Milano, Italy | https://commons.wikimedia.org/w/index.php?curid=109959548 | CC BY 2.0 |
| `gunung-lokon.jpg` | Gunung Lokon, Tomohon, Sulawesi Utara | Jacob Mojiwat | https://commons.wikimedia.org/w/index.php?curid=67243606 | CC BY 2.0 |
| `gunung-lokon-2.jpg` | Gunung Lokon, Tomohon, Sulawesi Utara | Rian Tatuwo | https://commons.wikimedia.org/w/index.php?curid=72958670 | CC BY-SA 4.0 |
| `gunung-lokon-3.jpg` | Gunung Lokon, Tomohon, Sulawesi Utara | Henrik Ishihara | https://commons.wikimedia.org/w/index.php?curid=15782985 | CC BY-SA 3.0 |
| `danau-tondano.jpg` | Danau Tondano, Minahasa, Sulawesi Utara | Mardiansyah Nugraha | https://commons.wikimedia.org/w/index.php?curid=60272339 | CC BY-SA 4.0 |
| `danau-tondano-2.jpg` | Danau Tondano, Minahasa, Sulawesi Utara | WhiteducksIG | https://commons.wikimedia.org/w/index.php?curid=60151702 | CC BY-SA 4.0 |
| `danau-tondano-3.jpg` | Danau Tondano, Minahasa, Sulawesi Utara | Tanti Ruwani | https://commons.wikimedia.org/w/index.php?curid=32331788 | CC BY 2.0 |
| `danau-linow.jpg` | Danau Linow, Tomohon, Sulawesi Utara | Deazaskia Prihutami | https://commons.wikimedia.org/w/index.php?curid=60527244 | CC BY-SA 4.0 |
| `danau-linow-2.jpg` | Danau Linow, Tomohon, Sulawesi Utara | Juxlos | https://commons.wikimedia.org/w/index.php?curid=97839814 | CC BY-SA 4.0 |
| `tangkoko.jpg` | Tangkoko, Bitung, Sulawesi Utara | T. R. Shankar Raman | https://commons.wikimedia.org/w/index.php?curid=59517090 | CC BY-SA 3.0 |
| `tangkoko-2.jpg` | Tangkoko, Bitung, Sulawesi Utara | Sakurai Midori | https://commons.wikimedia.org/w/index.php?curid=4868881 | CC BY-SA 3.0 |
| `gunung-mahawu.jpg` | Gunung Mahawu, Tomohon, Sulawesi Utara | Jacob Mojiwat | https://commons.wikimedia.org/w/index.php?curid=67244000 | CC BY 2.0 |
| `gunung-mahawu-2.jpg` | Gunung Mahawu, Tomohon, Sulawesi Utara | WhiteducksIG | https://commons.wikimedia.org/w/index.php?curid=60071372 | CC BY-SA 4.0 |
| `gunung-mahawu-3.jpg` | Gunung Mahawu, Tomohon, Sulawesi Utara | Jacob Mojiwat | https://commons.wikimedia.org/w/index.php?curid=67244017 | CC BY 2.0 |
| `manado-tua.jpg` | Pulau Manado Tua, Kota Manado | Sakurai Midori | https://commons.wikimedia.org/w/index.php?curid=7360645 | CC BY 3.0 |
| `gunung-klabat.jpg` | Gunung Klabat, Airmadidi, Minahasa Utara | Bernard et Thérèse Viard | https://commons.wikimedia.org/w/index.php?curid=14240349 | CC BY-SA 4.0 |
| `wayag.jpg` | Wayag, Waigeo Barat, Raja Ampat | Rolandandika | https://commons.wikimedia.org/w/index.php?curid=90458094 | CC BY-SA 4.0 |
| `wayag-2.jpg` | Wayag, Waigeo Barat, Raja Ampat | Tjetjep Rustandi | https://commons.wikimedia.org/w/index.php?curid=72660654 | CC BY 3.0 |
| `wayag-3.jpg` | Wayag, Waigeo Barat, Raja Ampat | Elias Levy | https://commons.wikimedia.org/w/index.php?curid=40577159 | CC BY 2.0 |
| `piaynemo.jpg` | Piaynemo, Waigeo Barat, Raja Ampat | Rolandandika | https://commons.wikimedia.org/w/index.php?curid=90458089 | CC BY-SA 4.0 |
| `piaynemo-2.jpg` | Piaynemo, Waigeo Barat, Raja Ampat | peter harris | https://commons.wikimedia.org/w/index.php?curid=139458226 | CC0 |
| `piaynemo-3.jpg` | Piaynemo, Waigeo Barat, Raja Ampat | Irma Ade | https://commons.wikimedia.org/w/index.php?curid=89694591 | CC BY-SA 4.0 |
| `pulau-kri.jpg` | Pulau Kri, Selat Dampier, Raja Ampat | Lasthib | https://commons.wikimedia.org/w/index.php?curid=62470625 | CC BY-SA 4.0 |
| `arborek.jpg` | Arborek, Selat Dampier, Raja Ampat | Anazlombu | https://commons.wikimedia.org/w/index.php?curid=60539680 | CC BY-SA 4.0 |
| `arborek-2.jpg` | Arborek, Selat Dampier, Raja Ampat | Anazlombu | https://commons.wikimedia.org/w/index.php?curid=60539824 | CC BY-SA 4.0 |
| `misool.jpg` | Pulau Misool, Raja Ampat Selatan | Gambut Pratama | https://commons.wikimedia.org/w/index.php?curid=157744982 | CC BY-SA 4.0 |
| `misool-2.jpg` | Pulau Misool, Raja Ampat Selatan | Lefaan | https://commons.wikimedia.org/w/index.php?curid=73032350 | CC BY-SA 4.0 |
| `misool-3.jpg` | Pulau Misool, Raja Ampat Selatan | Rizalubun | https://commons.wikimedia.org/w/index.php?curid=89773607 | CC BY-SA 4.0 |
| `teluk-kabui.jpg` | Teluk Kabui, Waigeo, Raja Ampat | Tjetjep Rustandi | https://commons.wikimedia.org/w/index.php?curid=72660656 | CC BY 3.0 |
| `pulau-gam.jpg` | Pulau Gam, Raja Ampat | prilfish | https://commons.wikimedia.org/w/index.php?curid=170851953 | CC BY 2.0 |

## Peta

`frontend/public/peta/indonesia.svg` dibuat `frontend/scripts/buat-peta.mjs`
dari Natural Earth 1:50m, yang berstatus domain publik. Peta yang bisa digeser
memakai OpenFreeMap dengan data © kontributor OpenStreetMap, lisensi ODbL, dan
atribusinya wajib tampil di petanya. Koordinat pin juga dari OpenStreetMap.

## Lapisan hero

`docs/DESIGN.md` bagian 7 menyebut lapisan hero butuh gambar berlatar
transparan. Yang dipakai sekarang satu foto utuh, lalu foto yang sama
dipotong mengikuti garis bukit di depannya untuk menutup kaki huruf. Jadi
aset berlatar transparan belum diperlukan.
