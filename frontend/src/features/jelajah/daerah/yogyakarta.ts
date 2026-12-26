import type { Mentah } from "../tempat";

/** Where the data comes from: see `Tempat`. */
export const YOGYAKARTA: readonly Mentah[] = [
  {
    slug: "gunung-merapi", nama: "Gunung Merapi", daerah: "Sleman, Yogyakarta", jenis: "gunung",
    lat: -7.54128, lng: 110.4462, mdpl: 2910, maps: "Gunung Merapi",
    cerita: "Gunung api paling aktif di Indonesia. Nikmati dari jauh saja: naik jeep di lereng Kaliurang, atau nunggu matahari terbit.",
    foto: { alt: "Puncak Gunung Merapi menjulang di belakang barisan orang di lapangan rumput.", oleh: "Fahmi Widayat", lisensi: "CC BY-SA 4.0", id: 136360297 },
  },
  {
    slug: "hutan-pinus-mangunan", nama: "Hutan Pinus Mangunan", daerah: "Dlingo, Bantul", jenis: "hijau",
    lat: -7.92578, lng: 110.4304, mdpl: 505, maps: "Hutan Pinus Mangunan",
    cerita: "Barisan pinus tinggi yang adem seharian. Paling cantik pas kabut pagi masih nyangkut di sela batangnya.",
    foto: { alt: "Batang-batang pinus lurus dan rapat di Mangunan.", oleh: "Nefrit Lazurit", lisensi: "CC BY-SA 4.0", id: 109541003 },
  },
  {
    slug: "kebun-buah-mangunan", nama: "Kebun Buah Mangunan", daerah: "Dlingo, Bantul", jenis: "hijau",
    lat: -7.94148, lng: 110.4248, mdpl: 279, maps: "Kebun Buah Mangunan",
    cerita: "Datang sebelum matahari terbit, dan lembah Kali Oya di bawahnya berubah jadi lautan kabut.",
    foto: { alt: "Kali Oya berkelok di lembah hijau, dilihat dari Kebun Buah Mangunan.", oleh: "Erlyndita Setyawardani", lisensi: "CC BY-SA 4.0", id: 107873289 },
  },
  {
    slug: "parangtritis", nama: "Pantai Parangtritis", daerah: "Kretek, Bantul", jenis: "laut",
    lat: -8.02728, lng: 110.337, mdpl: 0, maps: "Pantai Parangtritis",
    cerita: "Pantai lebar berpasir gelap di ujung selatan Jogja. Naik delman sambil nunggu matahari terbenam. Ombaknya kencang, jadi jangan berenang.",
    foto: { alt: "Matahari terbenam di atas garis pantai Parangtritis.", oleh: "Cecee ch", lisensi: "CC BY-SA 4.0", id: 114790861 },
  },
  {
    slug: "gumuk-pasir", nama: "Gumuk Pasir Parangkusumo", daerah: "Kretek, Bantul", jenis: "hijau",
    lat: -8.01713, lng: 110.3177, mdpl: 4, maps: "Gumuk Pasir Parangkusumo",
    cerita: "Bukit pasir yang dibentuk angin laut, jarang ada di negara tropis. Bisa main papan seluncur pasir di sini.",
    foto: { alt: "Hamparan pasir Parangkusumo dengan bukit hijau di belakangnya.", oleh: "Dede2008", lisensi: "CC BY-SA 4.0", id: 117093124 },
  },
  {
    slug: "pantai-indrayanti", nama: "Pantai Indrayanti", daerah: "Tepus, Gunungkidul", jenis: "laut",
    lat: -8.14989, lng: 110.6113, mdpl: 0, maps: "Pantai Indrayanti",
    cerita: "Pasir putih di antara bukit karang Gunungkidul, dengan banyak warung buat makan di tepi pantai.",
    foto: { alt: "Tebing karang hijau di tepi ombak Pantai Indrayanti.", oleh: "Irals23", lisensi: "CC BY-SA 4.0", id: 79009327 },
  },
  {
    slug: "pantai-timang", nama: "Pantai Timang", daerah: "Tepus, Gunungkidul", jenis: "laut",
    lat: -8.17564, lng: 110.6632, mdpl: 0, maps: "Pantai Timang",
    cerita: "Terkenal sama gondola kayu dan jembatan gantung ke pulau karang di seberang ombak.",
    foto: { alt: "Gondola kuning menyeberang ke pulau karang di Pantai Timang.", oleh: "Yasuspade", lisensi: "CC BY-SA 4.0", id: 107015945 },
  },
  {
    slug: "kalibiru", nama: "Kalibiru", daerah: "Kokap, Kulon Progo", jenis: "hijau",
    lat: -7.80348, lng: 110.1257, mdpl: 390, maps: "Wisata Alam Kalibiru",
    cerita: "Hutan di perbukitan Menoreh dengan gardu pandang di pohon, menghadap Waduk Sermo.",
    foto: { alt: "Waduk Sermo terlihat dari perbukitan hijau Kalibiru.", oleh: "Theasaphira", lisensi: "CC BY-SA 4.0", id: 59691535 },
  },
  {
    slug: "nglanggeran", nama: "Nglanggeran", daerah: "Patuk, Gunungkidul", jenis: "gunung",
    lat: -7.8417, lng: 110.5414, mdpl: 576, maps: "Gunung Api Purba Nglanggeran",
    cerita: "Batu-batu raksasa sisa gunung api purba. Trekkingnya pendek, dan ada embung buat lihat senja.",
    foto: { alt: "Tebing gunung api purba di balik Embung Nglanggeran.", oleh: "Sarwono.sf", lisensi: "CC BY-SA 4.0", id: 78904515 },
  },
  {
    slug: "sri-gethuk", nama: "Air Terjun Sri Gethuk", daerah: "Playen, Gunungkidul", jenis: "curug",
    lat: -7.94684, lng: 110.4878, mdpl: 106, maps: "Air Terjun Sri Gethuk",
    cerita: "Air terjun yang jatuh langsung ke tepi Kali Oya. Ke sananya bisa naik rakit.",
    foto: { alt: "Air Terjun Sri Gethuk mengalir di dinding batu, dengan pengunjung di bawahnya.", oleh: "JV06Nofi Andari", lisensi: "CC BY-SA 3.0", id: 21400825 },
  },
  {
    slug: "goa-jomblang", nama: "Goa Jomblang", daerah: "Semanu, Gunungkidul", jenis: "hijau",
    lat: -8.02862, lng: 110.6382, mdpl: 173, maps: "Goa Jomblang",
    cerita: "Turun pakai tali ke hutan di dasar lubang, lalu jalan sampai ketemu cahaya yang jatuh dari atap goa.",
    foto: { alt: "Berkas cahaya jatuh dari lubang atap ke dasar Goa Jomblang.", oleh: "Arie Bas", lisensi: "CC BY-SA 4.0", id: 106059010 },
  },
];
