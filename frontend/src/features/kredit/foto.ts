import { TEMPAT_HERO } from "@/features/landing/tempat-hero";

export interface KreditFoto {
  foto: string;
  daerah: string;
  oleh: string;
  lisensi: string;
  sumber: string;
}

const commons = (id: number) => `https://commons.wikimedia.org/w/index.php?curid=${id}`;

/** On the sign-in page, which credits it on the spot. */
export const FOTO_MASUK: KreditFoto = {
  foto: "/foto/nusa-penida.jpg", daerah: "Tebing Kelingking, Nusa Penida",
  oleh: "Chainwit.", lisensi: "CC BY 4.0", sumber: commons(163365350),
};

/**
 * Photos shown where a caption has no room: scenery, trip covers, trip ideas.
 * Their licences still ask for a visible credit, and /kredit-foto is where it
 * is. Everywhere else the credit sits next to the photo.
 */
export const KREDIT_FOTO: readonly KreditFoto[] = [
  ...TEMPAT_HERO,
  FOTO_MASUK,
  {
    foto: "/foto/lombok.jpg", daerah: "Teluk Tanjung Aan, Lombok",
    oleh: "Dhika Ayu Agustin Cahyani", lisensi: "CC BY-SA 4.0", sumber: commons(60531496),
  },
  {
    foto: "/foto/dieng.jpg", daerah: "Puncak Sikunir, Dieng",
    oleh: "Gomboto", lisensi: "CC BY 4.0", sumber: commons(171045813),
  },
];
