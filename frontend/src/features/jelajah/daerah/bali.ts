import type { Mentah } from "../tempat";

/** Where the data comes from: see `Tempat`. */
export const BALI: readonly Mentah[] = [
  {
    slug: "gunung-batur", nama: "Gunung Batur", daerah: "Kintamani, Bangli", jenis: "gunung",
    lat: -8.23941, lng: 115.3779, mdpl: 1717, maps: "Gunung Batur",
    cerita: "Naik dua jam di gelap pagi, terus lihat matahari terbit di atas Danau Batur.",
    foto: { alt: "Punggungan Gunung Batur disinari matahari pagi keemasan.", oleh: "Syselpunk", lisensi: "CC BY-SA 4.0", id: 78796449 },
  },
  {
    slug: "gunung-agung", nama: "Gunung Agung", daerah: "Karangasem, Bali", jenis: "gunung",
    lat: -8.34289, lng: 115.5072, mdpl: 3031, maps: "Gunung Agung",
    cerita: "Gunung tertinggi dan paling disucikan di Bali. Mendakinya wajib bareng pemandu.",
    foto: { alt: "Gunung Agung berdiri di atas tanah kering dengan satu pohon.", oleh: "Curtis Foreman", lisensi: "CC BY 2.0", id: 62678306 },
  },
  {
    slug: "danau-beratan", nama: "Danau Beratan", daerah: "Bedugul, Tabanan", jenis: "danau",
    lat: -8.27335, lng: 115.1753, mdpl: 1230, maps: "Pura Ulun Danu Beratan",
    cerita: "Danau di dataran tinggi Bedugul, dengan Pura Ulun Danu yang seperti mengapung.",
    foto: { alt: "Pura Ulun Danu dengan meru sebelas tingkat di Danau Beratan.", oleh: "Anandajoti", lisensi: "CC BY-SA 4.0", id: 146639850 },
  },
  {
    slug: "danau-tamblingan", nama: "Danau Tamblingan", daerah: "Banjar, Buleleng", jenis: "danau",
    lat: -8.25706, lng: 115.0968, mdpl: 1216, maps: "Danau Tamblingan",
    cerita: "Danau sunyi yang dikelilingi hutan. Bisa trekking lalu menyeberang naik perahu kayu.",
    foto: { alt: "Perahu berpayung upacara menyeberangi Danau Tamblingan yang berkabut.", oleh: "Hendri Suhandi", lisensi: "CC BY-SA 4.0", id: 88205606 },
  },
  {
    slug: "jatiluwih", nama: "Jatiluwih", daerah: "Penebel, Tabanan", jenis: "hijau",
    lat: -8.3702, lng: 115.1312, mdpl: 674, maps: "Jatiluwih Rice Terraces",
    cerita: "Sawah bertingkat yang luas dan masih diairi dengan sistem subak, warisan dunia UNESCO.",
    foto: { alt: "Sawah bertingkat Jatiluwih yang melengkung.", oleh: "Jorge Franganillo", lisensi: "CC BY 2.0", id: 93681259 },
  },
  {
    slug: "tegalalang", nama: "Sawah Tegallalang", daerah: "Tegallalang, Gianyar", jenis: "hijau",
    lat: -8.4276, lng: 115.2792, mdpl: 454, maps: "Tegallalang Rice Terrace",
    cerita: "Sawah bertingkat di lembah dekat Ubud. Datang pagi biar belum ramai.",
    foto: { alt: "Sawah bertingkat Tegallalang di antara pohon kelapa.", oleh: "Stefan Fussan", lisensi: "CC BY-SA 4.0", id: 144428885 },
  },
  {
    slug: "tegenungan", nama: "Air Terjun Tegenungan", daerah: "Blahbatuh, Gianyar", jenis: "curug",
    lat: -8.57522, lng: 115.2907, mdpl: 62, maps: "Air Terjun Tegenungan",
    cerita: "Air terjun deras yang paling gampang dijangkau dari Ubud.",
    foto: { alt: "Air Terjun Tegenungan jatuh ke lembah hijau.", oleh: "John Ellis", lisensi: "CC BY 3.0", id: 71405918 },
  },
  {
    slug: "kelingking", nama: "Pantai Kelingking", daerah: "Nusa Penida, Klungkung", jenis: "laut",
    lat: -8.75126, lng: 115.4731, mdpl: 0, pulau: true, maps: "Pantai Kelingking",
    cerita: "Tebing berbentuk kepala T-Rex di atas laut biru. Dilihat dari atas saja sudah puas.",
    foto: { alt: "Tebing Kelingking berbentuk kepala T-Rex di atas laut biru.", oleh: "Chainwit.", lisensi: "CC BY 4.0", id: 163365350 },
  },
  {
    slug: "nusa-lembongan", nama: "Nusa Lembongan", daerah: "Klungkung, Bali", jenis: "laut",
    lat: -8.67872, lng: 115.4575, mdpl: 0, pulau: true, maps: "Nusa Lembongan",
    cerita: "Pulau kecil yang santai, buat snorkeling, keliling naik motor, dan jalan di hutan bakau.",
    foto: { alt: "Bunga ungu dan laut dangkal biru di Nusa Lembongan.", oleh: "Sasuke shinozawa", lisensi: "CC BY-SA 4.0", id: 76496933 },
  },
  {
    slug: "pantai-pandawa", nama: "Pantai Pandawa", daerah: "Kuta Selatan, Badung", jenis: "laut",
    lat: -8.8458, lng: 115.185, mdpl: 0, maps: "Pantai Pandawa",
    cerita: "Jalan masuknya membelah tebing kapur, ujungnya pantai putih yang ombaknya tenang.",
    foto: { alt: "Laut biru muda dan pasir putih Pantai Pandawa.", oleh: "Sri Handhayani", lisensi: "CC BY-SA 4.0", id: 60099701 },
  },
  {
    slug: "padang-padang", nama: "Pantai Padang Padang", daerah: "Kuta Selatan, Badung", jenis: "laut",
    lat: -8.81121, lng: 115.1036, mdpl: 0, maps: "Pantai Padang Padang",
    cerita: "Masuknya lewat celah batu sempit, lalu ketemu teluk kecil favorit peselancar.",
    foto: { alt: "Payung tertutup di pasir Pantai Padang Padang.", oleh: "TMFalkner", lisensi: "CC BY-SA 4.0", id: 79127956 },
  },
];
