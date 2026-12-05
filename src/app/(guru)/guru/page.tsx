import type { Metadata } from "next";
import {
  ArrowRight,
  CalendarCheck,
  ClipboardCheck,
  Plus,
  School,
  Users,
} from "lucide-react";
import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState, Stat } from "@/components/ui/feedback";
import { getTeacherDashboard } from "@/features/classes/queries";
import { requireUser } from "@/lib/session";
import { cn, formatDateTime } from "@/lib/utils";

export const metadata: Metadata = { title: "Dashboard Guru" };

export default async function TeacherDashboardPage() {
  const user = await requireUser("/guru");
  const data = await getTeacherDashboard(user.id, user.role === "admin");
  const isAdmin = user.role === "admin";

  return (
    <div>
      <PageHeader
        eyebrow={isAdmin ? "Pantauan admin" : "Ruang guru"}
        title={`Selamat datang, ${user.name.split(" ")[0]}`}
        description="Kelola kelas, buka presensi, nilai karya siswa, dan siapkan laporan program."
        actions={
          <Link
            href={isAdmin ? "/admin/kelas" : "/guru/kelas"}
            className={cn(buttonVariants({ size: "sm" }))}
          >
            <Plus /> Kelola kelas
          </Link>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Kelas" value={data.classes.length} hint="Kelas yang kamu ampu" icon={<School />} />
        <Stat label="Siswa" value={data.studentCount} hint="Siswa terdaftar" icon={<Users />} />
        <Stat
          label="Menunggu penilaian"
          value={data.pending.length}
          hint="Kiriman tugas tanpa nilai"
          icon={<ClipboardCheck />}
        />
        <Stat
          label="Kehadiran kelas"
          value={`${data.attendance.rate}%`}
          hint={`Hadir ${data.attendance.counts.hadir ?? 0} catatan`}
          icon={<CalendarCheck />}
        />
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-[1.15fr_0.85fr]">
        <Card className="p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-ink dark:text-leaf-50">Kelasmu</h2>
            <Link
              href={isAdmin ? "/admin/kelas" : "/guru/kelas"}
              className="text-xs font-semibold text-leaf-700 hover:underline dark:text-leaf-300"
            >
              Semua kelas
            </Link>
          </div>
          {data.classes.length === 0 ? (
            <EmptyState
              icon={<School />}
              title="Belum ada kelas"
              description="Buat kelas pertama, lalu tambahkan siswa dengan email atau NIS."
              action={
                <Link href={isAdmin ? "/admin/kelas" : "/guru/kelas"} className={cn(buttonVariants({ size: "sm" }))}>
                  Buat kelas
                </Link>
              }
            />
          ) : (
            <div className="space-y-2.5">
              {data.classes.map((classRow) => (
                <Link
                  key={classRow.id}
                  href={`/guru/kelas/${classRow.id}`}
                  className="group flex items-center justify-between gap-3 rounded-xl border border-line p-3.5 transition-colors hover:border-leaf-300 hover:bg-leaf-50/50 dark:hover:bg-leaf-900/30"
                >
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-ink group-hover:text-leaf-700 dark:text-leaf-50">
                      {classRow.name}
                    </p>
                    <p className="mt-0.5 text-xs text-muted">
                      Kode {classRow.code} · {classRow.studentCount} siswa · {classRow.meetingCount} pertemuan
                    </p>
                  </div>
                  <ArrowRight className="size-4 shrink-0 text-muted transition-transform group-hover:translate-x-0.5" />
                </Link>
              ))}
            </div>
          )}
        </Card>

        <Card className="p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-ink dark:text-leaf-50">
              Perlu dinilai
            </h2>
            <Link
              href="/guru/penilaian"
              className="text-xs font-semibold text-leaf-700 hover:underline dark:text-leaf-300"
            >
              Buka penilaian
            </Link>
          </div>
          {data.pending.length === 0 ? (
            <EmptyState
              icon={<ClipboardCheck />}
              title="Semua sudah dinilai"
              description="Tidak ada kiriman yang menunggu. Kerja bagus!"
            />
          ) : (
            <ul className="space-y-2.5">
              {data.pending.map((row) => (
                <li key={row.id} className="rounded-xl border border-line p-3.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-ink dark:text-leaf-50">
                        {row.studentName}
                      </p>
                      <p className="mt-0.5 truncate text-xs text-muted">
                        {row.assignmentTitle} · {row.className}
                      </p>
                      <p className="mt-1 text-[11px] text-muted">
                        Dikumpulkan {formatDateTime(row.submittedAt)}
                      </p>
                    </div>
                    <Badge tone="sun">Baru</Badge>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
