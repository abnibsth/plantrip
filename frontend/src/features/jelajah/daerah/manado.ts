import type { Mentah } from "../tempat";

/** Where the data comes from: see `Tempat`. */
export const MANADO: readonly Mentah[] = [
  {
    slug: "bunaken", nama: "Pulau Bunaken", daerah: "Kota Manado", jenis: "laut",
    lat: 1.614316, lng: 124.7754, mdpl: 0, pulau: true, maps: "Pulau Bunaken",
    cerita: "Dinding karangnya jatuh tegak ke laut dalam, dimulai cuma beberapa meter dari pantai.",
    foto: { alt: "Pantai Liang di Pulau Bunaken yang tenang.", oleh: "Sakurai Midori", lisensi: "CC BY-SA 3.0", id: 4505478 },
  },
  {
    slug: "siladen", nama: "Pulau Siladen", daerah: "Kota Manado", jenis: "laut",
    lat: 1.631914, lng: 124.8022, mdpl: 0, pulau: true, maps: "Pulau Siladen",
    cerita: "Pulau mungil berpasir putih di sebelah Bunaken. Sepi dan tenang.",
    foto: { alt: "Karang di air bening Siladen, dengan Manado Tua di kejauhan.", oleh: "Fabio Achilli from Milano, Italy", lisensi: "CC BY 2.0", id: 109959473 },
  },
  {
    slug: "gunung-lokon", nama: "Gunung Lokon", daerah: "Tomohon, Sulawesi Utara", jenis: "gunung",
    lat: 1.364198, lng: 124.7992, mdpl: 1580, maps: "Gunung Lokon",
    cerita: "Gunung api di atas kota bunga Tomohon. Masih aktif, jadi cek statusnya dulu.",
    foto: { alt: "Gunung Lokon yang hijau di belakang padang dan pepohonan.", oleh: "Jacob Mojiwat", lisensi: "CC BY 2.0", id: 67243606 },
  },
  {
    slug: "danau-tondano", nama: "Danau Tondano", daerah: "Minahasa, Sulawesi Utara", jenis: "danau",
    lat: 1.227018, lng: 124.889, mdpl: 683, maps: "Danau Tondano",
    cerita: "Danau luas dikelilingi sawah dan gunung. Makan ikan bakar di rumah makan terapung.",
    foto: { alt: "Rumah bagan di Danau Tondano dengan pegunungan di belakang.", oleh: "Mardiansyah Nugraha", lisensi: "CC BY-SA 4.0", id: 60272339 },
  },
  {
    slug: "danau-linow", nama: "Danau Linow", daerah: "Tomohon, Sulawesi Utara", jenis: "danau",
    lat: 1.27078, lng: 124.8264, mdpl: 773, maps: "Danau Linow",
    cerita: "Danau belerang yang warnanya berubah dari hijau ke biru, enak dinikmati sambil ngopi.",
    foto: { alt: "Uap belerang di tepi Danau Linow yang hijau.", oleh: "Deazaskia Prihutami", lisensi: "CC BY-SA 4.0", id: 60527244 },
  },
  {
    slug: "tangkoko", nama: "Tangkoko", daerah: "Bitung, Sulawesi Utara", jenis: "hijau",
    lat: 1.520912, lng: 125.1877, mdpl: 1029, maps: "Cagar Alam Tangkoko",
    cerita: "Hutan tempat tinggal tarsius, primata mungil bermata besar, dan monyet yaki.",
    foto: { alt: "Tarsius bersembunyi di lubang pohon Tangkoko.", oleh: "T. R. Shankar Raman", lisensi: "CC BY-SA 3.0", id: 59517090 },
  },
  {
    slug: "gunung-mahawu", nama: "Gunung Mahawu", daerah: "Tomohon, Sulawesi Utara", jenis: "gunung",
    lat: 1.353164, lng: 124.8628, mdpl: 1324, maps: "Gunung Mahawu",
    cerita: "Pendakian paling ringan di sini. Sebentar jalan, sudah sampai di bibir kawah hijaunya.",
    foto: { alt: "Bibir kawah Gunung Mahawu yang hijau.", oleh: "Jacob Mojiwat", lisensi: "CC BY 2.0", id: 67244000 },
  },
  {
    slug: "manado-tua", nama: "Pulau Manado Tua", daerah: "Kota Manado", jenis: "laut",
    lat: 1.632822, lng: 124.6986, mdpl: 0, pulau: true, maps: "Pulau Manado Tua",
    cerita: "Gunung kerucut yang muncul langsung dari laut, tetangganya Bunaken.",
    foto: { alt: "Pulau Manado Tua saat matahari terbenam, dengan perahu di depannya.", oleh: "Sakurai Midori", lisensi: "CC BY 3.0", id: 7360645 },
  },
  {
    slug: "gunung-klabat", nama: "Gunung Klabat", daerah: "Airmadidi, Minahasa Utara", jenis: "gunung",
    lat: 1.453039, lng: 125.0312, mdpl: 1995, maps: "Gunung Klabat",
    cerita: "Puncak tertinggi di Sulawesi Utara. Mulai mendaki malam biar dapat matahari terbit.",
    foto: { alt: "Gunung Klabat di atas awan, dilihat dari kejauhan.", oleh: "Bernard et Thérèse Viard", lisensi: "CC BY-SA 4.0", id: 14240349 },
  },
];
