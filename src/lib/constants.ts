export const PROGRAM_NAME = "RuangTumbuh";
export const PROGRAM_TAGLINE = "Kenali Diri, Tumbuh Lebih Baik.";
export const PROGRAM_DESCRIPTION =
  "Platform pengembangan diri untuk mengenali potensi, belajar, berefleksi, dan tumbuh bersama.";
export const MEETING_COUNT = 10;
export const MIN_ATTENDANCE = 8;
export const PASSING_SCORE = 70;

export const GRADE_WEIGHTS = {
  test: 0.3,
  task: 0.4,
  project: 0.2,
  attitude: 0.1,
} as const;

export const ATTENDANCE_LABELS: Record<string, string> = {
  hadir: "Hadir",
  izin: "Izin",
  sakit: "Sakit",
  alfa: "Alfa",
};

export const ROLE_LABELS: Record<string, string> = {
  siswa: "Pelajar",
  guru: "Mentor",
  admin: "Admin",
};
