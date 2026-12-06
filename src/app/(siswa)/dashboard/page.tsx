import type { Metadata } from "next";
import {
  ArrowRight,
  BookOpen,
  CalendarCheck,
  CheckCircle2,
  Clock,
  Compass,
  MapPin,
  NotebookPen,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { FlashMessage } from "@/components/flash-message";
import { PageHeader, SectionTitle } from "@/components/page-header";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState, Stat } from "@/components/ui/feedback";
import { checkInActivity } from "@/features/activities/actions";
import { listActivitiesForUser } from "@/features/activities/queries";
import { getJourney } from "@/features/journey/queries";
import { listMaterials } from "@/features/learning/queries";
import { PROGRAM_DESCRIPTION } from "@/lib/constants";
import { requireUser } from "@/lib/session";
import { cn, formatDate, formatDateTime } from "@/lib/utils";

export const metadata: Metadata = { title: "Beranda" };

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; error?: string }>;
}) {
  const user = await requireUser("/dashboard");
  const [materials, journey, activities, params] = await Promise.all([
    listMaterials(),
    getJourney(user.id),
    listActivitiesForUser(user.id),
    searchParams,
  ]);

  const firstName = user.name.split(" ")[0];
  const openActivities = activities.filter((activity) => activity.isOpen);
  const latestMaterials = materials.slice(0, 3);
  const completedCount = journey.completedMaterials.length;

  return (
    <div>
      <FlashMessage ok={params.ok} error={params.error} />
      <PageHeader
        eyebrow="Beranda"
        title={`Halo, ${firstName}!`}
        description="Kenali dirimu, kembangkan potensi, dan catat setiap langkah kecilmu di sini."
      />

      <Card className="overflow-hidden border-leaf-200/60 bg-gradient-to-br from-leaf-700 to-leaf-600 p-6 text-white sm:p-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-xl">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-leaf-100/80">
              Mulai dari dirimu
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold sm:text-3xl">
              Kenali Diri, Tumbuh Lebih Baik.
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-leaf-50/90">
              {PROGRAM_DESCRIPTION}
            </p>
          </div>
          <div className="flex shrink-0 flex-col gap-2 sm:items-end">
            <Link
              href="/eksplorasi"
              className={cn(
                buttonVariants({ variant: "secondary", size: "sm" }),
                "bg-white text-leaf-800 hover:bg-leaf-50",
              )}
            >
              <Compass /> Mulai eksplorasi diri
            </Link>
            <Link
              href="/materi"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-leaf-50/90 hover:text-white"
            >
              Buka ruang belajar <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      </Card>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat
          label="Materi selesai"
          value={completedCount}
          hint={`${materials.length} tema tersedia`}
          icon={<BookOpen />}
        />
        <Stat
          label="Eksplorasi diri"
          value={journey.explorationCount}
          hint="Hasil refleksi yang tersimpan"
          icon={<Compass />}
        />
        <Stat
          label="Refleksi"
          value={journey.journalCount}
          hint="Catatan pribadi di Ruang Refleksi"
          icon={<NotebookPen />}
        />
        <Stat
          label="Kehadiran"
          value={journey.attendance.length}
          hint="Kegiatan yang pernah diikuti"
          icon={<CalendarCheck />}
        />
      </div>

      {openActivities.length > 0 ? (
        <section className="mt-8">
          <SectionTitle
            title="Kegiatan dan Presensi"
            action={<Badge tone="sun">{openActivities.length} aktif</Badge>}
          />
          <div className="space-y-3">
            {openActivities.map((activity) => (
              <Card key={activity.id} className="p-5">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-display text-lg font-bold text-ink dark:text-white">
                        {activity.title}
                      </h3>
                      <Badge tone={activity.attended ? "leaf" : "sun"}>
                        {activity.attended ? "Sudah Hadir" : "Belum Hadir"}
                      </Badge>
                    </div>
                    {activity.description ? (
                      <p className="mt-1.5 text-sm leading-relaxed text-muted">
                        {activity.description}
                      </p>
                    ) : null}
                    <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
                      <span className="inline-flex items-center gap-1.5">
                        <CalendarCheck className="size-3.5" />
                        {formatDate(activity.startsAt)} · {formatDateTime(activity.startsAt).split(", ").pop()}–
                        {formatDateTime(activity.endsAt).split(", ").pop()}
                      </span>
                      {activity.location ? (
                        <span className="inline-flex items-center gap-1.5">
                          <MapPin className="size-3.5" /> {activity.location}
                        </span>
                      ) : null}
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="size-3.5" /> Presensi sampai{" "}
                        {formatDateTime(activity.checkInDeadline)}
                      </span>
                    </div>
                  </div>
                  <div className="shrink-0">
                    {activity.attended ? (
                      <p className="inline-flex items-center gap-1.5 text-sm font-semibold text-leaf-700 dark:text-leaf-300">
                        <CheckCircle2 className="size-4" /> Kehadiran tercatat
                      </p>
                    ) : (
                      <form action={checkInActivity}>
                        <input type="hidden" name="activityId" value={activity.id} />
                        <Button type="submit" size="sm">
                          <CalendarCheck /> Lakukan Presensi
                        </Button>
                      </form>
                    )}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </section>
      ) : null}

      <section className="mt-8">
        <SectionTitle
          title="Rekomendasi materi"
          action={
            <Link
              href="/materi"
              className="text-xs font-semibold text-leaf-700 hover:underline dark:text-leaf-300"
            >
              Lihat semua
            </Link>
          }
        />
        {latestMaterials.length ? (
          <div className="grid gap-4 md:grid-cols-3">
            {latestMaterials.map((material) => (
              <Link key={material.id} href={`/materi/${material.slug}`} className="group">
                <Card className="flex h-full flex-col p-5 transition-colors group-hover:border-leaf-300">
                  <Badge tone="leaf">
                    <Sparkles className="size-3.5" />
                    Tema {material.meetingNumber ?? "•"}
                  </Badge>
                  <h3 className="mt-3 font-display text-base font-bold text-ink group-hover:text-leaf-700 dark:text-white dark:group-hover:text-leaf-300">
                    {material.title}
                  </h3>
                  <p className="mt-1.5 line-clamp-3 flex-1 text-sm leading-relaxed text-muted">
                    {material.excerpt ?? "Buka materi untuk membaca selengkapnya."}
                  </p>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-leaf-700 dark:text-leaf-300">
                    Baca materi{" "}
                    <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </Card>
              </Link>
            ))}
          </div>
        ) : (
          <EmptyState
            icon={<BookOpen />}
            title="Materi segera hadir"
            description="Materi pengembangan diri akan muncul di sini setelah diterbitkan."
          />
        )}
      </section>
    </div>
  );
}
