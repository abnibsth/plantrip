import type { Mentah } from "../tempat";

/** Where the data comes from: see `Tempat`. */
export const PADANG: readonly Mentah[] = [
  {
    slug: "danau-maninjau", nama: "Danau Maninjau", daerah: "Agam, Sumatera Barat", jenis: "danau",
    lat: -0.3274, lng: 100.1948, mdpl: 461, maps: "Danau Maninjau",
    cerita: "Danau di kawah gunung purba. Turunnya lewat Kelok 44, jalan dengan 44 tikungan tajam.",
    foto: { alt: "Danau Maninjau yang biru dengan Bukit Barisan di seberangnya.", oleh: "Arif Zanielgo", lisensi: "CC BY-SA 4.0", id: 198330763 },
  },
  {
    slug: "danau-singkarak", nama: "Danau Singkarak", daerah: "Solok dan Tanah Datar", jenis: "danau",
    lat: -0.61678, lng: 100.5416, mdpl: 363, maps: "Danau Singkarak",
    cerita: "Danau panjang di pinggir jalan raya. Cobain ikan bilih goreng, ikan khas danau ini.",
    foto: { alt: "Danau Singkarak dengan bukit di tepinya.", oleh: "Firzafp", lisensi: "CC BY-SA 4.0", id: 96248145 },
  },
  {
    slug: "lembah-harau", nama: "Lembah Harau", daerah: "Lima Puluh Kota", jenis: "hijau",
    lat: -0.10064, lng: 100.6637, mdpl: 580, maps: "Lembah Harau",
    cerita: "Tebing batu tegak lurus mengapit sawah, dengan air terjun di beberapa sudutnya.",
    foto: { alt: "Sawah hijau diapit tebing tinggi Lembah Harau.", oleh: "algenta", lisensi: "CC BY 2.0", id: 12430669 },
  },
  {
    slug: "lembah-anai", nama: "Air Terjun Lembah Anai", daerah: "Tanah Datar, Sumatera Barat", jenis: "curug",
    lat: -0.48351, lng: 100.3387, mdpl: 414, maps: "Air Terjun Lembah Anai",
    cerita: "Air terjun persis di tepi jalan Padang ke Bukittinggi. Tinggal berhenti, langsung kelihatan.",
    foto: { alt: "Air Terjun Lembah Anai jatuh di antara tebing hijau.", oleh: "Astari28", lisensi: "CC BY-SA 4.0", id: 103118595 },
  },
  {
    slug: "gunung-marapi", nama: "Gunung Marapi", daerah: "Agam dan Tanah Datar", jenis: "gunung",
    lat: -0.39111, lng: 100.4571, mdpl: 2891, maps: "Gunung Marapi Sumatera Barat",
    cerita: "Gunung api yang menemani pemandangan Bukittinggi. Masih aktif, jadi cek statusnya sebelum mendekat.",
    foto: { alt: "Gunung Marapi di bawah langit biru, dengan ladang di depannya.", oleh: "Julnaidi", lisensi: "CC BY-SA 4.0", id: 198563603 },
  },
  {
    slug: "ngarai-sianok", nama: "Ngarai Sianok", daerah: "Bukittinggi, Sumatera Barat", jenis: "hijau",
    lat: -0.30427, lng: 100.357, mdpl: 807, maps: "Ngarai Sianok",
    cerita: "Ngarai dalam tepat di samping kota, dengan sungai kecil berkelok di dasarnya.",
    foto: { alt: "Dinding Ngarai Sianok dilihat dari dasar sungainya.", oleh: "Utari Soraya Putri", lisensi: "CC BY-SA 4.0", id: 59659442 },
  },
  {
    slug: "danau-diatas", nama: "Danau Diatas", daerah: "Alahan Panjang, Solok", jenis: "danau",
    lat: -1.07857, lng: 100.7569, mdpl: 1523, maps: "Danau Diatas",
    cerita: "Satu dari Danau Kembar di dataran tinggi yang dingin, dekat kebun teh Alahan Panjang.",
    foto: { alt: "Danau Diatas yang biru di bawah langit cerah.", oleh: "Pretpretty", lisensi: "CC BY-SA 4.0", id: 197993333 },
  },
  {
    slug: "pulau-pasumpahan", nama: "Pulau Pasumpahan", daerah: "Bungus, Padang", jenis: "laut",
    lat: -1.11836, lng: 100.3682, mdpl: 0, pulau: true, maps: "Pulau Pasumpahan",
    cerita: "Pulau kecil berpasir putih, nggak jauh naik perahu dari Padang.",
    foto: { alt: "Perahu di pasir putih Pulau Pasumpahan.", oleh: "Ucyamellia", lisensi: "CC BY-SA 4.0", id: 78904887 },
  },
  {
    slug: "pantai-air-manis", nama: "Pantai Air Manis", daerah: "Padang Selatan, Padang", jenis: "laut",
    lat: -0.98345, lng: 100.3595, mdpl: 0, maps: "Pantai Air Manis",
    cerita: "Pantai tempat batu Malin Kundang. Pas surut, bisa jalan kaki ke Pulau Pisang Ketek.",
    foto: { alt: "Pantai Air Manis yang panjang dengan pulau kecil di depannya.", oleh: "Ajearda1501", lisensi: "CC BY-SA 4.0", id: 198538923 },
  },
  {
    slug: "mandeh", nama: "Mandeh", daerah: "Pesisir Selatan", jenis: "laut",
    lat: -1.19045, lng: 100.4361, mdpl: 0, maps: "Kawasan Mandeh",
    cerita: "Teluk tenang penuh pulau hijau. Paling enak dilihat dari Puncak Mandeh.",
    foto: { alt: "Pantai tenang dengan pohon kelapa di Mandeh.", oleh: "Muhamri", lisensi: "CC0", id: 165055190 },
  },
  {
    slug: "teh-kayu-aro", nama: "Kebun Teh Kayu Aro", daerah: "Kerinci, Jambi", jenis: "hijau",
    lat: -1.77632, lng: 101.3033, mdpl: 1436, maps: "Kebun Teh Kayu Aro",
    cerita: "Kebun teh tua yang luas banget di kaki Gunung Kerinci, gunung api tertinggi di Indonesia.",
    foto: { alt: "Kebun teh Kayu Aro dengan Gunung Kerinci di belakangnya.", oleh: "Muhamad Izzul Fiqih", lisensi: "CC BY-SA 4.0", id: 131736751 },
  },
];
