import { describe, expect, it } from "vitest";
import {
  attendanceRate,
  finalGrade,
  gradeLetter,
  levelFromXp,
  levelProgress,
  nGain,
  nGainCategory,
  scoreAttempt,
} from "@/features/learning/grading";

describe("scoreAttempt", () => {
  const questions = [
    { id: 1, correctIndex: 1, points: 1 },
    { id: 2, correctIndex: 0, points: 1 },
    { id: 3, correctIndex: 3, points: 2 },
  ];

  it("menghitung skor berbobot dan jumlah jawaban benar", () => {
    expect(scoreAttempt(questions, [1, 0, 2])).toMatchObject({
      score: 50,
      correctCount: 2,
      totalQuestions: 3,
      earnedPoints: 2,
      totalPoints: 4,
    });
  });

  it("memberi nilai 0 untuk semua jawaban salah atau kosong", () => {
    expect(scoreAttempt(questions, [-1, -1, -1]).score).toBe(0);
  });

  it("memberi nilai 100 bila semua benar", () => {
    expect(scoreAttempt(questions, [1, 0, 3]).score).toBe(100);
  });

  it("tidak membagi dengan nol saat tidak ada soal", () => {
    expect(scoreAttempt([], []).score).toBe(0);
  });
});

describe("finalGrade", () => {
  it("menerapkan bobot 0,3 tes + 0,4 tugas + 0,2 proyek + 0,1 sikap", () => {
    expect(
      finalGrade({
        testAverage: 80,
        taskAverage: 90,
        projectScore: 85,
        attitudeScore: 100,
      }),
    ).toBe(87);
  });

  it("mengembalikan null bila salah satu komponen belum ada", () => {
    expect(
      finalGrade({
        testAverage: 80,
        taskAverage: null,
        projectScore: 85,
        attitudeScore: 100,
      }),
    ).toBeNull();
  });
});

describe("nGain", () => {
  it("menghitung kenaikan ternormalisasi", () => {
    expect(nGain(40, 80)).toBe(0.67);
    expect(nGain(50, 70)).toBe(0.4);
  });

  it("menangani nilai batas", () => {
    expect(nGain(100, 100)).toBe(1);
    expect(nGain(100, 90)).toBe(0);
    expect(nGain(null, 80)).toBeNull();
  });

  it("mengategorikan N-gain", () => {
    expect(nGainCategory(0.8)).toBe("Tinggi");
    expect(nGainCategory(0.4)).toBe("Sedang");
    expect(nGainCategory(0.1)).toBe("Rendah");
    expect(nGainCategory(0)).toBe("Tidak naik");
  });
});

describe("gradeLetter", () => {
  it("memetakan nilai ke huruf", () => {
    expect(gradeLetter(95)).toBe("A");
    expect(gradeLetter(80)).toBe("B");
    expect(gradeLetter(70)).toBe("C");
    expect(gradeLetter(60)).toBe("D");
    expect(gradeLetter(59)).toBe("E");
    expect(gradeLetter(null)).toBe("—");
  });
});

describe("level dan kehadiran", () => {
  it("menghitung level dari XP secara monoton", () => {
    expect(levelFromXp(0)).toBe(1);
    expect(levelFromXp(39)).toBe(1);
    expect(levelFromXp(40)).toBe(2);
    expect(levelFromXp(160)).toBe(3);
  });

  it("menghitung progres level tanpa melebihi 100", () => {
    const progress = levelProgress(100);
    expect(progress.level).toBe(2);
    expect(progress.progress).toBeGreaterThanOrEqual(0);
    expect(progress.progress).toBeLessThanOrEqual(100);
  });

  it("menghitung persentase kehadiran", () => {
    expect(attendanceRate(8, 10)).toBe(80);
    expect(attendanceRate(0, 0)).toBe(0);
  });
});
