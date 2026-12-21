"use server";

import { randomInt } from "node:crypto";
import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/db";
import {
  assignments,
  attendance,
  classes,
  enrollments,
  meetings,
  profiles,
  user as userTable,
} from "@/db/schema";
import { requireRole } from "@/lib/session";
import {
  assignmentSchema,
  attendanceSchema,
  classSchema,
  meetingSchema,
} from "@/lib/validation";

function back(path: string, tone: "ok" | "error", message: string): never {
  redirect(`${path}?${tone}=${encodeURIComponent(message)}`);
}

function generateCode(): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  return Array.from({ length: 6 }, () => alphabet[randomInt(alphabet.length)]).join("");
}

export async function createClass(formData: FormData) {
  await requireRole(["admin"], "/admin/kelas");
  const parsed = classSchema.safeParse({
    name: formData.get("name"),
    code: formData.get("code"),
    description: formData.get("description") || undefined,
  });

  if (!parsed.success) {
    back("/admin/kelas", "error", parsed.error.issues[0]?.message ?? "Data kelas tidak valid.");
  }

  try {
    const [created] = await db
      .insert(classes)
      .values({
        name: parsed.data.name,
        code: parsed.data.code.toUpperCase(),
        description: parsed.data.description || null,
      })
      .returning({ id: classes.id });

    revalidatePath("/admin/kelas");
    revalidatePath("/admin");
    back("/admin/kelas", "ok", `Kelas ${parsed.data.name} dibuat.`);
    void created;
  } catch {
    back("/admin/kelas", "error", "Kode kelas sudah dipakai. Gunakan kode lain.");
  }
}

export async function enrollStudent(formData: FormData) {
  await requireRole(["admin"], "/admin/kelas");
  const classId = Number(formData.get("classId"));
  const identifier = String(formData.get("identifier") ?? "").trim();

  if (!Number.isFinite(classId) || !identifier) {
    back(`/admin/kelas`, "error", "Isi email atau NIS siswa.");
  }

  const byEmail = await db
    .select({ id: userTable.id, name: userTable.name, role: userTable.role })
    .from(userTable)
    .where(eq(userTable.email, identifier.toLowerCase()))
    .limit(1);

  let student = byEmail[0];

  if (!student) {
    const byNis = await db
      .select({ id: userTable.id, name: userTable.name, role: userTable.role })
      .from(profiles)
      .innerJoin(userTable, eq(profiles.userId, userTable.id))
      .where(eq(profiles.nis, identifier))
      .limit(1);
    student = byNis[0];
  }

  if (!student || student.role !== "siswa") {
    back(`/admin/kelas`, "error", "Siswa tidak ditemukan. Periksa email atau NIS.");
  }

  await db
    .insert(enrollments)
    .values({ classId, studentId: student.id })
    .onConflictDoNothing();

  revalidatePath(`/admin/kelas`);
  revalidatePath("/admin");
  back(`/admin/kelas`, "ok", `${student.name} ditambahkan ke kelas.`);
}

export async function createMeeting(formData: FormData) {
  await requireRole(["admin"], "/admin/kelas");
  const parsed = meetingSchema.safeParse({
    classId: formData.get("classId"),
    number: formData.get("number"),
    title: formData.get("title"),
    topic: formData.get("topic") || undefined,
    scheduledAt: formData.get("scheduledAt") || undefined,
  });

  const classId = Number(formData.get("classId"));

  if (!parsed.success) {
    back(`/admin/kelas`, "error", parsed.error.issues[0]?.message ?? "Data pertemuan tidak valid.");
  }

  try {
    await db.insert(meetings).values({
      classId: parsed.data.classId,
      number: parsed.data.number,
      title: parsed.data.title,
      topic: parsed.data.topic || null,
      scheduledAt: parsed.data.scheduledAt ? new Date(parsed.data.scheduledAt) : null,
      attendanceCode: generateCode(),
      codeActive: false,
    });
  } catch {
    back(`/admin/kelas`, "error", "Nomor pertemuan sudah ada di kelas ini.");
  }

  revalidatePath(`/admin/kelas`);
  revalidatePath("/admin");
  back(`/admin/kelas`, "ok", "Pertemuan ditambahkan.");
}

export async function toggleAttendanceCode(formData: FormData) {
  await requireRole(["admin"], "/admin/kelas");
  const meetingId = Number(formData.get("meetingId"));
  const active = formData.get("active") === "true";

  const meeting = (
    await db
      .select({ id: meetings.id, classId: meetings.classId, code: meetings.attendanceCode })
      .from(meetings)
      .where(eq(meetings.id, meetingId))
      .limit(1)
  )[0];

  if (!meeting) back("/admin/kelas", "error", "Pertemuan tidak ditemukan.");

  await db
    .update(meetings)
    .set({
      codeActive: active,
      attendanceCode: active ? (meeting.code ?? generateCode()) : meeting.code,
    })
    .where(eq(meetings.id, meetingId));

  revalidatePath("/admin/kelas");
  back(
    "/admin/kelas",
    "ok",
    active ? "Kode kehadiran dibuka. Bagikan kepada siswa." : "Kode kehadiran ditutup.",
  );
}

export async function regenerateAttendanceCode(formData: FormData) {
  await requireRole(["admin"], "/admin/kelas");
  const meetingId = Number(formData.get("meetingId"));
  const meeting = (
    await db
      .select({ id: meetings.id, classId: meetings.classId })
      .from(meetings)
      .where(eq(meetings.id, meetingId))
      .limit(1)
  )[0];

  if (!meeting) back("/admin/kelas", "error", "Pertemuan tidak ditemukan.");

  await db
    .update(meetings)
    .set({ attendanceCode: generateCode() })
    .where(eq(meetings.id, meetingId));

  revalidatePath("/admin/kelas");
  back("/admin/kelas", "ok", "Kode kehadiran baru dibuat.");
}

export async function saveAttendance(formData: FormData) {
  await requireRole(["admin"], "/admin/kelas");
  const meetingId = Number(formData.get("meetingId"));
  const meeting = (
    await db
      .select({ id: meetings.id, classId: meetings.classId })
      .from(meetings)
      .where(eq(meetings.id, meetingId))
      .limit(1)
  )[0];

  if (!meeting) back("/admin/kelas", "error", "Pertemuan tidak ditemukan.");

  const roster = await db
    .select({ id: enrollments.studentId })
    .from(enrollments)
    .where(eq(enrollments.classId, meeting.classId));

  let saved = 0;
  for (const student of roster) {
    const raw = formData.get(`status-${student.id}`);

    if (!raw) {
      await db
        .delete(attendance)
        .where(
          and(
            eq(attendance.meetingId, meetingId),
            eq(attendance.studentId, student.id),
          ),
        );
      continue;
    }

    const parsed = attendanceSchema.safeParse({
      meetingId,
      studentId: student.id,
      status: raw,
      note: formData.get(`note-${student.id}`) || undefined,
    });
    if (!parsed.success) continue;

    await db
      .insert(attendance)
      .values({
        meetingId,
        studentId: parsed.data.studentId,
        status: parsed.data.status,
        note: parsed.data.note || null,
        markedBy: student.id, // Use studentId as markedBy since no teacher
        markedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: [attendance.meetingId, attendance.studentId],
        set: {
          status: parsed.data.status,
          note: parsed.data.note || null,
          markedBy: student.id,
          markedAt: new Date(),
        },
      });
    saved += 1;
  }

  revalidatePath("/admin/kelas");
  revalidatePath("/admin");
  back("/admin/kelas", "ok", `Presensi tersimpan untuk ${saved} siswa.`);
}

export async function createAssignment(formData: FormData) {
  await requireRole(["admin"], "/admin/kelas");
  const parsed = assignmentSchema.safeParse({
    classId: formData.get("classId"),
    meetingId: formData.get("meetingId") || undefined,
    title: formData.get("title"),
    description: formData.get("description") || undefined,
    kind: formData.get("kind"),
    maxScore: formData.get("maxScore"),
    dueAt: formData.get("dueAt") || undefined,
  });

  const classId = Number(formData.get("classId"));

  if (!parsed.success) {
    back(`/admin/kelas`, "error", parsed.error.issues[0]?.message ?? "Data tugas tidak valid.");
  }

  await db.insert(assignments).values({
    classId: parsed.data.classId,
    meetingId: parsed.data.meetingId ?? null,
    title: parsed.data.title,
    description: parsed.data.description || null,
    kind: parsed.data.kind,
    maxScore: parsed.data.maxScore,
    dueAt: parsed.data.dueAt ? new Date(parsed.data.dueAt) : null,
    createdBy: null, // No teacher, admin creates assignments
  });

  revalidatePath("/admin/kelas");
  revalidatePath("/admin");
  back("/admin/kelas", "ok", "Tugas ditambahkan.");
}
