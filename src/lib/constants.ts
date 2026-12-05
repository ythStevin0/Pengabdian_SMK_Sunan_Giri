export const PROGRAM_NAME = "RuangTumbuh";
export const PROGRAM_TAGLINE =
  "Ruang belajar digital untuk tumbuh, berkarya, dan berdaya.";
export const SCHOOL_NAME = "SMK Sunan Giri Menganti";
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
  siswa: "Siswa",
  guru: "Guru",
  admin: "Admin",
};
