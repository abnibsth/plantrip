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
    { label: "Cara kerja", href: "#pilih-tempat" },
    { label: "Fitur", href: "#siap-berangkat" },
  ],
  masuk: "Masuk",
  mulai: "Mulai rencanain",
} as const;

/**
 * The three places the hero can show. Picking one never happens on its own.
 *
 * Each `foto` is a real photograph of the place it is named after, listed in
 * docs/CREDITS.md. `alt` describes what is in the frame rather than repeating
 * the name, which the giant letters already say.
 */
export const tempatHero = [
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
    id: "bandung",
    nama: "BANDUNG",
    barisHp: ["BANDUNG"],
    daerah: "Jawa Barat",
    foto: "/foto/bandung.jpg",
    alt: "Hamparan kebun teh berundak di dataran tinggi, berkabut tipis di antara bukit-bukitnya.",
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
  tombolKedua: "Lihat cara kerjanya",
  labelPemilih: "Ganti pemandangan",
} as const;

export const pilihTempat = {
  id: "pilih-tempat",
  jam: "08.00",
  judul: "Semua usul. Semua pilih.",
  isi: "Nggak ada lagi “terserah” yang berujung bingung. Buka voting, dan tempat pemenangnya langsung masuk jadwal.",
  // The avatar beside this line is the reader's own, so the copy has to say so.
  // On its own, "Coba klik" left a stray initial sitting next to it.
  petunjuk: "Ini kamu. Coba klik salah satu tempat.",
  // Three candidate destinations, each with a photograph of that actual place
  // (docs/CREDITS.md). The set follows the photos rather than the other way
  // round: docs/DESIGN.md section 6 forbids a wrong location under a picture,
  // so a card is only ever named after somewhere the photo really shows.
  //
  // Leaving `foto` out is a supported state, not a bug: the card falls back to
  // a plain gradient, which claims nothing about anywhere.
  kartu: [
    {
      nama: "Pulau Padar",
      daerah: "Labuan Bajo",
      suara: 3,
      foto: "/foto/padar.jpg",
      fotoAlt: "Bukit-bukit savana Pulau Padar saat senja, dengan tiga teluk berpasir di bawahnya.",
    },
    {
      nama: "Nusa Penida",
      daerah: "Bali",
      suara: 5,
      foto: "/foto/nusa-penida.jpg",
      fotoAlt: "Tebing Kelingking dari udara, menjorok ke laut biru dengan pantai pasir putih melengkung.",
    },
    {
      nama: "Borobudur",
      daerah: "Magelang",
      suara: 2,
      foto: "/foto/borobudur.jpg",
      fotoAlt: "Stupa-stupa Candi Borobudur saat matahari terbit, dengan Gunung Merapi di kejauhan.",
    },
  ] as readonly {
    nama: string;
    daerah: string;
    suara: number;
    foto?: string;
    fotoAlt?: string;
  }[],
} as const;

export const susunRute = {
  id: "susun-rute",
  jam: "11.30",
  judul: "Dari daftar tempat jadi rencana harian.",
  isi: "Geser untuk mengatur urutan. Petanya ikut berubah.",
  hari: "Sab, 14 Mar 2026",
  // A day inside the winner of the vote above, so the page tells one story:
  // the place that wins the poll is the place the itinerary is built in.
  // All three are real spots on Nusa Penida.
  item: [
    { jam: "08.30", nama: "Kelingking Beach", catatan: "Berangkat subuh biar belum ramai" },
    { jam: "11.00", nama: "Broken Beach", catatan: "Jalannya berdebu, bawa masker" },
    { jam: "15.30", nama: "Crystal Bay", catatan: "Sekalian nunggu matahari terbenam" },
  ],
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
    orang: ["Andi", "Budi", "Citra"],
  },
  // 300.000 split three ways is exactly 100.000 each, so the parts always add
  // back up to the total. Uneven splits are the service's job, not the page's.
  hasil: [
    { dari: "Budi", ke: "Andi", jumlah: 100_000 },
    { dari: "Citra", ke: "Andi", jumlah: 100_000 },
  ],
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
        { label: "Cara kerja", href: "#pilih-tempat" },
        { label: "Fitur", href: "#siap-berangkat" },
      ],
    },
  ],
  hakCipta: `© ${new Date().getFullYear()} PlanTrip`,
} as const;

/** Section order, used by the hero scroll cue and later by the timeline. */
export const bagian = [
  { id: pilihTempat.id, jam: pilihTempat.jam, label: "Pilih tempat" },
  { id: susunRute.id, jam: susunRute.jam, label: "Susun rute" },
  { id: bagiBiaya.id, jam: bagiBiaya.jam, label: "Bagi biaya" },
  { id: siapBerangkat.id, jam: siapBerangkat.jam, label: "Siap berangkat" },
  { id: penutup.id, jam: penutup.jam, label: "Penutup" },
] as const;
