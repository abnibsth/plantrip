import type { Mentah } from "../tempat";

/** Where the data comes from: see `Tempat`. */
export const BELITUNG: readonly Mentah[] = [
  {
    slug: "tanjung-tinggi", nama: "Pantai Tanjung Tinggi", daerah: "Sijuk, Belitung", jenis: "laut",
    lat: -2.55166, lng: 107.7133, mdpl: 0, maps: "Pantai Tanjung Tinggi",
    cerita: "Pantai Laskar Pelangi. Batu granit sebesar rumah berserakan di air yang dangkal dan tenang.",
    foto: { alt: "Batu granit raksasa di air dangkal Pantai Tanjung Tinggi.", oleh: "Raflinoer32", lisensi: "CC BY-SA 4.0", id: 141671352 },
  },
  {
    slug: "pulau-lengkuas", nama: "Pulau Lengkuas", daerah: "Sijuk, Belitung", jenis: "laut",
    lat: -2.53704, lng: 107.6203, mdpl: 0, pulau: true, maps: "Pulau Lengkuas",
    cerita: "Pulau dengan mercusuar putih peninggalan Belanda, dikelilingi batu granit dan laut bening.",
    foto: { alt: "Pulau Lengkuas dengan batu granit dan mercusuarnya.", oleh: "Tesatj", lisensi: "CC BY-SA 4.0", id: 79334920 },
  },
  {
    slug: "tanjung-kelayang", nama: "Tanjung Kelayang", daerah: "Sijuk, Belitung", jenis: "laut",
    lat: -2.5569, lng: 107.66275, mdpl: 0, maps: "Pantai Tanjung Kelayang",
    cerita: "Tempat perahu berangkat buat keliling pulau-pulau kecil di utara Belitung.",
    foto: { alt: "Batu granit putih di laut toska Tanjung Kelayang.", oleh: "Raflinoer32", lisensi: "CC BY-SA 4.0", id: 141670745 },
  },
  {
    slug: "danau-kaolin", nama: "Danau Kaolin", daerah: "Tanjung Pandan, Belitung", jenis: "danau",
    lat: -2.73813, lng: 107.68, mdpl: 12, maps: "Danau Kaolin Belitung",
    cerita: "Bekas tambang yang jadi danau biru muda di antara tanah putih. Cuma buat dilihat, bukan buat berenang.",
    foto: { alt: "Danau Kaolin biru muda di antara tanah putih.", oleh: "Ayufib", lisensi: "CC BY-SA 4.0", id: 59485886 },
  },
];
