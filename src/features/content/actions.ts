"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { materials } from "@/db/schema";
import { requireRole } from "@/lib/session";
import { materialSchema } from "@/lib/validation";

function back(tone: "ok" | "error", message: string): never {
  redirect(`/admin/materi?${tone}=${encodeURIComponent(message)}`);
}

export async function createMaterial(formData: FormData) {
  await requireRole(["admin"], "/admin/materi");
  const parsed = materialSchema.safeParse({
    slug: formData.get("slug"),
    title: formData.get("title"),
    excerpt: formData.get("excerpt") || undefined,
    content: formData.get("content"),
    meetingNumber: formData.get("meetingNumber") || undefined,
    published: formData.get("published") === "on",
  });

  if (!parsed.success) {
    back("error", parsed.error.issues[0]?.message ?? "Data materi tidak valid.");
  }

  try {
    await db.insert(materials).values({
      slug: parsed.data.slug,
      title: parsed.data.title,
      excerpt: parsed.data.excerpt || null,
      content: parsed.data.content,
      meetingNumber: parsed.data.meetingNumber ?? null,
      published: parsed.data.published ?? true,
    });
  } catch {
    back("error", "Slug sudah dipakai. Gunakan slug lain.");
  }

  revalidatePath("/admin/materi");
  revalidatePath("/materi");
  back("ok", "Materi ditambahkan.");
}

export async function toggleMaterial(formData: FormData) {
  await requireRole(["admin"], "/admin/materi");
  const id = Number(formData.get("id"));
  const published = formData.get("published") === "true";

  if (!Number.isFinite(id)) back("error", "Materi tidak ditemukan.");

  await db
    .update(materials)
    .set({ published, updatedAt: new Date() })
    .where(eq(materials.id, id));

  revalidatePath("/admin/materi");
  revalidatePath("/materi");
  back("ok", published ? "Materi diterbitkan." : "Materi disembunyikan dari siswa.");
}

export async function deleteMaterial(formData: FormData) {
  await requireRole(["admin"], "/admin/materi");
  const id = Number(formData.get("id"));
  if (!Number.isFinite(id)) back("error", "Materi tidak ditemukan.");

  await db.delete(materials).where(eq(materials.id, id));

  revalidatePath("/admin/materi");
  revalidatePath("/materi");
  back("ok", "Materi dihapus.");
}
