import { NextResponse } from "next/server";
import { getClassReport } from "@/features/classes/queries";
import { gradeLetter } from "@/features/learning/grading";
import { getSessionUser } from "@/lib/session";

function csvCell(value: unknown): string {
  const text = value === null || value === undefined ? "" : String(value);
  return `"${text.replaceAll('"', '""')}"`;
}

export async function GET(request: Request) {
  const user = await getSessionUser();
  if (!user || (user.role !== "guru" && user.role !== "admin")) {
    return NextResponse.json({ error: "Tidak berhak" }, { status: 401 });
  }

  const classId = Number(new URL(request.url).searchParams.get("classId"));
  if (!Number.isFinite(classId)) {
    return NextResponse.json({ error: "Kelas tidak valid" }, { status: 400 });
  }

  const report = await getClassReport(classId, user.id, user.role === "admin");
  if (!report) {
    return NextResponse.json({ error: "Kelas tidak ditemukan" }, { status: 404 });
  }

  const header = [
    "No",
    "Nama",
    "NIS",
    "Pre-test",
    "Post-test",
    "Rata-rata Tes",
    "Rata-rata Tugas",
    "Proyek",
    "Sikap",
    "N-gain",
    "Hadir",
    "Total Pertemuan",
    "Nilai Akhir",
    "Huruf",
  ];

  const lines = [header.map(csvCell).join(",")];
  report.rows.forEach((row, index) => {
    lines.push(
      [
        index + 1,
        row.name,
        row.nis ?? "",
        row.preTest ?? "",
        row.postTest ?? "",
        row.testAverage ?? "",
        row.taskAverage ?? "",
        row.projectScore ?? "",
        row.attitudeScore ?? "",
        row.nGain ?? "",
        row.present,
        row.totalMeetings,
        row.finalScore ?? "",
        gradeLetter(row.finalScore),
      ]
        .map(csvCell)
        .join(","),
    );
  });

  const filename = `laporan-${report.className.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.csv`;
  return new NextResponse(`\uFEFF${lines.join("\r\n")}`, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "no-store",
    },
  });
}
