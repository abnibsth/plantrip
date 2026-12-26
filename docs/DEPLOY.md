# Menaruh PlanTrip di internet

Semuanya jalan di satu server lewat Docker. Berkasnya di `deploy/`.

```text
internet ──► Caddy (443) ──► /api/*  ──► API Go ──► PostgreSQL ──► backup harian
                        └──► sisanya ──► Next.js
```

Hanya Caddy yang bisa dijangkau dari internet. Sertifikat https diurus Caddy sendiri.

## Yang perlu disiapkan

| Apa | Catatan |
|---|---|
| Server (VPS) | Ubuntu 24.04, RAM minimal 2 GB. Kalau pas 2 GB, tambah swap (langkah 2) |
| Domain | Arahkan A record ke alamat IP server |
| Google OAuth client | Boleh memakai yang sudah ada, tinggal tambah alamatnya |

## Pertama kali

**1. Arahkan domain.** Buat A record ke IP server. Tunggu sampai `ping domainkamu` menunjukkan IP itu. Sertifikat https tidak bisa dibuat sebelum ini beres.

**2. Siapkan server.** Masuk lewat SSH, lalu:

```bash
curl -fsSL https://get.docker.com | sh
ufw allow OpenSSH && ufw allow 80 && ufw allow 443 && ufw --force enable

# Hanya untuk RAM 2 GB: build web butuh ruang tambahan.
fallocate -l 2G /swapfile && chmod 600 /swapfile && mkswap /swapfile && swapon /swapfile
echo '/swapfile none swap sw 0 0' >> /etc/fstab
```

**3. Ambil kodenya dan isi pengaturannya.**

```bash
git clone <alamat-repo> plantrip && cd plantrip
cp deploy/.env.example deploy/.env
openssl rand -hex 32        # tempel hasilnya ke POSTGRES_PASSWORD
nano deploy/.env
chmod 600 deploy/.env
```

Simpan salinan `deploy/.env` di pengelola password. Berkas ini tidak ada di GitHub.

`POSTGRES_PASSWORD` hanya dibaca saat database dibuat pertama kali. Mengubahnya belakangan di sini saja membuat API gagal tersambung.

**4. Atur Google.** Di Google Cloud Console, buka OAuth client-nya:

- Tambahkan *Authorized redirect URI*: `https://domainkamu/api/v1/auth/google/callback`
- Di halaman *Audience*, ubah status dari *Testing* ke *In production*. Selama masih *Testing*, hanya email yang didaftarkan yang bisa masuk.

**5. Nyalakan.**

```bash
cd deploy
docker compose up -d --build
docker compose ps
```

Build pertama makan waktu beberapa menit. Semua layanan harus `healthy`, dan `migrate` boleh sudah berhenti: tugasnya memang sekali jalan.

**6. Periksa.** Buka domainnya, masuk dengan Google, buat satu trip, lalu buka link undangannya dari HP.

## Memperbarui

Dari folder `deploy/` di server:

```bash
git pull
docker compose run --rm backup sekarang     # kalau pembaruannya mengubah tabel
docker compose up -d --build
docker compose restart caddy backup          # supaya Caddyfile dan backup.sh yang baru terbaca
docker image prune -f
```

Migration jalan sendiri sebelum API yang baru menyala.

**Kembali ke versi lama:** `git checkout <commit-lama>`, lalu `docker compose up -d --build`. Tabel tidak ikut mundur. Kalau versi yang ditinggalkan mengubah tabel, pulihkan backup dari sebelum pembaruan.

## Backup

Layanan `backup` menyimpan isi database ke `deploy/backups/` sekali sehari dan menghapus yang lebih tua dari `BACKUP_KEEP_DAYS` hari.

| Perintah (dari `deploy/`) | Fungsi |
|---|---|
| `docker compose run --rm backup sekarang` | Backup saat ini juga |
| `docker compose run --rm backup cek` | Pulihkan backup terbaru ke database percobaan, lalu tampilkan jumlah barisnya. Database asli tidak tersentuh |
| `docker compose logs backup` | Lihat apakah backup harian berhasil |

Jalankan `cek` sebulan sekali.

**Salin juga ke luar server.** Backup yang cuma ada di server ikut hilang kalau servernya hilang. Dari komputer sendiri:

```bash
rsync -av root@ip-server:plantrip/deploy/backups/ ./backup-plantrip/
```

**Memulihkan sungguhan** mengganti seluruh isi database. Keadaan sebelumnya otomatis di-backup dulu.

```bash
docker compose stop api
docker compose run --rm backup pulihkan plantrip-20261226-030000.dump
docker compose up -d
```

## Kalau ada masalah

| Gejala | Yang dilihat |
|---|---|
| Halaman tidak terbuka sama sekali | `docker compose ps`, lalu `docker compose logs caddy` |
| Browser bilang sertifikatnya bermasalah | A record belum mengarah ke server, atau port 80 dan 443 tertutup |
| API tidak mau menyala | `docker compose logs api`. Pesannya menyebut variabel mana yang salah |
| `redirect_uri_mismatch` saat masuk | Alamat di Google harus sama persis dengan `APP_URL` ditambah `/api/v1/auth/google/callback` |
| Pesan "Terlalu sering" | Batas permintaan di `backend/internal/httpapi/ratelimit.go` |

Setiap baris log API berbentuk JSON dan punya `request_id`. Untuk melihat error saja: `docker compose logs api | grep '"level":"ERROR"'`.

## Yang sudah dijaga

- Login pengembangan tidak bisa menyala di produksi. API menolak jalan kalau `DEV_LOGIN=true`, `APP_URL` bukan https, atau kunci Google kosong.
- Permintaan dibatasi per alamat: 20 per detik untuk pemakaian biasa, dan jauh lebih ketat untuk login, link undangan, dan pencarian tempat.
- Caddy memasang HSTS, Content-Security-Policy, dan header keamanan lain. Halaman undangan dan halaman trip tidak masuk mesin pencari.
- Database tidak punya port ke luar.

## Sebelum dibuka untuk umum

- [ ] Pencarian tempat memakai server umum OpenStreetMap: satu permintaan per detik untuk **seluruh** pengguna. Cukup untuk teman sendiri. Kalau mulai ramai, ganti penyedia (tugas 4.3).
- [ ] Halaman kebijakan privasi belum ada. Google memintanya untuk layar izin aplikasi.
- [ ] Rating dan jumlah ulasan dari Google Maps di landing page disalin dengan tangan. Cek ulang syarat pemakaiannya, atau ganti dengan angka sendiri.
- [ ] Kalau memakai Cloudflare dengan proxy menyala, semua pengunjung akan terlihat dari alamat Cloudflare dan batas permintaan ikut dihitung bersama. Pakai mode *DNS only*, atau atur `trusted_proxies` di `Caddyfile`.
