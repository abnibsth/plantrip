// Checks the landing page's sky transition against docs/DESIGN.md section 6:
// "Teks tiap bagian harus lolos kontras di seluruh rentang perpindahan
// warnanya."
//
// A CSS linear-gradient interpolates in sRGB, so the background behind a
// section's text is a straight blend between its two stop colours. Contrast is
// therefore sampled across that whole blend, not just at the two ends: a pair
// can pass at both stops and still dip below AA somewhere in the middle.

const TOKEN = {
  tinta: "#10231F",
  batu: "#4F635D",
  awan: "#FFFFFF",
  kabut: "#EEF4F0",
  rimba: "#14463B",
  laut: "#0F7285",
  fajar: "#FF8A5B",
  malam: "#0B2027",
  // Sky stops, in time order through the page.
  langitFajar: "#FFE9DC", // fajar jingga pucat
  langitPagi: "#EEF4F0", // kabut
  langitSiang: "#D8EAF0", // biru laut muda
  langitSore: "#EDE4DA", // afternoon, already warming but still light
  langitSenja: "#FF8A5B", // fajar
  langitMalam: "#0B2027", // malam
};

const lin = (c) => {
  const v = c / 255;
  return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
};
const rgb = (hex) => [
  parseInt(hex.slice(1, 3), 16),
  parseInt(hex.slice(3, 5), 16),
  parseInt(hex.slice(5, 7), 16),
];
const lum = ([r, g, b]) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
const contrast = (a, b) => {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};
const lerp = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

/** Minimum contrast of `text` anywhere along the gradient `from` -> `to`. */
function minAcross(text, from, to, langkah = 200) {
  const t = rgb(text);
  const a = rgb(from);
  const b = rgb(to);
  let min = Infinity;
  let at = 0;
  for (let i = 0; i <= langkah; i++) {
    const p = i / langkah;
    const c = contrast(t, lerp(a, b, p));
    if (c < min) {
      min = c;
      at = p;
    }
  }
  return { min, at };
}

/* Each section, its background range, and every text colour drawn on it.
   The large-text exemption is deliberately not used: DESIGN.md section 3 puts
   the floor at 16px and asks for AA throughout, so everything is held to 4.5. */
const BAGIAN = [
  {
    nama: "08.00 pilih tempat",
    dari: TOKEN.langitFajar,
    ke: TOKEN.langitPagi,
    teks: { judul: TOKEN.tinta, isi: TOKEN.batu, jam: TOKEN.rimba },
  },
  {
    nama: "11.30 susun rute",
    dari: TOKEN.langitPagi,
    ke: TOKEN.langitSiang,
    teks: { judul: TOKEN.tinta, isi: TOKEN.batu, jam: TOKEN.rimba },
  },
  {
    nama: "15.00 bagi biaya",
    dari: TOKEN.langitSiang,
    ke: TOKEN.langitSore,
    teks: { judul: TOKEN.tinta, isi: TOKEN.batu, jam: TOKEN.rimba },
  },
  {
    // This is the only section whose background reaches full fajar, so it is
    // also the only one with no body copy: batu over fajar is 2.76. Its cards
    // sit on awan, and the clock switches to tinta.
    nama: "17.45 siap berangkat",
    dari: TOKEN.langitSore,
    ke: TOKEN.langitSenja,
    teks: { judul: TOKEN.tinta, jam: TOKEN.tinta },
  },
  {
    nama: "19.30 penutup",
    dari: TOKEN.langitMalam,
    ke: TOKEN.langitMalam,
    teks: { judul: TOKEN.awan, isi: TOKEN.kabut, jam: TOKEN.fajar },
  },
];

const AA = 4.5;
let gagal = 0;

for (const b of BAGIAN) {
  console.log(`\n${b.nama}`);
  for (const [peran, warna] of Object.entries(b.teks)) {
    const { min, at } = minAcross(warna, b.dari, b.ke);
    const ok = min >= AA;
    if (!ok) gagal++;
    console.log(
      `  ${peran.padEnd(6)} ${warna}  min ${min.toFixed(2).padStart(6)}` +
        `  di ${(at * 100).toFixed(0).padStart(3)}%  ${ok ? "ok" : "GAGAL"}`,
    );
  }
}

// The dusk-to-night strip is the one place light text would be unreadable
// partway through, so nothing may be written on it.
const sore = minAcross(TOKEN.tinta, TOKEN.langitSenja, TOKEN.langitMalam);
const malam = minAcross(TOKEN.kabut, TOKEN.langitSenja, TOKEN.langitMalam);
console.log(
  `\npita senja->malam: tinta min ${sore.min.toFixed(2)}, kabut min ${malam.min.toFixed(2)}` +
    `  -> pita ini harus kosong, tanpa teks`,
);

if (gagal > 0) {
  console.error(`\n${gagal} pasangan gagal AA ${AA}.`);
  process.exit(1);
}
console.log(`\nSemua teks lolos AA ${AA} di seluruh rentang perpindahannya.`);
