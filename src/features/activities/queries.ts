import { and, asc, desc, eq, sql } from "drizzle-orm";
import { db, withRlsContext } from "@/db";
import { activities, activityAttendance, user } from "@/db/schema";

export type ActivityWithAttendance = {
  id: number;
  title: string;
  description: string | null;
  location: string | null;
  startsAt: Date;
  endsAt: Date;
  checkInDeadline: Date;
  status: "draft" | "published" | "closed";
  attendanceStatus: "hadir" | "izin" | "sakit" | null;
  markedAt: Date | null;
  attended: boolean;
  isOpen: boolean;
};

export async function listActivitiesForUser(userId: string): Promise<ActivityWithAttendance[]> {
  const rows = await withRlsContext({ userId }, (tx) =>
    tx
      .select({
        id: activities.id,
        title: activities.title,
        description: activities.description,
        location: activities.location,
        startsAt: activities.startsAt,
        endsAt: activities.endsAt,
        checkInDeadline: activities.checkInDeadline,
        status: activities.status,
        attendanceStatus: activityAttendance.status,
        markedAt: activityAttendance.markedAt,
      })
      .from(activities)
      .leftJoin(
        activityAttendance,
        and(
          eq(activityAttendance.activityId, activities.id),
          eq(activityAttendance.userId, userId),
        ),
      )
      .where(eq(activities.status, "published"))
      .orderBy(asc(activities.startsAt)),
  );

  const now = Date.now();
  return rows.map((row) => ({
    ...row,
    attended: row.attendanceStatus !== null,
    isOpen: row.checkInDeadline.getTime() >= now,
  }));
}

export async function listAttendanceHistory(userId: string) {
  return withRlsContext({ userId }, (tx) =>
    tx
      .select({
        id: activityAttendance.id,
        status: activityAttendance.status,
        markedAt: activityAttendance.markedAt,
        activityId: activities.id,
        title: activities.title,
        description: activities.description,
        location: activities.location,
        startsAt: activities.startsAt,
        endsAt: activities.endsAt,
      })
      .from(activityAttendance)
      .innerJoin(activities, eq(activityAttendance.activityId, activities.id))
      .where(eq(activityAttendance.userId, userId))
      .orderBy(desc(activities.startsAt)),
  );
}

export async function listActivitiesForAdmin() {
  return db
    .select({
      id: activities.id,
      title: activities.title,
      description: activities.description,
      location: activities.location,
      startsAt: activities.startsAt,
      endsAt: activities.endsAt,
      checkInDeadline: activities.checkInDeadline,
      status: activities.status,
      createdAt: activities.createdAt,
      attendedCount: sql<number>`count(${activityAttendance.id})::int`,
    })
    .from(activities)
    .leftJoin(activityAttendance, eq(activityAttendance.activityId, activities.id))
    .groupBy(activities.id)
    .orderBy(desc(activities.startsAt));
}

export async function getActivityRecap(activityId: number, adminId: string) {
  const [activity] = await db
    .select()
    .from(activities)
    .where(eq(activities.id, activityId))
    .limit(1);

  if (!activity) return null;

  const attendance = await withRlsContext({ userId: adminId, role: "admin" }, (tx) =>
    tx
      .select({
        id: activityAttendance.id,
        status: activityAttendance.status,
        markedAt: activityAttendance.markedAt,
        userId: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      })
      .from(activityAttendance)
      .innerJoin(user, eq(activityAttendance.userId, user.id))
      .where(eq(activityAttendance.activityId, activityId))
      .orderBy(asc(user.name)),
  );

  const registered = await db
    .select({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    })
    .from(user)
    .orderBy(asc(user.name));

  const attendedIds = new Set(attendance.map((row) => row.userId));

  return {
    activity,
    attendance,
    notAttended: registered.filter(
      (row) => row.role !== "admin" && !attendedIds.has(row.id),
    ),
  };
}

export async function getActivityStats() {
  const rows = await db
    .select({
      status: activities.status,
      total: sql<number>`count(*)::int`,
    })
    .from(activities)
    .groupBy(activities.status);

  const counts = Object.fromEntries(rows.map((row) => [row.status, row.total])) as Record<
    string,
    number
  >;

  return {
    draft: counts.draft ?? 0,
    published: counts.published ?? 0,
    closed: counts.closed ?? 0,
    total: rows.reduce((sum, row) => sum + row.total, 0),
  };
}
