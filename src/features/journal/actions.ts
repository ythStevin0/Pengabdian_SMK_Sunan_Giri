"use server";

import { and, eq, gte, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db, withRlsContext } from "@/db";
import { journals, xpEvents } from "@/db/schema";
import { requireRole } from "@/lib/session";
import { journalSchema } from "@/lib/validation";

function back(path: string, tone: "ok" | "error", message: string): never {
  redirect(`${path}?${tone}=${encodeURIComponent(message)}`);
}

export async function createJournal(formData: FormData) {
  const user = await requireRole(["siswa"], "/jurnal");
  const parsed = journalSchema.safeParse({
    body: formData.get("body"),
    mood: formData.get("mood") || undefined,
  });

  if (!parsed.success) {
    back("/jurnal", "error", parsed.error.issues[0]?.message ?? "Data jurnal tidak valid.");
  }

  const saved = await withRlsContext({ userId: user.id, role: user.role }, async (tx) => {
    const [row] = await tx
      .insert(journals)
      .values({
        userId: user.id,
        body: parsed.data.body,
        mood: parsed.data.mood ?? null,
      })
      .returning({ id: journals.id });
    return row;
  });

  if (saved) {
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    const [today] = await db
      .select({ total: sql<number>`count(*)::int` })
      .from(xpEvents)
      .where(
        and(
          eq(xpEvents.userId, user.id),
          eq(xpEvents.source, "jurnal"),
          gte(xpEvents.createdAt, startOfDay),
        ),
      );

    if ((today?.total ?? 0) < 3) {
      await db.insert(xpEvents).values({
        userId: user.id,
        amount: 10,
        reason: "Menulis jurnal refleksi",
        source: "jurnal",
      });
    }
  }

  revalidatePath("/jurnal");
  revalidatePath("/dashboard");
  revalidatePath("/perkembangan");
  back("/jurnal", "ok", "Jurnal tersimpan. Terima kasih sudah merefleksikan belajarmu.");
}

export async function deleteJournal(formData: FormData) {
  const user = await requireRole(["siswa"], "/jurnal");
  const id = Number(formData.get("id"));
  if (!Number.isFinite(id) || id <= 0) {
    back("/jurnal", "error", "Jurnal tidak ditemukan.");
  }

  await withRlsContext({ userId: user.id, role: user.role }, (tx) =>
    tx.delete(journals).where(and(eq(journals.id, id), eq(journals.userId, user.id))),
  );

  revalidatePath("/jurnal");
  revalidatePath("/dashboard");
  back("/jurnal", "ok", "Jurnal dihapus.");
}
