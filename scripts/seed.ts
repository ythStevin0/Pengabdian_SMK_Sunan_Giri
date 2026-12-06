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
import { LEARNING_THEMES } from "../src/lib/learning-content";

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
  role: "siswa" | "admin";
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

const materialsSeed = LEARNING_THEMES.map((theme) => ({
  slug: theme.slug,
  title: theme.title,
  meetingNumber: theme.order,
  excerpt: theme.excerpt,
  content: theme.content,
}));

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
    .where(eq(user.email, "admin@ruangtumbuh.id"))
    .limit(1);

  if (existing.length > 0) {
    console.log("Data seed sudah ada. Lewati. Hapus volume database bila ingin mengulang.");
    return;
  }

  const adminId = await createAccount({
    name: "Administrator RuangTumbuh",
    email: "admin@ruangtumbuh.id",
    password: "Admin#2026",
    role: "admin",
  });

  const studentNames = [
    ["Aisyah Nur Fadilah", "siswa1@ruangtumbuh.id", "26001"],
    ["Bagas Pratama", "siswa2@ruangtumbuh.id", "26002"],
    ["Citra Maharani", "siswa3@ruangtumbuh.id", "26003"],
    ["Dimas Ardiansyah", "siswa4@ruangtumbuh.id", "26004"],
    ["Eka Putri Lestari", "siswa5@ruangtumbuh.id", "26005"],
    ["Farhan Maulana", "siswa6@ruangtumbuh.id", "26006"],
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
      name: "RuangTumbuh — Kelas Pengembangan Diri",
      code: "TUMBUH-2026",
      description:
        "Kelas pengembangan diri untuk mengenali potensi dan membangun kebiasaan baik, 10 pertemuan.",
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
    "Eksplorasi Platform Edukasi Digital",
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
        markedBy: adminId,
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
        createdBy: adminId,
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
        createdBy: adminId,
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
        createdBy: adminId,
      },
      {
        classId: classRow.id,
        meetingId: meetingRows[5].id,
        title: "Poster atau infografis belajar",
        description: "Buat poster/infografis di Canva dan kumpulkan tautannya.",
        kind: "poster",
        maxScore: 100,
        dueAt: new Date("2027-02-19T23:59:00+07:00"),
        createdBy: adminId,
      },
      {
        classId: classRow.id,
        meetingId: meetingRows[6].id,
        title: "Latihan terbimbing",
        description:
          "Kumpulkan lembar latihan Packet Tracer/W3Schools beserta tangkapan layar.",
        kind: "latihan",
        maxScore: 100,
        dueAt: new Date("2027-02-26T23:59:00+07:00"),
        createdBy: adminId,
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
        createdBy: adminId,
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
        createdBy: adminId,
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
      gradedBy: adminId,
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
      gradedBy: adminId,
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
  console.log("Admin : admin@ruangtumbuh.id / Admin#2026");
  console.log("Siswa : siswa1@ruangtumbuh.id / Siswa#2026 (siswa2–6 juga tersedia)");
  console.log(`Admin id: ${adminId}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
