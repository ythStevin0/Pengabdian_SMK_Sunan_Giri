import { desc, eq, sql } from "drizzle-orm";
import { withRlsContext } from "@/db";
import { explorationEntries } from "@/db/schema";

export async function listExplorationEntries(userId: string) {
  return withRlsContext({ userId }, (tx) =>
    tx
      .select()
      .from(explorationEntries)
      .where(eq(explorationEntries.userId, userId))
      .orderBy(desc(explorationEntries.createdAt)),
  );
}

export async function countExplorationEntries(userId: string) {
  const rows = await withRlsContext({ userId }, (tx) =>
    tx
      .select({ total: sql<number>`count(*)::int` })
      .from(explorationEntries)
      .where(eq(explorationEntries.userId, userId)),
  );
  return rows[0]?.total ?? 0;
}

export async function latestExplorationByTheme(userId: string) {
  const rows = await listExplorationEntries(userId);
  const map = new Map<string, (typeof rows)[number]>();
  for (const row of rows) {
    if (!map.has(row.theme)) map.set(row.theme, row);
  }
  return map;
}
