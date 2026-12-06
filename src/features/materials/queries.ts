import { and, eq } from "drizzle-orm";
import { withRlsContext } from "@/db";
import { materialProgress } from "@/db/schema";

export async function getCompletedMaterialIds(userId: string) {
  const rows = await withRlsContext({ userId }, (tx) =>
    tx
      .select({ materialId: materialProgress.materialId })
      .from(materialProgress)
      .where(eq(materialProgress.userId, userId)),
  );
  return new Set(rows.map((row) => row.materialId));
}

export async function isMaterialComplete(userId: string, materialId: number) {
  const rows = await withRlsContext({ userId }, (tx) =>
    tx
      .select({ id: materialProgress.id })
      .from(materialProgress)
      .where(
        and(
          eq(materialProgress.userId, userId),
          eq(materialProgress.materialId, materialId),
        ),
      )
      .limit(1),
  );
  return rows.length > 0;
}
