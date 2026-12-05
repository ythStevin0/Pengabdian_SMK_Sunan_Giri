# RuangTumbuh

Platform pelatihan website edukasi interaktif dan pengembangan diri untuk siswa **SMK Sunan Giri Menganti, Gresik**. Dibangun mengikuti `Rencana Pengembangan RuangTumbuh.md` dan `Modul_Pelatihan_Website_Edukasi.md`.

Repositori ini merupakan penulisan ulang penuh (*rewrite*) berbasis **Next.js 16, React 19, Tailwind CSS 4, dan TypeScript** (versi HTML/CSS/JS awal diarsipkan secara terpisah pada branch `v1`).

## Fitur yang tersedia

**Siswa**
- Dashboard progres: XP, level, rata-rata nilai, kehadiran, tugas dinilai.
- Materi 10 pertemuan yang ditulis dalam Markdown.
- Kuis, pre-test, dan post-test dengan penilaian di server dan pembahasan jawaban.
- Presensi memakai kode pertemuan yang dibuka guru.
- Pengumpulan tugas berupa tautan, ringkasan, dan unggahan berkas (maks. 5 MB).
- Jurnal refleksi pribadi yang dilindungi Row Level Security.
- Halaman perkembangan: XP, lencana, dan tujuan pribadi.

**Guru**
- Dashboard kelas, siswa, kiriman yang menunggu dinilai, dan tingkat kehadiran.
- Membuat kelas, menambahkan siswa lewat email/NIS, dan mengelola 10 pertemuan.
- Membuka/menutup kode presensi, membuat kode baru, dan presensi manual.
- Membuat tugas/produk, menilai, dan memberi umpan balik.
- Laporan nilai akhir, N-gain, kehadiran, serta ekspor CSV.

**Admin**
- Ringkasan sistem dan aktivitas terbaru.
- Pembuatan akun siswa/guru/admin, pengaturan peran, dan penghapusan akun.
- Pengelolaan kelas dan materi (Markdown) tanpa mengubah kode.

**Teknis**
- Next.js 16 App Router + React 19 + TypeScript.
- Tailwind CSS 4 dengan komponen bergaya shadcn/ui.
- PostgreSQL 18 + Drizzle ORM dan migrasi SQL.
- Better Auth (email/kata sandi, Google opsional) dengan peran `siswa`, `guru`, `admin`.
- Row Level Security untuk `journals` dan `goals`.
- Validasi Zod, penilaian server-side, unggahan di volume Podman.
- Podman Compose untuk development, Quadlet + Caddy untuk produksi.
- Vitest, Playwright, dan GitHub Actions.

## Mulai cepat (Podman)

Prasyarat: Podman, `podman-compose` (atau penyedia Compose lain), Node.js 22+ untuk menjalankan seed dari host.

```bash
cp .env.example .env
# Isi POSTGRES_PASSWORD, APP_DB_PASSWORD, DATABASE_URL,
# MIGRATION_DATABASE_URL, dan BETTER_AUTH_SECRET.
# Buat secret: openssl rand -base64 32

chmod +x deploy/db/init/01-roles.sh
podman compose up -d db
podman compose run --rm migrate      # migrasi Drizzle + RLS
podman compose run --rm seed         # data contoh (opsional)
podman compose up -d --build app
podman compose logs -f app
```

Buka <http://localhost:3000>.

**Akun contoh setelah seed**

| Peran | Email | Kata sandi |
|---|---|---|
| Admin | `admin@sunan-giri.sch.id` | `Admin#2026` |
| Guru | `guru@sunan-giri.sch.id` | `Guru#2026` |
| Siswa | `siswa1@sunan-giri.sch.id` | `Siswa#2026` |

Siswa `siswa2` sampai `siswa6` memakai pola email yang sama.

> Seed hanya berjalan pada database kosong. Untuk mengulang, hapus volume `pgdata` (semua data hilang) atau buat database baru.

## Pengembangan lokal tanpa container aplikasi

Jalankan hanya database di Podman, lalu aplikasi dengan `npm run dev`:

```bash
podman compose up -d db
# Di .env, ganti host "db" menjadi "127.0.0.1" pada kedua URL database.
npm run db:migrate
npm run db:rls
npm run db:seed
npm run dev
```

Perintah penting:

```bash
npm run lint          # ESLint
npm run typecheck     # TypeScript
npm test              # Vitest
npm run test:e2e      # Playwright (perlu database + seed)
npm run build         # build produksi
npm run db:generate   # buat migrasi dari perubahan skema
npm run db:migrate    # terapkan migrasi
npm run db:rls        # terapkan kebijakan RLS
npm run db:seed       # data contoh
```

## Struktur proyek

```text
src/
├── app/
│   ├── (auth)/login
│   ├── (siswa)/dashboard, materi, kuis, tugas, presensi, jurnal, perkembangan
│   ├── (guru)/guru/kelas, penilaian, laporan
│   ├── (admin)/admin/pengguna, kelas, materi
│   └── api/auth, health, laporan, unduhan
├── components/          # shell, navigasi, komponen UI
├── features/            # logika per domain (learning, assessment, attendance, ...)
├── db/                  # skema Drizzle, koneksi, helper RLS
└── lib/                 # auth, sesi, validasi, util
drizzle/                 # migrasi SQL + rls.sql
deploy/                  # Caddy, Quadlet, init DB, backup
scripts/                 # seed dan penerapan RLS
tests/                   # unit Vitest + e2e Playwright
docs/                    # arsitektur, operasional, privasi, panduan guru
```

## Keamanan dan privasi

- Peran diperiksa di server pada setiap halaman dan server action; bukan hanya menyembunyikan tombol.
- Jawaban kuis dan XP dihitung di server. Kunci jawaban tidak pernah dikirim ke browser sebelum siswa mengirim jawaban.
- Jurnal dan tujuan pribadi memakai RLS PostgreSQL dengan `app.user_id` yang diatur di dalam transaksi (`withRlsContext`).
- Guru hanya melihat rekap progres, bukan isi jurnal siswa.
- Unggahan dibatasi 5 MB, ekstensi diizinkan, disimpan di luar folder publik, dan diunduh lewat route yang memeriksa kepemilikan.
- Kata sandi di-hash Better Auth; sesi disimpan di database.
- Halaman health check: `GET /api/health`.

Lihat `docs/privasi.md` untuk kewajiban persetujuan orang tua/wali menurut UU 27/2022 dan `docs/operasional.md` untuk prosedur produksi.

## Deployment

Ringkasan: build image, buat `podman secret`, jalankan migrasi, lalu aktifkan unit Quadlet `ruang-db`, `ruang-app`, `ruang-proxy`. Caddy menangani HTTPS otomatis untuk domain publik. Langkah lengkap ada di [`docs/operasional.md`](docs/operasional.md).

## Status terhadap roadmap

| Fase | Status |
|---|---|
| 0. Stabilisasi | Digantikan oleh aplikasi baru; perbaikan data per pengguna, merge aktivitas, dan penilaian server sudah melekat pada arsitektur baru. |
| 1. Fondasi | Selesai: Next.js, TypeScript, Tailwind, Podman Compose, CI, halaman utama. |
| 2. Data dan peran | Selesai: skema, migrasi, RLS jurnal/tujuan, Better Auth, pemeriksaan peran. |
| 3. Fitur program | Selesai: kelas, 10 pertemuan, presensi kode, kuis, tugas, rubrik (nilai + umpan balik). |
| 4. Laporan | Selesai: dashboard guru, nilai akhir, N-gain, ekspor CSV. PDF belum dibuat. |
| 5. Produksi | Kerangka selesai: Quadlet, Caddy, backup, health check. Uji pemulihan wajib dilakukan di server nyata. |
| 6. Serah terima | Sebagian: PWA manifest, aksesibilitas dasar, dokumentasi. Pelatihan pengelola dan audit WCAG penuh masih perlu dilakukan. |

## Catatan

- Arsip versi awal (HTML/CSS/JS statis) tersimpan terpisah pada branch `v1`.
- Google Sign-In hanya aktif bila `GOOGLE_CLIENT_ID` dan `GOOGLE_CLIENT_SECRET` diisi serta server memakai HTTPS dengan domain publik.
- PDF laporan, notifikasi email, dan QR presensi belum diimplementasikan; presensi memakai kode teks.
