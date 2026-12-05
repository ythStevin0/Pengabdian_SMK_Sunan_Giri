import type { Metadata } from "next";
import {
  CheckCircle2,
  Flame,
  Goal,
  Sparkles,
  Target,
  Trash2,
  Trophy,
} from "lucide-react";
import { FlashMessage } from "@/components/flash-message";
import { PageHeader, SectionTitle } from "@/components/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState, Stat } from "@/components/ui/feedback";
import { Field, Input, Textarea } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { createGoal, deleteGoal, setGoalStatus } from "@/features/gamification/actions";
import { getXpSummary, listGoals } from "@/features/gamification/queries";
import { levelProgress } from "@/features/learning/grading";
import { requireUser } from "@/lib/session";
import { formatDate, formatDateTime } from "@/lib/utils";

export const metadata: Metadata = { title: "Perkembangan" };

const xpSourceLabels: Record<string, string> = {
  kuis: "Kuis",
  jurnal: "Jurnal",
  tugas: "Tugas",
  presensi: "Presensi",
};

export default async function GrowthPage({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; error?: string }>;
}) {
  const user = await requireUser("/perkembangan");
  const [{ events, total }, goals, messages] = await Promise.all([
    getXpSummary(user.id),
    listGoals(user.id),
    searchParams,
  ]);

  const level = levelProgress(total);
  const activeGoals = goals.filter((goal) => goal.status === "aktif").length;
  const doneGoals = goals.filter((goal) => goal.status === "selesai").length;

  const badges = [
    {
      label: "Langkah pertama",
      description: "Mendapat XP pertamamu.",
      earned: total > 0,
      icon: Sparkles,
    },
    {
      label: "Rajin refleksi",
      description: "Mengumpulkan 50 XP dari jurnal atau lebih.",
      earned: events.filter((event) => event.source === "jurnal").length >= 2,
      icon: Goal,
    },
    {
      label: "Penjelajah",
      description: "Mencapai level 3.",
      earned: level.level >= 3,
      icon: Trophy,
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
        eyebrow="Ruang tumbuh"
        title="Perkembanganmu"
        description="XP dihitung dari aktivitas yang diverifikasi server. Lihat ritme belajarmu dan tetapkan tujuan berikutnya."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Total XP" value={total} hint={`Level ${level.level}`} icon={<Flame />} />
        <Stat label="Tujuan aktif" value={activeGoals} hint={`${doneGoals} tujuan selesai`} icon={<Target />} />
        <Stat
          label="Aktivitas tercatat"
          value={events.length}
          hint="Dari kuis, tugas, jurnal, dan presensi"
          icon={<Sparkles />}
        />
        <Stat
          label="Menuju level berikutnya"
          value={`${level.progress}%`}
          hint={`${level.nextLevelXp - total} XP lagi`}
          icon={<Trophy />}
        />
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
        <Card className="overflow-hidden">
          <div className="bg-leaf-700 p-5 text-white">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-leaf-200">
              Level {level.level}
            </p>
            <p className="mt-1 font-display text-2xl font-bold">
              {level.level >= 5 ? "Pohon yang rindang" : level.level >= 3 ? "Penjelajah" : "Tunas muda"}
            </p>
            <div className="mt-4">
              <Progress
                value={level.progress}
                className="bg-white/20"
                barClassName="bg-sun-300"
                label="Progres level"
              />
              <div className="mt-2 flex justify-between text-xs text-leaf-100/85">
                <span>{total} XP</span>
                <span>{level.nextLevelXp} XP</span>
              </div>
            </div>
          </div>
          <div className="p-5">
            <SectionTitle title="Aktivitas terbaru" />
            {events.length === 0 ? (
              <EmptyState
                icon={<Sparkles />}
                title="Belum ada aktivitas"
                description="Kerjakan kuis, kumpulkan tugas, atau tulis jurnal untuk mulai mengumpulkan XP."
              />
            ) : (
              <ul className="space-y-2.5">
                {events.slice(0, 8).map((event) => (
                  <li
                    key={event.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-line px-3.5 py-2.5"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-ink dark:text-leaf-50">
                        {event.reason}
                      </p>
                      <p className="text-xs text-muted">
                        {xpSourceLabels[event.source] ?? event.source} ·{" "}
                        {formatDateTime(event.createdAt)}
                      </p>
                    </div>
                    <Badge tone="leaf">+{event.amount} XP</Badge>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </Card>

        <div className="space-y-5">
          <Card className="p-5">
            <SectionTitle title="Lencana" />
            <div className="grid grid-cols-2 gap-3">
              {badges.map((badge) => (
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
                  <p className="mt-2 text-sm font-semibold text-ink dark:text-leaf-50">
                    {badge.label}
                  </p>
                  <p className="mt-0.5 text-[11px] leading-snug text-muted">
                    {badge.description}
                  </p>
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-5">
            <SectionTitle title="Tujuan pribadi" />
            <form action={createGoal} className="space-y-3">
              <Field label="Tujuan baru" htmlFor="title">
                <Input
                  id="title"
                  name="title"
                  placeholder="Contoh: Menyelesaikan kuis dengan nilai 80"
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

            <div className="mt-5 space-y-2.5">
              {goals.length === 0 ? (
                <p className="text-sm text-muted">Belum ada tujuan. Mulai dari satu target kecil.</p>
              ) : (
                goals.map((goal) => (
                  <div
                    key={goal.id}
                    className="rounded-xl border border-line p-3.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p
                          className={`text-sm font-semibold ${
                            goal.status === "selesai"
                              ? "text-muted line-through"
                              : "text-ink dark:text-leaf-50"
                          }`}
                        >
                          {goal.title}
                        </p>
                        <p className="mt-0.5 text-xs text-muted">
                          {goal.dueDate ? `Target ${formatDate(goal.dueDate)}` : "Tanpa tenggat"}
                          {goal.description ? ` · ${goal.description}` : ""}
                        </p>
                      </div>
                      <Badge tone={goal.status === "selesai" ? "leaf" : goal.status === "batal" ? "neutral" : "sky"}>
                        {goal.status === "selesai" ? "Selesai" : goal.status === "batal" ? "Batal" : "Aktif"}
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
                ))
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
