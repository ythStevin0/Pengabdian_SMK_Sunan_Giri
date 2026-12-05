import type { Metadata } from "next";
import {
  ArrowLeft,
  CalendarCheck,
  ClipboardList,
  KeyRound,
  Plus,
  RefreshCw,
  School,
  Users,
} from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FlashMessage } from "@/components/flash-message";
import { PageHeader, SectionTitle } from "@/components/page-header";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState, Stat } from "@/components/ui/feedback";
import { Field, Input, Select, Textarea } from "@/components/ui/input";
import {
  createAssignment,
  createMeeting,
  enrollStudent,
  regenerateAttendanceCode,
  saveAttendance,
  toggleAttendanceCode,
} from "@/features/classes/actions";
import { getClassDetail } from "@/features/classes/queries";
import { requireRole } from "@/lib/session";
import { cn, formatDate, formatDateTime } from "@/lib/utils";

export const metadata: Metadata = { title: "Kelola kelas" };

const attendanceOptions = [
  ["hadir", "Hadir"],
  ["izin", "Izin"],
  ["sakit", "Sakit"],
  ["alfa", "Alfa"],
] as const;

const assignmentKinds = [
  ["tugas", "Tugas"],
  ["proyek", "Proyek"],
  ["kuis", "Kuis"],
  ["game", "Game edukasi"],
  ["poster", "Poster / infografis"],
  ["laporan", "Laporan"],
  ["latihan", "Latihan terbimbing"],
] as const;

export default async function ClassDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ ok?: string; error?: string; meeting?: string }>;
}) {
  const user = await requireRole(["guru", "admin"], "/guru/kelas");
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const data = await getClassDetail(Number(id), user.id, user.role === "admin");

  if (!data) notFound();

  const { classRow, students, meetings, attendance, assignments } = data;
  const selectedMeetingId = Number(query.meeting);
  const currentMeeting =
    meetings.find((meeting) => meeting.id === selectedMeetingId) ?? meetings[0] ?? null;

  const attendanceMap = new Map(
    attendance.map((row) => [`${row.meetingId}:${row.studentId}`, row]),
  );

  return (
    <div>
      <Link
        href="/guru/kelas"
        className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "mb-4 -ml-2")}
      >
        <ArrowLeft /> Semua kelas
      </Link>
      <FlashMessage ok={query.ok} error={query.error} />
      <PageHeader
        eyebrow={`${classRow.academicYear} · Kode ${classRow.code}`}
        title={classRow.name}
        description={classRow.description ?? "Kelola pertemuan, presensi, tugas, dan siswa kelas ini."}
        actions={
          <>
            <Badge tone="leaf">
              <Users className="size-3.5" /> {students.length} siswa
            </Badge>
            <Badge tone="neutral">
              <CalendarCheck className="size-3.5" /> {meetings.length}/10 pertemuan
            </Badge>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Siswa" value={students.length} icon={<Users />} />
        <Stat label="Pertemuan" value={`${meetings.length}/10`} icon={<CalendarCheck />} />
        <Stat label="Tugas" value={assignments.length} icon={<ClipboardList />} />
      </div>

      <div id="presensi" className="mt-6 grid gap-5 lg:grid-cols-[0.9fr_1.1fr]">
        <Card className="p-5">
          <SectionTitle
            title="Pertemuan"
            action={<Badge tone="neutral">{meetings.length}/10</Badge>}
          />
          {meetings.length === 0 ? (
            <p className="mb-4 text-sm text-muted">
              Belum ada pertemuan. Tambahkan pertemuan pertama di bawah.
            </p>
          ) : (
            <div className="mb-4 space-y-2">
              {meetings.map((meeting) => {
                const isActive = currentMeeting?.id === meeting.id;
                return (
                  <div
                    key={meeting.id}
                    className={cn(
                      "rounded-xl border p-3",
                      isActive ? "border-leaf-400 bg-leaf-50/60 dark:bg-leaf-900/30" : "border-line",
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        href={`/guru/kelas/${classRow.id}?meeting=${meeting.id}#presensi`}
                        className="min-w-0"
                      >
                        <p className="text-sm font-semibold text-ink dark:text-leaf-50">
                          {meeting.number}. {meeting.title}
                        </p>
                        <p className="mt-0.5 text-xs text-muted">
                          {meeting.scheduledAt ? formatDate(meeting.scheduledAt) : "Jadwal menyusul"}
                        </p>
                      </Link>
                      {meeting.codeActive ? <Badge tone="sun">Aktif</Badge> : null}
                    </div>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <code className="rounded-lg bg-slate-100 px-2 py-1 font-mono text-xs font-bold tracking-[0.2em] text-slate-700 dark:bg-slate-800 dark:text-slate-100">
                        {meeting.attendanceCode ?? "------"}
                      </code>
                      <form action={toggleAttendanceCode}>
                        <input type="hidden" name="meetingId" value={meeting.id} />
                        <input type="hidden" name="active" value={meeting.codeActive ? "false" : "true"} />
                        <Button type="submit" size="sm" variant={meeting.codeActive ? "outline" : "secondary"}>
                          <KeyRound /> {meeting.codeActive ? "Tutup kode" : "Buka kode"}
                        </Button>
                      </form>
                      <form action={regenerateAttendanceCode}>
                        <input type="hidden" name="meetingId" value={meeting.id} />
                        <Button
                          type="submit"
                          size="icon"
                          variant="ghost"
                          aria-label="Buat kode baru"
                          title="Buat kode baru"
                        >
                          <RefreshCw />
                        </Button>
                      </form>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <form action={createMeeting} className="space-y-3 border-t border-line pt-4">
            <p className="text-sm font-semibold text-ink dark:text-leaf-50">Tambah pertemuan</p>
            <input type="hidden" name="classId" value={classRow.id} />
            <div className="grid grid-cols-[0.35fr_1fr] gap-3">
              <Field label="No" htmlFor="number">
                <Input
                  id="number"
                  name="number"
                  type="number"
                  min={1}
                  max={10}
                  defaultValue={Math.min(10, meetings.length + 1)}
                  required
                />
              </Field>
              <Field label="Judul" htmlFor="title">
                <Input id="title" name="title" placeholder="Literasi digital" required />
              </Field>
            </div>
            <Field label="Topik" htmlFor="topic">
              <Input id="topic" name="topic" placeholder="Fondasi media pembelajaran" />
            </Field>
            <Field label="Jadwal" htmlFor="scheduledAt">
              <Input id="scheduledAt" name="scheduledAt" type="datetime-local" />
            </Field>
            <Button type="submit" size="sm" className="w-full">
              <Plus /> Tambah pertemuan
            </Button>
          </form>
        </Card>

        <Card className="p-5">
          <SectionTitle
            title="Presensi manual"
            action={
              currentMeeting ? (
                <Badge tone={currentMeeting.codeActive ? "sun" : "neutral"}>
                  {currentMeeting.codeActive ? "Kode aktif" : "Kode tertutup"}
                </Badge>
              ) : null
            }
          />
          {!currentMeeting ? (
            <EmptyState
              icon={<CalendarCheck />}
              title="Belum ada pertemuan"
              description="Tambahkan pertemuan terlebih dahulu untuk mengisi presensi."
            />
          ) : (
            <form action={saveAttendance}>
              <input type="hidden" name="meetingId" value={currentMeeting.id} />
              <p className="mb-3 text-sm text-muted">
                Pertemuan {currentMeeting.number}:{" "}
                <span className="font-semibold text-ink dark:text-leaf-50">
                  {currentMeeting.title}
                </span>
              </p>
              {students.length === 0 ? (
                <p className="text-sm text-muted">
                  Belum ada siswa. Tambahkan siswa lewat formulir di bagian bawah.
                </p>
              ) : (
                <>
                  <div className="max-h-[28rem] space-y-2 overflow-y-auto pr-1">
                    {students.map((student) => {
                      const record = attendanceMap.get(`${currentMeeting.id}:${student.id}`);
                      return (
                        <div
                          key={student.id}
                          className="grid grid-cols-[1fr_auto] items-center gap-2 rounded-xl border border-line p-2.5"
                        >
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-ink dark:text-leaf-50">
                              {student.name}
                            </p>
                            <p className="truncate text-xs text-muted">
                              {student.nis ?? student.email}
                            </p>
                          </div>
                          <Select
                            name={`status-${student.id}`}
                            defaultValue={record?.status ?? ""}
                            aria-label={`Status ${student.name}`}
                            className="w-28 py-1.5 text-xs"
                          >
                            <option value="">—</option>
                            {attendanceOptions.map(([value, label]) => (
                              <option key={value} value={value}>
                                {label}
                              </option>
                            ))}
                          </Select>
                          <Input
                            name={`note-${student.id}`}
                            defaultValue={record?.note ?? ""}
                            placeholder="Catatan"
                            className="col-span-2 py-1.5 text-xs"
                          />
                        </div>
                      );
                    })}
                  </div>
                  <Button type="submit" className="mt-3 w-full">
                    Simpan presensi
                  </Button>
                </>
              )}
            </form>
          )}
        </Card>
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-[1.15fr_0.85fr]">
        <Card className="p-5">
          <SectionTitle title="Tugas & produk" action={<Badge tone="neutral">{assignments.length}</Badge>} />
          {assignments.length === 0 ? (
            <p className="mb-4 text-sm text-muted">Belum ada tugas untuk kelas ini.</p>
          ) : (
            <div className="mb-4 space-y-2">
              {assignments.map((assignment) => (
                <div
                  key={assignment.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-line p-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-ink dark:text-leaf-50">
                      {assignment.title}
                    </p>
                    <p className="mt-0.5 text-xs text-muted">
                      {assignment.kind} · maks {assignment.maxScore} ·{" "}
                      {assignment.submissionCount} kiriman
                      {assignment.dueAt ? ` · ${formatDateTime(assignment.dueAt)}` : ""}
                    </p>
                  </div>
                  <Link
                    href="/guru/penilaian"
                    className="text-xs font-semibold text-leaf-700 hover:underline dark:text-leaf-300"
                  >
                    Nilai
                  </Link>
                </div>
              ))}
            </div>
          )}

          <form action={createAssignment} className="space-y-3 border-t border-line pt-4">
            <p className="text-sm font-semibold text-ink dark:text-leaf-50">Tambah tugas</p>
            <input type="hidden" name="classId" value={classRow.id} />
            <Field label="Judul" htmlFor="assignment-title">
              <Input
                id="assignment-title"
                name="title"
                placeholder="Kuis 5 soal tentang literasi digital"
                required
              />
            </Field>
            <div className="grid gap-3 sm:grid-cols-3">
              <Field label="Jenis" htmlFor="kind">
                <Select id="kind" name="kind" defaultValue="tugas">
                  {assignmentKinds.map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Nilai maks" htmlFor="maxScore">
                <Input
                  id="maxScore"
                  name="maxScore"
                  type="number"
                  min={1}
                  max={100}
                  defaultValue={100}
                  required
                />
              </Field>
              <Field label="Pertemuan" htmlFor="meetingId">
                <Select id="meetingId" name="meetingId" defaultValue="">
                  <option value="">—</option>
                  {meetings.map((meeting) => (
                    <option key={meeting.id} value={meeting.id}>
                      {meeting.number}. {meeting.title}
                    </option>
                  ))}
                </Select>
              </Field>
            </div>
            <Field label="Tenggat" htmlFor="dueAt">
              <Input id="dueAt" name="dueAt" type="datetime-local" />
            </Field>
            <Field label="Petunjuk" htmlFor="assignment-description">
              <Textarea
                id="assignment-description"
                name="description"
                placeholder="Kumpulkan tautan karya dan ringkasan singkat."
                className="min-h-20"
              />
            </Field>
            <Button type="submit" size="sm" className="w-full">
              <Plus /> Tambah tugas
            </Button>
          </form>
        </Card>

        <Card className="p-5">
          <SectionTitle title="Siswa" action={<Badge tone="neutral">{students.length}</Badge>} />
          <form action={enrollStudent} className="mb-4 space-y-2 border-b border-line pb-4">
            <input type="hidden" name="classId" value={classRow.id} />
            <Field label="Tambah siswa" htmlFor="identifier" hint="Masukkan email atau NIS siswa.">
              <Input
                id="identifier"
                name="identifier"
                placeholder="siswa@sekolah.sch.id atau NIS"
                required
              />
            </Field>
            <Button type="submit" size="sm" variant="secondary" className="w-full">
              <Plus /> Tambahkan
            </Button>
          </form>
          {students.length === 0 ? (
            <p className="text-sm text-muted">Belum ada siswa terdaftar.</p>
          ) : (
            <ul className="max-h-[24rem] space-y-2 overflow-y-auto pr-1">
              {students.map((student) => (
                <li
                  key={student.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-line px-3 py-2"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-ink dark:text-leaf-50">
                      {student.name}
                    </p>
                    <p className="truncate text-xs text-muted">
                      {student.nis ? `NIS ${student.nis}` : student.email}
                    </p>
                  </div>
                  <School className="size-4 shrink-0 text-muted" />
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
