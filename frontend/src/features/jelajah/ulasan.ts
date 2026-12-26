/**
 * Rating and number of reviews on Google Maps, read by hand on 25 and 26
 * December 2026 at the request of the project owner (docs/CREDITS.md). They
 * grow every day, so say when they were read wherever they are shown.
 *
 * Only places with one clear listing are here. Where Google had several, or
 * the listing was about something else nearby, the place is left out.
 */
export interface Ulasan {
  /** Out of five, one decimal. */
  rating: number;
  ulasan: number;
}

export const DIBACA = "26 Des 2026";

export const ULASAN: Readonly<Record<string, Ulasan>> = {
  "kebun-raya-bogor": { rating: 4.7, ulasan: 105_860 },
  tegalalang: { rating: 4.4, ulasan: 55_814 },
  "danau-beratan": { rating: 4.6, ulasan: 53_325 },
  tegenungan: { rating: 4.4, ulasan: 39_018 },
  "orchid-forest": { rating: 4.6, ulasan: 34_775 },
  "kawah-sikidang": { rating: 4.4, ulasan: 32_061 },
  "taman-bunga-nusantara": { rating: 4.6, ulasan: 30_170 },
  "tebet-eco-park": { rating: 4.7, ulasan: 27_961 },
  "hutan-pinus-mangunan": { rating: 4.6, ulasan: 27_500 },
  "tahura-djuanda": { rating: 4.6, ulasan: 22_684 },
  "kebun-raya-cibodas": { rating: 4.6, ulasan: 20_351 },
  sikunir: { rating: 4.7, ulasan: 19_544 },
  parangtritis: { rating: 4.6, ulasan: 18_257 },
  "mangrove-angke": { rating: 4.3, ulasan: 16_535 },
  jatiluwih: { rating: 4.8, ulasan: 16_141 },
  kelingking: { rating: 4.7, ulasan: 15_445 },
  "gunung-bromo": { rating: 4.7, ulasan: 13_898 },
  balekambang: { rating: 4.4, ulasan: 12_722 },
  "coban-rondo": { rating: 4.5, ulasan: 12_712 },
  "pantai-pandawa": { rating: 4.6, ulasan: 11_492 },
  "setu-babakan": { rating: 4.5, ulasan: 10_450 },
  "tebing-keraton": { rating: 4.5, ulasan: 10_352 },
  "tumpak-sewu": { rating: 4.8, ulasan: 10_246 },
  "de-djawatan": { rating: 4.6, ulasan: 10_066 },
  "padang-padang": { rating: 4.2, ulasan: 9_308 },
  "jembatan-situ-gunung": { rating: 4.7, ulasan: 9_257 },
  "umbul-sidomukti": { rating: 4.6, ulasan: 9_119 },
  "kawah-putih": { rating: 4.5, ulasan: 8_323 },
  "tangkuban-parahu": { rating: 4.5, ulasan: 8_062 },
  "pantai-indrayanti": { rating: 4.6, ulasan: 6_867 },
  "danau-toba": { rating: 4.6, ulasan: 6_746 },
  "lembah-anai": { rating: 4.6, ulasan: 6_237 },
  "kawah-ijen": { rating: 4.7, ulasan: 5_271 },
  "kebun-buah-mangunan": { rating: 4.7, ulasan: 5_183 },
  "tanjung-tinggi": { rating: 4.7, ulasan: 4_667 },
  "gili-trawangan": { rating: 4.5, ulasan: 4_162 },
  nglanggeran: { rating: 4.6, ulasan: 3_632 },
  "ranca-upas": { rating: 4.6, ulasan: 3_491 },
  sipisopiso: { rating: 4.5, ulasan: 3_288 },
  "situ-patenggang": { rating: 4.5, ulasan: 2_850 },
  piaynemo: { rating: 4.9, ulasan: 2_296 },
  "tanjung-bira": { rating: 4.6, ulasan: 2_145 },
  "pulau-padar": { rating: 4.9, ulasan: 1_873 },
  anyer: { rating: 4.5, ulasan: 1_517 },
  "danau-linow": { rating: 4.7, ulasan: 964 },
};
