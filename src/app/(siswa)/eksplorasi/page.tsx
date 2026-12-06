import type { Metadata } from "next";
import {
  Compass,
  Heart,
  Sparkles,
  Target,
  Users,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { FlashMessage } from "@/components/flash-message";
import { PageHeader, SectionTitle } from "@/components/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/feedback";
import { Textarea } from "@/components/ui/input";
import { saveExploration } from "@/features/exploration/actions";
import { latestExplorationByTheme } from "@/features/exploration/queries";
import {
  EXPLORATION_THEMES,
  getExplorationTheme,
} from "@/lib/learning-content";
import { requireUser } from "@/lib/session";
import { cn, formatDateTime } from "@/lib/utils";

export const metadata: Metadata = { title: "Eksplorasi Diri" };

const ICONS: Record<string, LucideIcon> = {
  compass: Compass,
  sparkles: Sparkles,
  heart: Heart,
  users: Users,
  target: Target,
};

export default async function ExplorationPage({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; error?: string; tema?: string }>;
}) {
  const user = await requireUser("/eksplorasi");
  const [params, latest] = await Promise.all([
    searchParams,
    latestExplorationByTheme(user.id),
  ]);

  const selected = params.tema ? getExplorationTheme(params.tema) : null;

  return (
    <div>
      <FlashMessage ok={params.ok} error={params.error} />
      <PageHeader
        eyebrow="Eksplorasi diri"
        title="Kenali dirimu lebih dalam"
        description="Jawab pertanyaan berikut dengan jujur. Hasilnya menjadi bahan refleksi, bukan diagnosis atau penilaian."
      />

      <Card className="mb-6 flex items-start gap-3 border-leaf-200/60 bg-leaf-50/60 p-4 dark:bg-leaf-900/20">
        <Sparkles className="mt-0.5 size-5 shrink-0 text-leaf-600 dark:text-leaf-300" />
        <p className="text-sm leading-relaxed text-muted">
          Tidak ada jawaban benar atau salah. Ambil waktu tenang, jawab seadanya, lalu
          simpan. Kamu bisa kembali kapan saja untuk melihat perubahan dirimu.
        </p>
      </Card>

      <SectionTitle title="Pilih tema eksplorasi" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {EXPLORATION_THEMES.map((theme) => {
          const Icon = ICONS[theme.key] ?? Compass;
          const isActive = selected?.key === theme.key;
          const hasResult = latest.has(theme.key);
          return (
            <Link
              key={theme.key}
              href={`/eksplorasi?tema=${theme.key}`}
              className="group"
            >
              <Card
                className={cn(
                  "flex h-full flex-col p-5 transition-colors group-hover:border-leaf-300",
                  isActive && "border-leaf-400 ring-2 ring-leaf-100 dark:ring-leaf-900",
                )}
              >
                <div className="flex items-center justify-between">
                  <span className="grid size-10 place-items-center rounded-xl bg-leaf-50 text-leaf-600 dark:bg-leaf-900/50 dark:text-leaf-200">
                    <Icon className="size-5" />
                  </span>
                  {hasResult ? <Badge tone="leaf">Sudah diisi</Badge> : null}
                </div>
                <h3 className="mt-3 font-display text-base font-bold text-ink dark:text-white">
                  {theme.title}
                </h3>
                <p className="mt-1 flex-1 text-sm leading-relaxed text-muted">
                  {theme.description}
                </p>
                <span className="mt-3 text-xs font-semibold text-leaf-700 dark:text-leaf-300">
                  {isActive ? "Sedang dibuka" : "Mulai eksplorasi"}
                </span>
              </Card>
            </Link>
          );
        })}
      </div>

      {selected ? (
        <Card className="mt-6 p-5 sm:p-6">
          <div className="flex items-center gap-2">
            <h2 className="font-display text-lg font-bold text-ink dark:text-white">
              {selected.title}
            </h2>
            <Badge tone="sun">Refleksi</Badge>
          </div>
          <form action={saveExploration} className="mt-4 space-y-4">
            <input type="hidden" name="theme" value={selected.key} />
            {selected.prompts.map((prompt, index) => (
              <label key={index} className="block">
                <span className="text-sm font-medium text-ink dark:text-leaf-50">
                  {index + 1}. {prompt}
                </span>
                <Textarea
                  name={`answer-${index}`}
                  className="mt-1.5 min-h-20"
                  placeholder="Tulis jawabanmu..."
                />
              </label>
            ))}
            <div className="flex items-center gap-3">
              <Button type="submit">
                <Compass /> Simpan hasil eksplorasi
              </Button>
              <Link
                href="/eksplorasi"
                className="text-sm font-medium text-muted hover:text-ink"
              >
                Tutup
              </Link>
            </div>
          </form>
        </Card>
      ) : null}

      <section className="mt-8">
        <SectionTitle title="Hasil eksplorasi sebelumnya" />
        {latest.size === 0 ? (
          <EmptyState
            icon={<Compass />}
            title="Belum ada hasil eksplorasi"
            description="Pilih salah satu tema di atas untuk mulai mengenali dirimu."
          />
        ) : (
          <div className="space-y-3">
            {EXPLORATION_THEMES.filter((theme) => latest.has(theme.key)).map((theme) => {
              const entry = latest.get(theme.key)!;
              const answers = entry.answers ?? [];
              return (
                <Card key={theme.key} className="p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-display text-base font-bold text-ink dark:text-white">
                      {theme.title}
                    </h3>
                    <span className="text-xs text-muted">
                      {formatDateTime(entry.createdAt)}
                    </span>
                  </div>
                  <ol className="mt-3 space-y-2">
                    {theme.prompts.map((prompt, index) => {
                      const answer = answers[index] ?? "";
                      if (!answer) return null;
                      return (
                        <li key={index} className="text-sm">
                          <p className="font-medium text-ink dark:text-leaf-50">{prompt}</p>
                          <p className="mt-0.5 whitespace-pre-wrap text-muted">{answer}</p>
                        </li>
                      );
                    })}
                  </ol>
                </Card>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
