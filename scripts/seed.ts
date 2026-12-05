import "dotenv/config";
import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { hashPassword } from "better-auth/crypto";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import {
  account,
  assignments,
  attempts,
  attendance,
  classes,
  enrollments,
  goals,
  journals,
  materials,
  meetings,
  profiles,
  questions,
  quizzes,
  submissions,
  user,
  xpEvents,
} from "../src/db/schema";

const connectionString =
  process.env.MIGRATION_DATABASE_URL ?? process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("Isi MIGRATION_DATABASE_URL di .env sebelum menjalankan seed.");
}

const pool = new Pool({ connectionString, max: 2 });
const db = drizzle(pool);

async function createAccount(input: {
  name: string;
  email: string;
  password: string;
  role: "siswa" | "guru" | "admin";
  nis?: string;
}) {
  const id = randomUUID();
  const passwordHash = await hashPassword(input.password);

  await db.transaction(async (tx) => {
    await tx.insert(user).values({
      id,
      name: input.name,
      email: input.email,
      emailVerified: true,
      role: input.role,
    });
    await tx.insert(account).values({
      id: randomUUID(),
      accountId: id,
      providerId: "credential",
      userId: id,
      password: passwordHash,
    });
    await tx.insert(profiles).values({ userId: id, nis: input.nis ?? null });
  });

  return id;
}

const materialsSeed = [
  {
    slug: "literasi-digital-media-pembelajaran",
    title: "Literasi Digital & Media Pembelajaran Digital",
    meetingNumber: 1,
    excerpt:
      "Memahami empat pilar literasi digital dan peran media pembelajaran di abad ke-21.",
    content: `## Tujuan
Setelah membaca materi ini, kamu dapat menjelaskan pengertian literasi digital, menyebutkan empat pilarnya, dan memberi contoh media pembelajaran digital.

## Apa itu literasi digital?
Literasi digital adalah kemampuan menggunakan, memahami, mengevaluasi, dan menciptakan informasi dengan teknologi digital secara bijak dan bertanggung jawab. Literasi digital bukan hanya soal bisa menekan tombol, tetapi juga soal berpikir kritis.

## Empat pilar literasi digital
1. **Keterampilan digital** — mengoperasikan perangkat, aplikasi, dan layanan daring.
2. **Budaya digital** — memahami nilai, norma, dan etika di ruang digital.
3. **Keamanan digital** — melindungi data pribadi dan akun.
4. **Etika digital** — menghormati karya orang lain dan berpikir sebelum membagikan sesuatu.

## Media pembelajaran digital
Media pembelajaran digital adalah alat bantu belajar yang memanfaatkan teknologi, misalnya video, kuis interaktif, simulasi, game edukasi, dan papan kolaborasi. Media yang baik membuat kamu **aktif**, bukan hanya menonton.

## Latihan
Tulis di jurnal: platform digital apa yang paling sering kamu pakai untuk belajar, dan mengapa platform itu membantu?

> Pertemuan berikutnya kita akan memetakan jenis-jenis website edukasi interaktif.`,
  },
  {
    slug: "mengenal-website-edukasi-interaktif",
    title: "Mengenal Website Edukasi Interaktif",
    meetingNumber: 2,
    excerpt:
      "Jenis, contoh, dan kriteria memilih website edukasi yang sesuai kebutuhan belajar.",
    content: `## Tujuan
Kamu dapat mengidentifikasi kategori website edukasi dan memilih platform yang sesuai dengan kebutuhan materi.

## Kategori website edukasi
| Kategori | Contoh | Kegunaan |
|---|---|---|
| Kuis gamifikasi | Quizizz, Kahoot! | Menguji pemahaman dengan cara menyenangkan |
| Game edukasi | Wordwall, LearningApps, Educaplay | Berlatih melalui permainan |
| Simulasi | PhET, GeoGebra | Mencoba konsep sains dan matematika |
| Konten belajar | Khan Academy, Rumah Belajar | Menonton penjelasan dan berlatih soal |
| Desain & kolaborasi | Canva, Padlet | Membuat karya visual dan diskusi |
| LMS | Google Classroom | Mengelola kelas dan tugas |
| Coding & jaringan | W3Schools, freeCodeCamp, Packet Tracer | Praktik kejuruan TKJ/RPL |

## Kriteria memilih platform
- Sesuai dengan **tujuan belajar**, bukan sekadar populer.
- Mudah digunakan dan tidak memerlukan perangkat mahal.
- Menyediakan **umpan balik** atas jawabanmu.
- Aman: tidak meminta data pribadi yang tidak perlu.
- Bisa diakses dengan koneksi internet sekolah.

## Tugas singkat
Pilih satu platform dari tabel. Jelaskan: apa fungsinya, kapan kamu akan memakainya, dan apa kekurangannya.

> Ingat: platform hanyalah alat. Gurumu tetap menjadi pendamping belajar.`,
  },
  {
    slug: "kuis-gamifikasi-quizizz-kahoot",
    title: "Kuis Gamifikasi: Quizizz & Kahoot!",
    meetingNumber: 3,
    excerpt:
      "Registrasi, mengikuti kuis, dan membuat kuis lima soal dengan Quizizz atau Kahoot!.",
    content: `## Tujuan
Kamu mampu mengoperasikan Quizizz/Kahoot!, mengikuti kuis, dan membuat kuis sederhana berisi lima soal.

## Langkah mengikuti kuis
1. Buka **quizizz.com** atau **kahoot.it**.
2. Masuk dengan akun Google sekolah.
3. Masukkan kode kuis yang dibagikan guru.
4. Baca soal dengan teliti, lalu pilih jawaban.
5. Catat skor dan soal yang masih salah.

## Langkah membuat kuis
1. Pilih **Create** atau **Buat**.
2. Tulis judul dan pilih mata pelajaran.
3. Tambahkan soal. Gunakan tipe pilihan ganda agar mudah dinilai.
4. Tandai jawaban yang benar dan atur waktu per soal.
5. Simpan, lalu bagikan kode kepada kelompok lain untuk diuji coba.

## Tips menulis soal yang baik
- Satu soal menguji satu ide.
- Hindari pilihan jawaban yang terlalu jelas salah.
- Gunakan bahasa yang singkat dan tidak menjebak.
- Pastikan kunci jawaban benar sebelum dibagikan.

## Produk pertemuan ini
Satu kuis berisi **minimal 5 soal** sesuai mata pelajaran pilihan. Kumpulkan tautannya melalui menu Tugas.

## Refleksi
Apa bagian tersulit saat membuat soal? Bagaimana kamu memastikannya tidak ambigu?`,
  },
  {
    slug: "game-edukasi-wordwall-learningapps",
    title: "Game Edukasi: Wordwall, LearningApps, Educaplay",
    meetingNumber: 4,
    excerpt:
      "Membuat satu game edukasi sederhana sesuai mata pelajaran dengan template yang tersedia.",
    content: `## Tujuan
Kamu mampu memilih template game edukasi dan membuat satu game yang relevan dengan materi pelajaran.

## Platform dan template populer
- **Wordwall** — quiz, match up, anagram, group sort, random wheel.
- **LearningApps** — pairing, crossword, millionaire, fill in the blanks.
- **Educaplay** — word search, riddle, dialogue, map quiz.

## Langkah membuat game
1. Pilih platform yang paling cocok dengan jenis materi.
2. Pilih template. Untuk istilah, gunakan *match up*; untuk urutan, gunakan *group sort*.
3. Isi pasangan kata, pertanyaan, atau kategori.
4. Atur tampilan dan tingkat kesulitan.
5. Uji coba sendiri sebelum membagikan tautan.

## Contoh ide
- Mencocokkan perangkat jaringan dengan fungsinya.
- Mengelompokkan perangkat input, proses, dan output.
- Mencari istilah HTML/CSS dalam word search.

## Produk pertemuan ini
Satu game edukasi yang bisa dimainkan minimal 3 menit. Kumpulkan tautan dan tuliskan aturan mainnya.

## Refleksi
Apakah game-mu membantu memahami materi atau hanya seru dimainkan? Jelaskan.`,
  },
  {
    slug: "simulasi-konten-phet-khan-academy",
    title: "Simulasi & Konten Belajar: PhET, Khan Academy, Rumah Belajar",
    meetingNumber: 5,
    excerpt:
      "Mengeksplorasi simulasi dan konten belajar, lalu menyusun laporan eksplorasi singkat.",
    content: `## Tujuan
Kamu mampu memanfaatkan simulasi dan konten pembelajaran digital untuk menjelaskan satu konsep pelajaran.

## Platform yang dieksplorasi
- **PhET** — https://phet.colorado.edu/id/ — simulasi fisika, kimia, biologi, matematika.
- **Khan Academy** — https://id.khanacademy.org/ — video dan latihan bertahap.
- **Rumah Belajar** — https://belajar.kemdikbud.go.id/ — konten sesuai kurikulum.
- **GeoGebra** — https://www.geogebra.org/ — geometri dan grafik interaktif.

## Cara mengeksplorasi
1. Pilih satu topik yang sedang dipelajari di sekolah.
2. Cari simulasi atau video yang relevan.
3. Ubah satu variabel pada simulasi dan amati perubahannya.
4. Catat kesimpulan dengan bahasamu sendiri.
5. Cantumkan sumber tautan.

## Format laporan eksplorasi
- Judul dan topik
- Platform dan tautan
- Variabel yang dicoba
- Hasil pengamatan
- Kesimpulan dan manfaat untuk belajarmu

## Produk pertemuan ini
Laporan eksplorasi 1 halaman. Fokus pada **apa yang kamu pelajari**, bukan sekadar daftar tautan.`,
  },
  {
    slug: "desain-media-canva-padlet",
    title: "Desain Media & Kolaborasi: Canva & Padlet",
    meetingNumber: 6,
    excerpt:
      "Membuat poster atau infografis belajar dan berkolaborasi di papan Padlet.",
    content: `## Tujuan
Kamu mampu membuat media visual sederhana dan berkolaborasi secara daring dengan rapi.

## Prinsip desain yang baik
- **Satu pesan utama** per poster.
- Hierarki jelas: judul besar, isi ringkas, sumber kecil.
- Kontras warna cukup agar mudah dibaca.
- Gunakan maksimal 2–3 jenis huruf.
- Selalu cantumkan sumber gambar.

## Langkah membuat poster di Canva
1. Masuk ke https://www.canva.com/ dan pilih ukuran poster atau infografis.
2. Pilih template, lalu ganti teks dan warna sesuai tema.
3. Gunakan elemen sederhana; jangan penuhi seluruh ruang.
4. Periksa ejaan dan keterbacaan dari jarak baca.
5. Unduh sebagai PNG/PDF atau bagikan tautan.

## Padlet untuk kolaborasi
Padlet adalah papan daring untuk menempel catatan, tautan, dan gambar. Aturan kelas:
- Tulis nama sebelum berkomentar.
- Beri komentar yang membangun, bukan mengejek.
- Jangan mengunggah data pribadi atau foto orang lain tanpa izin.

## Produk pertemuan ini
Satu poster/infografis tentang materi pelajaran, plus satu kontribusi di Padlet kelas.`,
  },
  {
    slug: "platform-tkj-packet-tracer-w3schools",
    title: "Website Edukasi Khusus TKJ: Packet Tracer, W3Schools, freeCodeCamp",
    meetingNumber: 7,
    excerpt:
      "Praktik platform kejuruan untuk simulasi jaringan dan dasar pemrograman web.",
    content: `## Tujuan
Kamu mampu menggunakan platform yang relevan dengan program TKJ untuk latihan terbimbing.

## Cisco Packet Tracer
- Simulasi jaringan: menghubungkan PC, switch, dan router.
- Latihan hari ini: buat topologi dua PC + satu switch, beri alamat IP satu subnet, lalu uji **ping**.
- Catat langkah dan hasil ping pada lembar latihan.

## W3Schools
- https://www.w3schools.com/
- Coba editor **Try it Yourself**.
- Latihan: buat halaman HTML sederhana dengan judul, paragraf, dan satu gambar.
- Pelajari arti tag HTML: h1, p, a, dan img.

## freeCodeCamp
- https://www.freecodecamp.org/
- Buat akun, lalu buka kurikulum *Responsive Web Design*.
- Selesaikan satu pelajaran pertama dan catat apa yang dipelajari.

## Etika praktik
- Gunakan perangkat dan akun sendiri.
- Jangan mengubah konfigurasi jaringan sekolah tanpa izin.
- Simpan tangkapan layar sebagai bukti latihan.

## Produk pertemuan ini
Lembar latihan berisi topologi, langkah, hasil ping, dan satu tangkapan layar.`,
  },
  {
    slug: "etika-digital-keamanan-berinternet",
    title: "Etika Digital & Keamanan Berinternet",
    meetingNumber: 8,
    excerpt:
      "Menjaga jejak digital, melindungi data pribadi, dan berpikir kritis terhadap konten.",
    content: `## Tujuan
Kamu mampu menerapkan etika digital dan menjaga keamanan data pribadi saat menggunakan layanan daring.

## Jejak digital
Setiap unggahan, komentar, dan pencarian meninggalkan jejak. Jejak digital bisa bertahan lama dan dilihat orang lain, termasuk calon sekolah atau pemberi kerja. **Berpikir sebelum mengunggah.**

## Data pribadi
Data pribadi meliputi nama lengkap, alamat, nomor telepon, foto, dan riwayat kesehatan. UU Perlindungan Data Pribadi mengatur pemrosesan data, termasuk data anak, sehingga diperlukan persetujuan orang tua/wali.

### Kebiasaan aman
- Gunakan kata sandi kuat dan berbeda untuk akun penting.
- Aktifkan verifikasi dua langkah bila tersedia.
- Jangan bagikan kode OTP kepada siapa pun.
- Periksa alamat situs sebelum mengisi data.
- Keluar dari akun di komputer bersama.

## Hoaks dan berpikir kritis
1. Periksa sumber: siapa yang menerbitkan?
2. Cari tanggal dan bukti pendukung.
3. Bandingkan dengan sumber lain yang kredibel.
4. Tunda membagikan bila belum yakin.

## Studi kasus
Seorang siswa membagikan foto temannya yang sedang sakit ke grup kelas tanpa izin. Diskusikan: hak siapa yang dilanggar, apa dampaknya, dan apa yang seharusnya dilakukan.

## Produk pertemuan ini
Lembar kasus berisi analisis dan komitmen penggunaan internet sehat.`,
  },
  {
    slug: "proyek-kelompok-produk-pembelajaran",
    title: "Proyek Kelompok: Produk Pembelajaran Digital",
    meetingNumber: 9,
    excerpt:
      "Merancang produk pembelajaran digital secara kolaboratif dan menyiapkan presentasi.",
    content: `## Tujuan
Kamu mampu merancang dan menghasilkan satu produk pembelajaran digital bersama kelompok.

## Alur kerja kelompok
1. Bentuk kelompok 4–5 orang dan tentukan ketua.
2. Pilih topik dari mata pelajaran yang sedang dipelajari.
3. Pilih platform: kuis, game, poster, atau simulasi.
4. Isi lembar rancangan: tujuan, pengguna, fitur, pembagian tugas.
5. Buat produk, lalu uji coba kepada kelompok lain.
6. Perbaiki berdasarkan masukan.
7. Siapkan presentasi 5 menit.

## Pembagian tugas yang sehat
- Penanggung jawab konten
- Penanggung jawab desain
- Penanggung jawab teknis/platform
- Penanggung jawab presentasi
- Semua anggota wajib berkontribusi dan memahami produk.

## Rubrik penilaian
| Aspek | Bobot |
|---|---|
| Kesesuaian dengan tujuan belajar | 25% |
| Kreativitas dan interaktivitas | 20% |
| Penguasaan teknis | 20% |
| Kerja sama kelompok | 15% |
| Presentasi | 20% |

## Produk pertemuan ini
Satu produk kelompok dan tautannya. Pastikan dapat dibuka oleh guru.`,
  },
  {
    slug: "presentasi-posttest-refleksi",
    title: "Presentasi, Post-test, Refleksi & Penutupan",
    meetingNumber: 10,
    excerpt:
      "Mempresentasikan karya, mengerjakan post-test, dan merefleksikan seluruh perjalanan belajar.",
    content: `## Tujuan
Kamu mampu mempresentasikan produk kelompok, mengerjakan post-test, dan merefleksikan perkembangan belajar.

## Susunan presentasi (5 menit)
1. Nama kelompok dan anggota — 30 detik.
2. Topik dan tujuan produk — 1 menit.
3. Demo produk — 2 menit.
4. Manfaat dan kendala — 1 menit.
5. Penutup dan tanya jawab — 30 detik.

## Tips presentasi
- Bicara jelas dan tidak terburu-buru.
- Tunjukkan produk langsung, bukan hanya slide.
- Semua anggota mendapat bagian berbicara.
- Terima kritik sebagai masukan, bukan serangan.

## Post-test
Kerjakan post-test di menu **Kuis & Tes**. Nilainya dibandingkan dengan pre-test untuk melihat kenaikan pemahaman (N-gain).

## Refleksi akhir
Tulis jurnal dengan tiga pertanyaan:
1. Hal terpenting apa yang kamu pelajari selama 10 pertemuan?
2. Platform mana yang paling membantu, dan mengapa?
3. Apa satu kebiasaan digital yang akan kamu pertahankan?

## Penutup
Terima kasih sudah bertumbuh bersama. Terus gunakan teknologi untuk belajar, berkarya, dan membantu orang lain.`,
  },
];

const pretestQuestions = [
  ["Yang dimaksud literasi digital adalah …", ["Kemampuan membeli perangkat digital", "Kemampuan menggunakan, memahami, dan mengevaluasi teknologi digital secara bijak", "Kemampuan memperbaiki komputer", "Kemampuan bermain game"], 1],
  ["Website edukasi interaktif adalah situs yang …", ["Hanya menampilkan iklan", "Menyediakan konten belajar yang melibatkan pengguna secara aktif", "Hanya bisa dibuka di ponsel", "Khusus untuk guru"], 1],
  ["Platform berikut yang digunakan untuk membuat kuis gamifikasi adalah …", ["Quizizz", "W3Schools", "PhET", "Padlet"], 0],
  ["PhET cocok digunakan untuk …", ["Membuat poster", "Simulasi sains", "Mengelola kelas", "Belajar coding"], 1],
  ["Salah satu manfaat media pembelajaran digital adalah …", ["Membuat siswa pasif", "Meningkatkan keterlibatan dan minat belajar", "Menggantikan seluruh peran guru", "Menghilangkan kebutuhan membaca"], 1],
  ["Sikap yang tepat terhadap data pribadi saat mendaftar akun daring adalah …", ["Membagikan kata sandi ke teman", "Menggunakan kata sandi kuat dan tidak membagikannya", "Mengisi data orang lain", "Mengabaikan keamanan akun"], 1],
  ["Contoh pelanggaran etika digital adalah …", ["Menyebutkan sumber saat mengutip", "Menyalin karya orang lain dan mengakuinya sebagai milik sendiri", "Meminta izin sebelum berbagi foto", "Menggunakan bahasa sopan"], 1],
  ["Platform untuk belajar pemrograman web adalah …", ["W3Schools", "Wordwall", "GeoGebra", "Mentimeter"], 0],
  ["Cara memilih website edukasi yang tepat adalah …", ["Memilih yang paling banyak iklannya", "Menyesuaikan dengan kebutuhan materi dan kemudahan penggunaan", "Memilih yang paling mahal", "Memilih yang paling sulit"], 1],
  ["Manfaat membuat kuis sendiri melalui website edukasi adalah …", ["Meningkatkan pemahaman materi dan kreativitas", "Menghabiskan waktu", "Mengurangi pemahaman", "Membuat belajar membosankan"], 0],
] as const;

const quiz3Questions = [
  ["Platform yang digunakan untuk membuat kuis gamifikasi adalah …", ["Quizizz", "Padlet", "PhET", "Canva"], 0],
  ["Fitur utama Quizizz adalah …", ["Simulasi sains", "Kuis interaktif", "Desain poster", "Papan kolaborasi"], 1],
  ["Kahoot! biasanya dimainkan secara …", ["Sendiri tanpa internet", "Bersama dengan kode permainan", "Hanya oleh guru", "Offline di kertas"], 1],
  ["Langkah pertama membuat kuis di Quizizz adalah …", ["Registrasi atau masuk akun", "Menghapus akun", "Mematikan internet", "Mengunduh game"], 0],
  ["Manfaat membuat kuis sendiri adalah …", ["Meningkatkan pemahaman dan kreativitas", "Menghabiskan waktu", "Mengurangi pemahaman", "Membuat siswa pasif"], 0],
] as const;

async function main() {
  const existing = await db
    .select({ id: user.id })
    .from(user)
    .where(eq(user.email, "admin@sunan-giri.sch.id"))
    .limit(1);

  if (existing.length > 0) {
    console.log("Data seed sudah ada. Lewati. Hapus volume database bila ingin mengulang.");
    return;
  }

  const adminId = await createAccount({
    name: "Administrator RuangTumbuh",
    email: "admin@sunan-giri.sch.id",
    password: "Admin#2026",
    role: "admin",
  });

  const teacherId = await createAccount({
    name: "Bu Rina Puspita",
    email: "guru@sunan-giri.sch.id",
    password: "Guru#2026",
    role: "guru",
  });

  const studentNames = [
    ["Aisyah Nur Fadilah", "siswa1@sunan-giri.sch.id", "26001"],
    ["Bagas Pratama", "siswa2@sunan-giri.sch.id", "26002"],
    ["Citra Maharani", "siswa3@sunan-giri.sch.id", "26003"],
    ["Dimas Ardiansyah", "siswa4@sunan-giri.sch.id", "26004"],
    ["Eka Putri Lestari", "siswa5@sunan-giri.sch.id", "26005"],
    ["Farhan Maulana", "siswa6@sunan-giri.sch.id", "26006"],
  ] as const;

  const studentIds: string[] = [];
  for (const [name, email, nis] of studentNames) {
    studentIds.push(
      await createAccount({
        name,
        email,
        password: "Siswa#2026",
        role: "siswa",
        nis,
      }),
    );
  }

  const [classRow] = await db
    .insert(classes)
    .values({
      name: "TKJ X — Literasi Digital 2026/2027",
      code: "TKJ-X-2026",
      description:
        "Kelas pelatihan website edukasi interaktif untuk siswa TKJ, 10 pertemuan.",
      teacherId,
      academicYear: "2026/2027",
    })
    .returning({ id: classes.id });

  await db.insert(enrollments).values(
    studentIds.map((studentId) => ({ classId: classRow.id, studentId })),
  );

  const schedule = [
    "2027-01-08T08:00:00+07:00",
    "2027-01-15T08:00:00+07:00",
    "2027-01-22T08:00:00+07:00",
    "2027-01-29T08:00:00+07:00",
    "2027-02-05T08:00:00+07:00",
    "2027-02-12T08:00:00+07:00",
    "2027-02-19T08:00:00+07:00",
    "2027-02-26T08:00:00+07:00",
    "2027-03-05T08:00:00+07:00",
    "2027-03-12T08:00:00+07:00",
  ];

  const meetingTitles = [
    "Literasi Digital & Media Pembelajaran",
    "Mengenal Website Edukasi Interaktif",
    "Kuis Gamifikasi: Quizizz & Kahoot!",
    "Game Edukasi: Wordwall, LearningApps, Educaplay",
    "Simulasi & Konten Belajar",
    "Desain Media & Kolaborasi",
    "Website Edukasi Khusus TKJ",
    "Etika Digital & Keamanan Berinternet",
    "Proyek Kelompok",
    "Presentasi, Post-test & Refleksi",
  ];

  const meetingRows = await db
    .insert(meetings)
    .values(
      meetingTitles.map((title, index) => ({
        classId: classRow.id,
        number: index + 1,
        title,
        topic: title,
        scheduledAt: new Date(schedule[index]),
        attendanceCode: index === 2 ? "TUMBUH" : `KODE${index + 1}0`,
        codeActive: index === 2,
      })),
    )
    .returning({ id: meetings.id, number: meetings.number });

  const attendanceValues: (typeof attendance.$inferInsert)[] = [];
  for (const meeting of meetingRows.slice(0, 2)) {
    studentIds.forEach((studentId, index) => {
      const status =
        meeting.number === 2 && index === 2
          ? "izin"
          : meeting.number === 2 && index === 3
            ? "alfa"
            : "hadir";
      attendanceValues.push({
        meetingId: meeting.id,
        studentId,
        status,
        markedBy: teacherId,
        markedAt: new Date(schedule[meeting.number - 1]),
      });
    });
  }
  await db.insert(attendance).values(attendanceValues);

  await db.insert(materials).values(
    materialsSeed.map((material) => ({
      ...material,
      published: true,
    })),
  );

  const insertQuiz = async (input: {
    title: string;
    description: string;
    kind: "pretest" | "posttest" | "kuis";
    meetingNumber?: number;
    items: readonly (readonly [string, readonly string[], number])[];
  }) => {
    const [row] = await db
      .insert(quizzes)
      .values({
        title: input.title,
        description: input.description,
        kind: input.kind,
        meetingNumber: input.meetingNumber ?? null,
        passingScore: 70,
        published: true,
      })
      .returning({ id: quizzes.id });

    await db.insert(questions).values(
      input.items.map(([prompt, options, correctIndex], index) => ({
        quizId: row.id,
        prompt,
        options: [...options],
        correctIndex,
        points: 1,
        position: index,
      })),
    );

    return row.id;
  };

  const pretestId = await insertQuiz({
    title: "Pre-test Literasi Digital",
    description: "Tes awal sebelum mengikuti 10 pertemuan. Kerjakan dengan jujur.",
    kind: "pretest",
    items: pretestQuestions,
  });

  await insertQuiz({
    title: "Post-test Literasi Digital",
    description: "Tes akhir untuk mengukur kenaikan pemahaman setelah pelatihan.",
    kind: "posttest",
    items: pretestQuestions,
  });

  const quiz3Id = await insertQuiz({
    title: "Kuis Pertemuan 3 — Quizizz & Kahoot!",
    description: "Uji pemahaman tentang kuis gamifikasi dan cara membuat soal yang baik.",
    kind: "kuis",
    meetingNumber: 3,
    items: quiz3Questions,
  });

  await db.insert(attempts).values(
    studentIds.map((studentId, index) => ({
      quizId: pretestId,
      studentId,
      answers: pretestQuestions.map(([, , correct]) => correct),
      score: 50 + index * 6,
      correctCount: Math.round((50 + index * 6) / 10),
    })),
  );

  await db.insert(attempts).values({
    quizId: quiz3Id,
    studentId: studentIds[0],
    answers: quiz3Questions.map(([, , correct]) => correct),
    score: 100,
    correctCount: quiz3Questions.length,
  });

  const assignmentRows = await db
    .insert(assignments)
    .values([
      {
        classId: classRow.id,
        meetingId: meetingRows[2].id,
        title: "Kuis 5 soal",
        description:
          "Buat kuis berisi minimal 5 soal di Quizizz atau Kahoot!, lalu kumpulkan tautannya.",
        kind: "kuis",
        maxScore: 100,
        dueAt: new Date("2027-01-29T23:59:00+07:00"),
        createdBy: teacherId,
      },
      {
        classId: classRow.id,
        meetingId: meetingRows[3].id,
        title: "Game edukasi sederhana",
        description:
          "Buat satu game edukasi di Wordwall, LearningApps, atau Educaplay. Tuliskan aturan mainnya.",
        kind: "game",
        maxScore: 100,
        dueAt: new Date("2027-02-05T23:59:00+07:00"),
        createdBy: teacherId,
      },
      {
        classId: classRow.id,
        meetingId: meetingRows[4].id,
        title: "Laporan eksplorasi simulasi",
        description:
          "Eksplorasi satu simulasi PhET atau konten Khan Academy, lalu tulis laporan singkat.",
        kind: "laporan",
        maxScore: 100,
        dueAt: new Date("2027-02-12T23:59:00+07:00"),
        createdBy: teacherId,
      },
      {
        classId: classRow.id,
        meetingId: meetingRows[5].id,
        title: "Poster atau infografis belajar",
        description: "Buat poster/infografis di Canva dan kumpulkan tautannya.",
        kind: "poster",
        maxScore: 100,
        dueAt: new Date("2027-02-19T23:59:00+07:00"),
        createdBy: teacherId,
      },
      {
        classId: classRow.id,
        meetingId: meetingRows[6].id,
        title: "Latihan terbimbing TKJ",
        description:
          "Kumpulkan lembar latihan Packet Tracer/W3Schools beserta tangkapan layar.",
        kind: "latihan",
        maxScore: 100,
        dueAt: new Date("2027-02-26T23:59:00+07:00"),
        createdBy: teacherId,
      },
      {
        classId: classRow.id,
        meetingId: meetingRows[7].id,
        title: "Lembar kasus etika digital",
        description:
          "Analisis studi kasus pelanggaran etika digital dan tuliskan komitmen penggunaan internet sehat.",
        kind: "tugas",
        maxScore: 100,
        dueAt: new Date("2027-03-05T23:59:00+07:00"),
        createdBy: teacherId,
      },
      {
        classId: classRow.id,
        meetingId: meetingRows[8].id,
        title: "Proyek kelompok: produk pembelajaran digital",
        description:
          "Rancang dan buat produk pembelajaran digital bersama kelompok, lalu siapkan presentasi.",
        kind: "proyek",
        maxScore: 100,
        dueAt: new Date("2027-03-12T23:59:00+07:00"),
        createdBy: teacherId,
      },
    ])
    .returning({ id: assignments.id });

  await db.insert(submissions).values([
    {
      assignmentId: assignmentRows[0].id,
      studentId: studentIds[0],
      link: "https://quizizz.com/join?gc=demo-aisyah",
      content:
        "Kuis 5 soal tentang literasi digital: pengertian, pilar, contoh media, etika, dan keamanan akun.",
      note: "Sudah diuji coba bersama kelompok 2.",
      score: 88,
      feedback:
        "Soal sudah relevan dan bahasa jelas. Tambahkan pembahasan singkat pada tiap soal agar lebih mendidik.",
      gradedBy: teacherId,
      gradedAt: new Date("2027-01-30T10:00:00+07:00"),
    },
    {
      assignmentId: assignmentRows[1].id,
      studentId: studentIds[0],
      link: "https://wordwall.net/resource/demo-aisyah",
      content:
        "Game match-up mencocokkan perangkat jaringan dengan fungsinya. Terdiri dari 8 pasangan.",
      note: "Menunggu penilaian.",
    },
    {
      assignmentId: assignmentRows[0].id,
      studentId: studentIds[1],
      link: "https://kahoot.com/demo-bagas",
      content: "Kuis 5 soal tentang perangkat input dan output.",
      score: 75,
      feedback: "Konten baik, tetapi dua soal masih terlalu mudah ditebak.",
      gradedBy: teacherId,
      gradedAt: new Date("2027-01-30T10:10:00+07:00"),
    },
  ]);

  await db.insert(journals).values([
    {
      userId: studentIds[0],
      mood: "semangat",
      body:
        "Hari ini saya belajar membuat kuis di Quizizz. Bagian tersulit adalah menulis pengecoh yang tidak terlalu jelas salah. Saya ingin mencoba membuat kuis untuk materi jaringan minggu depan.",
    },
    {
      userId: studentIds[0],
      mood: "senang",
      body:
        "Saya mencoba Wordwall dan ternyata template match-up cocok untuk istilah jaringan. Saya belajar bahwa game edukasi harus punya tujuan belajar yang jelas, bukan hanya seru.",
    },
  ]);

  await db.insert(goals).values([
    {
      userId: studentIds[0],
      title: "Menyelesaikan semua tugas pertemuan 3–9",
      description: "Mengumpulkan tepat waktu dan meminta umpan balik guru.",
      status: "aktif",
      dueDate: new Date("2027-03-12T23:59:00+07:00"),
    },
    {
      userId: studentIds[0],
      title: "Membuat satu kuis untuk mata pelajaran produktif",
      description: "Minimal 10 soal dan diuji coba ke teman sekelas.",
      status: "selesai",
      dueDate: new Date("2027-01-30T23:59:00+07:00"),
    },
  ]);

  await db.insert(xpEvents).values([
    {
      userId: studentIds[0],
      amount: 10,
      reason: "Hadir pada Literasi Digital & Media Pembelajaran",
      source: "presensi",
    },
    {
      userId: studentIds[0],
      amount: 10,
      reason: "Hadir pada Mengenal Website Edukasi Interaktif",
      source: "presensi",
    },
    {
      userId: studentIds[0],
      amount: 16,
      reason: "Menyelesaikan Pre-test Literasi Digital",
      source: "kuis",
    },
    {
      userId: studentIds[0],
      amount: 20,
      reason: "Menyelesaikan Kuis Pertemuan 3 — Quizizz & Kahoot!",
      source: "kuis",
    },
    {
      userId: studentIds[0],
      amount: 20,
      reason: "Mengumpulkan Game edukasi sederhana",
      source: "tugas",
    },
    {
      userId: studentIds[0],
      amount: 10,
      reason: "Menulis jurnal refleksi",
      source: "jurnal",
    },
    {
      userId: studentIds[0],
      amount: 10,
      reason: "Menulis jurnal refleksi",
      source: "jurnal",
    },
  ]);

  console.log("Seed selesai.");
  console.log("Admin : admin@sunan-giri.sch.id / Admin#2026");
  console.log("Guru  : guru@sunan-giri.sch.id / Guru#2026");
  console.log("Siswa : siswa1@sunan-giri.sch.id / Siswa#2026 (siswa2–6 juga tersedia)");
  console.log(`Admin id: ${adminId}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
