import { and, desc, eq, sql } from "drizzle-orm";
import { db, withRlsContext } from "@/db";
import {
  assignments,
  attempts,
  attendance,
  classes,
  enrollments,
  journals,
  materials,
  meetings,
  questions,
  quizzes,
  submissions,
  user,
  xpEvents,
} from "@/db/schema";
import { levelProgress } from "@/features/learning/grading";

export async function getStudentClass(studentId: string) {
  return (
    (await db
      .select({
        classId: classes.id,
        className: classes.name,
        classCode: classes.code,
        teacherId: classes.teacherId,
        teacherName: user.name,
      })
      .from(enrollments)
      .innerJoin(classes, eq(enrollments.classId, classes.id))
      .leftJoin(user, eq(classes.teacherId, user.id))
      .where(eq(enrollments.studentId, studentId))
      .limit(1))[0] ?? null
  );
}

export async function getStudentDashboard(studentId: string) {
  const studentClass = await getStudentClass(studentId);

  const [attendanceRows, latestAttempts, xpRow, journalRow, submissionRows, nextMeeting] =
    await Promise.all([
      studentClass
        ? db
            .select({ status: attendance.status })
            .from(attendance)
            .innerJoin(meetings, eq(attendance.meetingId, meetings.id))
            .where(
              and(
                eq(attendance.studentId, studentId),
                eq(meetings.classId, studentClass.classId),
              ),
            )
        : Promise.resolve([]),
      db
        .select({
          quizId: attempts.quizId,
          score: attempts.score,
          submittedAt: attempts.submittedAt,
        })
        .from(attempts)
        .where(eq(attempts.studentId, studentId))
        .orderBy(desc(attempts.submittedAt)),
      db
        .select({ total: sql<number>`coalesce(sum(${xpEvents.amount}), 0)::int` })
        .from(xpEvents)
        .where(eq(xpEvents.userId, studentId)),
      withRlsContext({ userId: studentId }, (tx) =>
        tx
          .select({ total: sql<number>`count(*)::int` })
          .from(journals)
          .where(eq(journals.userId, studentId)),
      ),
      studentClass
        ? db
            .select({
              total: sql<number>`count(${submissions.id})::int`,
              graded: sql<number>`count(${submissions.score})::int`,
            })
            .from(assignments)
            .leftJoin(
              submissions,
              and(
                eq(submissions.assignmentId, assignments.id),
                eq(submissions.studentId, studentId),
              ),
            )
            .where(eq(assignments.classId, studentClass.classId))
        : Promise.resolve([{ total: 0, graded: 0 }]),
      studentClass
        ? db
            .select({
              id: meetings.id,
              number: meetings.number,
              title: meetings.title,
              scheduledAt: meetings.scheduledAt,
              codeActive: meetings.codeActive,
            })
            .from(meetings)
            .where(eq(meetings.classId, studentClass.classId))
            .orderBy(meetings.number)
            .limit(1)
        : Promise.resolve([]),
    ]);

  const latestByQuiz = new Map<number, number>();
  for (const attempt of latestAttempts) {
    if (!latestByQuiz.has(attempt.quizId)) latestByQuiz.set(attempt.quizId, attempt.score);
  }
  const scores = [...latestByQuiz.values()];
  const averageScore = scores.length
    ? Math.round(scores.reduce((sum, value) => sum + value, 0) / scores.length)
    : null;

  const counts = attendanceRows.reduce(
    (acc, row) => {
      acc[row.status] += 1;
      return acc;
    },
    { hadir: 0, izin: 0, sakit: 0, alfa: 0 } as Record<string, number>,
  );

  const totalXp = xpRow[0]?.total ?? 0;

  return {
    studentClass,
    attendance: counts,
    averageScore,
    totalXp,
    level: levelProgress(totalXp),
    journalCount: journalRow[0]?.total ?? 0,
    submission: submissionRows[0] ?? { total: 0, graded: 0 },
    nextMeeting: nextMeeting[0] ?? null,
  };
}

export async function listMaterials() {
  return db
    .select({
      id: materials.id,
      slug: materials.slug,
      title: materials.title,
      excerpt: materials.excerpt,
      meetingNumber: materials.meetingNumber,
      createdAt: materials.createdAt,
    })
    .from(materials)
    .where(eq(materials.published, true))
    .orderBy(materials.meetingNumber, materials.title);
}

export async function getMaterialBySlug(slug: string) {
  return (
    (await db.select().from(materials).where(eq(materials.slug, slug)).limit(1))[0] ?? null
  );
}

export async function listQuizzes() {
  const rows = await db
    .select({
      id: quizzes.id,
      title: quizzes.title,
      description: quizzes.description,
      kind: quizzes.kind,
      passingScore: quizzes.passingScore,
      meetingNumber: quizzes.meetingNumber,
      questionCount: sql<number>`count(${questions.id})::int`,
    })
    .from(quizzes)
    .leftJoin(questions, eq(questions.quizId, quizzes.id))
    .where(eq(quizzes.published, true))
    .groupBy(quizzes.id)
    .orderBy(quizzes.meetingNumber, quizzes.id);

  return rows;
}

export async function getQuizWithQuestions(quizId: number) {
  const quiz = (
    await db.select().from(quizzes).where(eq(quizzes.id, quizId)).limit(1)
  )[0];
  if (!quiz) return null;

  const quizQuestions = await db
    .select()
    .from(questions)
    .where(eq(questions.quizId, quizId))
    .orderBy(questions.position, questions.id);

  return { quiz, questions: quizQuestions };
}

export async function getLatestAttemptsForStudent(studentId: string) {
  const rows = await db
    .select({
      quizId: attempts.quizId,
      score: attempts.score,
      correctCount: attempts.correctCount,
      submittedAt: attempts.submittedAt,
    })
    .from(attempts)
    .where(eq(attempts.studentId, studentId))
    .orderBy(desc(attempts.submittedAt));

  const map = new Map<number, (typeof rows)[number]>();
  for (const row of rows) {
    if (!map.has(row.quizId)) map.set(row.quizId, row);
  }
  return map;
}

export async function getAttemptDetail(attemptId: number, studentId: string) {
  const row = (
    await db
      .select({
        attempt: attempts,
        quiz: quizzes,
      })
      .from(attempts)
      .innerJoin(quizzes, eq(attempts.quizId, quizzes.id))
      .where(and(eq(attempts.id, attemptId), eq(attempts.studentId, studentId)))
      .limit(1)
  )[0];

  if (!row) return null;

  const quizQuestions = await db
    .select()
    .from(questions)
    .where(eq(questions.quizId, row.quiz.id))
    .orderBy(questions.position, questions.id);

  return { ...row, questions: quizQuestions };
}

export async function getStudentQuizHistory(studentId: string, quizId: number) {
  return db
    .select()
    .from(attempts)
    .where(and(eq(attempts.studentId, studentId), eq(attempts.quizId, quizId)))
    .orderBy(desc(attempts.submittedAt));
}

export async function getStudentAssignments(studentId: string) {
  const studentClass = await getStudentClass(studentId);
  if (!studentClass) return [];

  return db
    .select({
      id: assignments.id,
      title: assignments.title,
      description: assignments.description,
      kind: assignments.kind,
      maxScore: assignments.maxScore,
      dueAt: assignments.dueAt,
      meetingNumber: meetings.number,
      submissionId: submissions.id,
      score: submissions.score,
      feedback: submissions.feedback,
      submittedAt: submissions.submittedAt,
    })
    .from(assignments)
    .leftJoin(meetings, eq(assignments.meetingId, meetings.id))
    .leftJoin(
      submissions,
      and(
        eq(submissions.assignmentId, assignments.id),
        eq(submissions.studentId, studentId),
      ),
    )
    .where(eq(assignments.classId, studentClass.classId))
    .orderBy(assignments.dueAt, assignments.id);
}

export async function getAssignmentForStudent(assignmentId: number, studentId: string) {
  const studentClass = await getStudentClass(studentId);
  if (!studentClass) return null;

  const row = (
    await db
      .select({
        id: assignments.id,
        title: assignments.title,
        description: assignments.description,
        kind: assignments.kind,
        maxScore: assignments.maxScore,
        dueAt: assignments.dueAt,
        classId: assignments.classId,
        meetingNumber: meetings.number,
        submissionId: submissions.id,
        link: submissions.link,
        content: submissions.content,
        note: submissions.note,
        fileName: submissions.fileName,
        filePath: submissions.filePath,
        score: submissions.score,
        feedback: submissions.feedback,
        submittedAt: submissions.submittedAt,
      })
      .from(assignments)
      .leftJoin(meetings, eq(assignments.meetingId, meetings.id))
      .leftJoin(
        submissions,
        and(
          eq(submissions.assignmentId, assignments.id),
          eq(submissions.studentId, studentId),
        ),
      )
      .where(and(eq(assignments.id, assignmentId), eq(assignments.classId, studentClass.classId)))
      .limit(1)
  )[0];

  return row ?? null;
}

export async function getStudentAttendance(studentId: string) {
  return db
    .select({
      meetingId: meetings.id,
      number: meetings.number,
      title: meetings.title,
      scheduledAt: meetings.scheduledAt,
      codeActive: meetings.codeActive,
      status: attendance.status,
      note: attendance.note,
    })
    .from(meetings)
    .leftJoin(
      attendance,
      and(eq(attendance.meetingId, meetings.id), eq(attendance.studentId, studentId)),
    )
    .innerJoin(
      enrollments,
      and(eq(enrollments.classId, meetings.classId), eq(enrollments.studentId, studentId)),
    )
    .orderBy(meetings.number);
}

export async function getActiveAttendance(studentId: string) {
  return (
    await db
      .select({
        meetingId: meetings.id,
        number: meetings.number,
        title: meetings.title,
        className: classes.name,
        codeActive: meetings.codeActive,
        status: attendance.status,
      })
      .from(meetings)
      .innerJoin(classes, eq(meetings.classId, classes.id))
      .innerJoin(
        enrollments,
        and(eq(enrollments.classId, classes.id), eq(enrollments.studentId, studentId)),
      )
      .leftJoin(
        attendance,
        and(eq(attendance.meetingId, meetings.id), eq(attendance.studentId, studentId)),
      )
      .where(eq(meetings.codeActive, true))
      .orderBy(desc(meetings.number))
      .limit(1)
  )[0] ?? null;
}
