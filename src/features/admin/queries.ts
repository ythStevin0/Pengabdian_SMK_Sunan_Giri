import { asc, desc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import {
  assignments,
  classes,
  enrollments,
  materials,
  profiles,
  quizzes,
  submissions,
  user,
} from "@/db/schema";

export async function getAdminOverview() {
  const [userCounts, classCount, materialCount, quizCount, pendingCount, studentCount] =
    await Promise.all([
      db
        .select({ role: user.role, total: sql<number>`count(*)::int` })
        .from(user)
        .groupBy(user.role),
      db.select({ total: sql<number>`count(*)::int` }).from(classes),
      db.select({ total: sql<number>`count(*)::int` }).from(materials),
      db.select({ total: sql<number>`count(*)::int` }).from(quizzes),
      db
        .select({ total: sql<number>`count(*)::int` })
        .from(submissions)
        .where(sql`${submissions.score} is null`),
      db.select({ total: sql<number>`count(distinct ${enrollments.studentId})::int` }).from(enrollments),
    ]);

  const roles = Object.fromEntries(userCounts.map((row) => [row.role, row.total])) as Record<
    string,
    number
  >;

  return {
    roles,
    users: userCounts.reduce((sum, row) => sum + row.total, 0),
    classes: classCount[0]?.total ?? 0,
    materials: materialCount[0]?.total ?? 0,
    quizzes: quizCount[0]?.total ?? 0,
    pending: pendingCount[0]?.total ?? 0,
    enrolledStudents: studentCount[0]?.total ?? 0,
  };
}

export async function listAllUsers() {
  const rows = await db
    .select({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      nis: profiles.nis,
      createdAt: user.createdAt,
    })
    .from(user)
    .leftJoin(profiles, eq(profiles.userId, user.id))
    .orderBy(asc(user.role), asc(user.name));

  const enrollmentsRows = await db
    .select({
      studentId: enrollments.studentId,
      className: classes.name,
      classId: classes.id,
    })
    .from(enrollments)
    .innerJoin(classes, eq(enrollments.classId, classes.id))
    .orderBy(asc(classes.name));

  const classMap = new Map<string, { id: number; name: string }[]>();
  for (const row of enrollmentsRows) {
    const list = classMap.get(row.studentId) ?? [];
    list.push({ id: row.classId, name: row.className });
    classMap.set(row.studentId, list);
  }

  return rows.map((row) => ({ ...row, classes: classMap.get(row.id) ?? [] }));
}

export async function listAllClasses() {
  return db
    .select({
      id: classes.id,
      name: classes.name,
      code: classes.code,
      description: classes.description,
      academicYear: classes.academicYear,
      teacherName: user.name,
      createdAt: classes.createdAt,
      studentCount: sql<number>`count(distinct ${enrollments.studentId})::int`,
    })
    .from(classes)
    .leftJoin(user, eq(classes.teacherId, user.id))
    .leftJoin(enrollments, eq(enrollments.classId, classes.id))
    .groupBy(classes.id, user.name)
    .orderBy(asc(classes.name));
}

export async function listAllMaterials() {
  return db
    .select()
    .from(materials)
    .orderBy(asc(materials.meetingNumber), asc(materials.title));
}

export async function listRecentSubmissions() {
  return db
    .select({
      id: submissions.id,
      studentName: user.name,
      assignmentTitle: assignments.title,
      className: classes.name,
      score: submissions.score,
      submittedAt: submissions.submittedAt,
    })
    .from(submissions)
    .innerJoin(assignments, eq(submissions.assignmentId, assignments.id))
    .innerJoin(classes, eq(assignments.classId, classes.id))
    .innerJoin(user, eq(submissions.studentId, user.id))
    .orderBy(desc(submissions.submittedAt))
    .limit(6);
}
