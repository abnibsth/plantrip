import type { Mentah } from "../tempat";

/** Where the data comes from: see `Tempat`. */
export const MALANG: readonly Mentah[] = [
  {
    slug: "gunung-bromo", nama: "Gunung Bromo", daerah: "Probolinggo, Jawa Timur", jenis: "gunung",
    lat: -7.94206, lng: 112.9529, mdpl: 2329, maps: "Gunung Bromo",
    cerita: "Naik jeep dini hari, nunggu matahari terbit di Penanjakan, lalu nyebrang lautan pasir ke kawahnya.",
    foto: { alt: "Dua penunggang kuda di lautan pasir dengan Gunung Batok di belakang.", oleh: "Tino Nur Riyadi", lisensi: "CC BY-SA 4.0", id: 113828412 },
  },
  {
    slug: "gunung-semeru", nama: "Gunung Semeru", daerah: "Lumajang, Jawa Timur", jenis: "gunung",
    lat: -8.10784, lng: 112.9224, mdpl: 3676, maps: "Gunung Semeru",
    cerita: "Puncak tertinggi di Jawa. Jalurnya sering ditutup karena aktivitas gunungnya, jadi cek dulu sebelum berangkat.",
    foto: { alt: "Gunung Semeru berdiri di atas ladang dan jalan desa.", oleh: "M Joko Apriyo Putro", lisensi: "CC BY-SA 4.0", id: 118297069 },
  },
  {
    slug: "ranu-kumbolo", nama: "Ranu Kumbolo", daerah: "Lumajang, Jawa Timur", jenis: "danau",
    lat: -8.04921, lng: 112.9215, mdpl: 2389, maps: "Ranu Kumbolo",
    cerita: "Danau di jalur Semeru, tempat pendaki berkemah dan nunggu matahari muncul di antara dua bukit.",
    foto: { alt: "Ranu Kumbolo di antara dua bukit hijau, dengan tenda di tepinya.", oleh: "Herdik.herlambang", lisensi: "CC BY-SA 4.0", id: 60445241 },
  },
  {
    slug: "tumpak-sewu", nama: "Tumpak Sewu", daerah: "Perbatasan Malang dan Lumajang", jenis: "curug",
    lat: -8.23033, lng: 112.9165, mdpl: 525, maps: "Tumpak Sewu",
    cerita: "Puluhan aliran air jatuh melingkar seperti tirai. Bisa dilihat dari atas, atau turun ke dasarnya.",
    foto: { alt: "Tumpak Sewu melingkar seperti tirai di lembah hijau.", oleh: "Irsam24", lisensi: "CC BY-SA 4.0", id: 118443843 },
  },
  {
    slug: "coban-rondo", nama: "Coban Rondo", daerah: "Pujon, Malang", jenis: "curug",
    lat: -7.88473, lng: 112.4769, mdpl: 1429, maps: "Coban Rondo",
    cerita: "Air terjun yang gampang dijangkau dari Kota Batu, dikelilingi hutan pinus dan taman labirin.",
    foto: { alt: "Air Terjun Coban Rondo di antara pepohonan hijau.", oleh: "Ivuvisual", lisensi: "CC BY-SA 4.0", id: 117724496 },
  },
  {
    slug: "balekambang", nama: "Pantai Balekambang", daerah: "Bantur, Malang", jenis: "laut",
    lat: -8.40331, lng: 112.5397, mdpl: 0, maps: "Pantai Balekambang",
    cerita: "Ada pura di atas pulau karang kecil yang disambung jembatan, mirip Tanah Lot versi Malang.",
    foto: { alt: "Jembatan ke pura di pulau karang Pantai Balekambang.", oleh: "Maulana Yusuf", lisensi: "CC BY-SA 4.0", id: 59713963 },
  },
  {
    slug: "pulau-sempu", nama: "Pulau Sempu", daerah: "Sumbermanjing Wetan, Malang", jenis: "laut",
    lat: -8.44657, lng: 112.6953, mdpl: 0, pulau: true, maps: "Pulau Sempu",
    cerita: "Cagar alam di seberang Sendang Biru. Pulaunya dilindungi, jadi tanya petugas dulu sebelum menyeberang.",
    foto: { alt: "Laguna hijau toska dikelilingi tebing di Pulau Sempu.", oleh: "Triy Purnama", lisensi: "CC BY-SA 4.0", id: 59640348 },
  },
  {
    slug: "madakaripura", nama: "Madakaripura", daerah: "Lumbang, Probolinggo", jenis: "curug",
    lat: -7.85529, lng: 113.0077, mdpl: 963, maps: "Air Terjun Madakaripura",
    cerita: "Air terjun di ujung ngarai sempit. Bawa jas hujan, karena airnya jatuh dari tebing di kiri kanan jalan.",
    foto: { alt: "Air jatuh dari tebing hijau Madakaripura.", oleh: "Godogali", lisensi: "CC BY-SA 4.0", id: 72965782 },
  },
  {
    slug: "gunung-banyak", nama: "Gunung Banyak", daerah: "Kota Batu, Jawa Timur", jenis: "gunung",
    lat: -7.85606, lng: 112.4981, mdpl: 1149, maps: "Paralayang Gunung Banyak",
    cerita: "Tempat lepas landas paralayang, dan tempat paling asik buat lihat lampu Kota Batu malam-malam.",
    foto: { alt: "Kota Batu dilihat dari tempat paralayang Gunung Banyak.", oleh: "Prayitno", lisensi: "CC BY 2.0", id: 75354684 },
  },
  {
    slug: "ranu-regulo", nama: "Ranu Regulo", daerah: "Senduro, Lumajang", jenis: "danau",
    lat: -8.01299, lng: 112.9517, mdpl: 2099, maps: "Ranu Regulo",
    cerita: "Danau kecil yang tenang di desa Ranu Pane. Cocok buat berkemah tanpa harus mendaki.",
    foto: { alt: "Ranu Regulo yang tenang di samping hutan.", oleh: "Davibromo", lisensi: "CC BY-SA 4.0", id: 107089812 },
  },
  {
    slug: "kebun-teh-wonosari", nama: "Kebun Teh Wonosari", daerah: "Lawang, Malang", jenis: "hijau",
    lat: -7.82323, lng: 112.646, mdpl: 912, maps: "Kebun Teh Wonosari",
    cerita: "Kebun teh di kaki Gunung Arjuno. Jalan pagi di sela tanaman teh, terus ngopi di atas.",
    foto: { alt: "Hamparan teh Wonosari di bawah pohon peneduh yang berkabut.", oleh: "Fishynila", lisensi: "CC BY-SA 4.0", id: 178966692 },
  },
];
