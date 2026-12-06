import { desc, eq, sql } from "drizzle-orm";
import { withRlsContext } from "@/db";
import {
  activities,
  activityAttendance,
  explorationEntries,
  goals,
  journals,
  materialProgress,
  materials,
} from "@/db/schema";

export async function getJourney(userId: string) {
  return withRlsContext({ userId }, async (tx) => {
    const [
      journalCountRow,
      completedMaterials,
      explorationCountRow,
      attendanceRows,
      goalRows,
      recentJournals,
      recentExplorations,
    ] = await Promise.all([
      tx
        .select({ total: sql<number>`count(*)::int` })
        .from(journals)
        .where(eq(journals.userId, userId)),
      tx
        .select({
          materialId: materials.id,
          slug: materials.slug,
          title: materials.title,
          completedAt: materialProgress.completedAt,
        })
        .from(materialProgress)
        .innerJoin(materials, eq(materialProgress.materialId, materials.id))
        .where(eq(materialProgress.userId, userId))
        .orderBy(desc(materialProgress.completedAt)),
      tx
        .select({ total: sql<number>`count(*)::int` })
        .from(explorationEntries)
        .where(eq(explorationEntries.userId, userId)),
      tx
        .select({
          id: activityAttendance.id,
          status: activityAttendance.status,
          markedAt: activityAttendance.markedAt,
          activityId: activities.id,
          title: activities.title,
          location: activities.location,
          startsAt: activities.startsAt,
          endsAt: activities.endsAt,
        })
        .from(activityAttendance)
        .innerJoin(activities, eq(activityAttendance.activityId, activities.id))
        .where(eq(activityAttendance.userId, userId))
        .orderBy(desc(activities.startsAt)),
      tx
        .select()
        .from(goals)
        .where(eq(goals.userId, userId))
        .orderBy(desc(goals.createdAt)),
      tx
        .select({
          id: journals.id,
          body: journals.body,
          mood: journals.mood,
          createdAt: journals.createdAt,
        })
        .from(journals)
        .where(eq(journals.userId, userId))
        .orderBy(desc(journals.createdAt))
        .limit(3),
      tx
        .select()
        .from(explorationEntries)
        .where(eq(explorationEntries.userId, userId))
        .orderBy(desc(explorationEntries.createdAt))
        .limit(3),
    ]);

    return {
      journalCount: journalCountRow[0]?.total ?? 0,
      completedMaterials,
      explorationCount: explorationCountRow[0]?.total ?? 0,
      attendance: attendanceRows,
      goals: goalRows,
      recentJournals,
      recentExplorations,
    };
  });
}
