# Arsitektur RuangTumbuh

## Gambaran

```mermaid
flowchart LR
    U[Browser siswa, guru, admin] -->|HTTPS| C[Caddy]
    C --> N[Next.js 16<br/>UI + Server Actions + Better Auth]
    N --> P[(PostgreSQL 18)]
    N --> V[[Volume unggahan]]
    P --> B[Backup di luar server]

    N -. OAuth opsional .-> G[Google]
```

- **Satu aplikasi** Next.js menangani UI, server action, route handler, dan autentikasi.
- **Caddy** satu-satunya layanan yang membuka port 80/443.
- **PostgreSQL** tidak dipublikasikan ke internet pada produksi.
- **Volume Podman** menyimpan data database dan unggahan.

## Alur autentikasi

1. Pengguna masuk lewat `authClient.signIn.email` (Better Auth) atau Google bila dikonfigurasi.
2. Better Auth menyimpan sesi di tabel `session` dan cookie HttpOnly.
3. Setiap halaman memanggil `getSessionUser()` yang membaca sesi dari cookie di server.
4. Layout per peran memanggil `requireRole([...])`. Server action juga memanggil `requireRole`; tidak ada aksi yang hanya mengandalkan UI.
5. Peran disimpan di kolom `user.role` dan tidak dapat diubah sendiri saat pendaftaran.

## Model data

| Domain | Tabel | Catatan |
|---|---|---|
| Auth | `user`, `session`, `account`, `verification` | Skema Better Auth |
| Profil | `profiles` | NIS, telepon, bio |
| Kelas | `classes`, `enrollments`, `meetings`, `attendance` | 10 pertemuan per kelas |
| Belajar | `materials`, `quizzes`, `questions`, `attempts` | Materi Markdown |
| Tugas | `assignments`, `submissions`, `rubric_scores` | Tautan/berkas + nilai |
| Pengembangan diri | `journals`, `goals`, `xp_events` | Jurnal & tujuan dengan RLS |

Relasi utama:

- `classes.teacherId → user.id`
- `enrollments(classId, studentId)` unik
- `meetings(classId, number)` unik
- `attendance(meetingId, studentId)` unik
- `submissions(assignmentId, studentId)` unik

## Penilaian

**Kuis** — `scoreAttempt()` menjumlahkan poin soal yang benar, lalu `nilai = poin benar / total poin × 100`. Kunci jawaban hanya diambil dari database di server.

**Nilai akhir**

```text
0,3 × rata-rata tes + 0,4 × rata-rata tugas + 0,2 × proyek + 0,1 × sikap
```

- Rata-rata tes = rata-rata pre-test dan post-test terbaru.
- Rata-rata tugas = semua tugas non-proyek yang sudah dinilai, dinormalisasi ke skala 100.
- Proyek = rata-rata nilai tugas berjenis `proyek`.
- Sikap = persentase kehadiran (`hadir / jumlah pertemuan × 100`).
- Komponen yang belum ada menghasilkan nilai akhir kosong, bukan nol.

**N-gain** = `(post − pre) / (100 − pre)`, kategori: tinggi ≥ 0,7; sedang ≥ 0,3; rendah > 0.

## XP dan level

| Aktivitas | XP |
|---|---|
| Menyelesaikan kuis pertama kali | maks. 20 (berdasarkan skor) |
| Mengumpulkan tugas pertama kali | 20 |
| Menulis jurnal | 10, maksimal 3 per hari |
| Presensi lewat kode | 10 |

`level = floor(sqrt(totalXp / 40)) + 1`. XP hanya diberikan untuk percobaan pertama kuis/tugas agar tidak dapat diulang untuk mencari poin.

## Row Level Security

Tabel `journals` dan `goals` mengaktifkan RLS dengan kebijakan:

```sql
USING (user_id = current_setting('app.user_id', true))
```

Karena koneksi memakai connection pool, identitas diatur **di dalam transaksi**:

```ts
await db.transaction(async (tx) => {
  await tx.execute(sql`select set_config('app.user_id', ${userId}, true)`);
  // kueri jurnal di sini
});
```

Migrasi dan seed memakai peran `postgres` (pemilik tabel) sehingga tidak terhalang. Aplikasi memakai `ruang_app` yang bukan pemilik tabel dan selalu tunduk RLS.

## Unggahan berkas

- Disimpan di `UPLOAD_DIR` (default `./uploads`, dipetakan ke volume `/app/uploads`).
- Nama file disimpan sebagai UUID + ekstensi; nama asli hanya untuk ditampilkan.
- Ekstensi diizinkan: PDF, gambar, dokumen Office, ZIP, TXT. Maksimal 5 MB.
- Unduhan lewat `/api/unduhan/[submissionId]` yang memeriksa pemilik kiriman, guru kelas, atau admin.

## Keputusan desain

| Keputusan | Alasan |
|---|---|
| Server action, bukan API terpisah | Lebih sedikit lapisan, validasi dan otorisasi dekat dengan form |
| Pesan flash lewat query string | Form tetap server component, tanpa state client yang rumit |
| Drizzle + SQL migrasi | Skema bertipe, migrasi dapat dibaca dan diaudit |
| RLS hanya pada data paling sensitif | Mengurangi risiko regresi pada tabel relasional; akses tetap diperiksa di server |
| Nilai + umpan balik sebelum rubrik per aspek | Cukup untuk modul; tabel `rubric_scores` sudah tersedia untuk pengembangan |
