"use server";

import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { hashPassword } from "better-auth/crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { account, enrollments, profiles, user } from "@/db/schema";
import { requireRole } from "@/lib/session";
import { createUserSchema } from "@/lib/validation";

function back(tone: "ok" | "error", message: string, path = "/admin/pengguna"): never {
  redirect(`${path}?${tone}=${encodeURIComponent(message)}`);
}

export async function createUser(formData: FormData) {
  await requireRole(["admin"], "/admin/pengguna");
  const parsed = createUserSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
    role: formData.get("role"),
    nis: formData.get("nis") || undefined,
    classId: formData.get("classId") || undefined,
  });

  if (!parsed.success) {
    back("error", parsed.error.issues[0]?.message ?? "Data pengguna tidak valid.");
  }

  const email = parsed.data.email.toLowerCase().trim();
  const existing = await db
    .select({ id: user.id })
    .from(user)
    .where(eq(user.email, email))
    .limit(1);

  if (existing.length > 0) {
    back("error", "Email sudah terdaftar.");
  }

  const userId = randomUUID();
  const passwordHash = await hashPassword(parsed.data.password);

  try {
    await db.transaction(async (tx) => {
      await tx.insert(user).values({
        id: userId,
        name: parsed.data.name,
        email,
        emailVerified: false,
        role: parsed.data.role,
      });

      await tx.insert(account).values({
        id: randomUUID(),
        accountId: userId,
        providerId: "credential",
        userId,
        password: passwordHash,
      });

      await tx.insert(profiles).values({
        userId,
        nis: parsed.data.nis || null,
      });

      if (parsed.data.role === "siswa" && parsed.data.classId) {
        await tx
          .insert(enrollments)
          .values({ classId: parsed.data.classId, studentId: userId })
          .onConflictDoNothing();
      }
    });
  } catch {
    back("error", "Gagal membuat pengguna. Periksa kembali data yang diisi.");
  }

  revalidatePath("/admin/pengguna");
  revalidatePath("/admin");
  revalidatePath("/guru");
  back("ok", `Akun ${parsed.data.name} berhasil dibuat.`);
}

export async function updateUserRole(formData: FormData) {
  const admin = await requireRole(["admin"], "/admin/pengguna");
  const userId = String(formData.get("userId") ?? "");
  const role = String(formData.get("role") ?? "");

  if (!userId || !["siswa", "guru", "admin"].includes(role)) {
    back("error", "Data peran tidak valid.");
  }
  if (userId === admin.id) {
    back("error", "Kamu tidak dapat mengubah peran akun sendiri.");
  }

  await db
    .update(user)
    .set({ role, updatedAt: new Date() })
    .where(eq(user.id, userId));

  revalidatePath("/admin/pengguna");
  revalidatePath("/admin");
  back("ok", "Peran pengguna diperbarui.");
}

export async function deleteUser(formData: FormData) {
  const admin = await requireRole(["admin"], "/admin/pengguna");
  const userId = String(formData.get("userId") ?? "");

  if (!userId || userId === admin.id) {
    back("error", "Akun ini tidak dapat dihapus.");
  }

  await db.delete(user).where(eq(user.id, userId));

  revalidatePath("/admin/pengguna");
  revalidatePath("/admin");
  back("ok", "Akun dihapus beserta data terkait.");
}
