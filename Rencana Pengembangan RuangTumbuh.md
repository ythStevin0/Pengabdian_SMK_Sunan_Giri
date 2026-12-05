# Rencana Pengembangan RuangTumbuh ke Level Expert

**Repositori:** https://github.com/ythStevin0/Pengabdian_SMK_Sunan_Giri
**Disusun:** 4 Desember 2026
**Konteks:** Program Pengabdian kepada Masyarakat, SMK Sunan Giri Menganti, Gresik

> **Tentang penggantian Supabase dengan Podman.** Podman adalah mesin container, bukan database atau layanan auth. Dalam rencana ini, Supabase diganti dengan layanan yang **di-host sendiri di atas Podman**: PostgreSQL untuk database, Better Auth untuk autentikasi, dan Caddy untuk HTTPS.

---

## Daftar Isi

1. [Kondisi Saat Ini](#1-kondisi-saat-ini)
2. [Masalah yang Harus Diperbaiki](#2-masalah-yang-harus-diperbaiki)
3. [Kesenjangan Modul dan Website](#3-kesenjangan-modul-dan-website)
4. [Tech Stack Target](#4-tech-stack-target)
5. [Arsitektur](#5-arsitektur)
6. [Struktur Proyek](#6-struktur-proyek)
7. [Database dan Keamanan Data](#7-database-dan-keamanan-data)
8. [Autentikasi](#8-autentikasi)
9. [Konfigurasi Podman untuk Development](#9-konfigurasi-podman-untuk-development)
10. [Deployment Produksi dengan Quadlet](#10-deployment-produksi-dengan-quadlet)
11. [Backup, Pemulihan, dan Keamanan Server](#11-backup-pemulihan-dan-keamanan-server)
12. [Fitur Level Expert](#12-fitur-level-expert)
13. [Roadmap](#13-roadmap)
14. [Keputusan yang Masih Terbuka](#14-keputusan-yang-masih-terbuka)
15. [Referensi](#15-referensi)

---

## 1. Kondisi Saat Ini

Dasar analisis: file zip proyek, yang isinya sama dengan branch `deployment` (bedanya hanya `LICENSE`). Branch `main` tidak berisi file website.

| Aspek | Saat ini |
|---|---|
| Frontend | HTML multi-halaman (14 halaman), CSS, JavaScript tanpa framework |
| Styling | `style.css` sekitar 3.000 baris dan `opening.css` |
| Auth dan database | Firebase 10.12.2 (Google Sign-In, Firestore), konfigurasi masih kosong |
| Data pengguna | `localStorage`, disinkronkan ke satu dokumen per pengguna |
| Konten | Ditulis langsung di `js/data.js` |
| Tooling | Tidak ada `package.json`, test, atau CI |

**Kekuatan yang perlu dipertahankan:**

- Tidak ada login palsu saat konfigurasi kosong.
- Input pengguna umumnya di-*escape* sebelum ditampilkan.
- Parameter redirect `next` divalidasi.
- Ada mode gelap, `focus-visible`, dan `prefers-reduced-motion`.

---

## 2. Masalah yang Harus Diperbaiki

Masalah 1 sampai 4 direproduksi di browser. Masalah 2 sampai 4 diuji dengan Firebase tiruan.

| No | Prioritas | Masalah | Lokasi | Perbaikan |
|---|---|---|---|---|
| 1 | Tinggi | Konfigurasi Firebase kosong, sehingga Beranda dan 5 halaman lain dialihkan ke login | `js/firebase-config.js`, `js/guard.js` | Isi konfigurasi, atau sediakan mode tamu yang konsisten |
| 2 | **Kritis** | Logout tidak menghapus data lokal. Jurnal dan XP siswa A ikut tersimpan ke akun siswa B di perangkat yang sama | `js/auth.js` (`signOut`, `handleAuth`) | Hapus state saat logout setelah data tersimpan, dan pisahkan kunci penyimpanan per pengguna |
| 3 | Tinggi | Login di perangkat baru menimpa riwayat aktivitas di cloud dengan data kosong | `js/auth.js` (`mergeProgress`) | Gabungkan `activity`, jangan hanya mengambil versi lokal |
| 4 | Tinggi | Perubahan tujuan yang diikuti pindah halaman sebelum tersimpan (jeda 900 ms) kembali ke nilai lama | `js/auth.js` (`saveRemote`, `mergeById`) | Beri `updatedAt` per item dan pilih versi terbaru |
| 5 | Sedang | Modul ditandai selesai walaupun skor kuis 0 | `js/detail.js` | Tetapkan nilai minimum kelulusan |
| 6 | Sedang | XP dan kunci jawaban ada di browser sehingga mudah dimanipulasi | `js/core.js`, `js/data.js` | Pindahkan penilaian ke server |

> Jika program akan segera berjalan, perbaiki masalah 2 pada aplikasi sekarang tanpa menunggu migrasi.

---

## 3. Kesenjangan Modul dan Website

`Modul_Pelatihan_Website_Edukasi.md` merancang pelatihan 10 pertemuan untuk sekitar 30 siswa, terutama TKJ. Website yang ada adalah platform pengembangan diri umum.

| Kebutuhan modul | Didukung website? |
|---|---|
| Pre-test dan post-test | Belum |
| Presensi (target hadir minimal 8 dari 10 pertemuan) | Belum |
| Pengumpulan tugas dan produk | Belum |
| Rubrik penilaian dan nilai akhir | Belum |
| Dokumentasi kegiatan untuk laporan KKN | Belum |
| Materi dan latihan mandiri | Sebagian (tema pengembangan diri) |

**Arah yang disarankan:** platform pelatihan sekolah sesuai modul, dengan fitur pengembangan diri tetap dipertahankan.

---

## 4. Tech Stack Target

| Lapisan | Pilihan | Keterangan |
|---|---|---|
| Framework | Next.js 16 (App Router) + React 19 | Frontend dan backend dalam satu proyek |
| Bahasa | TypeScript | Pastikan versi yang dipakai didukung Next.js |
| UI | Tailwind CSS 4 + shadcn/ui | Menggantikan satu file CSS besar |
| Database | PostgreSQL 18 | PostgreSQL 19 baru rilis 19 November 2026, tunda dulu sampai matang |
| ORM dan migrasi | Drizzle ORM + drizzle-kit | Skema bertipe, migrasi SQL yang bisa dibaca |
| Auth | Better Auth | Berjalan di dalam aplikasi, data pengguna di PostgreSQL sendiri |
| Validasi | Zod | Satu skema untuk form dan server |
| Penyimpanan file | Volume Podman | Untuk tugas dan produk siswa |
| Reverse proxy | Caddy 2 | HTTPS otomatis untuk domain publik |
| Container | Podman (rootless) | Compose untuk development, Quadlet untuk produksi |
| Testing | Vitest + Playwright | Unit test dan uji alur pengguna |
| CI/CD | GitHub Actions | Lint, test, build image |

### Pengganti fungsi Supabase

| Fungsi | Supabase | Pengganti |
|---|---|---|
| Database | Postgres terkelola | Container PostgreSQL |
| Auth | Supabase Auth | Better Auth |
| API | API otomatis | Server Actions dan Route Handlers |
| Keamanan baris | Row Level Security | Row Level Security PostgreSQL (diatur sendiri) |
| File | Supabase Storage | Volume Podman, diakses lewat aplikasi |
| Hosting | Terpisah (mis. Vercel) | VPS atau server sekolah yang menjalankan Podman |
| Backup dan update | Sebagian dikelola penyedia | **Tanggung jawab tim** |

### Untung dan rugi

**Untung:** data berada di server yang dikendalikan sendiri, tidak ada proyek yang dijeda saat libur sekolah, lingkungan development sama dengan produksi, dan cocok sebagai bahan praktik siswa TKJ.

**Rugi:** perlu server, orang yang merawatnya, backup, pembaruan keamanan, dan listrik serta internet yang stabil bila memakai server sekolah.

---

## 5. Arsitektur

```mermaid
flowchart LR
    U[Browser siswa dan guru] -->|HTTPS| P

    subgraph Server["Server dengan Podman rootless"]
        P[Caddy<br/>reverse proxy] --> A[Next.js<br/>UI, API, Better Auth]
        A --> D[(PostgreSQL)]
        A --> F[[Volume unggahan]]
        D --> V[[Volume database]]
    end

    A -. OAuth .-> G[Google]
    D -. backup terjadwal .-> B[Salinan di luar server]
```

Prinsip jaringan:

- Hanya Caddy yang membuka port ke luar.
- PostgreSQL tidak dipublikasikan ke jaringan.
- Rahasia disimpan di `podman secret` atau `.env` yang tidak di-*commit*.

---

## 6. Struktur Proyek

```text
ruangtumbuh/
├── src/
│   ├── app/
│   │   ├── (public)/          # landing, materi
│   │   ├── (auth)/            # login
│   │   ├── (siswa)/           # dashboard, jurnal, kuis, tugas
│   │   ├── (guru)/            # kelas, presensi, penilaian, laporan
│   │   ├── (admin)/           # pengguna, konten
│   │   └── api/               # auth, health, unduhan
│   ├── features/              # logika per domain
│   │   ├── learning/
│   │   ├── assessment/
│   │   ├── attendance/
│   │   ├── journal/
│   │   └── gamification/
│   ├── components/ui/
│   ├── db/                    # skema Drizzle, koneksi
│   └── lib/                   # auth, validasi, util
├── content/                   # materi dalam MDX
├── drizzle/                   # file migrasi SQL
├── deploy/
│   ├── caddy/Caddyfile
│   ├── db/init/01-roles.sh
│   ├── quadlet/               # unit produksi
│   └── scripts/backup.sh
├── tests/                     # unit, e2e
├── docs/                      # modul, arsitektur, panduan operasional
├── .github/workflows/
├── Containerfile
├── compose.yaml
└── .env.example
```

---

## 7. Database dan Keamanan Data

### Tabel inti

| Domain | Tabel |
|---|---|
| Pengguna | `profiles` (di samping tabel bawaan Better Auth) |
| Kelas | `classes`, `enrollments`, `meetings`, `attendance` |
| Belajar | `materials`, `quizzes`, `questions`, `attempts` |
| Penilaian | `submissions`, `rubric_scores` |
| Pengembangan diri | `journals`, `goals`, `xp_events` |

### Dua peran database

| Peran | Dipakai untuk | Catatan |
|---|---|---|
| `postgres` | Inisialisasi dan migrasi | Superuser, melewati RLS |
| `ruang_app` | Koneksi aplikasi | Bukan superuser, tunduk pada RLS |

Aplikasi **tidak boleh** terhubung sebagai `postgres`, karena RLS menjadi tidak berlaku.

**`deploy/db/init/01-roles.sh`** (hanya dijalankan saat volume database masih kosong)

```bash
#!/bin/bash
set -euo pipefail

psql -v ON_ERROR_STOP=1 -v app_pw="$APP_DB_PASSWORD" \
  --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" <<'SQL'
CREATE ROLE ruang_app LOGIN PASSWORD :'app_pw';
GRANT USAGE ON SCHEMA public TO ruang_app;
ALTER DEFAULT PRIVILEGES IN SCHEMA public
  GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO ruang_app;
ALTER DEFAULT PRIVILEGES IN SCHEMA public
  GRANT USAGE, SELECT ON SEQUENCES TO ruang_app;
SQL
```

### Contoh Row Level Security: jurnal hanya untuk pemiliknya

**`drizzle/contoh_rls_jurnal.sql`**

```sql
CREATE TABLE journals (
  id         bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id    text        NOT NULL,
  body       text        NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE journals ENABLE ROW LEVEL SECURITY;

CREATE POLICY journals_owner ON journals
  USING      (user_id = current_setting('app.user_id', true))
  WITH CHECK (user_id = current_setting('app.user_id', true));
```

Di sisi aplikasi, identitas diatur **di dalam transaksi** agar tidak terbawa ke permintaan lain pada *connection pool*:

```ts
import { sql } from "drizzle-orm";
import { db } from "@/db";

export async function asUser<T>(
  userId: string,
  run: (tx: Parameters<Parameters<typeof db.transaction>[0]>[0]) => Promise<T>,
) {
  return db.transaction(async (tx) => {
    await tx.execute(sql`select set_config('app.user_id', ${userId}, true)`);
    return run(tx);
  });
}
```

`userId` harus berasal dari sesi yang sudah diverifikasi server, bukan dari kiriman browser.

### Privasi

- Jurnal refleksi hanya bisa dibaca pemiliknya. Guru melihat progres, bukan isi jurnal.
- UU 27/2022 Pasal 25 mewajibkan persetujuan orang tua atau wali untuk pemrosesan data pribadi anak. Siapkan alur persetujuan bersama sekolah dan konfirmasikan detailnya kepada pihak yang memahami hukum.
- Kumpulkan data seperlunya dan sediakan cara menghapus akun.

---

## 8. Autentikasi

| Metode | Kapan dipakai |
|---|---|
| Google Sign-In lewat Better Auth | Server punya domain publik dengan HTTPS |
| Username dan password (akun dibuat guru) | Server hanya diakses lewat LAN sekolah, atau siswa tidak punya akun Google |

**Penting untuk server sekolah:** Google mewajibkan redirect URI memakai HTTPS dan tidak menerima alamat IP mentah. Domain tingkat atasnya harus terdaftar di *public suffix list*. `localhost` dikecualikan. Jadi alamat seperti `http://192.168.1.10` tidak bisa dipakai untuk Google Sign-In.

Peran aplikasi: `siswa`, `guru`, `admin`. Hak akses diperiksa di server pada setiap aksi.

---

## 9. Konfigurasi Podman untuk Development

> File di bagian 9 sampai 11 adalah **kerangka awal**. Sintaks Compose, Quadlet, Caddyfile, dan skrip sudah diperiksa, dan contoh RLS diuji di PostgreSQL 16. Container-nya belum dijalankan. `Containerfile` baru bisa di-*build* setelah aplikasi Next.js dibuat (Fase 1).

### Prasyarat

- Linux: pasang `podman` dan `podman-compose`.
- Windows atau macOS: pasang Podman, lalu jalankan `podman machine init` dan `podman machine start`.
- `podman compose` memanggil penyedia compose eksternal seperti `podman-compose`.

**`.env.example`**

```dotenv
POSTGRES_PASSWORD=ganti-password-superuser
APP_DB_PASSWORD=ganti-password-aplikasi
# Gunakan password tanpa karakter khusus URL, atau lakukan URL-encoding
DATABASE_URL=postgresql://ruang_app:ganti-password-aplikasi@db:5432/ruangtumbuh
MIGRATION_DATABASE_URL=postgresql://postgres:ganti-password-superuser@db:5432/ruangtumbuh
BETTER_AUTH_SECRET=ganti-dengan-hasil-openssl-rand-base64-32
BETTER_AUTH_URL=http://localhost:3000
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
```

**`compose.yaml`**

```yaml
name: ruangtumbuh

services:
  db:
    image: docker.io/library/postgres:18-alpine
    environment:
      POSTGRES_DB: ruangtumbuh
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD}
      APP_DB_PASSWORD: ${APP_DB_PASSWORD}
    volumes:
      # PostgreSQL 18 ke atas: mount di /var/lib/postgresql
      - pgdata:/var/lib/postgresql
      - ./deploy/db/init:/docker-entrypoint-initdb.d:ro,Z
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -h 127.0.0.1 -U postgres -d ruangtumbuh"]
      interval: 10s
      timeout: 5s
      retries: 5

  app:
    build:
      context: .
      dockerfile: Containerfile
      target: runner
    environment:
      DATABASE_URL: ${DATABASE_URL}
      BETTER_AUTH_SECRET: ${BETTER_AUTH_SECRET}
      BETTER_AUTH_URL: ${BETTER_AUTH_URL}
      GOOGLE_CLIENT_ID: ${GOOGLE_CLIENT_ID}
      GOOGLE_CLIENT_SECRET: ${GOOGLE_CLIENT_SECRET}
    ports:
      - "127.0.0.1:3000:3000"
    volumes:
      - uploads:/app/uploads
    depends_on:
      db:
        condition: service_healthy

  migrate:
    profiles: ["tools"]
    build:
      context: .
      dockerfile: Containerfile
      target: migrate
    environment:
      DATABASE_URL: ${MIGRATION_DATABASE_URL}
    depends_on:
      db:
        condition: service_healthy

volumes:
  pgdata:
  uploads:
```

**`Containerfile`**

```dockerfile
FROM docker.io/library/node:24-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

FROM deps AS migrate
COPY . .
CMD ["npx", "drizzle-kit", "migrate"]

FROM deps AS builder
COPY . .
RUN npm run build

FROM docker.io/library/node:24-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production HOSTNAME=0.0.0.0 PORT=3000
# Membutuhkan output: "standalone" di next.config.ts
COPY --from=builder /app/public ./public
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
RUN mkdir -p /app/uploads && chown node:node /app/uploads
USER node
EXPOSE 3000
CMD ["node", "server.js"]
```

**`.containerignore`**

```text
node_modules
.next
.git
.env
.env.*
```

### Perintah harian

```bash
cp .env.example .env                 # lalu isi nilainya
chmod +x deploy/db/init/01-roles.sh
podman compose up -d db
podman compose run --rm migrate
podman compose up -d --build app
podman compose logs -f app
podman compose down                  # data tetap ada di volume
```

---

## 10. Deployment Produksi dengan Quadlet

Quadlet membuat container dikelola oleh systemd: menyala otomatis, dimulai ulang bila gagal, dan lognya masuk `journalctl`. Quadlet tersedia sejak Podman 4.4. Paket bawaan distro bisa tertinggal dari rilis terbaru, jadi periksa `podman --version` dan terapkan pembaruan keamanan.

Letakkan file berikut di `~/.config/containers/systemd/` milik pengguna khusus (bukan root).

**`ruang.network`**

```ini
[Network]
```

**`ruang-pgdata.volume`**

```ini
[Volume]
```

**`ruang-db.container`**

```ini
[Unit]
Description=RuangTumbuh PostgreSQL

[Container]
ContainerName=ruang-db
Image=docker.io/library/postgres:18-alpine
Network=ruang.network
Volume=ruang-pgdata.volume:/var/lib/postgresql
Volume=%h/ruangtumbuh/deploy/db/init:/docker-entrypoint-initdb.d:ro,Z
Environment=POSTGRES_DB=ruangtumbuh
Secret=pg_password,type=env,target=POSTGRES_PASSWORD
Secret=app_db_password,type=env,target=APP_DB_PASSWORD

[Service]
Restart=always

[Install]
WantedBy=default.target
```

**`ruang-app.container`**

```ini
[Unit]
Description=RuangTumbuh Web
Requires=ruang-db.service
After=ruang-db.service

[Container]
ContainerName=ruang-app
Image=localhost/ruangtumbuh:latest
Network=ruang.network
Volume=ruang-uploads.volume:/app/uploads
EnvironmentFile=%h/ruangtumbuh/app.env
Secret=database_url,type=env,target=DATABASE_URL
Secret=auth_secret,type=env,target=BETTER_AUTH_SECRET
Secret=google_secret,type=env,target=GOOGLE_CLIENT_SECRET

[Service]
Restart=always

[Install]
WantedBy=default.target
```

**`ruang-uploads.volume`**

```ini
[Volume]
```

**`ruang-proxy.container`**

```ini
[Unit]
Description=RuangTumbuh Reverse Proxy
Requires=ruang-app.service
After=ruang-app.service

[Container]
ContainerName=ruang-proxy
Image=docker.io/library/caddy:2-alpine
Network=ruang.network
PublishPort=80:80
PublishPort=443:443
Volume=%h/ruangtumbuh/deploy/caddy/Caddyfile:/etc/caddy/Caddyfile:ro,Z
Volume=ruang-caddy.volume:/data
Environment=DOMAIN=ruangtumbuh.example.sch.id

[Service]
Restart=always

[Install]
WantedBy=default.target
```

**`ruang-caddy.volume`**

```ini
[Volume]
```

**`deploy/caddy/Caddyfile`**

```caddyfile
{$DOMAIN} {
	encode zstd gzip
	reverse_proxy ruang-app:3000
}
```

Ganti `ruangtumbuh.example.sch.id` dengan domain asli. Untuk LAN tanpa domain publik, tambahkan `tls internal` di dalam blok, lalu pasang sertifikat root Caddy di komputer lab.

### Langkah pemasangan

```bash
# Sekali saja, sebagai admin
sudo loginctl enable-linger ruang
sudo sysctl -w net.ipv4.ip_unprivileged_port_start=80
echo 'net.ipv4.ip_unprivileged_port_start=80' | sudo tee /etc/sysctl.d/99-podman-ports.conf

# Sebagai pengguna "ruang" (login lewat SSH, bukan su)
# app.env berisi BETTER_AUTH_URL dan GOOGLE_CLIENT_ID
# Setiap baris "read" menunggu Anda mengetik nilai rahasia lalu Enter (tidak tampil di layar)
read -rs V && printf '%s' "$V" | podman secret create pg_password -
read -rs V && printf '%s' "$V" | podman secret create app_db_password -
read -rs V && printf '%s' "$V" | podman secret create database_url -
read -rs V && printf '%s' "$V" | podman secret create auth_secret -
read -rs V && printf '%s' "$V" | podman secret create google_secret -
unset V

cd ~/ruangtumbuh
podman build --target runner -t localhost/ruangtumbuh:latest .
podman build --target migrate -t localhost/ruangtumbuh-migrate:latest .

systemctl --user daemon-reload
systemctl --user start ruang-db

# Migrasi: tunggu database siap. Secret migration_url dibuat dengan cara yang sama,
# berisi URL pengguna postgres dengan host ruang-db
read -rs V && printf '%s' "$V" | podman secret create migration_url - && unset V
podman run --rm --network systemd-ruang \
  --secret migration_url,type=env,target=DATABASE_URL \
  localhost/ruangtumbuh-migrate:latest

systemctl --user start ruang-app ruang-proxy
```

Nilai `database_url` memakai host `ruang-db`, contohnya `postgresql://ruang_app:PASSWORD@ruang-db:5432/ruangtumbuh`. Unit Quadlet tidak perlu di-`enable`, karena bagian `[Install]` sudah mengaturnya.

---

## 11. Backup, Pemulihan, dan Keamanan Server

**`deploy/scripts/backup.sh`**

```bash
#!/bin/bash
set -euo pipefail
umask 077

DIR="${BACKUP_DIR:-$HOME/backup}"
STAMP="$(date +%Y%m%d-%H%M%S)"
mkdir -p "$DIR"

podman exec ruang-db pg_dump -U postgres -Fc ruangtumbuh > "$DIR/db-$STAMP.dump.part"
mv "$DIR/db-$STAMP.dump.part" "$DIR/db-$STAMP.dump"

podman volume export systemd-ruang-uploads > "$DIR/uploads-$STAMP.tar"

find "$DIR" -type f -mtime +14 -delete
```

Gunakan folder khusus untuk `BACKUP_DIR`, karena skrip menghapus file di dalamnya yang berumur lebih dari 14 hari.

**Daftar periksa operasional:**

- [ ] Backup harian lewat systemd timer.
- [ ] Salinan backup disimpan di luar server, dalam keadaan terenkripsi.
- [ ] Uji pemulihan dengan `pg_restore` ke database percobaan sebelum program dimulai.
- [ ] Hanya port 80, 443, dan SSH yang terbuka.
- [ ] SSH memakai kunci, bukan password.
- [ ] Image diperbarui berkala setelah dicoba di lingkungan uji.
- [ ] Pembaruan keamanan Next.js, Podman, dan PostgreSQL dipantau.
- [ ] Ada penanggung jawab server setelah tim KKN selesai.

### Pilihan lokasi server

| | VPS | Server di sekolah |
|---|---|---|
| Akses dari rumah | Mudah | Perlu domain dan jaringan yang bisa diakses |
| Google Sign-In | Mudah dengan domain | Perlu domain dan HTTPS |
| Biaya | Berlangganan | Perangkat, listrik, perawatan |
| Nilai praktik TKJ | Sedang | Tinggi |
| Risiko mati listrik atau internet | Rendah | Lebih tinggi |

**Saran:** VPS dengan domain bila siswa perlu mengakses dari rumah. Server sekolah bila dipakai di lab saja dan ada guru yang bersedia merawat.

---

## 12. Fitur Level Expert

- **Peran siswa, guru, dan admin.**
- **Kelas dan pertemuan** sesuai 10 pertemuan modul.
- **Presensi** dengan kode atau QR per pertemuan.
- **Pre-test dan post-test** dinilai di server, dengan perhitungan N-gain.
- **Pengumpulan tugas** dan penilaian dengan rubrik.
- **Nilai akhir otomatis:** 0,3 × tes + 0,4 × tugas + 0,2 × proyek + 0,1 × sikap.
- **Dashboard guru** untuk progres dan kehadiran.
- **Ekspor Excel dan PDF** untuk laporan KKN.
- **Kelola materi** tanpa mengubah kode.
- **PWA** agar materi tetap bisa dibaca saat internet lemah.
- **Aksesibilitas** mengacu pada WCAG 2.2 AA.
- **Monitoring:** endpoint kesehatan, log terpusat, dan peringatan bila layanan mati.

---

## 13. Roadmap

| Fase | Isi | Selesai bila |
|---|---|---|
| 0. Stabilisasi | Perbaiki bug bagian 2 dan rapikan branch | Dua akun bergantian tanpa data tercampur |
| 1. Fondasi | Next.js, TypeScript, Podman Compose, CI, pindahkan halaman lama | `podman compose up` menjalankan aplikasi, fitur lama setara |
| 2. Data dan peran | Skema, migrasi, RLS, Better Auth | Test membuktikan siswa tidak bisa membaca data siswa lain |
| 3. Fitur program | Kelas, presensi, tes, tugas, rubrik | Satu pertemuan bisa dijalankan penuh |
| 4. Laporan | Dashboard guru dan ekspor | Rekap nilai keluar otomatis |
| 5. Produksi | Quadlet, domain, backup, monitoring | Pemulihan dari backup berhasil diuji |
| 6. Serah terima | PWA, aksesibilitas, dokumentasi, pelatihan pengelola | Sekolah bisa mengoperasikan sendiri |

### Alur kerja tim

- `main` sebagai branch utama yang selalu bisa di-*deploy*.
- Satu branch per fitur, digabung lewat pull request.
- CI wajib lolos: lint, cek tipe, test, dan build.

---

## 14. Keputusan yang Masih Terbuka

| Keputusan | Pilihan awal yang disarankan |
|---|---|
| Arah produk | Platform pelatihan sekolah dengan fitur pengembangan diri |
| Lokasi server | VPS dengan domain |
| Metode login | Google, dengan akun buatan guru sebagai cadangan |
| Tenggat dan jumlah anggota tim | Belum ditentukan |
| Pengelola setelah KKN selesai | Belum ditentukan |

---

## 15. Referensi

- Rilis Podman: https://github.com/podman-container-tools/podman/releases
- Image resmi PostgreSQL (perubahan lokasi volume di versi 18): https://hub.docker.com/_/postgres
- Pengumuman PostgreSQL 19: https://postgresql.org/about/news/postgresql-19-released-3449
- Aturan redirect URI Google OAuth: https://support.google.com/cloud/answer/15549257
- UU 27/2022 Pasal 25: https://id.wikisource.org/wiki/Halaman:UU_Nomor_27_Tahun_2022_Tentang_Perlindungan_Data_Pribadi.pdf/13
