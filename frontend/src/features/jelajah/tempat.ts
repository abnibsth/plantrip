import { BANDUNG } from "./bandung";
import { BALI } from "./daerah/bali";
import { BANYUWANGI } from "./daerah/banyuwangi";
import { BELITUNG } from "./daerah/belitung";
import { BERAU } from "./daerah/berau";
import { LABUAN_BAJO } from "./daerah/labuan-bajo";
import { LOMBOK } from "./daerah/lombok";
import { MAKASSAR } from "./daerah/makassar";
import { MALANG } from "./daerah/malang";
import { MANADO } from "./daerah/manado";
import { MEDAN } from "./daerah/medan";
import { PADANG } from "./daerah/padang";
import { RAJA_AMPAT } from "./daerah/raja-ampat";
import { SEMARANG } from "./daerah/semarang";
import { YOGYAKARTA } from "./daerah/yogyakarta";
import { GALERI } from "./galeri";
import type { Jenis } from "./jenis";
import { jarak, KOTA, type Kota, zonaKota } from "./kota";

/**
 * Nature spots around the cities in kota.ts. Jakarta's are listed here.
 *
 * Coordinates come from OpenStreetMap, heights from the SRTM satellite survey,
 * and every photograph is openly licensed and was checked to show the place it
 * is named after (docs/CREDITS.md). Nothing here is copied from Google Maps:
 * its terms forbid that, so ratings and reviews are shown by its own embed.
 */
export interface Tempat {
  slug: string;
  /** The city it is a day out from. */
  kota: Kota;
  nama: string;
  daerah: string;
  jenis: Jenis;
  lat: number;
  lng: number;
  /** Metres above sea level. */
  mdpl: number;
  /** An island, as opposed to a beach on the mainland. */
  pulau?: true;
  /** What to search for on Google Maps. */
  maps: string;
  cerita: string;
  /** Straight-line kilometres from the landmark of its city. */
  km: number;
  foto: Foto;
  /** Every photo of the place, `foto` first. */
  galeri: readonly Foto[];
}

export interface Foto {
  src: string;
  alt: string;
  oleh: string;
  lisensi: string;
  lisensiUrl: string;
  /** Its page on Wikimedia Commons. */
  sumber: string;
}

export const LISENSI = {
  "CC BY 2.0": "https://creativecommons.org/licenses/by/2.0/",
  "CC BY 2.5": "https://creativecommons.org/licenses/by/2.5/",
  "CC BY 3.0": "https://creativecommons.org/licenses/by/3.0/",
  "CC BY 4.0": "https://creativecommons.org/licenses/by/4.0/",
  "CC BY-SA 2.0": "https://creativecommons.org/licenses/by-sa/2.0/",
  "CC BY-SA 3.0": "https://creativecommons.org/licenses/by-sa/3.0/",
  "CC BY-SA 4.0": "https://creativecommons.org/licenses/by-sa/4.0/",
  CC0: "https://creativecommons.org/publicdomain/zero/1.0/",
} as const;

/** `id` is the page id on Wikimedia Commons. */
export interface FotoMentah {
  alt: string;
  oleh: string;
  lisensi: keyof typeof LISENSI;
  id: number;
}

export type Mentah = Omit<Tempat, "kota" | "km" | "foto" | "galeri"> & { foto: FotoMentah };

const jadiFoto = (berkas: string, { id, lisensi, ...foto }: FotoMentah): Foto => ({
  ...foto,
  src: `/foto/jelajah/${berkas}.jpg`,
  lisensi,
  lisensiUrl: LISENSI[lisensi],
  sumber: `https://commons.wikimedia.org/w/index.php?curid=${id}`,
});

const JAKARTA: readonly Mentah[] = [
  {
    slug: "pulau-harapan", nama: "Pulau Harapan", daerah: "Kepulauan Seribu, Jakarta", jenis: "laut",
    lat: -5.65255, lng: 106.57801, mdpl: 0, pulau: true, maps: "Pulau Harapan, Kepulauan Seribu",
    cerita: "Titik awal favorit buat island hopping dan snorkeling di sisi utara Kepulauan Seribu.",
    foto: {
      alt: "Kapal-kapal di perairan jernih Pulau Harapan di bawah langit biru.",
      oleh: "Mujiyono SPt", lisensi: "CC BY-SA 4.0", id: 106173515,
    },
  },
  {
    slug: "pulau-pramuka", nama: "Pulau Pramuka", daerah: "Kepulauan Seribu, Jakarta", jenis: "laut",
    lat: -5.74653, lng: 106.61387, mdpl: 0, pulau: true, maps: "Pulau Pramuka, Kepulauan Seribu",
    cerita: "Ada penangkaran penyu sisik dan jalur mangrove. Matahari terbitnya juara.",
    foto: {
      alt: "Matahari terbit jingga di laut Pulau Pramuka, dibingkai siluet mangrove.",
      oleh: "AGUS SUPRATMAN", lisensi: "CC BY-SA 4.0", id: 59588387,
    },
  },
  {
    slug: "pulau-pari", nama: "Pulau Pari", daerah: "Kepulauan Seribu, Jakarta", jenis: "laut",
    lat: -5.85911, lng: 106.61635, mdpl: 0, pulau: true, maps: "Pulau Pari, Kepulauan Seribu",
    cerita: "Pantai Pasir Perawan airnya dangkal dan tenang. Enak keliling pulau naik sepeda.",
    foto: {
      alt: "Pulau Pari dari udara, hijau dikelilingi laut dangkal hijau toska.",
      oleh: "Lucky Christiawan", lisensi: "CC BY-SA 4.0", id: 90791862,
    },
  },
  {
    slug: "pulau-kelor", nama: "Pulau Kelor", daerah: "Kepulauan Seribu, Jakarta", jenis: "laut",
    lat: -6.02587, lng: 106.7454, mdpl: 0, pulau: true, maps: "Pulau Kelor, Kepulauan Seribu",
    cerita: "Pulau mungil dengan sisa Benteng Martello dari bata merah, dekat dari Jakarta.",
    foto: {
      alt: "Dinding bata merah Benteng Martello di Pulau Kelor, dengan laut di belakangnya.",
      oleh: "Cheers321", lisensi: "CC BY-SA 4.0", id: 90493323,
    },
  },
  {
    slug: "pulau-peucang", nama: "Pulau Peucang", daerah: "Ujung Kulon, Banten", jenis: "laut",
    lat: -6.739, lng: 105.2583, mdpl: 0, pulau: true, maps: "Pulau Peucang",
    cerita: "Pasir putih di gerbang Taman Nasional Ujung Kulon. Rusa sering main sampai ke pantai.",
    foto: {
      alt: "Pantai pasir putih Pulau Peucang yang landai dengan air bening.",
      oleh: "Ewal Jr", lisensi: "CC BY-SA 4.0", id: 117658469,
    },
  },
  {
    slug: "anyer", nama: "Pantai Anyer", daerah: "Serang, Banten", jenis: "laut",
    lat: -6.05315, lng: 105.91473, mdpl: 0, maps: "Pantai Anyer",
    cerita: "Pantai klasik buat akhir pekan. Datang sore, tunggu mataharinya turun di Selat Sunda.",
    foto: {
      alt: "Senja di tepi Pantai Anyer dengan siluet pohon dan saung.",
      oleh: "Teuku Adamsyah Muhammad Pasha", lisensi: "CC BY-SA 4.0", id: 59653708,
    },
  },
  {
    slug: "tanjung-lesung", nama: "Tanjung Lesung", daerah: "Pandeglang, Banten", jenis: "laut",
    lat: -6.48177, lng: 105.65386, mdpl: 0, maps: "Pantai Tanjung Lesung",
    cerita: "Teluk tenang berair biru, cocok buat berenang santai dan main kano.",
    foto: {
      alt: "Teluk Tanjung Lesung dengan air biru kehijauan dan pasir putih.",
      oleh: "Bukhoriiksan", lisensi: "CC BY-SA 4.0", id: 59023773,
    },
  },
  {
    slug: "sawarna", nama: "Sawarna", daerah: "Lebak, Banten", jenis: "laut",
    lat: -6.99427, lng: 106.30707, mdpl: 0, maps: "Tanjung Layar, Sawarna",
    cerita: "Dua karang raksasa Tanjung Layar berdiri seperti layar kapal. Ombaknya disukai peselancar.",
    foto: {
      alt: "Karang Tanjung Layar di Sawarna saat senja keemasan.",
      oleh: "Irhanz", lisensi: "CC BY-SA 4.0", id: 106121604,
    },
  },
  {
    slug: "mangrove-angke", nama: "Mangrove Angke", daerah: "Penjaringan, Jakarta Utara", jenis: "hijau",
    lat: -6.1029, lng: 106.73286, mdpl: 0, maps: "Taman Wisata Alam Mangrove Angke Kapuk",
    cerita: "Hutan bakau di dalam kota. Bisa naik perahu atau jalan di jembatan kayunya.",
    foto: {
      alt: "Lorong air di bawah kanopi bakau yang rimbun di Angke Kapuk.",
      oleh: "Cklaauwt", lisensi: "CC BY-SA 4.0", id: 196569110,
    },
  },
  {
    slug: "hutan-kota-gbk", nama: "Hutan Kota GBK", daerah: "Senayan, Jakarta Pusat", jenis: "hijau",
    lat: -6.2223, lng: 106.80685, mdpl: 16, maps: "Hutan Kota GBK",
    cerita: "Rumput luas buat piknik, dengan gedung-gedung SCBD sebagai latarnya.",
    foto: {
      alt: "Hamparan rumput Hutan Kota GBK dengan deretan gedung tinggi di belakangnya.",
      oleh: "Medelam", lisensi: "CC0", id: 158715648,
    },
  },
  {
    slug: "tebet-eco-park", nama: "Tebet Eco Park", daerah: "Tebet, Jakarta Selatan", jenis: "hijau",
    lat: -6.24037, lng: 106.85243, mdpl: 26, maps: "Tebet Eco Park",
    cerita: "Taman kota dengan sungai yang dihidupkan lagi dan jembatan oranye yang meliuk di antara pohon.",
    foto: {
      alt: "Jembatan oranye Tebet Eco Park yang meliuk di antara pepohonan.",
      oleh: "RasyaAbhirama13", lisensi: "CC BY-SA 3.0", id: 139286003,
    },
  },
  {
    slug: "curug-cikaso", nama: "Curug Cikaso", daerah: "Surade, Sukabumi", jenis: "curug",
    lat: -7.36054, lng: 106.61775, mdpl: 44, maps: "Curug Cikaso, Sukabumi",
    cerita: "Tiga air terjun berjajar jatuh ke satu kolam hijau.",
    foto: {
      alt: "Curug Cikaso jatuh ke kolam hijau yang dikelilingi pohon.",
      oleh: "Kerildoank", lisensi: "CC BY-SA 4.0", id: 59618066,
    },
  },
  {
    slug: "setu-babakan", nama: "Setu Babakan", daerah: "Jagakarsa, Jakarta Selatan", jenis: "danau",
    lat: -6.344, lng: 106.82208, mdpl: 56, maps: "Setu Babakan",
    cerita: "Danau di tengah perkampungan budaya Betawi. Sambil jalan, cobain kerak telor.",
    foto: {
      alt: "Danau Setu Babakan yang tenang di bawah langit biru.",
      oleh: "Herryz", lisensi: "CC BY-SA 4.0", id: 115537186,
    },
  },
  {
    slug: "curug-cimarinjung", nama: "Curug Cimarinjung", daerah: "Geopark Ciletuh, Sukabumi", jenis: "curug",
    lat: -7.16999, lng: 106.47333, mdpl: 95, maps: "Curug Cimarinjung",
    cerita: "Air terjun di tebing tinggi Geopark Ciletuh, nggak jauh dari pantai.",
    foto: {
      alt: "Curug Cimarinjung di antara tebing dan pohon, disinari cahaya pagi.",
      oleh: "Eurekalabdawara", lisensi: "CC BY-SA 4.0", id: 60484993,
    },
  },
  {
    slug: "waduk-jatiluhur", nama: "Waduk Jatiluhur", daerah: "Purwakarta", jenis: "danau",
    lat: -6.58429, lng: 107.30113, mdpl: 101, maps: "Waduk Jatiluhur",
    cerita: "Danau buatan yang luas dan dikelilingi bukit. Paling cantik dilihat dari ketinggian.",
    foto: {
      alt: "Waduk Jatiluhur dan bukit hijau di sekitarnya, dilihat dari Gunung Parang.",
      oleh: "Ocyid", lisensi: "CC BY-SA 4.0", id: 59840150,
    },
  },
  {
    slug: "kebun-raya-bogor", nama: "Kebun Raya Bogor", daerah: "Kota Bogor", jenis: "hijau",
    lat: -6.5983, lng: 106.79942, mdpl: 274, maps: "Kebun Raya Bogor",
    cerita: "Pohon-pohon tua, kolam teratai, dan jalan rindang yang sudah ada sejak 1817.",
    foto: {
      alt: "Jalan batu di tepi kolam Kebun Raya Bogor di antara pohon-pohon besar.",
      oleh: "Cep Budhi Darma", lisensi: "CC BY-SA 4.0", id: 78686824,
    },
  },
  {
    slug: "danau-lido", nama: "Danau Lido", daerah: "Cigombong, Bogor", jenis: "danau",
    lat: -6.74533, lng: 106.80618, mdpl: 481, maps: "Danau Lido, Bogor",
    cerita: "Danau di kaki Gunung Gede Pangrango dan Salak. Paginya sepi dan adem.",
    foto: {
      alt: "Matahari terbit di Danau Lido, awan memantul di permukaan air.",
      oleh: "Mareroadi", lisensi: "CC BY-SA 4.0", id: 59753384,
    },
  },
  {
    slug: "taman-bunga-nusantara", nama: "Taman Bunga Nusantara", daerah: "Sukaresmi, Cianjur", jenis: "hijau",
    lat: -6.72775, lng: 107.07941, mdpl: 810, maps: "Taman Bunga Nusantara",
    cerita: "Taman-taman bunga bertema dari berbagai negara, lengkap dengan labirin yang bikin nyasar.",
    foto: {
      alt: "Labirin tanaman di Taman Bunga Nusantara dengan pegunungan di kejauhan.",
      oleh: "Moch Ikhsan Abdulatip", lisensi: "CC BY-SA 4.0", id: 90020824,
    },
  },
  {
    slug: "gunung-batu", nama: "Gunung Batu", daerah: "Sukamakmur, Bogor", jenis: "gunung",
    lat: -6.60389, lng: 107.05278, mdpl: 835, maps: "Gunung Batu Jonggol",
    cerita: "Jalurnya pendek tapi curam. Pas buat yang mau coba naik gunung tanpa menginap.",
    foto: {
      alt: "Puncak batu Gunung Batu dilihat dari area perkemahan.",
      oleh: "YOVAN OKTA ANANDA", lisensi: "CC BY-SA 4.0", id: 60255101,
    },
  },
  {
    slug: "gunung-parang", nama: "Gunung Parang", daerah: "Purwakarta", jenis: "gunung",
    lat: -6.59483, lng: 107.34564, mdpl: 877, maps: "Gunung Parang Via Ferrata",
    cerita: "Tebing batu yang bisa dipanjat lewat tangga besi, ditemani pemandu.",
    foto: {
      alt: "Tebing batu Gunung Parang yang menjulang di atas hutan.",
      oleh: "Ocyid", lisensi: "CC BY-SA 4.0", id: 59840143,
    },
  },
  {
    slug: "curug-nangka", nama: "Curug Nangka", daerah: "Tamansari, Bogor", jenis: "curug",
    lat: -6.68012, lng: 106.74731, mdpl: 926, maps: "Curug Nangka, Bogor",
    cerita: "Air terjun di celah tebing di kaki Gunung Salak. Jalan ke sananya menyusuri sungai.",
    foto: {
      alt: "Curug Nangka jatuh lurus di antara dua dinding batu.",
      oleh: "Muhammad Malik Ali", lisensi: "CC BY-SA 4.0", id: 89841372,
    },
  },
  {
    slug: "situ-gunung", nama: "Situ Gunung", daerah: "Kadudampit, Sukabumi", jenis: "danau",
    lat: -6.83208, lng: 106.92295, mdpl: 1026, maps: "Danau Situ Gunung",
    cerita: "Danau di tengah hutan. Datang pagi, kabutnya masih tipis di atas air.",
    foto: {
      alt: "Rakit di Danau Situ Gunung saat cahaya pagi menembus kabut.",
      oleh: "Kerildoank", lisensi: "CC BY-SA 4.0", id: 59618079,
    },
  },
  {
    slug: "jembatan-situ-gunung", nama: "Jembatan Situ Gunung", daerah: "Kadudampit, Sukabumi", jenis: "hijau",
    lat: -6.82978, lng: 106.93017, mdpl: 1044, maps: "Situ Gunung Suspension Bridge",
    cerita: "Jembatan gantung panjang yang membelah lembah hutan. Goyang sedikit, seru banyak.",
    foto: {
      alt: "Jembatan gantung kayu Situ Gunung membentang ke arah hutan.",
      oleh: "Afrogindahood", lisensi: "CC BY-SA 4.0", id: 116091803,
    },
  },
  {
    slug: "curug-sawer", nama: "Curug Sawer", daerah: "Kadudampit, Sukabumi", jenis: "curug",
    lat: -6.83066, lng: 106.93305, mdpl: 1055, maps: "Curug Sawer, Situ Gunung",
    cerita: "Hadiahnya setelah menyeberang jembatan gantung: air terjun deras di tengah hutan.",
    foto: {
      alt: "Curug Sawer di tengah hutan dengan sinar matahari menembus percikan air.",
      oleh: "FauzieRoom", lisensi: "CC BY-SA 4.0", id: 150873095,
    },
  },
  {
    slug: "kebun-teh-gunung-mas", nama: "Kebun Teh Gunung Mas", daerah: "Puncak, Bogor", jenis: "hijau",
    lat: -6.70439, lng: 106.96992, mdpl: 1093, maps: "Agrowisata Gunung Mas",
    cerita: "Tea walk di antara barisan teh Puncak, udaranya langsung beda dari Jakarta.",
    foto: {
      alt: "Kebun teh hijau dan deretan pohon di Gunung Mas.",
      oleh: "Jonathan", lisensi: "CC BY-SA 4.0", id: 59862580,
    },
  },
  {
    slug: "curug-ciherang", nama: "Curug Ciherang", daerah: "Sukamakmur, Bogor", jenis: "curug",
    lat: -6.63723, lng: 106.99881, mdpl: 1282, maps: "Curug Ciherang",
    cerita: "Percikannya sampai ke mana-mana, jadi bawa baju ganti.",
    foto: {
      alt: "Orang berdiri di batu di depan derasnya Curug Ciherang.",
      oleh: "Irfan Arrasyid", lisensi: "CC BY-SA 4.0", id: 82960000,
    },
  },
  {
    slug: "kawah-ratu", nama: "Kawah Ratu", daerah: "Gunung Salak, Bogor", jenis: "gunung",
    lat: -6.71698, lng: 106.71283, mdpl: 1340, maps: "Kawah Ratu Gunung Salak",
    cerita: "Kawah yang masih mengepulkan uap. Gasnya bisa berbahaya, jadi cek statusnya dan ikuti petugas.",
    foto: {
      alt: "Uap putih mengepul dari tanah berbatu di Kawah Ratu.",
      oleh: "Afrogindahood", lisensi: "CC BY 4.0", id: 151106952,
    },
  },
  {
    slug: "kebun-raya-cibodas", nama: "Kebun Raya Cibodas", daerah: "Cipanas, Cianjur", jenis: "hijau",
    lat: -6.73663, lng: 107.00791, mdpl: 1382, maps: "Kebun Raya Cibodas",
    cerita: "Rumput luas berlatar Gunung Pangrango. Gelar tikar, buka bekal, selesai.",
    foto: {
      alt: "Taman hijau Kebun Raya Cibodas dengan Gunung Pangrango di belakangnya.",
      oleh: "Eonk e", lisensi: "CC BY-SA 4.0", id: 59876984,
    },
  },
  {
    slug: "telaga-warna", nama: "Telaga Warna", daerah: "Puncak, Bogor", jenis: "danau",
    lat: -6.70258, lng: 106.99668, mdpl: 1471, maps: "Telaga Warna Puncak",
    cerita: "Danau kecil di balik kebun teh. Banyak monyet di sini, jadi jaga makananmu.",
    foto: {
      alt: "Dua monyet duduk di tepi Telaga Warna yang dikelilingi hutan.",
      oleh: "Manarulmarmar", lisensi: "CC BY-SA 4.0", id: 78608239,
    },
  },
  {
    slug: "curug-cibeureum", nama: "Curug Cibeureum", daerah: "Cibodas, Cianjur", jenis: "curug",
    lat: -6.75475, lng: 106.98542, mdpl: 1739, maps: "Curug Cibeureum Cibodas",
    cerita: "Jalan kaki lewat hutan Taman Nasional Gede Pangrango, ujungnya air terjun yang tinggi.",
    foto: {
      alt: "Curug Cibeureum di antara tebing hijau di bawah langit biru.",
      oleh: "Ramada Febrian", lisensi: "CC BY-SA 4.0", id: 89948858,
    },
  },
  {
    slug: "gunung-salak", nama: "Gunung Salak", daerah: "Bogor dan Sukabumi", jenis: "gunung",
    lat: -6.71577, lng: 106.73365, mdpl: 2200, maps: "Gunung Salak",
    cerita: "Hutannya lebat dan jalurnya berat. Buat pendaki yang sudah berpengalaman.",
    foto: {
      alt: "Gunung Salak dilihat dari Cigombong di bawah awan putih.",
      oleh: "Afrogindahood", lisensi: "CC BY-SA 4.0", id: 132859282,
    },
  },
  {
    slug: "suryakencana", nama: "Suryakencana", daerah: "Gunung Gede, Cianjur", jenis: "gunung",
    lat: -6.79662, lng: 106.98189, mdpl: 2711, maps: "Alun-Alun Suryakencana",
    cerita: "Padang luas di bawah puncak Gede, rumahnya bunga edelweis. Lihat saja, jangan dipetik.",
    foto: {
      alt: "Padang Suryakencana dengan puncak Gunung Gede di belakangnya.",
      oleh: "Afrogindahood", lisensi: "CC BY-SA 4.0", id: 133031588,
    },
  },
  {
    slug: "gunung-gede", nama: "Gunung Gede", daerah: "Bogor, Cianjur, Sukabumi", jenis: "gunung",
    lat: -6.78784, lng: 106.98172, mdpl: 2958, maps: "Puncak Gunung Gede",
    cerita: "Puncak 2.958 meter yang jadi impian pendaki Jakarta. Urus izin dan kuotanya dari jauh hari.",
    foto: {
      alt: "Gunung Pangrango di balik kabut, dilihat dari puncak Gunung Gede.",
      oleh: "Lo2asinamura", lisensi: "CC BY-SA 4.0", id: 90822378,
    },
  },
];

const lengkapi =
  (kota: Kota) =>
  ({ foto: utama, ...t }: Mentah): Tempat => {
    const foto = jadiFoto(t.slug, utama);
    return {
      ...t,
      kota,
      km: Math.round(jarak(KOTA[kota], t)),
      foto,
      galeri: [foto, ...(GALERI[t.slug] ?? []).map((f, i) => jadiFoto(`${t.slug}-${i + 2}`, f))],
    };
  };

export const TEMPAT: readonly Tempat[] = [
  ...JAKARTA.map(lengkapi("jakarta")),
  ...BANDUNG.map(lengkapi("bandung")),
  ...YOGYAKARTA.map(lengkapi("yogyakarta")),
  ...SEMARANG.map(lengkapi("semarang")),
  ...MALANG.map(lengkapi("malang")),
  ...BANYUWANGI.map(lengkapi("banyuwangi")),
  ...MEDAN.map(lengkapi("medan")),
  ...PADANG.map(lengkapi("padang")),
  ...BELITUNG.map(lengkapi("belitung")),
  ...BERAU.map(lengkapi("berau")),
  ...BALI.map(lengkapi("bali")),
  ...LOMBOK.map(lengkapi("lombok")),
  ...LABUAN_BAJO.map(lengkapi("labuan-bajo")),
  ...MAKASSAR.map(lengkapi("makassar")),
  ...MANADO.map(lengkapi("manado")),
  ...RAJA_AMPAT.map(lengkapi("raja-ampat")),
];

/** Covers have to come from the built-in set, so the nearest mood stands in. */
const SUASANA: Record<Jenis, string> = {
  laut: "/foto/raja-ampat.jpg",
  danau: "/foto/toba.jpg",
  hijau: "/foto/bandung.jpg",
  curug: "/foto/bandung.jpg",
  gunung: "/foto/bromo.jpg",
};

/** What the new-trip form starts with for a place: everything but the dates. */
export function tripDari(t: Tempat) {
  return {
    name: `Jalan-jalan ke ${t.nama}`,
    destination: `${t.nama}, ${t.daerah}`,
    timezone: zonaKota(t.kota),
    cover_url: SUASANA[t.jenis],
  };
}
