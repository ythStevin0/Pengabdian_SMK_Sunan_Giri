import { desc, eq } from "drizzle-orm";
import { db, withRlsContext } from "@/db";
import { goals, xpEvents } from "@/db/schema";

export async function getXpSummary(userId: string) {
  const [events, totalRow] = await Promise.all([
    db
      .select()
      .from(xpEvents)
      .where(eq(xpEvents.userId, userId))
      .orderBy(desc(xpEvents.createdAt))
      .limit(20),
    db
      .select({ total: xpEvents.amount })
      .from(xpEvents)
      .where(eq(xpEvents.userId, userId)),
  ]);

  const total = totalRow.reduce((sum, row) => sum + row.total, 0);
  return { events, total };
}

export async function listGoals(userId: string) {
  return withRlsContext({ userId }, (tx) =>
    tx.select().from(goals).where(eq(goals.userId, userId)).orderBy(desc(goals.createdAt)),
  );
}
