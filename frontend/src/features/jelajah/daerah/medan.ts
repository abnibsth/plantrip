import type { Mentah } from "../tempat";

/** Where the data comes from: see `Tempat`. */
export const MEDAN: readonly Mentah[] = [
  {
    slug: "danau-toba", nama: "Danau Toba", daerah: "Sumatera Utara", jenis: "danau",
    lat: 2.610918, lng: 98.90225, mdpl: 900, maps: "Danau Toba",
    cerita: "Danau vulkanik terbesar di Indonesia. Airnya tenang, udaranya sejuk, dikelilingi bukit hijau.",
    foto: { alt: "Danau Toba di antara bukit hijau Samosir.", oleh: "Franklin Daniel Situmorang", lisensi: "CC BY-SA 4.0", id: 118230231 },
  },
  {
    slug: "samosir", nama: "Pulau Samosir", daerah: "Samosir, Sumatera Utara", jenis: "hijau",
    lat: 2.593629, lng: 98.80108, mdpl: 910, maps: "Pulau Samosir",
    cerita: "Pulau di tengah Danau Toba. Sewa motor, keliling desa Batak, dan menginap di Tuktuk.",
    foto: { alt: "Bukit Holbung yang hijau di bawah awan rendah.", oleh: "Preddy Silitonga", lisensi: "CC0", id: 157604362 },
  },
  {
    slug: "sipisopiso", nama: "Air Terjun Sipiso-piso", daerah: "Merek, Karo", jenis: "curug",
    lat: 2.916869, lng: 98.51928, mdpl: 1353, maps: "Air Terjun Sipiso-piso",
    cerita: "Air terjun tinggi yang jatuh lurus dari tebing, dengan Danau Toba di ujung lembahnya.",
    foto: { alt: "Air Terjun Sipiso-piso jatuh lurus dari tebing tinggi.", oleh: "Hendypernando", lisensi: "CC BY-SA 4.0", id: 59448140 },
  },
  {
    slug: "gunung-sibayak", nama: "Gunung Sibayak", daerah: "Merdeka, Karo", jenis: "gunung",
    lat: 3.239351, lng: 98.50475, mdpl: 2212, maps: "Gunung Sibayak",
    cerita: "Pendakian ringan dari Berastagi ke kawah yang masih mengepul. Turunnya mampir ke pemandian air panas.",
    foto: { alt: "Kawah Sibayak mengepul, dengan Gunung Sinabung di kejauhan.", oleh: "Palma Bernardo Alexius Hutabarat", lisensi: "CC BY 2.0", id: 67191421 },
  },
  {
    slug: "gunung-sinabung", nama: "Gunung Sinabung", daerah: "Naman Teran, Karo", jenis: "gunung",
    lat: 3.170953, lng: 98.39204, mdpl: 2460, maps: "Gunung Sinabung",
    cerita: "Gunung api yang pernah tidur ratusan tahun lalu bangun lagi. Lihat dari jauh saja, puncaknya tertutup buat pendaki.",
    foto: { alt: "Gunung Sinabung setengah tertutup awan di balik ladang.", oleh: "Kennedy Thomas", lisensi: "CC BY-SA 4.0", id: 94648612 },
  },
  {
    slug: "bukit-lawang", nama: "Bukit Lawang", daerah: "Bahorok, Langkat", jenis: "hijau",
    lat: 3.548032, lng: 98.12716, mdpl: 164, maps: "Bukit Lawang",
    cerita: "Pintu masuk Taman Nasional Gunung Leuser. Trekking bareng pemandu buat ketemu orangutan.",
    foto: { alt: "Sungai Bahorok mengalir melewati desa Bukit Lawang.", oleh: "Madeleine Holland", lisensi: "CC BY 2.0", id: 26560032 },
  },
  {
    slug: "tangkahan", nama: "Tangkahan", daerah: "Batang Serangan, Langkat", jenis: "hijau",
    lat: 3.689796, lng: 98.07321, mdpl: 98, maps: "Tangkahan",
    cerita: "Desa di tepi hutan Leuser, tempat gajah patroli mandi di sungai.",
    foto: { alt: "Gajah dan pawangnya di tepi sungai Tangkahan.", oleh: "Juleebrarian", lisensi: "CC BY-SA 4.0", id: 106074699 },
  },
  {
    slug: "teh-sidamanik", nama: "Kebun Teh Sidamanik", daerah: "Simalungun, Sumatera Utara", jenis: "hijau",
    lat: 2.854559, lng: 98.90716, mdpl: 901, maps: "Kebun Teh Sidamanik",
    cerita: "Hamparan teh sejauh mata memandang di jalan menuju Danau Toba.",
    foto: { alt: "Tulisan Sidamanik di tengah hamparan kebun teh.", oleh: "Ning Gusti", lisensi: "CC0", id: 143727306 },
  },
  {
    slug: "efrata", nama: "Air Terjun Efrata", daerah: "Harian, Samosir", jenis: "curug",
    lat: 2.537707, lng: 98.64491, mdpl: 1199, maps: "Air Terjun Efrata",
    cerita: "Air terjun lebar di lembah barat Danau Toba, dekat Menara Pandang Tele.",
    foto: { alt: "Air Terjun Efrata mengalir deras di batu bertingkat.", oleh: "IHLubis", lisensi: "CC BY-SA 4.0", id: 155148107 },
  },
];
