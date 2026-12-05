# Privasi dan Perlindungan Data

Aplikasi memproses data pribadi siswa. Pengelola wajib mematuhi UU 27/2022 tentang Perlindungan Data Pribadi, khususnya ketentuan yang mewajibkan persetujuan orang tua atau wali untuk pemrosesan data pribadi anak. Dokumen ini bukan nasihat hukum; konfirmasikan detailnya kepada pihak yang memahami hukum dan sekolah.

## Data yang dikumpulkan

| Data | Tujuan | Dasar |
|---|---|---|
| Nama, email, peran | Akun dan komunikasi | Persetujuan sekolah/wali |
| NIS, kelas | Identifikasi dan rekap | Kepentingan pendidikan |
| Kehadiran | Penilaian sikap dan laporan program | Kepentingan pendidikan |
| Nilai kuis dan tugas | Evaluasi pembelajaran | Kepentingan pendidikan |
| Jurnal refleksi | Pengembangan diri | Persetujuan; hanya pemilik yang dapat membaca |
| Tautan/berkas tugas | Penilaian karya | Kepentingan pendidikan |
| XP dan aktivitas | Umpan balik gamifikasi | Kepentingan pendidikan |

Data yang **tidak** dikumpulkan: lokasi presisi, kontak pribadi di luar keperluan, isi pesan pribadi, dan data biometrik.

## Prinsip

1. **Minimalisasi** — hanya data yang diperlukan untuk pelatihan.
2. **Tujuan terbatas** — data tidak dipakai untuk iklan atau pihak ketiga.
3. **Transparansi** — siswa dan wali diberi tahu data yang dicatat dan alasannya.
4. **Keamanan** — akses berbasis peran, RLS, kata sandi di-hash, HTTPS, backup terenkripsi.
5. **Hak subjek data** — akses, koreksi, dan penghapusan akun difasilitasi admin sekolah.

## Jurnal

Jurnal adalah ruang refleksi pribadi. Kebijakan RLS memastikan hanya pemilik yang dapat membaca dan menulis. Guru hanya melihat jumlah dan tanggal melalui statistik progres. Fitur yang membaca isi jurnal untuk penilaian tidak disediakan.

## Persetujuan orang tua/wali

Sebelum akun siswa dibuat:

- [ ] Sekolah mengirim pemberitahuan tertulis tentang aplikasi, data yang dicatat, dan tujuan.
- [ ] Formulir persetujuan orang tua/wali dikumpulkan dan diarsipkan sekolah.
- [ ] Siswa dan wali diberi tahu cara meminta koreksi atau penghapusan.
- [ ] Kontak penanggung jawab data sekolah diumumkan.

## Retensi dan penghapusan

- Data pelatihan disimpan selama diperlukan untuk pelaporan program dan arsip sekolah.
- Setelah periode retensi, admin menghapus akun. Penghapusan akun menghapus profil, kehadiran, jurnal, tujuan, XP, kiriman tugas, dan berkas terkait melalui `ON DELETE CASCADE`.
- Backup lama dapat memuat data yang sudah dihapus sampai masa retensi backup (14 hari secara default) berakhir.
- Prosedur penghapusan harus dicatat: tanggal, nama, alasan, dan pelaksana.

## Insiden

Bila terjadi kebocoran data:

1. Nonaktifkan akses yang terdampak.
2. Simpan log dan bukti.
3. Beri tahu penanggung jawab sekolah dan pihak terkait sesuai kebijakan sekolah.
4. Perbaiki akar masalah dan dokumentasikan.

## Hak akses admin

Admin dapat membuat, mengubah peran, dan menghapus akun. Tindakan tersebut dicatat secara operasional melalui log server. Untuk audit yang lebih kuat, tambahkan tabel audit log sebelum digunakan pada skala lebih besar.
