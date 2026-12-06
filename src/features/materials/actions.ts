"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { withRlsContext } from "@/db";
import { materialProgress } from "@/db/schema";
import { requireUser } from "@/lib/session";

export async function markMaterialComplete(formData: FormData) {
  const user = await requireUser("/materi");
  const materialId = Number(formData.get("materialId"));
  const slug = String(formData.get("slug") ?? "");

  if (!Number.isFinite(materialId) || materialId <= 0) {
    redirect("/materi?error=Materi%20tidak%20ditemukan.");
  }

  await withRlsContext({ userId: user.id, role: user.role }, (tx) =>
    tx
      .insert(materialProgress)
      .values({ userId: user.id, materialId })
      .onConflictDoNothing({
        target: [materialProgress.userId, materialProgress.materialId],
      }),
  );

  revalidatePath("/materi");
  revalidatePath("/dashboard");
  revalidatePath("/perkembangan");
  if (slug) revalidatePath(`/materi/${slug}`);

  redirect(
    `/materi/${slug}?ok=${encodeURIComponent("Materi ditandai selesai. Bagus, teruskan langkahmu!")}`,
  );
}
