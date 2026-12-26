import type { Mentah } from "../tempat";

/** Where the data comes from: see `Tempat`. */
export const LOMBOK: readonly Mentah[] = [
  {
    slug: "gunung-rinjani", nama: "Gunung Rinjani", daerah: "Lombok, Nusa Tenggara Barat", jenis: "gunung",
    lat: -8.41172, lng: 116.4581, mdpl: 3726, maps: "Gunung Rinjani",
    cerita: "Gunung api tertinggi kedua di Indonesia. Siapkan tiga hari dan fisik yang bugar.",
    foto: { alt: "Pendaki berkumpul di puncak Rinjani saat matahari terbit.", oleh: "Petter Lindgren", lisensi: "CC BY-SA 3.0", id: 24402654 },
  },
  {
    slug: "segara-anak", nama: "Danau Segara Anak", daerah: "Rinjani, Lombok", jenis: "danau",
    lat: -8.41022, lng: 116.3972, mdpl: 2002, maps: "Danau Segara Anak",
    cerita: "Danau biru di dalam kaldera Rinjani, dengan kerucut gunung kecil di tengahnya.",
    foto: { alt: "Danau Segara Anak dan Gunung Barujari di dalam kaldera Rinjani.", oleh: "Ruslan Hidayat", lisensi: "CC BY-SA 4.0", id: 59717756 },
  },
  {
    slug: "tiu-kelep", nama: "Air Terjun Tiu Kelep", daerah: "Senaru, Lombok Utara", jenis: "curug",
    lat: -8.3051, lng: 116.4059, mdpl: 491, maps: "Air Terjun Tiu Kelep",
    cerita: "Lanjutan dari Sendang Gile. Menyeberang sungai kecil dulu, lalu ketemu tirai air yang lebar.",
    foto: { alt: "Air Terjun Tiu Kelep di balik pepohonan lebat.", oleh: "Jordy Meow", lisensi: "CC BY 3.0", id: 12817785 },
  },
  {
    slug: "gili-trawangan", nama: "Gili Trawangan", daerah: "Lombok Utara", jenis: "laut",
    lat: -8.35033, lng: 116.0362, mdpl: 0, pulau: true, maps: "Gili Trawangan",
    cerita: "Gili paling ramai. Nggak ada kendaraan bermotor, kelilingnya naik sepeda atau cidomo.",
    foto: { alt: "Pantai Gili Trawangan dengan pondok kayu di sore hari.", oleh: "Jorge Láscar from Melbourne, Australia", lisensi: "CC BY 2.0", id: 66236249 },
  },
  {
    slug: "gili-air", nama: "Gili Air", daerah: "Lombok Utara", jenis: "laut",
    lat: -8.3577, lng: 116.0811, mdpl: 0, pulau: true, maps: "Gili Air",
    cerita: "Gili terdekat dari Lombok. Santai, dan tinggal nyemplung buat lihat karang.",
    foto: { alt: "Air bening dan pasir putih Pantai Gili Air.", oleh: "Felix Dance", lisensi: "CC BY 2.0", id: 113588231 },
  },
  {
    slug: "gili-meno", nama: "Gili Meno", daerah: "Lombok Utara", jenis: "laut",
    lat: -8.35055, lng: 116.0569, mdpl: 0, pulau: true, maps: "Gili Meno",
    cerita: "Gili paling sepi, dengan danau asin di tengah dan banyak penyu di sekitarnya.",
    foto: { alt: "Perahu di air toska tepi pantai Gili Meno.", oleh: "Phil Whitehouse", lisensi: "CC BY 2.0", id: 157892201 },
  },
  {
    slug: "tanjung-aan", nama: "Pantai Tanjung Aan", daerah: "Pujut, Lombok Tengah", jenis: "laut",
    lat: -8.91026, lng: 116.3205, mdpl: 0, maps: "Pantai Tanjung Aan",
    cerita: "Teluk biru tenang dekat Mandalika, pasirnya bulat-bulat kayak merica.",
    foto: { alt: "Teluk Tanjung Aan yang bening di samping bukit rumput.", oleh: "Dhika Ayu Agustin Cahyani", lisensi: "CC BY-SA 4.0", id: 60531496 },
  },
  {
    slug: "selong-belanak", nama: "Pantai Selong Belanak", daerah: "Praya Barat, Lombok Tengah", jenis: "laut",
    lat: -8.87006, lng: 116.1607, mdpl: 0, maps: "Pantai Selong Belanak",
    cerita: "Pantai lebar melengkung dengan ombak kecil. Pas buat belajar surfing.",
    foto: { alt: "Perahu cadik di pasir putih Selong Belanak.", oleh: "Afifahdpl", lisensi: "CC BY-SA 4.0", id: 107124341 },
  },
  {
    slug: "bukit-merese", nama: "Bukit Merese", daerah: "Pujut, Lombok Tengah", jenis: "hijau",
    lat: -8.91422, lng: 116.319, mdpl: 36, maps: "Bukit Merese",
    cerita: "Bukit rumput di tepi laut, tempat orang berkumpul nunggu matahari terbenam.",
    foto: { alt: "Rumput hijau Bukit Merese menghadap laut.", oleh: "Rina Harpani", lisensi: "CC BY-SA 4.0", id: 178607842 },
  },
  {
    slug: "sembalun", nama: "Sembalun", daerah: "Lombok Timur", jenis: "gunung",
    lat: -8.36545, lng: 116.5349, mdpl: 1172, maps: "Sembalun Lawang",
    cerita: "Lembah sawah dan kebun di kaki Rinjani, dikelilingi bukit yang enak buat trekking.",
    foto: { alt: "Lembah Sembalun yang dikelilingi pegunungan berawan.", oleh: "Wiki nashpod", lisensi: "CC BY-SA 4.0", id: 90829044 },
  },
];
