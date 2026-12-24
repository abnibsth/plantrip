# Kredit foto

Setiap foto di repo ini tercatat di sini, sesuai `docs/DESIGN.md` bagian 7.
Baris ditambahkan di perubahan yang sama dengan filenya.

## Aturan

- Pakai foto sendiri atau foto berlisensi bebas. Simpan bukti lisensinya.
- **Lokasi harus benar.** `docs/DESIGN.md` melarang foto dengan keterangan
  lokasi yang salah, dan itu termasuk nama tempat di kartu voting maupun nama
  raksasa di hero. Kalau lokasinya tidak bisa dipastikan, jangan dipakai untuk
  menamai tempat.
- Simpan di `frontend/public/foto/<slug>.jpg`. `next/image` yang mengurus
  AVIF, WebP, dan ukuran turunannya.
- Berkas aslinya diperkecil dengan `node frontend/scripts/siapkan-foto.mjs
  <folder asal>`: sisi terpanjang maksimal 2000px, JPEG mutu 82. Sembilan foto
  di bawah ini turun dari 37,2 MB jadi 2,8 MB.

## Daftar

Fotografer, sumber, dan lisensi **belum terisi**. Foto-foto ini diberikan
langsung oleh pemilik proyek, jadi datanya ada di sisi dia, bukan di sisi
repo. Isi sebelum rilis publik: tanpa itu status lisensinya tidak bisa
dibuktikan kalau ditanya.

| File | Lokasi sebenarnya | Dipakai di | Fotografer | Sumber | Lisensi |
|---|---|---|---|---|---|
| `bromo.jpg` | Kaldera Tengger, Taman Nasional Bromo Tengger Semeru, Jawa Timur | Hero, pilihan "BROMO" | _belum_ | _belum_ | _belum_ |
| `bandung.jpg` | Kebun teh di dataran tinggi Bandung, Jawa Barat | Hero, pilihan "BANDUNG" | _belum_ | _belum_ | _belum_ |
| `raja-ampat.jpg` | Gugusan karst Raja Ampat, Papua Barat Daya | Hero, pilihan "RAJA AMPAT" | _belum_ | _belum_ | _belum_ |
| `padar.jpg` | Pulau Padar, Taman Nasional Komodo, Nusa Tenggara Timur | Kartu voting 08.00 | _belum_ | _belum_ | _belum_ |
| `nusa-penida.jpg` | Pantai Kelingking, Nusa Penida, Bali | Kartu voting 08.00 | _belum_ | _belum_ | _belum_ |
| `borobudur.jpg` | Candi Borobudur, Magelang, Jawa Tengah | Kartu voting 08.00 | _belum_ | _belum_ | _belum_ |

### Sudah disiapkan, belum dipakai

Tiga foto ini ikut diperkecil tapi belum dipasang di halaman mana pun. Dua di
antaranya belum dipakai justru karena lokasinya belum pasti, dan aturan di
atas melarang menebak.

| File | Dugaan lokasi | Catatan |
|---|---|---|
| `dieng.jpg` | Gunung Sindoro dari dataran tinggi Dieng, Jawa Tengah | Perlu dipastikan gunung mana sebelum dipakai sebagai nama tempat |
| `toba.jpg` | Danau Toba, Sumatera Utara | Perlu dipastikan sebelum dipakai sebagai nama tempat |
| `lombok.jpg` | Teluk di pesisir selatan Lombok, Nusa Tenggara Barat | Nama pantainya belum pasti |

## Lapisan hero

`docs/DESIGN.md` bagian 7 menyebut lapisan hero butuh gambar berlatar
transparan. Yang dipakai sekarang satu foto utuh sebagai langit dan gunung
jauh sekaligus, lalu siluet SVG di depannya untuk memotong kaki huruf. Jadi
aset berlatar transparan belum diperlukan.
