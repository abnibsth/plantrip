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
- Berkas aslinya diperkecil dengan `node frontend/scripts/siapkan-foto.mjs
  <folder asal>`: sisi terpanjang maksimal 2000px, JPEG mutu 82. Sembilan foto
  di bawah ini turun dari 37,2 MB jadi 2,8 MB.

Delapan foto di bawah juga bisa dipilih sebagai sampul trip. Di sana namanya
menggambarkan isinya ("Kebun teh", "Danau"), bukan tempatnya.

Lima foto pertama di daftar juga dipakai di ide tujuan pada beranda, dengan nama
tempatnya.

## Daftar

Fotografer, sumber, dan lisensi **belum terisi**. Foto-foto ini diberikan
langsung oleh pemilik proyek, jadi datanya ada di sisi dia, bukan di sisi
repo. Isi sebelum rilis publik: tanpa itu status lisensinya tidak bisa
dibuktikan kalau ditanya.

| File | Lokasi sebenarnya | Dipakai di | Fotografer | Sumber | Lisensi |
|---|---|---|---|---|---|
| `bromo.jpg` | Kaldera Tengger, Taman Nasional Bromo Tengger Semeru, Jawa Timur | Hero, pilihan "BROMO", dan peta 11.30 | _belum_ | _belum_ | _belum_ |
| `bandung.jpg` | Kebun teh di dataran tinggi Bandung, Jawa Barat | Hero, pilihan "BANDUNG" | _belum_ | _belum_ | _belum_ |
| `raja-ampat.jpg` | Gugusan karst Raja Ampat, Papua Barat Daya | Hero, pilihan "RAJA AMPAT", dan peta 11.30 | _belum_ | _belum_ | _belum_ |
| `padar.jpg` | Pulau Padar, Taman Nasional Komodo, Nusa Tenggara Timur | Peta 11.30 | _belum_ | _belum_ | _belum_ |
| `nusa-penida.jpg` | Pantai Kelingking, Nusa Penida, Bali | Peta 11.30 dan halaman masuk | _belum_ | _belum_ | _belum_ |

### Dipakai sebagai suasana, tanpa nama tempat

Lokasi tiga foto ini belum pasti, dan aturan di atas melarang menebak. Jadi
semuanya hanya jadi pemandangan latar: tanpa nama, tanpa keterangan, dan
`alt` kosong. Jangan dipakai untuk menamai tempat sebelum lokasinya
dipastikan. Fotografer, sumber, dan lisensinya juga **belum terisi**.

| File | Dugaan lokasi | Dipakai di |
|---|---|---|
| `lombok.jpg` | Teluk di pesisir selatan Lombok, Nusa Tenggara Barat | Latar 11.30 |
| `toba.jpg` | Danau Toba, Sumatera Utara | Foto 15.00 dan peta 11.30 |
| `dieng.jpg` | Gunung Sindoro dari dataran tinggi Dieng, Jawa Tengah | Senja menuju 19.30 |

### Disimpan, belum dipakai

| File | Lokasi sebenarnya |
|---|---|
| `borobudur.jpg` | Candi Borobudur, Magelang, Jawa Tengah |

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

Bukit Teletubbies dan Tembeling belum punya foto berlisensi bebas.

### Foto tempat di bagian Jelajah

Ada di `frontend/public/foto/jelajah/`, dari Wikimedia Commons, diperkecil ke
sisi terpanjang 1200px, atau 1000px untuk foto galeri (`<nama>-2.jpg` dan seterusnya). Tiap foto sudah dilihat satu per satu: hasil pencarian
"Pulau Bidadari" misalnya ternyata pulau di Labuan Bajo, jadi tidak dipakai.
Koordinatnya dari OpenStreetMap dan Wikimedia, ketinggiannya dari data SRTM,
kecuali puncak Gunung Gede (2.958 m). Selain jumlah ulasan di kartu voting 08.00, rating dan ulasan tidak disalin dari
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

## Peta

`frontend/public/peta/nusa-penida.svg` dibuat `frontend/scripts/buat-peta.mjs`
dari data OpenStreetMap. Data © kontributor OpenStreetMap, lisensi ODbL.
Atribusinya wajib tampil di bawah peta. Koordinat pin juga dari sana.

## Lapisan hero

`docs/DESIGN.md` bagian 7 menyebut lapisan hero butuh gambar berlatar
transparan. Yang dipakai sekarang satu foto utuh, lalu foto yang sama
dipotong mengikuti garis bukit di depannya untuk menutup kaki huruf. Jadi
aset berlatar transparan belum diperlukan.
