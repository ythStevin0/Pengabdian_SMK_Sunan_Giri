"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db, withRlsContext } from "@/db";
import { activities, activityAttendance } from "@/db/schema";
import { requireRole, requireUser } from "@/lib/session";

type ActivityStatus = "draft" | "published" | "closed";

function back(path: string, tone: "ok" | "error", message: string): never {
  redirect(`${path}?${tone}=${encodeURIComponent(message)}`);
}

function parseDateTime(date: string, time: string): Date | null {
  if (!date || !time) return null;
  const value = new Date(`${date}T${time}:00`);
  return Number.isNaN(value.getTime()) ? null : value;
}

type ActivityFormResult =
  | { error: string }
  | {
      data: {
        title: string;
        description: string | null;
        location: string | null;
        startsAt: Date;
        endsAt: Date;
        checkInDeadline: Date;
      };
    };

function readActivityForm(formData: FormData): ActivityFormResult {
  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const location = String(formData.get("location") ?? "").trim();
  const date = String(formData.get("date") ?? "").trim();
  const startTime = String(formData.get("startTime") ?? "").trim();
  const endTime = String(formData.get("endTime") ?? "").trim();
  const deadlineRaw = String(formData.get("checkInDeadline") ?? "").trim();

  const startsAt = parseDateTime(date, startTime);
  const endsAt = parseDateTime(date, endTime);
  const checkInDeadline = deadlineRaw ? new Date(deadlineRaw) : null;

  if (title.length < 3) {
    return { error: "Nama kegiatan minimal 3 karakter." };
  }
  if (!startsAt || !endsAt) {
    return { error: "Tanggal dan waktu kegiatan wajib diisi." };
  }
  if (endsAt <= startsAt) {
    return { error: "Waktu selesai harus setelah waktu mulai." };
  }
  if (!checkInDeadline || Number.isNaN(checkInDeadline.getTime())) {
    return { error: "Batas waktu presensi wajib diisi." };
  }
  if (checkInDeadline > endsAt) {
    return {
      error: "Batas waktu presensi tidak boleh melewati waktu selesai kegiatan.",
    };
  }

  return {
    data: {
      title,
      description: description || null,
      location: location || null,
      startsAt,
      endsAt,
      checkInDeadline,
    },
  };
}

export async function createActivity(formData: FormData) {
  const user = await requireRole(["admin"], "/admin/presensi");
  const parsed = readActivityForm(formData);
  if ("error" in parsed) back("/admin/presensi", "error", parsed.error);

  const publish = formData.get("publish") === "on";
  const now = new Date();

  if (publish && parsed.data.checkInDeadline.getTime() < now.getTime()) {
    back("/admin/presensi", "error", "Batas waktu sudah lewat. Simpan sebagai draft.");
  }

  await db.insert(activities).values({
    ...parsed.data,
    status: publish ? "published" : "draft",
    createdBy: user.id,
  });

  revalidatePath("/admin/presensi");
  revalidatePath("/dashboard");
  revalidatePath("/perkembangan");
  back(
    "/admin/presensi",
    "ok",
    publish ? "Kegiatan dipublikasikan." : "Kegiatan disimpan sebagai draft.",
  );
}

export async function updateActivity(formData: FormData) {
  await requireRole(["admin"], "/admin/presensi");
  const id = Number(formData.get("id"));
  if (!Number.isFinite(id) || id <= 0) {
    back("/admin/presensi", "error", "Kegiatan tidak ditemukan.");
  }

  const parsed = readActivityForm(formData);
  if ("error" in parsed) back("/admin/presensi", "error", parsed.error);

  await db
    .update(activities)
    .set({ ...parsed.data, updatedAt: new Date() })
    .where(eq(activities.id, id));

  revalidatePath("/admin/presensi");
  revalidatePath("/dashboard");
  back("/admin/presensi", "ok", "Informasi kegiatan diperbarui.");
}

export async function setActivityStatus(formData: FormData) {
  await requireRole(["admin"], "/admin/presensi");
  const id = Number(formData.get("id"));
  const status = String(formData.get("status") ?? "") as ActivityStatus;

  if (!Number.isFinite(id) || id <= 0) {
    back("/admin/presensi", "error", "Kegiatan tidak ditemukan.");
  }
  if (!["draft", "published", "closed"].includes(status)) {
    back("/admin/presensi", "error", "Status kegiatan tidak valid.");
  }

  const [activity] = await db
    .select({
      id: activities.id,
      checkInDeadline: activities.checkInDeadline,
    })
    .from(activities)
    .where(eq(activities.id, id))
    .limit(1);

  if (!activity) back("/admin/presensi", "error", "Kegiatan tidak ditemukan.");

  if (status === "published" && activity.checkInDeadline.getTime() < Date.now()) {
    back(
      "/admin/presensi",
      "error",
      "Batas waktu presensi sudah lewat. Perbarui waktu sebelum memublikasikan.",
    );
  }

  await db
    .update(activities)
    .set({ status, updatedAt: new Date() })
    .where(eq(activities.id, id));

  revalidatePath("/admin/presensi");
  revalidatePath("/dashboard");
  revalidatePath("/perkembangan");
  const label =
    status === "published" ? "dipublikasikan" : status === "closed" ? "ditutup" : "dijadikan draft";
  back("/admin/presensi", "ok", `Kegiatan berhasil ${label}.`);
}

export async function checkInActivity(formData: FormData) {
  const user = await requireUser("/dashboard");
  const activityId = Number(formData.get("activityId"));
  if (!Number.isFinite(activityId) || activityId <= 0) {
    back("/dashboard", "error", "Kegiatan tidak ditemukan.");
  }

  const [activity] = await db
    .select({
      id: activities.id,
      title: activities.title,
      status: activities.status,
      startsAt: activities.startsAt,
      checkInDeadline: activities.checkInDeadline,
    })
    .from(activities)
    .where(eq(activities.id, activityId))
    .limit(1);

  if (!activity) back("/dashboard", "error", "Kegiatan tidak ditemukan.");
  if (activity.status !== "published") {
    back("/dashboard", "error", "Presensi untuk kegiatan ini belum dibuka atau sudah ditutup.");
  }

  const now = Date.now();
  if (now < activity.startsAt.getTime()) {
    back("/dashboard", "error", "Presensi belum dibuka. Coba lagi saat kegiatan dimulai.");
  }
  if (now > activity.checkInDeadline.getTime()) {
    back("/dashboard", "error", "Batas waktu presensi sudah berakhir.");
  }

  const inserted = await withRlsContext(
    { userId: user.id, role: user.role },
    async (tx) => {
      const rows = await tx
        .insert(activityAttendance)
        .values({
          activityId: activity.id,
          userId: user.id,
          status: "hadir",
        })
        .onConflictDoNothing({
          target: [activityAttendance.activityId, activityAttendance.userId],
        })
        .returning({ id: activityAttendance.id });
      return rows[0] ?? null;
    },
  );

  revalidatePath("/dashboard");
  revalidatePath("/perkembangan");

  if (!inserted) {
    back("/dashboard", "ok", "Kehadiranmu sudah tercatat sebelumnya.");
  }

  back("/dashboard", "ok", `Presensi ${activity.title} berhasil dicatat.`);
}

export async function markAttendanceStatus(formData: FormData) {
  const admin = await requireRole(["admin"], "/admin/presensi");
  const id = Number(formData.get("id"));
  const status = String(formData.get("status") ?? "");
  if (!Number.isFinite(id) || !["hadir", "izin", "sakit"].includes(status)) {
    back("/admin/presensi", "error", "Data kehadiran tidak valid.");
  }

  await withRlsContext({ userId: admin.id, role: "admin" }, (tx) =>
    tx
      .update(activityAttendance)
      .set({ status: status as "hadir" | "izin" | "sakit" })
      .where(eq(activityAttendance.id, id)),
  );

  revalidatePath("/admin/presensi");
  back("/admin/presensi", "ok", "Status kehadiran diperbarui.");
}

export async function deleteActivity(formData: FormData) {
  await requireRole(["admin"], "/admin/presensi");
  const id = Number(formData.get("id"));
  if (!Number.isFinite(id) || id <= 0) {
    back("/admin/presensi", "error", "Kegiatan tidak ditemukan.");
  }

  const [existing] = await db
    .select({ status: activities.status })
    .from(activities)
    .where(eq(activities.id, id))
    .limit(1);

  if (!existing) back("/admin/presensi", "error", "Kegiatan tidak ditemukan.");
  if (existing.status !== "draft") {
    back("/admin/presensi", "error", "Hanya kegiatan draft yang dapat dihapus.");
  }

  await db.delete(activities).where(eq(activities.id, id));
  revalidatePath("/admin/presensi");
  back("/admin/presensi", "ok", "Draft kegiatan dihapus.");
}
