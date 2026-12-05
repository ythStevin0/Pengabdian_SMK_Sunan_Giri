import { desc, eq } from "drizzle-orm";
import { withRlsContext } from "@/db";
import { journals } from "@/db/schema";

export async function listJournals(userId: string) {
  return withRlsContext({ userId }, (tx) =>
    tx
      .select()
      .from(journals)
      .where(eq(journals.userId, userId))
      .orderBy(desc(journals.createdAt)),
  );
}

export async function countJournals(userId: string) {
  return withRlsContext({ userId }, async (tx) => {
    const rows = await tx
      .select({ id: journals.id, createdAt: journals.createdAt })
      .from(journals)
      .where(eq(journals.userId, userId));
    return rows.length;
  });
}
