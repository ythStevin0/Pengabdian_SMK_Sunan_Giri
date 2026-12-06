import type { Metadata } from "next";
import {
  ArrowRight,
  BookOpen,
  CalendarCheck,
  ClipboardCheck,
  Flame,
  NotebookPen,
  Sparkles,
  Trophy,
} from "lucide-react";
import Link from "next/link";
import { FlashMessage } from "@/components/flash-message";
import { PageHeader, SectionTitle } from "@/components/page-header";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState, Stat } from "@/components/ui/feedback";
import { Progress } from "@/components/ui/progress";
import { MIN_ATTENDANCE, PROGRAM_NAME } from "@/lib/constants";
import { requireUser } from "@/lib/session";
import { cn, formatDate } from "@/lib/utils";
import { getStudentDashboard, listMaterials } from "@/features/learning/queries";

export const metadata: Metadata = { title: "Dashboard" };

export default async function StudentDashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; error?: string }>;
}) {
  const user = await requireUser("/dashboard");
  const [data, materials, params] = await Promise.all([
    getStudentDashboard(user.id),
    listMaterials(),
    searchParams,
  ]);

  const firstName = user.name.split(" ")[0];
  const attendanceTarget = MIN_ATTENDANCE;
  const latestMaterials = materials.slice(0, 3);

  return (
    <div>
      <FlashMessage ok={params.ok} error={params.error} />
      <PageHeader
        eyebrow={`${PROGRAM_NAME} · Perjalananmu`}
        title={`Halo, ${firstName}!`}
        description={
          data.studentClass
            ? `Kamu terdaftar di ${data.studentClass.className}. Teruskan langkah kecilmu hari ini.`
            : "Akunmu belum terhubung ke kelas. Hubungi guru pendamping untuk didaftarkan."
        }
        actions={
          <Link href="/materi" className={cn(buttonVariants({ size: "sm" }))}>
            <BookOpen /> Buka materi
          </Link>
        }
      />

      {!data.studentClass ? (
        <EmptyState
          icon={<BookOpen />}
          title="Belum ada kelas"
          description="Minta guru atau admin mendaftarkan akunmu ke kelas pelatihan agar materi, kuis, dan tugas muncul di sini."
          className="mb-6"
        />
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat
          label="Total XP"
          value={data.totalXp}
          hint={`Level ${data.level.level} · ${data.level.progress}% menuju level berikutnya`}
          icon={<Flame />}
        />
        <Stat
          label="Rata-rata nilai"
          value={data.averageScore ?? "—"}
          hint="Dari kuis dan tes terakhir"
          icon={<ClipboardCheck />}
        />
        <Stat
          label="Kehadiran"
          value={`${data.attendance.hadir}/${attendanceTarget}`}
          hint={`Hadir ${data.attendance.hadir} · Izin ${data.attendance.izin} · Sakit ${data.attendance.sakit} · Alfa ${data.attendance.alfa}`}
          icon={<CalendarCheck />}
        />
        <Stat
          label="Tugas dinilai"
          value={`${data.submission.graded}/${data.submission.total}`}
          hint="Tugas dan produk yang sudah masuk"
          icon={<Trophy />}
        />
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-[1.35fr_1fr]">
        <Card className="overflow-hidden">
          <div className="bg-leaf-700 p-5 text-white">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-leaf-200">
                  Langkah berikutnya
                </p>
                <h2 className="mt-1 font-display text-xl font-bold">
                  {data.nextMeeting
                    ? `Pertemuan ${data.nextMeeting.number}: ${data.nextMeeting.title}`
                    : "Belum ada pertemuan"}
                </h2>
              </div>
              <Sparkles className="size-7 text-sun-300" />
            </div>
            <p className="mt-2 text-sm text-leaf-100/90">
              {data.nextMeeting?.scheduledAt
                ? `Dijadwalkan ${formatDate(data.nextMeeting.scheduledAt)}.`
                : "Jadwal menyusul dari guru pendamping."}
            </p>
          </div>
          <div className="p-5">
            <div className="flex flex-wrap items-center gap-3">
              <Link href="/presensi" className={cn(buttonVariants({ variant: "secondary", size: "sm" }))}>
                <CalendarCheck /> Isi presensi
              </Link>
              <Link href="/kuis" className={cn(buttonVariants({ variant: "outline", size: "sm" }))}>
                <ClipboardCheck /> Kerjakan kuis
              </Link>
              <Link href="/jurnal" className={cn(buttonVariants({ variant: "ghost", size: "sm" }))}>
                <NotebookPen /> Tulis jurnal
              </Link>
            </div>
            <div className="mt-6">
              <div className="mb-2 flex items-center justify-between text-xs font-medium text-muted">
                <span>Progres menuju level {data.level.level + 1}</span>
                <span>{data.level.progress}%</span>
              </div>
              <Progress value={data.level.progress} label="Progres level" />
            </div>
            <div className="mt-6 grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-xl bg-leaf-50 p-3 dark:bg-leaf-900/40">
                <p className="text-muted">Jurnal refleksi</p>
                <p className="mt-0.5 font-display text-lg font-bold text-ink dark:text-leaf-50">
                  {data.journalCount} entri
                </p>
              </div>
              <div className="rounded-xl bg-sun-50 p-3 dark:bg-sun-700/15">
                <p className="text-muted">Hadir pertemuan</p>
                <p className="mt-0.5 font-display text-lg font-bold text-ink dark:text-leaf-50">
                  {data.attendance.hadir} kali
                </p>
              </div>
            </div>
          </div>
        </Card>

        <Card className="p-5">
          <SectionTitle
            title="Materi terbaru"
            action={
              <Link href="/materi" className="text-xs font-semibold text-leaf-700 hover:underline dark:text-leaf-300">
                Lihat semua
              </Link>
            }
          />
          {latestMaterials.length ? (
            <ul className="space-y-3">
              {latestMaterials.map((material) => (
                <li key={material.id}>
                  <Link
                    href={`/materi/${material.slug}`}
                    className="group flex items-start gap-3 rounded-xl border border-line p-3 transition-colors hover:border-leaf-300 hover:bg-leaf-50/60 dark:hover:bg-leaf-900/30"
                  >
                    <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-leaf-100 font-display text-xs font-bold text-leaf-800 dark:bg-leaf-900 dark:text-leaf-100">
                      {material.meetingNumber ? String(material.meetingNumber).padStart(2, "0") : "•"}
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-semibold text-ink group-hover:text-leaf-700 dark:text-leaf-50">
                        {material.title}
                      </span>
                      <span className="mt-0.5 line-clamp-2 block text-xs text-muted">
                        {material.excerpt ?? "Buka materi untuk membaca selengkapnya."}
                      </span>
                    </span>
                    <ArrowRight className="ml-auto mt-1 size-4 shrink-0 text-muted transition-transform group-hover:translate-x-0.5" />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState
              icon={<BookOpen />}
              title="Materi segera hadir"
              description="Guru akan menambahkan materi pertama sebelum pertemuan dimulai."
            />
          )}
          <div className="mt-4 flex items-center gap-2">
            <Badge tone="sun">Tips</Badge>
            <p className="text-xs text-muted">
              Tulis jurnal setelah setiap pertemuan agar refleksimu tidak hilang.
            </p>
          </div>
        </Card>
      </div>
    </div>
  );
}
