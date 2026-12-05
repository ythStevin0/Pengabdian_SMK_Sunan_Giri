export type ScorableQuestion = {
  id: number;
  correctIndex: number;
  points: number;
};

export type AttemptScore = {
  score: number;
  correctCount: number;
  totalQuestions: number;
  earnedPoints: number;
  totalPoints: number;
};

/**
 * Penilaian kuis dilakukan di server. Jawaban siswa tidak pernah dipercaya
 * sebagai nilai jadi.
 */
export function scoreAttempt(
  questions: ScorableQuestion[],
  answers: number[],
): AttemptScore {
  const totalPoints = questions.reduce((sum, question) => sum + question.points, 0);
  let earnedPoints = 0;
  let correctCount = 0;

  questions.forEach((question, index) => {
    if (answers[index] === question.correctIndex) {
      earnedPoints += question.points;
      correctCount += 1;
    }
  });

  const score =
    totalPoints > 0 ? Math.round((earnedPoints / totalPoints) * 100) : 0;

  return {
    score,
    correctCount,
    totalQuestions: questions.length,
    earnedPoints,
    totalPoints,
  };
}

export function finalGrade(input: {
  testAverage: number | null;
  taskAverage: number | null;
  projectScore: number | null;
  attitudeScore: number | null;
}): number | null {
  const values = [
    input.testAverage,
    input.taskAverage,
    input.projectScore,
    input.attitudeScore,
  ];
  if (values.some((value) => value === null)) return null;

  return Math.round(
    (input.testAverage ?? 0) * 0.3 +
      (input.taskAverage ?? 0) * 0.4 +
      (input.projectScore ?? 0) * 0.2 +
      (input.attitudeScore ?? 0) * 0.1,
  );
}

export function nGain(preTest: number | null, postTest: number | null): number | null {
  if (preTest === null || postTest === null) return null;
  if (preTest >= 100) return postTest >= 100 ? 1 : 0;
  return Number(((postTest - preTest) / (100 - preTest)).toFixed(2));
}

export function nGainCategory(value: number | null): string {
  if (value === null) return "Belum lengkap";
  if (value >= 0.7) return "Tinggi";
  if (value >= 0.3) return "Sedang";
  if (value > 0) return "Rendah";
  return "Tidak naik";
}

export function gradeLetter(score: number | null): string {
  if (score === null) return "—";
  if (score >= 90) return "A";
  if (score >= 80) return "B";
  if (score >= 70) return "C";
  if (score >= 60) return "D";
  return "E";
}

export function attendanceRate(present: number, total: number): number {
  if (total <= 0) return 0;
  return Math.round((present / total) * 100);
}

export function levelFromXp(totalXp: number): number {
  if (totalXp <= 0) return 1;
  return Math.floor(Math.sqrt(totalXp / 40)) + 1;
}

export function levelProgress(totalXp: number): {
  level: number;
  currentLevelXp: number;
  nextLevelXp: number;
  progress: number;
} {
  const level = levelFromXp(totalXp);
  const currentLevelXp = (level - 1) ** 2 * 40;
  const nextLevelXp = level ** 2 * 40;
  const span = nextLevelXp - currentLevelXp;
  const progress =
    span > 0
      ? Math.min(100, Math.round(((totalXp - currentLevelXp) / span) * 100))
      : 100;

  return { level, currentLevelXp, nextLevelXp, progress };
}
