"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/db";
import {
  attendance,
  attempts,
  enrollments,
  meetings,
  questions,
  quizzes,
  xpEvents,
} from "@/db/schema";
import { scoreAttempt } from "@/features/learning/grading";
import { requireRole } from "@/lib/session";

function back(path: string, tone: "ok" | "error", message: string): never {
  redirect(`${path}?${tone}=${encodeURIComponent(message)}`);
}

export async function submitQuiz(formData: FormData) {
  const user = await requireRole(["siswa"], "/kuis");
  const quizId = Number(formData.get("quizId"));
  if (!Number.isFinite(quizId)) back("/kuis", "error", "Kuis tidak ditemukan.");

  const quiz = (await db.select().from(quizzes).where(eq(quizzes.id, quizId)).limit(1))[0];
  if (!quiz || !quiz.published) {
    back("/kuis", "error", "Kuis tidak tersedia.");
  }

  const quizQuestions = await db
    .select()
    .from(questions)
    .where(eq(questions.quizId, quizId))
    .orderBy(questions.position, questions.id);

  if (quizQuestions.length === 0) {
    back("/kuis", "error", "Kuis ini belum memiliki soal.");
  }

  const answers = quizQuestions.map((_, index) => {
    const raw = formData.get(`answer-${index}`);
    const value = Number(raw);
    return Number.isInteger(value) && value >= 0 ? value : -1;
  });

  const result = scoreAttempt(
    quizQuestions.map((question) => ({
      id: question.id,
      correctIndex: question.correctIndex,
      points: question.points,
    })),
    answers,
  );

  const previous = await db
    .select({ id: attempts.id })
    .from(attempts)
    .where(and(eq(attempts.quizId, quizId), eq(attempts.studentId, user.id)));

  const [saved] = await db
    .insert(attempts)
    .values({
      quizId,
      studentId: user.id,
      answers,
      score: result.score,
      correctCount: result.correctCount,
    })
    .returning({ id: attempts.id });

  if (saved && previous.length === 0) {
    await db.insert(xpEvents).values({
      userId: user.id,
      amount: Math.max(10, Math.round(result.score / 5)),
      reason: `Menyelesaikan ${quiz.title}`,
      source: "kuis",
    });
  }

  revalidatePath("/kuis");
  revalidatePath(`/kuis/${quizId}`);
  revalidatePath("/dashboard");
  revalidatePath("/perkembangan");
  redirect(`/kuis/${quizId}/hasil/${saved!.id}`);
}

export async function useAttendanceCode(formData: FormData) {
  const user = await requireRole(["siswa"], "/presensi");
  const meetingId = Number(formData.get("meetingId"));
  const code = String(formData.get("code") ?? "").trim().toUpperCase();

  if (!Number.isFinite(meetingId) || code.length < 4) {
    back("/presensi", "error", "Masukkan kode kehadiran yang valid.");
  }

  const meeting = (
    await db
      .select({
        id: meetings.id,
        code: meetings.attendanceCode,
        active: meetings.codeActive,
        classId: meetings.classId,
        title: meetings.title,
      })
      .from(meetings)
      .where(eq(meetings.id, meetingId))
      .limit(1)
  )[0];

  if (!meeting || !meeting.active || !meeting.code) {
    back("/presensi", "error", "Kode kehadiran belum dibuka oleh guru.");
  }

  if (meeting.code.toUpperCase() !== code) {
    back("/presensi", "error", "Kode kehadiran tidak sesuai.");
  }

  const enrolled = await db
    .select({ id: enrollments.id })
    .from(enrollments)
    .where(
      and(eq(enrollments.classId, meeting.classId), eq(enrollments.studentId, user.id)),
    )
    .limit(1);

  if (enrolled.length === 0) {
    back("/presensi", "error", "Kamu tidak terdaftar di kelas pertemuan ini.");
  }

  const existing = await db
    .select({ id: attendance.id, status: attendance.status })
    .from(attendance)
    .where(and(eq(attendance.meetingId, meetingId), eq(attendance.studentId, user.id)))
    .limit(1);

  if (existing[0]?.status === "hadir") {
    back("/presensi", "ok", "Kehadiranmu sudah tercatat.");
  }

  if (existing[0]) {
    await db
      .update(attendance)
      .set({ status: "hadir", markedBy: user.id, markedAt: new Date() })
      .where(eq(attendance.id, existing[0].id));
  } else {
    await db.insert(attendance).values({
      meetingId,
      studentId: user.id,
      status: "hadir",
      markedBy: user.id,
    });
  }

  await db.insert(xpEvents).values({
    userId: user.id,
    amount: 10,
    reason: `Hadir pada ${meeting.title}`,
    source: "presensi",
  });

  revalidatePath("/presensi");
  revalidatePath("/dashboard");
  revalidatePath("/perkembangan");
  back("/presensi", "ok", "Kehadiran tercatat. Selamat belajar!");
}
