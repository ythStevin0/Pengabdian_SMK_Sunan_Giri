import type { Metadata } from "next";
import {
  ArrowLeft,
  CalendarClock,
  CheckCircle2,
  Clock,
  MapPin,
  UserRound,
  Users,
  XCircle,
} from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FlashMessage } from "@/components/flash-message";
import { PageHeader, SectionTitle } from "@/components/page-header";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Select } from "@/components/ui/input";
import { Stat } from "@/components/ui/feedback";
import { markAttendanceStatus } from "@/features/activities/actions";
import { getActivityRecap } from "@/features/activities/queries";
import { requireRole } from "@/lib/session";
import { cn, formatDateTime } from "@/lib/utils";

export const metadata: Metadata = { title: "Rekap Presensi" };

export default async function ActivityRecapPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ ok?: string; error?: string }>;
}) {
  const admin = await requireRole(["admin"], "/admin/presensi");
  const { id } = await params;
  const activityId = Number(id);
  if (!Number.isFinite(activityId) || activityId <= 0) notFound();

  const [recap, messages] = await Promise.all([
    getActivityRecap(activityId, admin.id),
    searchParams,
  ]);

  if (!recap) notFound();

  const { activity, attendance, notAttended } = recap;

  return (
    <div>
      <FlashMessage ok={messages.ok} error={messages.error} />
      <Link
        href="/admin/presensi"
        className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "mb-4 -ml-2")}
      >
        <ArrowLeft /> Semua kegiatan
      </Link>
      <PageHeader
        eyebrow="Rekap presensi"
        title={activity.title}
        description={activity.description ?? undefined}
        actions={
          <Badge
            tone={
              activity.status === "published"
                ? "leaf"
                : activity.status === "draft"
                  ? "neutral"
                  : "sun"
            }
          >
            {activity.status === "published"
              ? "Dipublikasikan"
              : activity.status === "draft"
                ? "Draft"
                : "Ditutup"}
          </Badge>
        }
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Sudah hadir" value={attendance.length} icon={<CheckCircle2 />} />
        <Stat label="Belum hadir" value={notAttended.length} icon={<XCircle />} />
        <Stat
          label="Total pengguna"
          value={attendance.length + notAttended.length}
          icon={<Users />}
        />
      </div>

      <Card className="mt-5 p-5">
        <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted">
          <span className="inline-flex items-center gap-1.5">
            <CalendarClock className="size-4" />
            {formatDateTime(activity.startsAt)} –{" "}
            {formatDateTime(activity.endsAt).split(", ").pop()}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock className="size-4" />
            Batas presensi {formatDateTime(activity.checkInDeadline)}
          </span>
          {activity.location ? (
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="size-4" /> {activity.location}
            </span>
          ) : null}
        </div>
      </Card>

      <div className="mt-6 grid gap-5 lg:grid-cols-2">
        <Card className="p-5">
          <SectionTitle
            title="Sudah hadir"
            action={<Badge tone="leaf">{attendance.length} orang</Badge>}
          />
          {attendance.length === 0 ? (
            <p className="text-sm text-muted">Belum ada pengguna yang melakukan presensi.</p>
          ) : (
            <ul className="space-y-2.5">
              {attendance.map((row) => (
                <li
                  key={row.id}
                  className="rounded-xl border border-line px-3.5 py-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-ink dark:text-white">
                        {row.name}
                      </p>
                      <p className="truncate text-xs text-muted">{row.email}</p>
                      <p className="mt-0.5 text-[11px] text-muted">
                        Dicatat {formatDateTime(row.markedAt)}
                      </p>
                    </div>
                    <form action={markAttendanceStatus} className="flex items-center gap-2">
                      <input type="hidden" name="id" value={row.id} />
                      <Select
                        name="status"
                        defaultValue={row.status}
                        className="h-9 w-24 text-xs"
                        aria-label={`Status kehadiran ${row.name}`}
                      >
                        <option value="hadir">Hadir</option>
                        <option value="izin">Izin</option>
                        <option value="sakit">Sakit</option>
                      </Select>
                      <Button type="submit" variant="outline" size="sm">
                        Simpan
                      </Button>
                    </form>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card className="p-5">
          <SectionTitle
            title="Belum hadir"
            action={<Badge tone="neutral">{notAttended.length} orang</Badge>}
          />
          {notAttended.length === 0 ? (
            <p className="text-sm text-muted">Semua pengguna sudah tercatat hadir.</p>
          ) : (
            <ul className="space-y-2">
              {notAttended.map((row) => (
                <li
                  key={row.id}
                  className="flex items-center gap-2 rounded-xl border border-line px-3.5 py-2.5 text-sm"
                >
                  <UserRound className="size-4 shrink-0 text-muted" />
                  <span className="min-w-0">
                    <span className="block truncate font-medium text-ink dark:text-white">
                      {row.name}
                    </span>
                    <span className="block truncate text-xs text-muted">{row.email}</span>
                  </span>
                  {row.role !== "siswa" ? (
                    <Badge tone="neutral" className="ml-auto">
                      Admin
                    </Badge>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
