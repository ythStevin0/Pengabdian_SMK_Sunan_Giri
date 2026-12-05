# Panduan Operasional

Dokumen ini untuk pengelola server setelah program KKN selesai.

## 1. Prasyarat produksi

- VPS Linux atau server sekolah dengan Podman 4.4+ (Quadlet).
- Domain publik dan akses port 80/443, atau LAN dengan Caddy `tls internal`.
- Pengguna sistem khusus, misalnya `ruang`, dengan akses SSH memakai kunci.
- Node.js hanya diperlukan di mesin build, bukan di server bila image dibangun di tempat lain.

## 2. Pemasangan Quadlet

```bash
# Sebagai admin, sekali saja
sudo useradd -m -s /bin/bash ruang
sudo loginctl enable-linger ruang
sudo sysctl -w net.ipv4.ip_unprivileged_port_start=80
echo 'net.ipv4.ip_unprivileged_port_start=80' | sudo tee /etc/sysctl.d/99-podman-ports.conf

# Sebagai pengguna ruang
mkdir -p ~/ruangtumbuh
# salin repositori atau hasil build ke ~/ruangtumbuh
mkdir -p ~/.config/containers/systemd
cp ~/ruangtumbuh/deploy/quadlet/* ~/.config/containers/systemd/
```

Buat `~/ruangtumbuh/app.env`:

```dotenv
BETTER_AUTH_URL=https://ruangtumbuh.example.sch.id
NEXT_PUBLIC_APP_URL=https://ruangtumbuh.example.sch.id
GOOGLE_CLIENT_ID=...
UPLOAD_DIR=/app/uploads
```

Buat secret (setiap perintah menunggu input tanpa menampilkan nilai):

```bash
read -rs V && printf '%s' "$V" | podman secret create pg_password - && unset V
read -rs V && printf '%s' "$V" | podman secret create app_db_password - && unset V
read -rs V && printf '%s' "$V" | podman secret create database_url - && unset V
read -rs V && printf '%s' "$V" | podman secret create auth_secret - && unset V
read -rs V && printf '%s' "$V" | podman secret create google_secret - && unset V
```

Nilai `database_url` memakai host container: `postgresql://ruang_app:PASSWORD@ruang-db:5432/ruangtumbuh`.

Build dan jalankan:

```bash
cd ~/ruangtumbuh
podman build --target runner -t localhost/ruangtumbuh:latest .
podman build --target migrate -t localhost/ruangtumbuh-migrate:latest .

systemctl --user daemon-reload
systemctl --user start ruang-db
systemctl --user start ruang-app ruang-proxy
```

## 3. Migrasi dan RLS

Buat secret `migration_url` berisi URL pengguna `postgres` dengan host `ruang-db`, lalu:

```bash
podman run --rm --network systemd-ruang \
  --secret migration_url,type=env,target=MIGRATION_DATABASE_URL \
  -v %h/ruangtumbuh:/app:ro,Z \
  localhost/ruangtumbuh-migrate:latest \
  sh -c "npx drizzle-kit migrate && npx tsx scripts/apply-rls.ts"
```

Atau jalankan dari mesin yang dapat mengakses database:

```bash
MIGRATION_DATABASE_URL=postgresql://postgres:PASSWORD@HOST:5432/ruangtumbuh npm run db:migrate
MIGRATION_DATABASE_URL=... npm run db:rls
```

Setelah migrasi, restart `ruang-app`.

## 4. Domain dan HTTPS

Ubah `deploy/quadlet/ruang-proxy.container`:

```ini
Environment=DOMAIN=ruangtumbuh.example.sch.id
```

Pastikan DNS mengarah ke server. Caddy akan menerbitkan sertifikat otomatis. Untuk LAN tanpa domain publik, ubah `Caddyfile`:

```caddyfile
{$DOMAIN} {
    tls internal
    encode zstd gzip
    reverse_proxy ruang-app:3000
}
```

Pasang root certificate Caddy di komputer lab agar browser memercayai HTTPS. Google Sign-In tidak dapat memakai alamat IP mentah.

## 5. Backup

Pasang timer:

```bash
mkdir -p ~/.config/systemd/user
cp ~/ruangtumbuh/deploy/scripts/ruang-backup.service ~/.config/systemd/user/
cp ~/ruangtumbuh/deploy/scripts/ruang-backup.timer ~/.config/systemd/user/
chmod +x ~/ruangtumbuh/deploy/scripts/backup.sh
systemctl --user daemon-reload
systemctl --user enable --now ruang-backup.timer
```

`BACKUP_DIR` default `~/backup`. Skrip menghapus berkas lebih tua dari 14 hari di folder tersebut, jadi gunakan folder khusus.

Salin hasil backup ke luar server dalam keadaan terenkripsi, misalnya:

```bash
age -r AGE_PUBLIC_KEY -o db.dump.age db-20260101-010000.dump
```

## 6. Uji pemulihan (wajib sebelum program dimulai)

```bash
# Buat database percobaan
podman exec ruang-db createdb -U postgres ruangtumbuh_restore

# Pulihkan
podman exec -i ruang-db pg_restore -U postgres -d ruangtumbuh_restore < db-....dump

# Periksa jumlah pengguna dan nilai
podman exec ruang-db psql -U postgres -d ruangtumbuh_restore -c "select count(*) from \"user\";"

# Hapus setelah selesai
podman exec ruang-db dropdb -U postgres ruangtumbuh_restore
```

Catat tanggal dan hasil uji di buku operasional.

## 7. Monitoring

- Health check: `curl -fsS https://DOMAIN/api/health`
- Log: `journalctl --user -u ruang-app -u ruang-proxy -f`
- Container: `podman ps`, `podman logs ruang-app`
- Rekomendasi: pasang uptime monitor eksternal yang memeriksa `/api/health` setiap 5 menit dan mengirim notifikasi bila gagal.

## 8. Pembaruan

```bash
cd ~/ruangtumbuh
git pull            # atau salin rilis baru
npm ci && npm run lint && npm run typecheck && npm test && npm run build
podman build --target runner -t localhost/ruangtumbuh:latest .
systemctl --user restart ruang-app
```

Selalu uji di lingkungan percobaan dan buat backup sebelum migrasi. Pantau pembaruan keamanan Next.js, PostgreSQL, Caddy, dan Podman.

## 9. Daftar periksa operasional

- [ ] Backup harian berjalan dan salinan luar server terenkripsi.
- [ ] Uji pemulihan berhasil.
- [ ] Hanya port 80, 443, dan SSH yang terbuka.
- [ ] SSH memakai kunci dan login password dinonaktifkan.
- [ ] `BETTER_AUTH_SECRET` kuat dan tidak ada di repositori.
- [ ] Database tidak dipublikasikan ke internet.
- [ ] Domain dan HTTPS aktif; cookie aman.
- [ ] Guru dan admin memakai kata sandi awal yang sudah diganti.
- [ ] Ada penanggung jawab server setelah tim KKN selesai.
- [ ] Prosedur serah terima dan pelatihan pengelola dijadwalkan.

## 10. Troubleshooting

| Gejala | Periksa |
|---|---|
| Aplikasi 503 di `/api/health` | Container `ruang-db` hidup? URL `DATABASE_URL` benar? |
| Login gagal semua akun | Seed dijalankan? Tabel `user`/`account` ada? Secret auth sama antar restart? |
| Jurnal tidak muncul | Migrasi `npm run db:rls` dijalankan? Peran aplikasi `ruang_app`, bukan `postgres`? |
| Unggahan hilang setelah redeploy | Volume `ruang-uploads` terpasang di `/app/uploads`? |
| Google OAuth error redirect | Redirect URI harus HTTPS dan domain terdaftar, bukan IP. |
| Sertifikat Caddy tidak terbit | DNS belum mengarah ke server atau port 80 tertutup. |
