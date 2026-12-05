"use server";

import { randomUUID } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/db";
import {
  assignments,
  classes,
  enrollments,
  submissions,
  xpEvents,
} from "@/db/schema";
import { requireRole } from "@/lib/session";
import { gradeSchema, submissionSchema } from "@/lib/validation";

function back(path: string, tone: "ok" | "error", message: string): never {
  redirect(`${path}?${tone}=${encodeURIComponent(message)}`);
}

const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
const ALLOWED_EXTENSIONS = new Set([
  ".pdf",
  ".png",
  ".jpg",
  ".jpeg",
  ".webp",
  ".doc",
  ".docx",
  ".ppt",
  ".pptx",
  ".xls",
  ".xlsx",
  ".zip",
  ".txt",
]);

function getUploadDir() {
  return process.env.UPLOAD_DIR ?? path.join(process.cwd(), "uploads");
}

async function saveUpload(file: File): Promise<{ fileName: string; filePath: string }> {
  const extension = path.extname(file.name).toLowerCase();
  if (!ALLOWED_EXTENSIONS.has(extension)) {
    throw new Error("Jenis berkas tidak didukung. Gunakan PDF, gambar, dokumen, atau ZIP.");
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new Error("Ukuran berkas maksimal 5 MB.");
  }

  const uploadDir = getUploadDir();
  await mkdir(uploadDir, { recursive: true });
  const storedName = `${randomUUID()}${extension}`;
  await writeFile(
    path.join(/*turbopackIgnore: true*/ uploadDir, storedName),
    Buffer.from(await file.arrayBuffer()),
  );

  return { fileName: file.name.slice(0, 200), filePath: storedName };
}

async function deleteUpload(filePath: string) {
  try {
    await unlink(
      path.join(/*turbopackIgnore: true*/ getUploadDir(), path.basename(filePath)),
    );
  } catch {
    // Berkas lama mungkin sudah tidak ada; penggantian tetap dianggap berhasil.
  }
}

export async function submitAssignment(formData: FormData) {
  const user = await requireRole(["siswa"], "/tugas");
  const parsed = submissionSchema.safeParse({
    assignmentId: formData.get("assignmentId"),
    link: formData.get("link") || undefined,
    content: formData.get("content") || undefined,
    note: formData.get("note") || undefined,
  });

  if (!parsed.success) {
    back("/tugas", "error", parsed.error.issues[0]?.message ?? "Data tugas tidak valid.");
  }

  const upload = formData.get("file");
  const hasUpload = upload instanceof File && upload.size > 0;

  if (!parsed.data.link && !parsed.data.content && !hasUpload) {
    back(
      `/tugas/${parsed.data.assignmentId}`,
      "error",
      "Isi tautan karya, unggah berkas, atau tuliskan ringkasan produkmu.",
    );
  }

  const assignment = (
    await db
      .select({ id: assignments.id, classId: assignments.classId, title: assignments.title })
      .from(assignments)
      .where(eq(assignments.id, parsed.data.assignmentId))
      .limit(1)
  )[0];

  if (!assignment) {
    back("/tugas", "error", "Tugas tidak ditemukan.");
  }

  const enrolled = await db
    .select({ id: enrollments.id })
    .from(enrollments)
    .where(
      and(
        eq(enrollments.classId, assignment.classId),
        eq(enrollments.studentId, user.id),
      ),
    )
    .limit(1);

  if (enrolled.length === 0) {
    back("/tugas", "error", "Kamu tidak terdaftar di kelas tugas ini.");
  }

  const existing = (
    await db
      .select({
        id: submissions.id,
        score: submissions.score,
        fileName: submissions.fileName,
        filePath: submissions.filePath,
      })
      .from(submissions)
      .where(
        and(
          eq(submissions.assignmentId, assignment.id),
          eq(submissions.studentId, user.id),
        ),
      )
      .limit(1)
  )[0];

  if (existing?.score !== null && existing?.score !== undefined) {
    back(
      `/tugas/${assignment.id}`,
      "error",
      "Tugas sudah dinilai sehingga tidak dapat diubah. Hubungi guru bila perlu perbaikan.",
    );
  }

  let savedFile: { fileName: string; filePath: string } | null = null;
  if (hasUpload) {
    try {
      savedFile = await saveUpload(upload);
    } catch (error) {
      back(
        `/tugas/${assignment.id}`,
        "error",
        error instanceof Error ? error.message : "Berkas gagal diunggah.",
      );
    }
  }

  if (existing) {
    await db
      .update(submissions)
      .set({
        link: parsed.data.link || null,
        content: parsed.data.content || null,
        note: parsed.data.note || null,
        fileName: savedFile?.fileName ?? existing.fileName,
        filePath: savedFile?.filePath ?? existing.filePath,
        submittedAt: new Date(),
        updatedAt: new Date(),
      })
      .where(eq(submissions.id, existing.id));

    if (savedFile && existing.filePath && existing.filePath !== savedFile.filePath) {
      await deleteUpload(existing.filePath);
    }
  } else {
    await db.insert(submissions).values({
      assignmentId: assignment.id,
      studentId: user.id,
      link: parsed.data.link || null,
      content: parsed.data.content || null,
      note: parsed.data.note || null,
      fileName: savedFile?.fileName ?? null,
      filePath: savedFile?.filePath ?? null,
    });

    await db.insert(xpEvents).values({
      userId: user.id,
      amount: 20,
      reason: `Mengumpulkan ${assignment.title}`,
      source: "tugas",
    });
  }

  revalidatePath("/tugas");
  revalidatePath(`/tugas/${assignment.id}`);
  revalidatePath("/dashboard");
  revalidatePath("/perkembangan");
  back(`/tugas/${assignment.id}`, "ok", "Tugas berhasil dikumpulkan.");
}

export async function gradeSubmission(formData: FormData) {
  const user = await requireRole(["guru", "admin"], "/guru/penilaian");
  const parsed = gradeSchema.safeParse({
    submissionId: formData.get("submissionId"),
    score: formData.get("score"),
    feedback: formData.get("feedback") || undefined,
  });

  if (!parsed.success) {
    back("/guru/penilaian", "error", parsed.error.issues[0]?.message ?? "Nilai tidak valid.");
  }

  const row = (
    await db
      .select({
        submissionId: submissions.id,
        maxScore: assignments.maxScore,
        teacherId: classes.teacherId,
      })
      .from(submissions)
      .innerJoin(assignments, eq(submissions.assignmentId, assignments.id))
      .innerJoin(classes, eq(assignments.classId, classes.id))
      .where(eq(submissions.id, parsed.data.submissionId))
      .limit(1)
  )[0];

  if (!row) {
    back("/guru/penilaian", "error", "Pengumpulan tidak ditemukan.");
  }

  if (user.role !== "admin" && row.teacherId !== user.id) {
    back("/guru/penilaian", "error", "Kamu tidak berhak menilai tugas kelas ini.");
  }

  if (parsed.data.score > row.maxScore) {
    back("/guru/penilaian", "error", `Nilai maksimal untuk tugas ini adalah ${row.maxScore}.`);
  }

  await db
    .update(submissions)
    .set({
      score: parsed.data.score,
      feedback: parsed.data.feedback || null,
      gradedBy: user.id,
      gradedAt: new Date(),
    })
    .where(eq(submissions.id, row.submissionId));

  revalidatePath("/guru/penilaian");
  revalidatePath("/guru");
  revalidatePath("/guru/laporan");
  back("/guru/penilaian", "ok", "Nilai tersimpan.");
}
