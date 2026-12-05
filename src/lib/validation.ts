import { z } from "zod";
import { MEETING_COUNT } from "@/lib/constants";

export const loginSchema = z.object({
  email: z.string().email("Format email tidak valid"),
  password: z.string().min(8, "Kata sandi minimal 8 karakter"),
});

export const createUserSchema = z.object({
  name: z.string().min(2, "Nama minimal 2 karakter").max(120),
  email: z.string().email("Format email tidak valid"),
  password: z.string().min(8, "Kata sandi minimal 8 karakter").max(128),
  role: z.enum(["siswa", "guru", "admin"]),
  nis: z.string().max(30).optional().or(z.literal("")),
  classId: z.coerce.number().int().positive().optional(),
});

export const journalSchema = z.object({
  body: z
    .string()
    .min(20, "Tuliskan refleksi minimal 20 karakter")
    .max(5000, "Refleksi maksimal 5000 karakter"),
  mood: z.enum(["senang", "biasa", "sedih", "semangat"]).optional(),
});

export const goalSchema = z.object({
  title: z.string().min(3, "Judul tujuan minimal 3 karakter").max(160),
  description: z.string().max(1000).optional().or(z.literal("")),
  dueDate: z.string().optional().or(z.literal("")),
});

export const quizSubmitSchema = z.object({
  quizId: z.coerce.number().int().positive(),
  answers: z.array(z.coerce.number().int().min(0)).max(100),
});

export const classSchema = z.object({
  name: z.string().min(3, "Nama kelas minimal 3 karakter").max(120),
  code: z
    .string()
    .min(3, "Kode kelas minimal 3 karakter")
    .max(30)
    .regex(/^[A-Za-z0-9-]+$/, "Kode hanya boleh huruf, angka, dan tanda hubung"),
  description: z.string().max(500).optional().or(z.literal("")),
});

export const meetingSchema = z.object({
  classId: z.coerce.number().int().positive(),
  number: z.coerce.number().int().min(1).max(MEETING_COUNT),
  title: z.string().min(3, "Judul pertemuan minimal 3 karakter").max(160),
  topic: z.string().max(500).optional().or(z.literal("")),
  scheduledAt: z.string().optional().or(z.literal("")),
});

export const attendanceSchema = z.object({
  meetingId: z.coerce.number().int().positive(),
  studentId: z.string().min(1),
  status: z.enum(["hadir", "izin", "sakit", "alfa"]),
  note: z.string().max(300).optional().or(z.literal("")),
});

export const attendanceCodeSchema = z.object({
  meetingId: z.coerce.number().int().positive(),
  code: z
    .string()
    .trim()
    .min(4, "Kode kehadiran minimal 4 karakter")
    .max(12, "Kode kehadiran maksimal 12 karakter")
    .toUpperCase(),
});

export const assignmentSchema = z.object({
  classId: z.coerce.number().int().positive(),
  meetingId: z.coerce.number().int().positive().optional(),
  title: z.string().min(3, "Judul tugas minimal 3 karakter").max(160),
  description: z.string().max(2000).optional().or(z.literal("")),
  kind: z.enum(["tugas", "proyek", "kuis", "game", "poster", "laporan", "latihan"]),
  maxScore: z.coerce.number().int().min(1).max(100),
  dueAt: z.string().optional().or(z.literal("")),
});

export const submissionSchema = z.object({
  assignmentId: z.coerce.number().int().positive(),
  link: z.string().url("Tautan harus berupa URL lengkap").max(500).optional().or(z.literal("")),
  content: z.string().max(5000).optional().or(z.literal("")),
  note: z.string().max(500).optional().or(z.literal("")),
});

export const gradeSchema = z.object({
  submissionId: z.coerce.number().int().positive(),
  score: z.coerce.number().int().min(0).max(100),
  feedback: z.string().max(1000).optional().or(z.literal("")),
});

export const materialSchema = z.object({
  slug: z
    .string()
    .min(3)
    .max(120)
    .regex(/^[a-z0-9-]+$/, "Slug hanya huruf kecil, angka, dan tanda hubung"),
  title: z.string().min(3).max(160),
  excerpt: z.string().max(300).optional().or(z.literal("")),
  content: z.string().min(20, "Materi minimal 20 karakter"),
  meetingNumber: z.coerce.number().int().min(1).max(MEETING_COUNT).optional(),
  published: z.coerce.boolean().optional(),
});

export type CreateUserInput = z.infer<typeof createUserSchema>;
