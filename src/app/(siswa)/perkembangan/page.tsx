import type { Metadata } from "next";
import {
  BookOpen,
  CalendarCheck,
  CheckCircle2,
  Compass,
  MapPin,
  NotebookPen,
  Sparkles,
  Target,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { FlashMessage } from "@/components/flash-message";
import { PageHeader, SectionTitle } from "@/components/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState, Stat } from "@/components/ui/feedback";
import { Field, Input, Textarea } from "@/components/ui/input";
import { createGoal, deleteGoal, setGoalStatus } from "@/features/gamification/actions";
import { getJourney } from "@/features/journey/queries";
import { getExplorationTheme } from "@/lib/learning-content";
import { requireUser } from "@/lib/session";
import { formatDate, formatDateTime } from "@/lib/utils";

export const metadata: Metadata = { title: "Perjalanan Saya" };

const attendanceTone: Record<string, "leaf" | "sky" | "sun"> = {
  hadir: "leaf",
  izin: "sky",
  sakit: "sun",
};

const attendanceLabel: Record<string, string> = {
  hadir: "Hadir",
  izin: "Izin",
  sakit: "Sakit",
};

export default async function JourneyPage({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; error?: string }>;
}) {
  const user = await requireUser("/perkembangan");
  const [journey, messages] = await Promise.all([getJourney(user.id), searchParams]);

  const activeGoals = journey.goals.filter((goal) => goal.status === "aktif").length;
  const doneGoals = journey.goals.filter((goal) => goal.status === "selesai").length;

  const achievements = [
    {
      label: "Langkah pertama",
      description: "Membuka perjalanan dengan satu aktivitas.",
      earned:
        journey.completedMaterials.length +
          journey.explorationCount +
          journey.journalCount +
          journey.attendance.length >
        0,
      icon: Sparkles,
    },
    {
      label: "Pembelajar",
      description: "Menandai minimal tiga materi selesai.",
      earned: journey.completedMaterials.length >= 3,
      icon: BookOpen,
    },
    {
      label: "Penjelajah diri",
      description: "Mengisi minimal tiga eksplorasi diri.",
      earned: journey.explorationCount >= 3,
      icon: Compass,
    },
    {
      label: "Rajin refleksi",
      description: "Menulis minimal tiga catatan refleksi.",
      earned: journey.journalCount >= 3,
      icon: NotebookPen,
    },
    {
      label: "Hadir berkegiatan",
      description: "Mengikuti minimal satu kegiatan presensi.",
      earned: journey.attendance.length >= 1,
      icon: CalendarCheck,
    },
    {
      label: "Tuntas tujuan",
      description: "Menyelesaikan minimal satu tujuan pribadi.",
      earned: doneGoals > 0,
      icon: CheckCircle2,
    },
  ];

  return (
    <div>
      <FlashMessage ok={messages.ok} error={messages.error} />
      <PageHeader
        eyebrow="Perjalanan saya"
        title="Rekam jejak pertumbuhanmu"
        description="Lihat materi yang sudah dipelajari, aktivitas yang diselesaikan, refleksi, dan kehadiranmu."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat
          label="Materi dipelajari"
          value={journey.completedMaterials.length}
          hint="Ditandai selesai"
          icon={<BookOpen />}
        />
        <Stat
          label="Eksplorasi diri"
          value={journey.explorationCount}
          hint="Hasil refleksi tersimpan"
          icon={<Compass />}
        />
        <Stat
          label="Refleksi"
          value={journey.journalCount}
          hint="Catatan pribadi"
          icon={<NotebookPen />}
        />
        <Stat
          label="Kehadiran"
          value={journey.attendance.length}
          hint="Kegiatan yang diikuti"
          icon={<CalendarCheck />}
        />
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-[1.15fr_0.85fr]">
        <Card className="p-5">
          <SectionTitle title="Riwayat presensi" />
          {journey.attendance.length === 0 ? (
            <EmptyState
              icon={<CalendarCheck />}
              title="Belum ada riwayat presensi"
              description="Kehadiranmu pada kegiatan yang dipublikasikan admin akan muncul di sini."
            />
          ) : (
            <ul className="space-y-2.5">
              {journey.attendance.map((item) => (
                <li
                  key={item.id}
                  className="rounded-xl border border-line px-3.5 py-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-ink dark:text-white">
                        {item.title}
                      </p>
                      <p className="mt-0.5 text-xs text-muted">
                        {formatDate(item.startsAt)} · {formatDateTime(item.startsAt).split(", ").pop()}–
                        {formatDateTime(item.endsAt).split(", ").pop()}
                      </p>
                      {item.location ? (
                        <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-muted">
                          <MapPin className="size-3" /> {item.location}
                        </p>
                      ) : null}
                    </div>
                    <Badge tone={attendanceTone[item.status] ?? "neutral"}>
                      {attendanceLabel[item.status] ?? item.status}
                    </Badge>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card className="p-5">
          <SectionTitle title="Pencapaian pribadi" />
          <div className="grid grid-cols-2 gap-3">
            {achievements.map((badge) => (
              <div
                key={badge.label}
                className={`rounded-2xl border p-3.5 ${
                  badge.earned
                    ? "border-sun-300 bg-sun-50 dark:border-sun-700 dark:bg-sun-700/15"
                    : "border-line opacity-55"
                }`}
              >
                <badge.icon
                  className={`size-5 ${badge.earned ? "text-sun-600" : "text-muted"}`}
                />
                <p className="mt-2 text-sm font-semibold text-ink dark:text-white">
                  {badge.label}
                </p>
                <p className="mt-0.5 text-[11px] leading-snug text-muted">
                  {badge.description}
                </p>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <Card className="p-5">
          <SectionTitle
            title="Materi dipelajari"
            action={
              <Link
                href="/materi"
                className="text-xs font-semibold text-leaf-700 hover:underline dark:text-leaf-300"
              >
                Ruang Belajar
              </Link>
            }
          />
          {journey.completedMaterials.length === 0 ? (
            <EmptyState
              icon={<BookOpen />}
              title="Belum ada materi selesai"
              description="Tandai materi selesai di Ruang Belajar untuk melihatnya di sini."
            />
          ) : (
            <ul className="space-y-2.5">
              {journey.completedMaterials.map((material) => (
                <li key={material.materialId}>
                  <Link
                    href={`/materi/${material.slug}`}
                    className="flex items-center justify-between gap-3 rounded-xl border border-line px-3.5 py-2.5 transition-colors hover:bg-canvas"
                  >
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-medium text-ink dark:text-white">
                        {material.title}
                      </span>
                      <span className="text-xs text-muted">
                        Selesai {formatDate(material.completedAt)}
                      </span>
                    </span>
                    <CheckCircle2 className="size-4 shrink-0 text-leaf-600 dark:text-leaf-300" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card className="p-5">
          <SectionTitle
            title="Riwayat eksplorasi diri"
            action={
              <Link
                href="/eksplorasi"
                className="text-xs font-semibold text-leaf-700 hover:underline dark:text-leaf-300"
              >
                Eksplorasi
              </Link>
            }
          />
          {journey.recentExplorations.length === 0 ? (
            <EmptyState
              icon={<Compass />}
              title="Belum ada eksplorasi"
              description="Mulai dari satu tema di Eksplorasi Diri."
            />
          ) : (
            <ul className="space-y-2.5">
              {journey.recentExplorations.map((entry) => (
                <li
                  key={entry.id}
                  className="rounded-xl border border-line px-3.5 py-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-ink dark:text-white">
                      {getExplorationTheme(entry.theme)?.title ?? entry.theme}
                    </p>
                    <span className="text-xs text-muted">
                      {formatDate(entry.createdAt)}
                    </span>
                  </div>
                  {entry.summary ? (
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted">
                      {entry.summary}
                    </p>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <Card className="mt-5 p-5">
        <SectionTitle
          title="Riwayat refleksi"
          action={<Badge tone="neutral">{journey.journalCount} entri</Badge>}
        />
        {journey.recentJournals.length === 0 ? (
          <EmptyState
            icon={<NotebookPen />}
            title="Belum ada refleksi"
            description="Tulis catatan pertamamu di Ruang Refleksi."
          />
        ) : (
          <p className="text-sm text-muted">
            Refleksi terbaru:{" "}
            <span className="text-ink dark:text-leaf-100">
              {journey.recentJournals[0].body.slice(0, 160)}
              {journey.recentJournals[0].body.length > 160 ? "…" : ""}
            </span>{" "}
            <Link href="/jurnal" className="font-semibold text-leaf-700 hover:underline dark:text-leaf-300">
              Buka Ruang Refleksi
            </Link>
          </p>
        )}
      </Card>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <Card className="p-5">
          <SectionTitle title="Tujuan pribadi" />
          <form action={createGoal} className="space-y-3">
            <Field label="Tujuan baru" htmlFor="title">
              <Input
                id="title"
                name="title"
                placeholder="Contoh: Menulis refleksi tiga kali minggu ini"
                required
                minLength={3}
              />
            </Field>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Target tanggal" htmlFor="dueDate">
                <Input id="dueDate" name="dueDate" type="date" />
              </Field>
              <Field label="Catatan" htmlFor="description">
                <Textarea
                  id="description"
                  name="description"
                  placeholder="Langkah kecil yang akan kulakukan"
                  className="min-h-11"
                />
              </Field>
            </div>
            <Button type="submit" size="sm">
              <Target /> Tambah tujuan
            </Button>
          </form>
        </Card>

        <Card className="p-5">
          <SectionTitle
            title="Daftar tujuan"
            action={
              <Badge tone="neutral">
                {activeGoals} aktif · {doneGoals} selesai
              </Badge>
            }
          />
          {journey.goals.length === 0 ? (
            <p className="text-sm text-muted">
              Belum ada tujuan. Mulai dari satu target kecil.
            </p>
          ) : (
            <div className="space-y-2.5">
              {journey.goals.map((goal) => (
                <div key={goal.id} className="rounded-xl border border-line p-3.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p
                        className={`text-sm font-semibold ${
                          goal.status === "selesai"
                            ? "text-muted line-through"
                            : "text-ink dark:text-white"
                        }`}
                      >
                        {goal.title}
                      </p>
                      <p className="mt-0.5 text-xs text-muted">
                        {goal.dueDate ? `Target ${formatDate(goal.dueDate)}` : "Tanpa tenggat"}
                        {goal.description ? ` · ${goal.description}` : ""}
                      </p>
                    </div>
                    <Badge
                      tone={
                        goal.status === "selesai"
                          ? "leaf"
                          : goal.status === "batal"
                            ? "neutral"
                            : "sky"
                      }
                    >
                      {goal.status === "selesai"
                        ? "Selesai"
                        : goal.status === "batal"
                          ? "Batal"
                          : "Aktif"}
                    </Badge>
                  </div>
                  <div className="mt-2.5 flex gap-1.5">
                    {goal.status !== "selesai" ? (
                      <form action={setGoalStatus}>
                        <input type="hidden" name="id" value={goal.id} />
                        <input type="hidden" name="status" value="selesai" />
                        <Button type="submit" variant="secondary" size="sm">
                          <CheckCircle2 /> Selesai
                        </Button>
                      </form>
                    ) : (
                      <form action={setGoalStatus}>
                        <input type="hidden" name="id" value={goal.id} />
                        <input type="hidden" name="status" value="aktif" />
                        <Button type="submit" variant="ghost" size="sm">
                          Aktifkan lagi
                        </Button>
                      </form>
                    )}
                    <form action={deleteGoal}>
                      <input type="hidden" name="id" value={goal.id} />
                      <Button type="submit" variant="ghost" size="icon" aria-label="Hapus tujuan">
                        <Trash2 />
                      </Button>
                    </form>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
