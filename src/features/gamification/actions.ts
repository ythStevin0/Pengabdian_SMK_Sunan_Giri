"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { withRlsContext } from "@/db";
import { goals } from "@/db/schema";
import { requireRole } from "@/lib/session";
import { goalSchema } from "@/lib/validation";

function back(tone: "ok" | "error", message: string): never {
  redirect(`/perkembangan?${tone}=${encodeURIComponent(message)}`);
}

export async function createGoal(formData: FormData) {
  const user = await requireRole(["siswa"], "/perkembangan");
  const parsed = goalSchema.safeParse({
    title: formData.get("title"),
    description: formData.get("description") || undefined,
    dueDate: formData.get("dueDate") || undefined,
  });

  if (!parsed.success) {
    back("error", parsed.error.issues[0]?.message ?? "Tujuan tidak valid.");
  }

  await withRlsContext({ userId: user.id, role: user.role }, (tx) =>
    tx.insert(goals).values({
      userId: user.id,
      title: parsed.data.title,
      description: parsed.data.description || null,
      dueDate: parsed.data.dueDate ? new Date(parsed.data.dueDate) : null,
    }),
  );

  revalidatePath("/perkembangan");
  back("ok", "Tujuan baru ditambahkan.");
}

export async function setGoalStatus(formData: FormData) {
  const user = await requireRole(["siswa"], "/perkembangan");
  const id = Number(formData.get("id"));
  const status = formData.get("status");

  if (!Number.isFinite(id) || (status !== "aktif" && status !== "selesai" && status !== "batal")) {
    back("error", "Status tujuan tidak valid.");
  }

  await withRlsContext({ userId: user.id, role: user.role }, (tx) =>
    tx
      .update(goals)
      .set({ status })
      .where(and(eq(goals.id, id), eq(goals.userId, user.id))),
  );

  revalidatePath("/perkembangan");
  back("ok", status === "selesai" ? "Tujuan ditandai selesai. Luar biasa!" : "Status tujuan diperbarui.");
}

export async function deleteGoal(formData: FormData) {
  const user = await requireRole(["siswa"], "/perkembangan");
  const id = Number(formData.get("id"));
  if (!Number.isFinite(id)) back("error", "Tujuan tidak ditemukan.");

  await withRlsContext({ userId: user.id, role: user.role }, (tx) =>
    tx.delete(goals).where(and(eq(goals.id, id), eq(goals.userId, user.id))),
  );

  revalidatePath("/perkembangan");
  back("ok", "Tujuan dihapus.");
}
