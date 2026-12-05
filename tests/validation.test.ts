import { describe, expect, it } from "vitest";
import { isSafeRedirect } from "@/lib/session";
import {
  assignmentSchema,
  classSchema,
  createUserSchema,
  gradeSchema,
  journalSchema,
  quizSubmitSchema,
  submissionSchema,
} from "@/lib/validation";

describe("isSafeRedirect", () => {
  it("menerima path internal", () => {
    expect(isSafeRedirect("/dashboard")).toBe(true);
    expect(isSafeRedirect("/guru/kelas/1?tab=presensi")).toBe(true);
  });

  it("menolak redirect keluar dan protokol lain", () => {
    expect(isSafeRedirect("https://contoh.com")).toBe(false);
    expect(isSafeRedirect("//contoh.com")).toBe(false);
    expect(isSafeRedirect("/\\contoh.com")).toBe(false);
    expect(isSafeRedirect("javascript:alert(1)")).toBe(false);
    expect(isSafeRedirect(null)).toBe(false);
  });
});

describe("validasi akun", () => {
  it("menolak email tidak valid dan kata sandi pendek", () => {
    const result = createUserSchema.safeParse({
      name: "Siswa",
      email: "bukan-email",
      password: "123",
      role: "siswa",
    });
    expect(result.success).toBe(false);
  });

  it("menerima akun siswa yang valid", () => {
    const result = createUserSchema.safeParse({
      name: "Siswa Contoh",
      email: "siswa@sekolah.sch.id",
      password: "Tumbuh#2026",
      role: "siswa",
      nis: "26001",
    });
    expect(result.success).toBe(true);
  });
});

describe("validasi jurnal", () => {
  it("meminta refleksi minimal 20 karakter", () => {
    expect(journalSchema.safeParse({ body: "terlalu pendek" }).success).toBe(false);
    expect(
      journalSchema.safeParse({
        body: "Hari ini saya belajar membuat kuis interaktif dengan Quizizz.",
        mood: "semangat",
      }).success,
    ).toBe(true);
  });
});

describe("validasi kuis dan tugas", () => {
  it("menolak id kuis negatif", () => {
    expect(quizSubmitSchema.safeParse({ quizId: -1, answers: [] }).success).toBe(false);
  });

  it("membatasi nilai 0–100", () => {
    expect(gradeSchema.safeParse({ submissionId: 1, score: 101 }).success).toBe(false);
    expect(gradeSchema.safeParse({ submissionId: 1, score: 90 }).success).toBe(true);
  });

  it("menerima tautan karya yang valid", () => {
    expect(
      submissionSchema.safeParse({
        assignmentId: 1,
        link: "https://canva.com/design/demo",
        note: "Sudah selesai",
      }).success,
    ).toBe(true);
  });

  it("menolak tautan yang bukan URL", () => {
    expect(
      submissionSchema.safeParse({ assignmentId: 1, link: "bukan-url" }).success,
    ).toBe(false);
  });
});

describe("validasi kelas dan assignment", () => {
  it("menolak kode kelas dengan spasi", () => {
    expect(classSchema.safeParse({ name: "Kelas A", code: "KELAS A" }).success).toBe(false);
    expect(classSchema.safeParse({ name: "Kelas A", code: "KELAS-A" }).success).toBe(true);
  });

  it("menolak jenis tugas di luar daftar", () => {
    expect(
      assignmentSchema.safeParse({
        classId: 1,
        title: "Tugas",
        kind: "film",
        maxScore: 100,
      }).success,
    ).toBe(false);
  });
});
