"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { user } from "@/db/schema";
import { requireUser } from "@/lib/session";

export async function updateDisplayName(formData: FormData) {
  const current = await requireUser("/profil");
  const name = String(formData.get("name") ?? "").trim();

  if (name.length < 2 || name.length > 60) {
    redirect(
      `/profil?error=${encodeURIComponent("Nama tampilan harus 2–60 karakter.")}`,
    );
  }

  await db
    .update(user)
    .set({ name, updatedAt: new Date() })
    .where(eq(user.id, current.id));

  revalidatePath("/profil");
  revalidatePath("/dashboard");
  revalidatePath("/perkembangan");
  redirect(`/profil?ok=${encodeURIComponent("Nama tampilan diperbarui.")}`);
}
