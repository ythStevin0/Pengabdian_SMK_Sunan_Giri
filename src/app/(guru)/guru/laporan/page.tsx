import type { Metadata } from "next";
import { Download, FileSpreadsheet, LineChart, Users } from "lucide-react";
import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState, Stat } from "@/components/ui/feedback";
import { getClassReport, listTeacherClasses } from "@/features/classes/queries";
import { gradeLetter, nGainCategory } from "@/features/learning/grading";
import { requireRole } from "@/lib/session";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Laporan" };

export default async function ReportPage({
  searchParams,
}: {
  searchParams: Promise<{ classId?: string }>;
}) {
  const user = await requireRole(["guru", "admin"], "/guru/laporan");
  const [classes, query] = await Promise.all([
    listTeacherClasses(user.id, user.role === "admin"),
    searchParams,
  ]);

  const selectedId = Number(query.classId) || classes[0]?.id;
  const report =
    selectedId !== undefined
      ? await getClassReport(selectedId, user.id, user.role === "admin")
      : null;

  const rows = report?.rows ?? [];
  const averageFinal = rows.length
    ? Math.round(
        rows.reduce((sum, row) => sum + (row.finalScore ?? 0), 0) / rows.length,
      )
    : 0;
  const passed = rows.filter((row) => (row.finalScore ?? 0) >= 70).length;
  const highGain = rows.filter((row) => (row.nGain ?? 0) >= 0.7).length;

  return (
    <div>
      <PageHeader
        eyebrow="Dokumentasi program"
        title="Laporan hasil belajar"
        description="Rekap nilai akhir, N-gain, dan kehadiran. Formula: 0,3 tes + 0,4 tugas + 0,2 proyek + 0,1 sikap."
        actions={
          selectedId ? (
            <Link
              href={`/api/laporan?classId=${selectedId}`}
              className={cn(buttonVariants({ size: "sm" }))}
            >
              <Download /> Ekspor CSV
            </Link>
          ) : null
        }
      />

      {classes.length === 0 ? (
        <EmptyState
          icon={<FileSpreadsheet />}
          title="Belum ada kelas"
          description="Buat kelas dan tambahkan siswa terlebih dahulu."
        />
      ) : (
        <>
          <div className="mb-4 flex flex-wrap gap-2">
            {classes.map((classRow) => (
              <Link
                key={classRow.id}
                href={`/guru/laporan?classId=${classRow.id}`}
                className={cn(
                  buttonVariants({
                    variant: classRow.id === selectedId ? "primary" : "outline",
                    size: "sm",
                  }),
                )}
              >
                {classRow.name}
              </Link>
            ))}
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Stat label="Siswa" value={rows.length} icon={<Users />} />
            <Stat label="Rata-rata nilai akhir" value={averageFinal} icon={<LineChart />} />
            <Stat
              label="Tuntas (≥70)"
              value={`${passed}/${rows.length}`}
              hint={`${rows.length ? Math.round((passed / rows.length) * 100) : 0}% siswa`}
              icon={<FileSpreadsheet />}
            />
            <Stat
              label="N-gain tinggi"
              value={highGain}
              hint="Kenaikan pemahaman ≥ 0,7"
              icon={<LineChart />}
            />
          </div>

          <Card className="mt-5 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] text-sm">
                <thead>
                  <tr className="border-b border-line bg-slate-50 text-left text-xs uppercase tracking-wide text-muted dark:bg-slate-800/60">
                    <th className="px-4 py-3 font-semibold">Nama</th>
                    <th className="px-4 py-3 font-semibold">Pre</th>
                    <th className="px-4 py-3 font-semibold">Post</th>
                    <th className="px-4 py-3 font-semibold">Tes</th>
                    <th className="px-4 py-3 font-semibold">Tugas</th>
                    <th className="px-4 py-3 font-semibold">Proyek</th>
                    <th className="px-4 py-3 font-semibold">Sikap</th>
                    <th className="px-4 py-3 font-semibold">N-gain</th>
                    <th className="px-4 py-3 font-semibold">Hadir</th>
                    <th className="px-4 py-3 font-semibold">Nilai</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.length === 0 ? (
                    <tr>
                      <td colSpan={10} className="px-4 py-8 text-center text-muted">
                        Belum ada siswa di kelas ini.
                      </td>
                    </tr>
                  ) : (
                    rows.map((row) => (
                      <tr key={row.studentId} className="border-b border-line/70 last:border-0">
                        <td className="px-4 py-3">
                          <p className="font-medium text-ink dark:text-leaf-50">{row.name}</p>
                          <p className="text-xs text-muted">{row.nis ?? "—"}</p>
                        </td>
                        <td className="px-4 py-3">{row.preTest ?? "—"}</td>
                        <td className="px-4 py-3">{row.postTest ?? "—"}</td>
                        <td className="px-4 py-3">{row.testAverage ?? "—"}</td>
                        <td className="px-4 py-3">{row.taskAverage ?? "—"}</td>
                        <td className="px-4 py-3">{row.projectScore ?? "—"}</td>
                        <td className="px-4 py-3">{row.attitudeScore ?? "—"}</td>
                        <td className="px-4 py-3">
                          <span className="font-medium">{row.nGain ?? "—"}</span>
                          <span className="ml-1 text-xs text-muted">
                            {row.nGain !== null ? nGainCategory(row.nGain) : ""}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          {row.present}/{row.totalMeetings}
                        </td>
                        <td className="px-4 py-3">
                          <span className="font-display text-base font-bold text-ink dark:text-leaf-50">
                            {row.finalScore ?? "—"}
                          </span>
                          <Badge
                            tone={
                              (row.finalScore ?? 0) >= 80
                                ? "leaf"
                                : (row.finalScore ?? 0) >= 70
                                  ? "sky"
                                  : "danger"
                            }
                            className="ml-2"
                          >
                            {gradeLetter(row.finalScore)}
                          </Badge>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </Card>

          <p className="mt-3 text-xs text-muted">
            N-gain = (post-test − pre-test) / (100 − pre-test). Nilai kosong berarti data
            belum lengkap, bukan nol.
          </p>
        </>
      )}
    </div>
  );
}
