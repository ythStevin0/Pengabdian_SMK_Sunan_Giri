import { and, asc, desc, eq, inArray, isNull, sql } from "drizzle-orm";
import { db } from "@/db";
import {
  assignments,
  attempts,
  attendance,
  classes,
  enrollments,
  meetings,
  profiles,
  quizzes,
  submissions,
  user,
} from "@/db/schema";
import { finalGrade, nGain } from "@/features/learning/grading";

export async function listTeacherClasses(teacherId: string, isAdmin: boolean) {
  const base = db
    .select({
      id: classes.id,
      name: classes.name,
      code: classes.code,
      description: classes.description,
      academicYear: classes.academicYear,
      teacherName: user.name,
      studentCount: sql<number>`count(distinct ${enrollments.studentId})::int`,
      meetingCount: sql<number>`count(distinct ${meetings.id})::int`,
    })
    .from(classes)
    .leftJoin(user, eq(classes.teacherId, user.id))
    .leftJoin(enrollments, eq(enrollments.classId, classes.id))
    .leftJoin(meetings, eq(meetings.classId, classes.id));

  const filtered = isAdmin ? base : base.where(eq(classes.teacherId, teacherId));

  return filtered.groupBy(classes.id, user.name).orderBy(asc(classes.name));
}

export async function getClassDetail(
  classId: number,
  teacherId: string,
  isAdmin: boolean,
) {
  const classRow = (
    await db
      .select({
        id: classes.id,
        name: classes.name,
        code: classes.code,
        description: classes.description,
        academicYear: classes.academicYear,
        teacherId: classes.teacherId,
        teacherName: user.name,
      })
      .from(classes)
      .leftJoin(user, eq(classes.teacherId, user.id))
      .where(eq(classes.id, classId))
      .limit(1)
  )[0];

  if (!classRow) return null;
  if (!isAdmin && classRow.teacherId !== teacherId) return null;

  const [students, classMeetings, attendanceRows, assignmentRows] = await Promise.all([
    db
      .select({
        id: user.id,
        name: user.name,
        email: user.email,
        nis: profiles.nis,
      })
      .from(enrollments)
      .innerJoin(user, eq(enrollments.studentId, user.id))
      .leftJoin(profiles, eq(profiles.userId, user.id))
      .where(eq(enrollments.classId, classId))
      .orderBy(asc(user.name)),
    db
      .select()
      .from(meetings)
      .where(eq(meetings.classId, classId))
      .orderBy(asc(meetings.number)),
    db
      .select({
        meetingId: attendance.meetingId,
        studentId: attendance.studentId,
        status: attendance.status,
        note: attendance.note,
      })
      .from(attendance)
      .innerJoin(meetings, eq(attendance.meetingId, meetings.id))
      .where(eq(meetings.classId, classId)),
    db
      .select({
        id: assignments.id,
        title: assignments.title,
        kind: assignments.kind,
        maxScore: assignments.maxScore,
        dueAt: assignments.dueAt,
        meetingId: assignments.meetingId,
        submissionCount: sql<number>`count(${submissions.id})::int`,
      })
      .from(assignments)
      .leftJoin(submissions, eq(submissions.assignmentId, assignments.id))
      .where(eq(assignments.classId, classId))
      .groupBy(assignments.id)
      .orderBy(desc(assignments.createdAt)),
  ]);

  return { classRow, students, meetings: classMeetings, attendance: attendanceRows, assignments: assignmentRows };
}

export async function getTeacherDashboard(teacherId: string, isAdmin: boolean) {
  const teacherClasses = await listTeacherClasses(teacherId, isAdmin);
  const classIds = teacherClasses.map((row) => row.id);

  const [pendingRows, studentCountRow, attendanceCounts] = await Promise.all([
    classIds.length
      ? db
          .select({
            id: submissions.id,
            studentName: user.name,
            assignmentTitle: assignments.title,
            className: classes.name,
            submittedAt: submissions.submittedAt,
            maxScore: assignments.maxScore,
          })
          .from(submissions)
          .innerJoin(assignments, eq(submissions.assignmentId, assignments.id))
          .innerJoin(classes, eq(assignments.classId, classes.id))
          .innerJoin(user, eq(submissions.studentId, user.id))
          .where(and(inArray(assignments.classId, classIds), isNull(submissions.score)))
          .orderBy(desc(submissions.submittedAt))
          .limit(8)
      : Promise.resolve([]),
    classIds.length
      ? db
          .select({ total: sql<number>`count(distinct ${enrollments.studentId})::int` })
          .from(enrollments)
          .where(inArray(enrollments.classId, classIds))
      : Promise.resolve([{ total: 0 }]),
    classIds.length
      ? db
          .select({ status: attendance.status, total: sql<number>`count(*)::int` })
          .from(attendance)
          .innerJoin(meetings, eq(attendance.meetingId, meetings.id))
          .where(inArray(meetings.classId, classIds))
          .groupBy(attendance.status)
      : Promise.resolve([]),
  ]);

  const attendanceMap = Object.fromEntries(
    attendanceCounts.map((row) => [row.status, row.total]),
  ) as Record<string, number>;
  const attendanceTotal = attendanceCounts.reduce((sum, row) => sum + row.total, 0);

  return {
    classes: teacherClasses,
    pending: pendingRows,
    studentCount: studentCountRow[0]?.total ?? 0,
    attendance: {
      counts: attendanceMap,
      rate: attendanceTotal
        ? Math.round(((attendanceMap.hadir ?? 0) / attendanceTotal) * 100)
        : 0,
    },
  };
}

export async function listSubmissionsForTeacher(teacherId: string, isAdmin: boolean) {
  const base = db
    .select({
      id: submissions.id,
      studentId: submissions.studentId,
      studentName: user.name,
      className: classes.name,
      assignmentTitle: assignments.title,
      assignmentKind: assignments.kind,
      maxScore: assignments.maxScore,
      link: submissions.link,
      content: submissions.content,
      note: submissions.note,
      fileName: submissions.fileName,
      filePath: submissions.filePath,
      score: submissions.score,
      feedback: submissions.feedback,
      submittedAt: submissions.submittedAt,
      gradedAt: submissions.gradedAt,
      classId: classes.id,
    })
    .from(submissions)
    .innerJoin(assignments, eq(submissions.assignmentId, assignments.id))
    .innerJoin(classes, eq(assignments.classId, classes.id))
    .innerJoin(user, eq(submissions.studentId, user.id));

  const filtered = isAdmin ? base : base.where(eq(classes.teacherId, teacherId));
  return filtered.orderBy(asc(submissions.score), desc(submissions.submittedAt));
}

export type ReportRow = {
  studentId: string;
  name: string;
  nis: string | null;
  preTest: number | null;
  postTest: number | null;
  testAverage: number | null;
  taskAverage: number | null;
  projectScore: number | null;
  attitudeScore: number | null;
  finalScore: number | null;
  nGain: number | null;
  present: number;
  totalMeetings: number;
};

export async function getClassReport(
  classId: number,
  teacherId: string,
  isAdmin: boolean,
): Promise<{ className: string; rows: ReportRow[] } | null> {
  const detail = await getClassDetail(classId, teacherId, isAdmin);
  if (!detail) return null;

  const { classRow, students, meetings: classMeetings } = detail;
  const studentIds = students.map((student) => student.id);

  if (studentIds.length === 0) {
    return { className: classRow.name, rows: [] };
  }

  const [attemptRows, submissionRows, attendanceRows] = await Promise.all([
    db
      .select({
        studentId: attempts.studentId,
        quizId: attempts.quizId,
        score: attempts.score,
        kind: quizzes.kind,
        submittedAt: attempts.submittedAt,
      })
      .from(attempts)
      .innerJoin(quizzes, eq(attempts.quizId, quizzes.id))
      .where(inArray(attempts.studentId, studentIds))
      .orderBy(desc(attempts.submittedAt)),
    db
      .select({
        studentId: submissions.studentId,
        score: submissions.score,
        maxScore: assignments.maxScore,
        kind: assignments.kind,
      })
      .from(submissions)
      .innerJoin(assignments, eq(submissions.assignmentId, assignments.id))
      .where(and(eq(assignments.classId, classId), sql`${submissions.score} is not null`)),
    db
      .select({ studentId: attendance.studentId, status: attendance.status })
      .from(attendance)
      .innerJoin(meetings, eq(attendance.meetingId, meetings.id))
      .where(eq(meetings.classId, classId)),
  ]);

  const seenAttempts = new Set<string>();
  const latestAttempts = attemptRows.filter((row) => {
    const key = `${row.studentId}:${row.quizId}`;
    if (seenAttempts.has(key)) return false;
    seenAttempts.add(key);
    return true;
  });

  const rows: ReportRow[] = students.map((student) => {
    const attempts = latestAttempts.filter((row) => row.studentId === student.id);
    const preTest = attempts.find((row) => row.kind === "pretest")?.score ?? null;
    const postTest = attempts.find((row) => row.kind === "posttest")?.score ?? null;
    const testScores = [preTest, postTest].filter((value): value is number => value !== null);
    const testAverage = testScores.length
      ? Math.round(testScores.reduce((sum, value) => sum + value, 0) / testScores.length)
      : null;

    const graded = submissionRows.filter(
      (row) => row.studentId === student.id && row.score !== null,
    );
    const normalize = (score: number, maxScore: number) =>
      maxScore > 0 ? (score / maxScore) * 100 : 0;

    const taskScores = graded
      .filter((row) => row.kind !== "proyek")
      .map((row) => normalize(row.score as number, row.maxScore));
    const projectScores = graded
      .filter((row) => row.kind === "proyek")
      .map((row) => normalize(row.score as number, row.maxScore));

    const taskAverage = taskScores.length
      ? Math.round(taskScores.reduce((sum, value) => sum + value, 0) / taskScores.length)
      : null;
    const projectScore = projectScores.length
      ? Math.round(projectScores.reduce((sum, value) => sum + value, 0) / projectScores.length)
      : null;

    const present = attendanceRows.filter(
      (row) => row.studentId === student.id && row.status === "hadir",
    ).length;
    const totalMeetings = classMeetings.length;
    const attitudeScore = totalMeetings
      ? Math.round((present / totalMeetings) * 100)
      : null;

    const finalScore = finalGrade({ testAverage, taskAverage, projectScore, attitudeScore });

    return {
      studentId: student.id,
      name: student.name,
      nis: student.nis,
      preTest,
      postTest,
      testAverage,
      taskAverage,
      projectScore,
      attitudeScore,
      finalScore,
      nGain: nGain(preTest, postTest),
      present,
      totalMeetings,
    };
  });

  return { className: classRow.name, rows };
}
