import { relations } from "drizzle-orm";
import {
  bigint,
  boolean,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";

/* -------------------------------------------------------------------------- */
/* Tabel autentikasi Better Auth                                              */
/* -------------------------------------------------------------------------- */

export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").default(false).notNull(),
  image: text("image"),
  role: text("role").default("siswa").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const session = pgTable(
  "session",
  {
    id: text("id").primaryKey(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    token: text("token").notNull().unique(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
  },
  (table) => [index("session_user_idx").on(table.userId)],
);

export const account = pgTable(
  "account",
  {
    id: text("id").primaryKey(),
    accountId: text("account_id").notNull(),
    providerId: text("provider_id").notNull(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    idToken: text("id_token"),
    accessTokenExpiresAt: timestamp("access_token_expires_at", { withTimezone: true }),
    refreshTokenExpiresAt: timestamp("refresh_token_expires_at", { withTimezone: true }),
    scope: text("scope"),
    password: text("password"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index("account_user_idx").on(table.userId)],
);

export const verification = pgTable(
  "verification",
  {
    id: text("id").primaryKey(),
    identifier: text("identifier").notNull(),
    value: text("value").notNull(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index("verification_identifier_idx").on(table.identifier)],
);

/* -------------------------------------------------------------------------- */
/* Profil, kelas, dan kehadiran                                               */
/* -------------------------------------------------------------------------- */

export const profiles = pgTable("profiles", {
  id: bigint("id", { mode: "number" }).generatedAlwaysAsIdentity().primaryKey(),
  userId: text("user_id")
    .notNull()
    .unique()
    .references(() => user.id, { onDelete: "cascade" }),
  nis: text("nis").unique(),
  phone: text("phone"),
  bio: text("bio"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const classes = pgTable("classes", {
  id: bigint("id", { mode: "number" }).generatedAlwaysAsIdentity().primaryKey(),
  name: text("name").notNull(),
  code: text("code").notNull().unique(),
  description: text("description"),
  academicYear: text("academic_year").default("2026/2027").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const enrollments = pgTable(
  "enrollments",
  {
    id: bigint("id", { mode: "number" }).generatedAlwaysAsIdentity().primaryKey(),
    classId: bigint("class_id", { mode: "number" })
      .notNull()
      .references(() => classes.id, { onDelete: "cascade" }),
    studentId: text("student_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("enrollments_class_student_unique").on(table.classId, table.studentId),
    index("enrollments_student_idx").on(table.studentId),
  ],
);

export const meetings = pgTable(
  "meetings",
  {
    id: bigint("id", { mode: "number" }).generatedAlwaysAsIdentity().primaryKey(),
    classId: bigint("class_id", { mode: "number" })
      .notNull()
      .references(() => classes.id, { onDelete: "cascade" }),
    number: integer("number").notNull(),
    title: text("title").notNull(),
    topic: text("topic"),
    scheduledAt: timestamp("scheduled_at", { withTimezone: true }),
    attendanceCode: text("attendance_code"),
    codeActive: boolean("code_active").default(false).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [uniqueIndex("meetings_class_number_unique").on(table.classId, table.number)],
);

export const attendanceStatus = pgEnum("attendance_status", [
  "hadir",
  "izin",
  "sakit",
  "alfa",
]);

export const attendance = pgTable(
  "attendance",
  {
    id: bigint("id", { mode: "number" }).generatedAlwaysAsIdentity().primaryKey(),
    meetingId: bigint("meeting_id", { mode: "number" })
      .notNull()
      .references(() => meetings.id, { onDelete: "cascade" }),
    studentId: text("student_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    status: attendanceStatus("status").notNull(),
    note: text("note"),
    markedBy: text("marked_by").references(() => user.id, { onDelete: "set null" }),
    markedAt: timestamp("marked_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("attendance_meeting_student_unique").on(table.meetingId, table.studentId),
    index("attendance_student_idx").on(table.studentId),
  ],
);

/* -------------------------------------------------------------------------- */
/* Materi dan asesmen                                                         */
/* -------------------------------------------------------------------------- */

export const materials = pgTable(
  "materials",
  {
    id: bigint("id", { mode: "number" }).generatedAlwaysAsIdentity().primaryKey(),
    slug: text("slug").notNull().unique(),
    title: text("title").notNull(),
    excerpt: text("excerpt"),
    content: text("content").notNull(),
    meetingNumber: integer("meeting_number"),
    published: boolean("published").default(true).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index("materials_meeting_idx").on(table.meetingNumber)],
);

export const quizKind = pgEnum("quiz_kind", ["pretest", "posttest", "kuis"]);

export const quizzes = pgTable("quizzes", {
  id: bigint("id", { mode: "number" }).generatedAlwaysAsIdentity().primaryKey(),
  title: text("title").notNull(),
  description: text("description"),
  kind: quizKind("kind").default("kuis").notNull(),
  passingScore: integer("passing_score").default(70).notNull(),
  published: boolean("published").default(true).notNull(),
  meetingNumber: integer("meeting_number"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const questions = pgTable(
  "questions",
  {
    id: bigint("id", { mode: "number" }).generatedAlwaysAsIdentity().primaryKey(),
    quizId: bigint("quiz_id", { mode: "number" })
      .notNull()
      .references(() => quizzes.id, { onDelete: "cascade" }),
    prompt: text("prompt").notNull(),
    options: jsonb("options").$type<string[]>().notNull(),
    correctIndex: integer("correct_index").notNull(),
    points: integer("points").default(1).notNull(),
    position: integer("position").default(0).notNull(),
  },
  (table) => [index("questions_quiz_idx").on(table.quizId)],
);

export const attempts = pgTable(
  "attempts",
  {
    id: bigint("id", { mode: "number" }).generatedAlwaysAsIdentity().primaryKey(),
    quizId: bigint("quiz_id", { mode: "number" })
      .notNull()
      .references(() => quizzes.id, { onDelete: "cascade" }),
    studentId: text("student_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    answers: jsonb("answers").$type<number[]>().notNull(),
    score: integer("score").notNull(),
    correctCount: integer("correct_count").notNull(),
    submittedAt: timestamp("submitted_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index("attempts_quiz_student_idx").on(table.quizId, table.studentId),
    index("attempts_student_idx").on(table.studentId),
  ],
);

/* -------------------------------------------------------------------------- */
/* Tugas, produk, dan rubrik                                                  */
/* -------------------------------------------------------------------------- */

export const assignments = pgTable(
  "assignments",
  {
    id: bigint("id", { mode: "number" }).generatedAlwaysAsIdentity().primaryKey(),
    classId: bigint("class_id", { mode: "number" })
      .notNull()
      .references(() => classes.id, { onDelete: "cascade" }),
    meetingId: bigint("meeting_id", { mode: "number" }).references(() => meetings.id, {
      onDelete: "set null",
    }),
    title: text("title").notNull(),
    description: text("description"),
    kind: text("kind").default("tugas").notNull(),
    maxScore: integer("max_score").default(100).notNull(),
    dueAt: timestamp("due_at", { withTimezone: true }),
    createdBy: text("created_by").references(() => user.id, { onDelete: "set null" }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index("assignments_class_idx").on(table.classId)],
);

export const submissions = pgTable(
  "submissions",
  {
    id: bigint("id", { mode: "number" }).generatedAlwaysAsIdentity().primaryKey(),
    assignmentId: bigint("assignment_id", { mode: "number" })
      .notNull()
      .references(() => assignments.id, { onDelete: "cascade" }),
    studentId: text("student_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    link: text("link"),
    content: text("content"),
    note: text("note"),
    fileName: text("file_name"),
    filePath: text("file_path"),
    score: integer("score"),
    feedback: text("feedback"),
    gradedBy: text("graded_by").references(() => user.id, { onDelete: "set null" }),
    gradedAt: timestamp("graded_at", { withTimezone: true }),
    submittedAt: timestamp("submitted_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("submissions_assignment_student_unique").on(
      table.assignmentId,
      table.studentId,
    ),
    index("submissions_student_idx").on(table.studentId),
  ],
);

export const rubricScores = pgTable(
  "rubric_scores",
  {
    id: bigint("id", { mode: "number" }).generatedAlwaysAsIdentity().primaryKey(),
    submissionId: bigint("submission_id", { mode: "number" })
      .notNull()
      .references(() => submissions.id, { onDelete: "cascade" }),
    aspect: text("aspect").notNull(),
    score: integer("score").notNull(),
    comment: text("comment"),
  },
  (table) => [index("rubric_submission_idx").on(table.submissionId)],
);

/* -------------------------------------------------------------------------- */
/* Pengembangan diri dan gamifikasi                                           */
/* -------------------------------------------------------------------------- */

export const journals = pgTable(
  "journals",
  {
    id: bigint("id", { mode: "number" }).generatedAlwaysAsIdentity().primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    body: text("body").notNull(),
    mood: text("mood"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index("journals_user_idx").on(table.userId)],
);

export const goalStatus = pgEnum("goal_status", ["aktif", "selesai", "batal"]);

export const goals = pgTable(
  "goals",
  {
    id: bigint("id", { mode: "number" }).generatedAlwaysAsIdentity().primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    description: text("description"),
    status: goalStatus("status").default("aktif").notNull(),
    dueDate: timestamp("due_date", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index("goals_user_idx").on(table.userId)],
);

export const xpEvents = pgTable(
  "xp_events",
  {
    id: bigint("id", { mode: "number" }).generatedAlwaysAsIdentity().primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    amount: integer("amount").notNull(),
    reason: text("reason").notNull(),
    source: text("source").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index("xp_events_user_idx").on(table.userId)],
);

/* -------------------------------------------------------------------------- */
/* Kegiatan, presensi mandiri, eksplorasi diri, dan progres materi           */
/* -------------------------------------------------------------------------- */

export const activityStatus = pgEnum("activity_status", [
  "draft",
  "published",
  "closed",
]);

export const attendanceStatusSimple = pgEnum("attendance_status_simple", [
  "hadir",
  "izin",
  "sakit",
]);

export const activities = pgTable(
  "activities",
  {
    id: bigint("id", { mode: "number" }).generatedAlwaysAsIdentity().primaryKey(),
    title: text("title").notNull(),
    description: text("description"),
    location: text("location"),
    startsAt: timestamp("starts_at", { withTimezone: true }).notNull(),
    endsAt: timestamp("ends_at", { withTimezone: true }).notNull(),
    checkInDeadline: timestamp("check_in_deadline", { withTimezone: true }).notNull(),
    status: activityStatus("status").default("draft").notNull(),
    createdBy: text("created_by").references(() => user.id, { onDelete: "set null" }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index("activities_status_idx").on(table.status),
    index("activities_starts_idx").on(table.startsAt),
  ],
);

export const activityAttendance = pgTable(
  "activity_attendance",
  {
    id: bigint("id", { mode: "number" }).generatedAlwaysAsIdentity().primaryKey(),
    activityId: bigint("activity_id", { mode: "number" })
      .notNull()
      .references(() => activities.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    status: attendanceStatusSimple("status").default("hadir").notNull(),
    markedAt: timestamp("marked_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("activity_attendance_activity_user_unique").on(
      table.activityId,
      table.userId,
    ),
    index("activity_attendance_user_idx").on(table.userId),
  ],
);

export const explorationEntries = pgTable(
  "exploration_entries",
  {
    id: bigint("id", { mode: "number" }).generatedAlwaysAsIdentity().primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    theme: text("theme").notNull(),
    answers: jsonb("answers").$type<string[]>().notNull(),
    summary: text("summary"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index("exploration_entries_user_idx").on(table.userId),
    index("exploration_entries_theme_idx").on(table.theme),
  ],
);

export const materialProgress = pgTable(
  "material_progress",
  {
    id: bigint("id", { mode: "number" }).generatedAlwaysAsIdentity().primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    materialId: bigint("material_id", { mode: "number" })
      .notNull()
      .references(() => materials.id, { onDelete: "cascade" }),
    completedAt: timestamp("completed_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("material_progress_user_material_unique").on(
      table.userId,
      table.materialId,
    ),
    index("material_progress_user_idx").on(table.userId),
  ],
);

/* -------------------------------------------------------------------------- */
/* Relasi                                                                     */
/* -------------------------------------------------------------------------- */

export const userRelations = relations(user, ({ one, many }) => ({
  profile: one(profiles, { fields: [user.id], references: [profiles.userId] }),
  journals: many(journals),
  goals: many(goals),
  xpEvents: many(xpEvents),
  enrollments: many(enrollments),
}));

export const classRelations = relations(classes, ({ many }) => ({
  enrollments: many(enrollments),
  meetings: many(meetings),
  assignments: many(assignments),
}));

export const enrollmentRelations = relations(enrollments, ({ one }) => ({
  class: one(classes, { fields: [enrollments.classId], references: [classes.id] }),
  student: one(user, { fields: [enrollments.studentId], references: [user.id] }),
}));

export const meetingRelations = relations(meetings, ({ one, many }) => ({
  class: one(classes, { fields: [meetings.classId], references: [classes.id] }),
  attendance: many(attendance),
  assignments: many(assignments),
}));

export const attendanceRelations = relations(attendance, ({ one }) => ({
  meeting: one(meetings, { fields: [attendance.meetingId], references: [meetings.id] }),
  student: one(user, { fields: [attendance.studentId], references: [user.id] }),
}));

export const quizRelations = relations(quizzes, ({ many }) => ({
  questions: many(questions),
  attempts: many(attempts),
}));

export const questionRelations = relations(questions, ({ one }) => ({
  quiz: one(quizzes, { fields: [questions.quizId], references: [quizzes.id] }),
}));

export const attemptRelations = relations(attempts, ({ one }) => ({
  quiz: one(quizzes, { fields: [attempts.quizId], references: [quizzes.id] }),
  student: one(user, { fields: [attempts.studentId], references: [user.id] }),
}));

export const assignmentRelations = relations(assignments, ({ one, many }) => ({
  class: one(classes, { fields: [assignments.classId], references: [classes.id] }),
  meeting: one(meetings, { fields: [assignments.meetingId], references: [meetings.id] }),
  submissions: many(submissions),
}));

export const submissionRelations = relations(submissions, ({ one, many }) => ({
  assignment: one(assignments, {
    fields: [submissions.assignmentId],
    references: [assignments.id],
  }),
  student: one(user, { fields: [submissions.studentId], references: [user.id] }),
  rubricScores: many(rubricScores),
}));

export const rubricScoreRelations = relations(rubricScores, ({ one }) => ({
  submission: one(submissions, {
    fields: [rubricScores.submissionId],
    references: [submissions.id],
  }),
}));

export const journalRelations = relations(journals, ({ one }) => ({
  user: one(user, { fields: [journals.userId], references: [user.id] }),
}));

export const goalRelations = relations(goals, ({ one }) => ({
  user: one(user, { fields: [goals.userId], references: [user.id] }),
}));

export const xpEventRelations = relations(xpEvents, ({ one }) => ({
  user: one(user, { fields: [xpEvents.userId], references: [user.id] }),
}));

export const activityRelations = relations(activities, ({ many }) => ({
  attendance: many(activityAttendance),
}));

export const activityAttendanceRelations = relations(activityAttendance, ({ one }) => ({
  activity: one(activities, {
    fields: [activityAttendance.activityId],
    references: [activities.id],
  }),
  user: one(user, { fields: [activityAttendance.userId], references: [user.id] }),
}));

export const explorationEntryRelations = relations(explorationEntries, ({ one }) => ({
  user: one(user, { fields: [explorationEntries.userId], references: [user.id] }),
}));

export const materialProgressRelations = relations(materialProgress, ({ one }) => ({
  user: one(user, { fields: [materialProgress.userId], references: [user.id] }),
  material: one(materials, {
    fields: [materialProgress.materialId],
    references: [materials.id],
  }),
}));

export const schema = {
  user,
  session,
  account,
  verification,
  profiles,
  classes,
  enrollments,
  meetings,
  attendance,
  materials,
  quizzes,
  questions,
  attempts,
  assignments,
  submissions,
  rubricScores,
  journals,
  goals,
  xpEvents,
  activities,
  activityAttendance,
  explorationEntries,
  materialProgress,
};
