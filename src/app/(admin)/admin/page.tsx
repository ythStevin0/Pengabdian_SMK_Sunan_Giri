import type { Metadata } from "next";
import {
  Activity,
  BookOpen,
  CalendarCheck,
  ClipboardCheck,
  FileSpreadsheet,
  Library,
  Users,
} from "lucide-react";
import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Stat } from "@/components/ui/feedback";
import { getActivityStats } from "@/features/activities/queries";
import {
  getAdminOverview,
  listAllClasses,
  listRecentSubmissions,
} from "@/features/admin/queries";
import { requireRole } from "@/lib/session";
import { cn, formatDateTime } from "@/lib/utils";

export const metadata: Metadata = { title: "Ringkasan Admin" };

export default async function AdminDashboardPage() {
  await requireRole(["admin"], "/admin");
  const [overview, classes, recent, activityStats] = await Promise.all([
    getAdminOverview(),
    listAllClasses(),
    listRecentSubmissions(),
    getActivityStats(),
  ]);

  return (
    <div>
      <PageHeader
        eyebrow="Panel administrator"
        title="Ringkasan sistem"
        description="Pantau pengguna, kelas, konten, dan aktivitas penilaian dalam satu tampilan."
        actions={
          <Badge tone="leaf">
            <Activity className="size-3.5" /> Sistem aktif
          </Badge>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat
          label="Pengguna"
          value={overview.users}
          hint={`${overview.roles.siswa ?? 0} siswa · ${overview.roles.admin ?? 0} admin`}
          icon={<Users />}
        />
        <Stat
          label="Kegiatan"
          value={activityStats.total}
          hint={`${activityStats.published} dipublikasikan · ${activityStats.draft} draft`}
          icon={<CalendarCheck />}
        />
        <Stat label="Materi" value={overview.materials} hint="Tema ruang belajar" icon={<BookOpen />} />
        <Stat
          label="Menunggu nilai"
          value={overview.pending}
          hint="Kiriman tugas tanpa nilai"
          icon={<ClipboardCheck />}
        />
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {[
          {
            href: "/admin/pengguna",
            icon: Users,
            title: "Kelola pengguna",
            body: "Lihat akun terdaftar dan atur peran pengguna.",
          },
          {
            href: "/admin/presensi",
            icon: CalendarCheck,
            title: "Kelola presensi",
            body: "Buat kegiatan, publikasikan presensi, dan lihat rekap kehadiran.",
          },
          {
            href: "/admin/materi",
            icon: Library,
            title: "Kelola materi",
            body: "Terbitkan materi dalam format Markdown tanpa mengubah kode.",
          },
        ].map((item) => (
          <Link key={item.href} href={item.href} className="group">
            <Card className="h-full p-5 transition-colors group-hover:border-leaf-300">
              <span className="grid size-11 place-items-center rounded-2xl bg-leaf-50 text-leaf-700 dark:bg-leaf-900/50 dark:text-leaf-200">
                <item.icon className="size-5" />
              </span>
              <h2 className="mt-3 font-display text-lg font-bold text-ink dark:text-leaf-50">
                {item.title}
              </h2>
              <p className="mt-1 text-sm text-muted">{item.body}</p>
            </Card>
          </Link>
        ))}
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-[1.2fr_0.8fr]">
        <Card className="p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-ink dark:text-leaf-50">Kelas terdaftar</h2>
            <Link
              href="/admin/kelas"
              className="text-xs font-semibold text-leaf-700 hover:underline dark:text-leaf-300"
            >
              Kelola
            </Link>
          </div>
          <div className="space-y-2">
            {classes.length === 0 ? (
              <p className="text-sm text-muted">Belum ada kelas.</p>
            ) : (
              classes.slice(0, 6).map((classRow) => (
                <div
                  key={classRow.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-line px-3.5 py-2.5"
                >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-ink dark:text-leaf-50">
                        {classRow.name}
                      </p>
                      <p className="text-xs text-muted">
                        {classRow.studentCount} siswa
                      </p>
                    </div>
                    <Link
                      href={`/admin/kelas/${classRow.id}`}
                      className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
                    >
                      Buka
                    </Link>
                </div>
              ))
            )}
          </div>
        </Card>

        <Card className="p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-ink dark:text-leaf-50">Kiriman terbaru</h2>
            <FileSpreadsheet className="size-4 text-muted" />
          </div>
          {recent.length === 0 ? (
            <p className="text-sm text-muted">Belum ada kiriman tugas.</p>
          ) : (
            <ul className="space-y-2.5">
              {recent.map((row) => (
                <li key={row.id} className="rounded-xl border border-line p-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-ink dark:text-leaf-50">
                        {row.studentName}
                      </p>
                      <p className="truncate text-xs text-muted">{row.assignmentTitle}</p>
                      <p className="text-[11px] text-muted">{formatDateTime(row.submittedAt)}</p>
                    </div>
                    <Badge tone={row.score === null ? "sun" : "leaf"}>
                      {row.score === null ? "Menunggu" : row.score}
                    </Badge>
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
