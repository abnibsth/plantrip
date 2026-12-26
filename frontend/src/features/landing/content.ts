/**
 * Every word on the landing page, in one file.
 *
 * The copy is fixed by docs/DESIGN.md section 6. Keeping it here means tasks
 * 1.2 and 1.3 can rework the visuals without the text drifting, and a wording
 * change never means hunting through six components.
 */

export const nav = {
  brand: "PlanTrip",
  links: [
    { label: "Jelajah", href: "#jelajah" },
    { label: "Cara kerja", href: "#pilih-tempat" },
    { label: "Fitur", href: "#siap-berangkat" },
  ],
  masuk: "Masuk",
  mulai: "Mulai rencanain",
  /** Replaces both of the above for someone who is signed in. */
  beranda: "Ke beranda",
} as const;

/**
 * The three places the hero can show. Picking one never happens on its own.
 * The first is what every visitor sees: the greenest of the three.
 *
 * Each `foto` is a real photograph of the place it is named after, listed in
 * docs/CREDITS.md. `alt` describes what is in the frame rather than repeating
 * the name, which the giant letters already say.
 */
export const tempatHero = [
  {
    id: "bandung",
    nama: "BANDUNG",
    barisHp: ["BANDUNG"],
    daerah: "Jawa Barat",
    foto: "/foto/bandung.jpg",
    alt: "Hamparan kebun teh berundak di dataran tinggi, berkabut tipis di antara bukit-bukitnya.",
  },
  {
    id: "bromo",
    nama: "BROMO",
    /** Split for narrow screens, where a long name needs two lines. */
    barisHp: ["BROMO"],
    daerah: "Jawa Timur",
    foto: "/foto/bromo.jpg",
    alt: "Kaldera Tengger saat matahari terbit, lautan awan menutupi dasarnya dan puncak Semeru di kejauhan.",
  },
  {
    id: "raja-ampat",
    nama: "RAJA AMPAT",
    // DESIGN.md section 6: "RAJA AMPAT" is written on two lines on a phone.
    barisHp: ["RAJA", "AMPAT"],
    daerah: "Papua Barat Daya",
    foto: "/foto/raja-ampat.jpg",
    alt: "Pemandangan dari udara gugusan pulau karst dengan laguna hijau toska di antaranya.",
  },
] as const;

export type TempatHero = (typeof tempatHero)[number];

export const hero = {
  jam: "05.12",
  // The H1 is this sentence, not the place name.
  judul: "Liburan bareng, tanpa ribut di grup chat.",
  subteks:
    "Pilih tempat, susun jadwal, dan bagi biaya di satu ruang yang bisa diedit semua orang.",
  tombolUtama: "Mulai rencanain",
  tombolKedua: "Cari tempat jalan-jalan",
  labelPemilih: "Ganti pemandangan",
} as const;

export const jelajah = {
  id: "jelajah",
  jam: "06.30",
  judul: "Dari laut ke gunung, dari Sumatera sampai Papua.",
  isi: "Pilih daerahnya, terus geser. Makin ke kanan makin tinggi. Klik tempatnya buat lihat ceritanya, letaknya di Google Maps, dan langsung simpan ke trip kamu.",
} as const;

export const pilihTempat = {
  id: "pilih-tempat",
  jam: "08.00",
  judul: "Semua usul. Semua pilih.",
  isi: "Nggak ada lagi “terserah” yang berujung bingung. Buka voting, dan tempat pemenangnya langsung masuk jadwal.",
  // The avatar beside this line is the reader's own, so the copy has to say so.
  // On its own, "Coba klik" left a stray initial sitting next to it.
  petunjuk: "Ini kamu. Coba pilih satu, pulaunya naik.",
  sumber: "Jumlah ulasan dibaca di Google Maps, 25 Des 2026.",
  // The temple, the garden and the seaside with the most Google Maps reviews
  // out of the 27 places looked up on 25 Dec 2026 (docs/CREDITS.md). The numbers
  // are copied by hand, so they only move when somebody looks again.
  //
  // `suara` follows the same order, so the votes start where the reviews are.
  kartu: [
    {
      nama: "Kebun Raya Bogor",
      hiasan: "kebun",
      daerah: "Bogor, Jawa Barat",
      maps: "Kebun Raya Bogor",
      ulasan: 105_860,
      suara: 3,
      foto: "/foto/jelajah/kebun-raya-bogor.jpg",
      fotoAlt: "Jalan batu di tepi kolam Kebun Raya Bogor di antara pohon-pohon besar.",
      oleh: "Cep Budhi Darma", lisensi: "CC BY-SA 4.0", sumber: "https://commons.wikimedia.org/w/index.php?curid=78686824",
    },
    {
      nama: "Candi Prambanan",
      hiasan: "candi",
      daerah: "Sleman, Yogyakarta",
      maps: "Candi Prambanan",
      ulasan: 111_558,
      suara: 5,
      foto: "/foto/prambanan.jpg",
      fotoAlt: "Menara batu Candi Prambanan di ujung jalan taman yang hijau.",
      oleh: "Umar Khatab Eko Putrawan", lisensi: "CC BY-SA 4.0", sumber: "https://commons.wikimedia.org/w/index.php?curid=73147398",
    },
    {
      nama: "Tanah Lot",
      hiasan: "pantai",
      daerah: "Tabanan, Bali",
      maps: "Tanah Lot, Bali",
      ulasan: 103_703,
      suara: 2,
      foto: "/foto/tanah-lot.jpg",
      fotoAlt: "Pura Tanah Lot di atas batu karang yang dikelilingi ombak.",
      oleh: "CEphoto, Uwe Aranas", lisensi: "CC BY-SA 3.0", sumber: "https://commons.wikimedia.org/w/index.php?curid=38846610",
    },
  ] as readonly {
    nama: string;
    daerah: string;
    /** What to search for on Google Maps. */
    maps: string;
    ulasan: number;
    suara: number;
    /** Which scenery its island gets in the voting scene. */
    hiasan: "kebun" | "pantai" | "candi";
    foto: string;
    fotoAlt: string;
    oleh: string;
    lisensi: Lisensi;
    sumber: string;
  }[],
} as const;

/** A place on the 11.30 map. */
export interface TempatPeta {
  nama: string;
  lat: number;
  lng: number;
  catatan: string;
  /**
   * What to search for on Google Maps. A name, not the coordinates: given bare
   * numbers Google opens whichever listing is nearest, which for Goa Giri Putri
   * was a dive site.
   */
  maps: string;
  /** Openly licensed. The credit is shown beside the picture. */
  foto?: { src: string; alt: string; oleh?: string; lisensi?: string; lisensiUrl?: string; sumber?: string };
}

/** The licences in use, with the text each one asks to be linked to. */
export const LISENSI = {
  "CC BY 2.0": "https://creativecommons.org/licenses/by/2.0/",
  "CC BY-SA 4.0": "https://creativecommons.org/licenses/by-sa/4.0/",
} as const;
export type Lisensi = keyof typeof LISENSI;

export const susunRute = {
  id: "susun-rute",
  jam: "11.30",
  judul: "Mau liburan ke mana? Semuanya ada di peta.",
  isi: "Klik fotonya buat lihat tempatnya. Kalau bingung, mulai dari yang paling ramai atau yang ratingnya paling tinggi.",
  judulTab: "Pilih daftar",
  tab: [
    { id: "ramai", nama: "Ulasan terbanyak" },
    { id: "rating", nama: "Rating tertinggi" },
    { id: "rute", nama: "Contoh rute" },
  ],
  /** Filled in on the server, so the whole list of ratings stays off the page. */
  sumber: {
    ramai: (tanggal: string, jumlah: number) => `Dibaca di Google Maps, ${tanggal}, dari ${jumlah} wisata alam yang dicek.`,
    rating: (tanggal: string) => `Dibaca di Google Maps, ${tanggal}. Yang ulasannya di bawah 1.000 nggak dihitung.`,
  },
  garis: "Garisnya urutan kunjungan, bukan rute jalan.",
  hari: "Sab, 14 Mar 2026",
  pulau: "Nusa Penida, Bali",
  // Its own example, not the winner of the vote above. All three are real spots.
  item: [
    {
      jam: "08.30", nama: "Kelingking Beach", lat: -8.7513, lng: 115.473, catatan: "Berangkat subuh biar belum ramai",
      maps: "Kelingking Beach, Nusa Penida",
      foto: {
        src: "/foto/tempat/kelingking.jpg",
        alt: "Tebing Kelingking dari atas, dengan pantai pasir putih dan laut biru di bawahnya.",
        oleh: "Dini Rosyadah Tridya",
        lisensi: "CC BY-SA 4.0",
        sumber: "https://commons.wikimedia.org/w/index.php?curid=106149388",
      },
    },
    {
      jam: "11.00", nama: "Broken Beach", lat: -8.7331, lng: 115.4508, catatan: "Jalannya berdebu, bawa masker",
      maps: "Broken Beach, Nusa Penida",
      foto: {
        src: "/foto/tempat/broken-beach.jpg",
        alt: "Lengkungan batu alami di atas kolam laut hijau toska.",
        oleh: "Bex.Walton",
        lisensi: "CC BY 2.0",
        sumber: "https://www.flickr.com/photos/7831824@N04/52462687775",
      },
    },
    {
      jam: "15.30", nama: "Crystal Bay", lat: -8.7153, lng: 115.4588, catatan: "Sekalian nunggu matahari terbenam",
      maps: "Crystal Bay, Nusa Penida",
      foto: {
        src: "/foto/tempat/crystal-bay.jpg",
        alt: "Pantai Crystal Bay dengan bukit hijau dan deretan pohon kelapa.",
        oleh: "Panina Manina",
        lisensi: "CC BY-SA 4.0",
        sumber: "https://commons.wikimedia.org/w/index.php?curid=61994534",
      },
    },
  ] as readonly (TempatPeta & { jam: string })[],
  judulLainnya: "Tempat lain di sekitarnya. Klik buat lihat letaknya.",
  // Coordinates from OpenStreetMap, like the three above.
  //
  // `foto` is left out where no openly licensed picture was found; the page
  // then says so instead of showing somewhere else.
  lainnya: [
    {
      nama: "Diamond Beach", lat: -8.7761, lng: 115.619, catatan: "Pantai pasir putih di bawah tebing timur",
      maps: "Diamond Beach, Nusa Penida",
      foto: {
        src: "/foto/tempat/diamond-beach.jpg",
        alt: "Tebing tinggi yang melingkari pantai, dengan batu karang runcing di laut.",
        oleh: "www.tiket2.com",
        lisensi: "CC BY 2.0",
        sumber: "https://www.flickr.com/photos/61713368@N07/51858075610",
      },
    },
    {
      nama: "Bukit Teletubbies", lat: -8.7855, lng: 115.5748, catatan: "Bukit hijau yang bergelombang",
      maps: "Bukit Teletubbies, Nusa Penida",
    },
    {
      nama: "Tembeling", lat: -8.7708, lng: 115.4969, catatan: "Kolam alami di tepi laut",
      maps: "Tembeling Beach, Nusa Penida",
    },
    {
      nama: "Goa Giri Putri", lat: -8.7088, lng: 115.5861, catatan: "Pura di dalam gua",
      maps: "Pura Goa Giri Putri, Nusa Penida",
      foto: {
        src: "/foto/tempat/goa-giri-putri.jpg",
        alt: "Ruang pura di dalam gua kapur, dengan pelinggih dan deretan bangku.",
        oleh: "Sasuke shinozawa",
        lisensi: "CC BY-SA 4.0",
        sumber: "https://commons.wikimedia.org/w/index.php?curid=76717999",
      },
    },
    {
      nama: "Dream Beach", lat: -8.6908, lng: 115.4334, catatan: "Di pulau sebelah, Nusa Lembongan",
      maps: "Dream Beach, Nusa Lembongan",
      foto: {
        src: "/foto/tempat/dream-beach.jpg",
        alt: "Teluk Dream Beach dengan laut biru dan pantai di kejauhan.",
        oleh: "Sgroey",
        lisensi: "CC BY-SA 4.0",
        sumber: "https://commons.wikimedia.org/w/index.php?curid=199159349",
      },
    },
  ] as readonly TempatPeta[],
} as const;

export const bagiBiaya = {
  id: "bagi-biaya",
  jam: "15.00",
  judul: "Yang bayar siapa, yang utang siapa. Jelas.",
  isi: "Catat sekali, PlanTrip yang hitung pembagiannya.",
  struk: {
    judul: "Sewa mobil sehari di Nusa Penida",
    total: 300_000,
    dibayar: "Andi",
    orang: ["Andi", "Budi", "Citra", "Dani"],
    /** Who is in at the start: three people, exactly 100.000 each. */
    ikut: ["Andi", "Budi", "Citra"],
  },
  petunjuk: "Coba klik Dani. Koinnya langsung dibagi ulang.",
  labelHasil: "Jadinya",
  tidakIkut: "Nggak ikut",
  lunas: "Nggak ada yang utang.",
} as const;

export const siapBerangkat = {
  id: "siap-berangkat",
  jam: "17.45",
  judul: "Tiket, barang bawaan, dan ide dadakan di tempat yang sama.",
  // DESIGN.md section 6: only show what is actually built. Everything here is
  // still ahead in docs/TASKS.md, so each one carries a "Segera" label. Drop
  // the label on an item when its task lands.
  isi: [
    { nama: "Tiket dan dokumen", keterangan: "Simpan sekali, kelihatan semua.", segera: true },
    { nama: "Checklist bawaan", keterangan: "Bareng atau sendiri-sendiri.", segera: true },
    { nama: "Usulan dadakan", keterangan: "Ide tempat yang masuk akal sama rute kamu.", segera: true },
  ],
  labelSegera: "Segera",
  // Sample contents for the three tiles, from the same Nusa Penida trip.
  tiket: { dari: "Sanur", ke: "Nusa Penida", waktu: "Sab, 14 Mar 2026", jenis: "Kapal cepat" },
  bawaan: [
    { nama: "Sunscreen", beres: true },
    { nama: "Sandal gunung", beres: true },
    { nama: "Obat mabuk laut", beres: false },
    { nama: "Kantong sampah", beres: false },
  ],
  petunjukBawaan: "Coba centang sisanya.",
  stempel: "Siap jalan!",
  usulan: { nama: "Angel’s Billabong", alasan: "Sebelahan sama Broken Beach, jadi sekalian jalan.", tombol: "Masukin ke rute" },
} as const;

export const penutup = {
  id: "penutup",
  jam: "19.30",
  judul: "Tinggal berangkat.",
  tombol: "Bikin trip pertama",
} as const;

export const footer = {
  tagline: "Rencanain liburan bareng tanpa ribut.",
  // No fake partner logos, user counts, or testimonials (DESIGN.md section 6).
  kolom: [
    {
      judul: "Produk",
      tautan: [
        { label: "Jelajah", href: "#jelajah" },
        { label: "Cara kerja", href: "#pilih-tempat" },
        { label: "Susun rute", href: "#susun-rute" },
        { label: "Bagi biaya", href: "#bagi-biaya" },
      ],
    },
    {
      judul: "Mulai",
      tautan: [
        { label: "Masuk atau daftar", href: "/masuk" },
        { label: "Balik ke atas", href: "#" },
      ],
    },
  ],
  hakCipta: `© ${new Date().getFullYear()} PlanTrip`,
} as const;

/** Section order, used by the hero scroll cue and later by the timeline. */
export const bagian = [
  { id: jelajah.id, jam: jelajah.jam, label: "Jelajah" },
  { id: pilihTempat.id, jam: pilihTempat.jam, label: "Pilih tempat" },
  { id: susunRute.id, jam: susunRute.jam, label: "Susun rute" },
  { id: bagiBiaya.id, jam: bagiBiaya.jam, label: "Bagi biaya" },
  { id: siapBerangkat.id, jam: siapBerangkat.jam, label: "Siap berangkat" },
  { id: penutup.id, jam: penutup.jam, label: "Penutup" },
] as const;
