/**
 * The places the hero can show, west to east.
 *
 * Read on the server and handed to the hero as props, so a longer list costs
 * the page no JavaScript. Every photo is openly licensed, was taken at the
 * place it is named after, and is listed in docs/CREDITS.md.
 *
 * `lanskap` picks the ridge the giant name stands behind (mountains.tsx).
 */
export interface TempatHero {
  id: string;
  nama: string;
  /** Two entries put the name on two lines on a phone. */
  barisHp: readonly string[];
  daerah: string;
  foto: string;
  lanskap: "gunung" | "bukit" | "karst" | "pantai";
  /** CSS object-position, for a subject a phone would crop away. */
  posisi?: string;
  oleh: string;
  lisensi: string;
  sumber: string;
}

const commons = (id: number) => `https://commons.wikimedia.org/w/index.php?curid=${id}`;

export const TEMPAT_HERO: readonly TempatHero[] = [
  {
    id: "toba", nama: "TOBA", barisHp: ["TOBA"], daerah: "Danau Toba, Sumatera Utara",
    foto: "/foto/hero/danau-toba.jpg", lanskap: "bukit",
    oleh: "Yurianto76", lisensi: "CC BY-SA 4.0", sumber: commons(132671401),
  },
  {
    id: "belitung", nama: "BELITUNG", barisHp: ["BELITUNG"], daerah: "Pantai Tanjung Tinggi, Belitung",
    foto: "/foto/hero/belitung.jpg", lanskap: "pantai",
    oleh: "Raflinoer32", lisensi: "CC BY-SA 4.0", sumber: commons(141671305),
  },
  {
    id: "bandung", nama: "BANDUNG", barisHp: ["BANDUNG"], daerah: "Kebun Teh Rancabali, Jawa Barat",
    foto: "/foto/bandung.jpg", lanskap: "bukit",
    oleh: "Kerildoank", lisensi: "CC BY-SA 4.0", sumber: commons(59618068),
  },
  {
    id: "dieng", nama: "DIENG", barisHp: ["DIENG"], daerah: "Telaga Warna, Jawa Tengah",
    foto: "/foto/hero/dieng.jpg", lanskap: "bukit", posisi: "20% 50%",
    oleh: "Ganjarmustika1904", lisensi: "CC BY-SA 4.0", sumber: commons(106146712),
  },
  {
    id: "bromo", nama: "BROMO", barisHp: ["BROMO"], daerah: "Gunung Bromo, Jawa Timur",
    foto: "/foto/hero/bromo.jpg", lanskap: "gunung",
    oleh: "Prianto Puji Anggriawan", lisensi: "CC BY-SA 3.0", sumber: commons(72804938),
  },
  {
    id: "bali", nama: "BALI", barisHp: ["BALI"], daerah: "Sawah Jatiluwih, Bali",
    foto: "/foto/hero/bali.jpg", lanskap: "bukit",
    oleh: "Jorge Franganillo", lisensi: "CC BY 2.0", sumber: commons(93681259),
  },
  {
    id: "rinjani", nama: "RINJANI", barisHp: ["RINJANI"], daerah: "Danau Segara Anak, Lombok",
    foto: "/foto/hero/rinjani.jpg", lanskap: "gunung",
    oleh: "Suryasriyama", lisensi: "CC BY-SA 4.0", sumber: commons(90794229),
  },
  {
    id: "padar", nama: "PADAR", barisHp: ["PADAR"], daerah: "Pulau Padar, NTT",
    foto: "/foto/hero/padar.jpg", lanskap: "gunung",
    oleh: "Cems77", lisensi: "CC BY-SA 4.0", sumber: commons(90961315),
  },
  {
    id: "derawan", nama: "DERAWAN", barisHp: ["DERAWAN"], daerah: "Pulau Derawan, Kalimantan Timur",
    foto: "/foto/hero/derawan.jpg", lanskap: "pantai",
    oleh: "consigliere ivan", lisensi: "CC BY 2.0", sumber: commons(76182434),
  },
  {
    id: "raja-ampat", nama: "RAJA AMPAT", barisHp: ["RAJA", "AMPAT"], daerah: "Wayag, Papua Barat Daya",
    foto: "/foto/hero/raja-ampat.jpg", lanskap: "karst",
    oleh: "Rolandandika", lisensi: "CC BY-SA 4.0", sumber: commons(90458094),
  },
];

const SEHARI = 86_400_000;
const WIB = 7 * 3_600_000;

/** Which place opens the page: the next one every midnight in Jakarta. */
export const urutanHariIni = (kini: number, jumlah: number) =>
  Math.floor((kini + WIB) / SEHARI) % jumlah;
