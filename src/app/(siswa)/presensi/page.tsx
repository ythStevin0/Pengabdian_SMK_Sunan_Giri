import type { Metadata } from "next";
import { CalendarCheck, CheckCircle2, KeyRound, ShieldCheck } from "lucide-react";
import { FlashMessage } from "@/components/flash-message";
import { PageHeader } from "@/components/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/feedback";
import { Field, Input } from "@/components/ui/input";
import { useAttendanceCode } from "@/features/learning/actions";
import { getActiveAttendance, getStudentAttendance } from "@/features/learning/queries";
import { requireUser } from "@/lib/session";
import { cn, formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Presensi" };

const statusTone: Record<string, "leaf" | "sun" | "sky" | "danger"> = {
  hadir: "leaf",
  izin: "sky",
  sakit: "sun",
  alfa: "danger",
};

const statusLabel: Record<string, string> = {
  hadir: "Hadir",
  izin: "Izin",
  sakit: "Sakit",
  alfa: "Alfa",
};

export default async function AttendancePage({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; error?: string }>;
}) {
  const user = await requireUser("/presensi");
  const [meetings, active, messages] = await Promise.all([
    getStudentAttendance(user.id),
    getActiveAttendance(user.id),
    searchParams,
  ]);

  const present = meetings.filter((meeting) => meeting.status === "hadir").length;

  return (
    <div>
      <FlashMessage ok={messages.ok} error={messages.error} />
      <PageHeader
        eyebrow="Kehadiran"
        title="Presensi pertemuan"
        description="Masukkan kode yang dibagikan saat pertemuan berlangsung. Kehadiran minimal 8 dari 10 pertemuan."
        actions={
          <Badge tone="leaf">
            <CalendarCheck className="size-3.5" /> Hadir {present}/{meetings.length || 10}
          </Badge>
        }
      />

      {active ? (
        <Card className="mb-5 overflow-hidden">
          <div className="bg-sun-400 p-5 text-sun-900">
            <p className="text-xs font-bold uppercase tracking-[0.18em]">Kode dibuka</p>
            <h2 className="mt-1 font-display text-xl font-bold">
              Pertemuan {active.number}: {active.title}
            </h2>
            <p className="mt-1 text-sm text-sun-900/80">{active.className}</p>
          </div>
          <div className="p-5">
            {active.status === "hadir" ? (
              <div className="flex items-center gap-2 text-sm font-semibold text-leaf-700 dark:text-leaf-300">
                <CheckCircle2 className="size-5" /> Kehadiranmu sudah tercatat.
              </div>
            ) : (
              <form action={useAttendanceCode} className="flex flex-col gap-3 sm:flex-row sm:items-end">
                <input type="hidden" name="meetingId" value={active.meetingId} />
                <div className="flex-1">
                      <Field label="Kode kehadiran" htmlFor="code" hint="Contoh: A7K2QX">
                        <Input
                          id="code"
                          name="code"
                          placeholder="Masukkan kode presensi"
                          required
                          minLength={4}
                          maxLength={12}
                          autoComplete="off"
                          className="uppercase tracking-[0.3em]"
                        />
                      </Field>
                </div>
                <Button type="submit" className="sm:mb-0.5">
                  <KeyRound /> Catat kehadiran
                </Button>
              </form>
            )}
          </div>
        </Card>
      ) : (
        <Card className="mb-5 flex items-start gap-3 p-5">
          <KeyRound className="mt-0.5 size-5 shrink-0 text-muted" />
          <div>
            <p className="font-semibold text-ink dark:text-leaf-50">Belum ada kode aktif</p>
            <p className="mt-0.5 text-sm text-muted">
              Guru akan membuka kode saat pertemuan dimulai. Muat ulang halaman ini
              ketika pertemuan berlangsung.
            </p>
          </div>
        </Card>
      )}

      <div>
        <h2 className="mb-3 font-display text-lg font-bold text-ink dark:text-leaf-50">
          Rekap kehadiran
        </h2>
        {meetings.length === 0 ? (
          <EmptyState
            icon={<CalendarCheck />}
            title="Belum ada pertemuan"
            description="Daftar pertemuan akan muncul setelah admin menjadwalkannya."
          />
        ) : (
          <Card className="overflow-hidden">
            <div className="divide-y divide-line">
              {meetings.map((meeting) => (
                <div
                  key={meeting.meetingId}
                  className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={cn(
                        "grid size-10 shrink-0 place-items-center rounded-xl font-display text-sm font-bold",
                        meeting.status === "hadir"
                          ? "bg-leaf-100 text-leaf-800 dark:bg-leaf-900 dark:text-leaf-100"
                          : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-200",
                      )}
                    >
                      {String(meeting.number).padStart(2, "0")}
                    </span>
                    <div>
                      <p className="font-semibold text-ink dark:text-leaf-50">{meeting.title}</p>
                      <p className="text-xs text-muted">
                        {meeting.scheduledAt ? formatDate(meeting.scheduledAt) : "Jadwal menyusul"}
                        {meeting.note ? ` · ${meeting.note}` : ""}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {meeting.codeActive ? <Badge tone="sun">Kode aktif</Badge> : null}
                    {meeting.status ? (
                      <Badge tone={statusTone[meeting.status]}>{statusLabel[meeting.status]}</Badge>
                    ) : (
                      <Badge tone="neutral">Belum dicatat</Badge>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}
        <p className="mt-3 inline-flex items-center gap-1.5 text-xs text-muted">
          <ShieldCheck className="size-3.5" /> Presensi manual dapat diisi admin bila
          kode tidak sempat digunakan.
        </p>
      </div>
    </div>
  );
}
