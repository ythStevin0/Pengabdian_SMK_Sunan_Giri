import type { Metadata } from "next";
import {
  CalendarCheck,
  CalendarClock,
  CheckCircle2,
  Clock,
  MapPin,
  Pencil,
  Plus,
  Trash2,
  Users,
} from "lucide-react";
import Link from "next/link";
import { FlashMessage } from "@/components/flash-message";
import { PageHeader, SectionTitle } from "@/components/page-header";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, Input, Textarea } from "@/components/ui/input";
import { Stat } from "@/components/ui/feedback";
import {
  createActivity,
  deleteActivity,
  setActivityStatus,
  updateActivity,
} from "@/features/activities/actions";
import {
  getActivityStats,
  listActivitiesForAdmin,
} from "@/features/activities/queries";
import { requireRole } from "@/lib/session";
import { cn, formatDateTime } from "@/lib/utils";

export const metadata: Metadata = { title: "Kelola Presensi" };

function pad(value: number) {
  return String(value).padStart(2, "0");
}

function dateInput(value: Date) {
  return `${value.getFullYear()}-${pad(value.getMonth() + 1)}-${pad(value.getDate())}`;
}

function timeInput(value: Date) {
  return `${pad(value.getHours())}:${pad(value.getMinutes())}`;
}

function dateTimeInput(value: Date) {
  return `${dateInput(value)}T${timeInput(value)}`;
}

const statusTone = {
  draft: "neutral",
  published: "leaf",
  closed: "sun",
} as const;

const statusLabel = {
  draft: "Draft",
  published: "Dipublikasikan",
  closed: "Ditutup",
} as const;

export default async function AdminAttendancePage({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; error?: string }>;
}) {
  await requireRole(["admin"], "/admin/presensi");
  const [activities, stats, messages] = await Promise.all([
    listActivitiesForAdmin(),
    getActivityStats(),
    searchParams,
  ]);

  return (
    <div>
      <FlashMessage ok={messages.ok} error={messages.error} />
      <PageHeader
        eyebrow="Panel admin"
        title="Kegiatan dan presensi"
        description="Buat kegiatan, publikasikan presensi, pantau kehadiran, dan tutup kegiatan sesuai kebutuhan."
        actions={
          <Link href="#buat-presensi" className={cn(buttonVariants({ size: "sm" }))}>
            <Plus /> Buat presensi
          </Link>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Total kegiatan" value={stats.total} icon={<CalendarCheck />} />
        <Stat label="Draft" value={stats.draft} hint="Belum terlihat pengguna" icon={<Pencil />} />
        <Stat label="Dipublikasikan" value={stats.published} hint="Muncul di Beranda" icon={<CheckCircle2 />} />
        <Stat label="Ditutup" value={stats.closed} hint="Tidak menerima kehadiran baru" icon={<Clock />} />
      </div>

      <Card id="buat-presensi" className="mt-6 scroll-mt-24 p-5 sm:p-6">
        <SectionTitle title="Buat presensi baru" />
        <form action={createActivity} className="mt-4 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Nama kegiatan" htmlFor="title">
              <Input
                id="title"
                name="title"
                placeholder="Contoh: Kelas Pengembangan Diri"
                required
                minLength={3}
                maxLength={120}
              />
            </Field>
            <Field label="Lokasi (opsional)" htmlFor="location">
              <Input id="location" name="location" placeholder="Ruang / daring" maxLength={120} />
            </Field>
          </div>
          <Field label="Deskripsi kegiatan" htmlFor="description">
            <Textarea
              id="description"
              name="description"
              placeholder="Ringkasan singkat kegiatan"
              className="min-h-20"
              maxLength={1000}
            />
          </Field>
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Tanggal" htmlFor="date">
              <Input id="date" name="date" type="date" required />
            </Field>
            <Field label="Waktu mulai" htmlFor="startTime">
              <Input id="startTime" name="startTime" type="time" required />
            </Field>
            <Field label="Waktu selesai" htmlFor="endTime">
              <Input id="endTime" name="endTime" type="time" required />
            </Field>
          </div>
          <Field
            label="Batas waktu presensi"
            htmlFor="checkInDeadline"
            hint="Pengguna tidak bisa presensi setelah waktu ini."
          >
            <Input
              id="checkInDeadline"
              name="checkInDeadline"
              type="datetime-local"
              required
            />
          </Field>
          <label className="flex items-center gap-2 text-sm text-ink dark:text-leaf-50">
            <input
              type="checkbox"
              name="publish"
              className="size-4 rounded border-line accent-leaf-600"
            />
            Langsung publikasikan (tanpa draft)
          </label>
          <Button type="submit">
            <Plus /> Simpan kegiatan
          </Button>
        </form>
      </Card>

      <section className="mt-8">
        <SectionTitle title="Daftar kegiatan" />
        {activities.length === 0 ? (
          <Card className="p-6 text-sm text-muted">
            Belum ada kegiatan. Buat presensi pertama dengan formulir di atas.
          </Card>
        ) : (
          <div className="space-y-3">
            {activities.map((activity) => (
              <Card key={activity.id} className="p-5">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-display text-lg font-bold text-ink dark:text-white">
                        {activity.title}
                      </h3>
                      <Badge tone={statusTone[activity.status]}>
                        {statusLabel[activity.status]}
                      </Badge>
                    </div>
                    {activity.description ? (
                      <p className="mt-1.5 text-sm leading-relaxed text-muted">
                        {activity.description}
                      </p>
                    ) : null}
                    <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
                      <span className="inline-flex items-center gap-1.5">
                        <CalendarClock className="size-3.5" />
                        {formatDateTime(activity.startsAt)} –{" "}
                        {formatDateTime(activity.endsAt).split(", ").pop()}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="size-3.5" />
                        Presensi sampai {formatDateTime(activity.checkInDeadline)}
                      </span>
                      {activity.location ? (
                        <span className="inline-flex items-center gap-1.5">
                          <MapPin className="size-3.5" /> {activity.location}
                        </span>
                      ) : null}
                      <span className="inline-flex items-center gap-1.5">
                        <Users className="size-3.5" /> {activity.attendedCount} hadir
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      href={`/admin/presensi/${activity.id}`}
                      className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
                    >
                      Rekap
                    </Link>
                    {activity.status === "draft" ? (
                      <form action={setActivityStatus}>
                        <input type="hidden" name="id" value={activity.id} />
                        <input type="hidden" name="status" value="published" />
                        <Button type="submit" size="sm">
                          <CheckCircle2 /> Publikasikan
                        </Button>
                      </form>
                    ) : null}
                    {activity.status === "published" ? (
                      <form action={setActivityStatus}>
                        <input type="hidden" name="id" value={activity.id} />
                        <input type="hidden" name="status" value="closed" />
                        <Button type="submit" variant="secondary" size="sm">
                          <Clock /> Tutup
                        </Button>
                      </form>
                    ) : null}
                    {activity.status === "closed" ? (
                      <form action={setActivityStatus}>
                        <input type="hidden" name="id" value={activity.id} />
                        <input type="hidden" name="status" value="published" />
                        <Button type="submit" variant="secondary" size="sm">
                          Buka lagi
                        </Button>
                      </form>
                    ) : null}
                  </div>
                </div>

                <details className="mt-4 rounded-xl border border-line">
                  <summary className="cursor-pointer px-4 py-2.5 text-sm font-medium text-muted">
                    Edit informasi kegiatan
                  </summary>
                  <form action={updateActivity} className="space-y-3 border-t border-line p-4">
                    <input type="hidden" name="id" value={activity.id} />
                    <div className="grid gap-3 sm:grid-cols-2">
                      <Field label="Nama kegiatan" htmlFor={`title-${activity.id}`}>
                        <Input
                          id={`title-${activity.id}`}
                          name="title"
                          defaultValue={activity.title}
                          required
                          minLength={3}
                        />
                      </Field>
                      <Field label="Lokasi" htmlFor={`location-${activity.id}`}>
                        <Input
                          id={`location-${activity.id}`}
                          name="location"
                          defaultValue={activity.location ?? ""}
                        />
                      </Field>
                    </div>
                    <Field label="Deskripsi" htmlFor={`description-${activity.id}`}>
                      <Textarea
                        id={`description-${activity.id}`}
                        name="description"
                        defaultValue={activity.description ?? ""}
                        className="min-h-16"
                      />
                    </Field>
                    <div className="grid gap-3 sm:grid-cols-3">
                      <Field label="Tanggal" htmlFor={`date-${activity.id}`}>
                        <Input
                          id={`date-${activity.id}`}
                          name="date"
                          type="date"
                          defaultValue={dateInput(activity.startsAt)}
                          required
                        />
                      </Field>
                      <Field label="Mulai" htmlFor={`start-${activity.id}`}>
                        <Input
                          id={`start-${activity.id}`}
                          name="startTime"
                          type="time"
                          defaultValue={timeInput(activity.startsAt)}
                          required
                        />
                      </Field>
                      <Field label="Selesai" htmlFor={`end-${activity.id}`}>
                        <Input
                          id={`end-${activity.id}`}
                          name="endTime"
                          type="time"
                          defaultValue={timeInput(activity.endsAt)}
                          required
                        />
                      </Field>
                    </div>
                    <Field label="Batas presensi" htmlFor={`deadline-${activity.id}`}>
                      <Input
                        id={`deadline-${activity.id}`}
                        name="checkInDeadline"
                        type="datetime-local"
                        defaultValue={dateTimeInput(activity.checkInDeadline)}
                        required
                      />
                    </Field>
                    <div className="flex flex-wrap gap-2">
                      <Button type="submit" size="sm">
                        Simpan perubahan
                      </Button>
                      {activity.status === "draft" ? (
                        <Button
                          type="submit"
                          formAction={deleteActivity}
                          variant="ghost"
                          size="sm"
                        >
                          <Trash2 /> Hapus draft
                        </Button>
                      ) : null}
                    </div>
                  </form>
                </details>
              </Card>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
