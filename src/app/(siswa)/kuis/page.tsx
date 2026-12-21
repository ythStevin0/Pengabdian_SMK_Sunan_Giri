import type { Metadata } from "next";
import { ClipboardCheck, ListChecks, ShieldCheck, Target } from "lucide-react";
import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/feedback";
import { getLatestAttemptsForStudent, listQuizzes } from "@/features/learning/queries";
import { requireUser } from "@/lib/session";
import { cn, formatDateTime } from "@/lib/utils";

export const metadata: Metadata = { title: "Kuis & Tes" };

const kindLabels: Record<string, string> = {
  pretest: "Pre-test",
  posttest: "Post-test",
  kuis: "Kuis",
};

export default async function QuizzesPage() {
  const user = await requireUser("/kuis");
  const [quizzes, attempts] = await Promise.all([
    listQuizzes(),
    getLatestAttemptsForStudent(user.id),
  ]);

  return (
    <div>
      <PageHeader
        eyebrow="Asesmen"
        title="Kuis & tes"
        description="Semua jawaban dinilai di server. Skor dan umpan balik muncul setelah kamu mengirim jawaban."
        actions={
          <Badge tone="leaf">
            <ShieldCheck className="size-3.5" /> Penilaian server-side
          </Badge>
        }
      />

      {quizzes.length === 0 ? (
        <EmptyState
          icon={<ClipboardCheck />}
          title="Belum ada kuis"
          description="Kuis akan tersedia setelah admin menerbitkannya."
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {quizzes.map((quiz) => {
            const attempt = attempts.get(quiz.id);
            const passed = attempt ? attempt.score >= quiz.passingScore : null;
            return (
              <Card key={quiz.id} className="flex h-full flex-col p-5">
                <div className="flex items-start justify-between gap-3">
                  <Badge tone={quiz.kind === "posttest" ? "sun" : "leaf"}>
                    {kindLabels[quiz.kind] ?? quiz.kind}
                  </Badge>
                  {attempt ? (
                    <Badge tone={passed ? "leaf" : "danger"}>
                      {attempt.score} · {passed ? "Lulus" : "Belum lulus"}
                    </Badge>
                  ) : (
                    <Badge tone="neutral">Belum dikerjakan</Badge>
                  )}
                </div>
                <h2 className="mt-3 font-display text-lg font-bold text-ink dark:text-leaf-50">
                  {quiz.title}
                </h2>
                <p className="mt-1.5 flex-1 text-sm text-muted">
                  {quiz.description ?? "Kerjakan dengan jujur untuk melihat capaianmu."}
                </p>
                <div className="mt-4 flex flex-wrap gap-3 text-xs text-muted">
                  <span className="inline-flex items-center gap-1">
                    <ListChecks className="size-3.5" /> {quiz.questionCount} soal
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Target className="size-3.5" /> Nilai lulus {quiz.passingScore}
                  </span>
                  {quiz.meetingNumber ? <span>Pertemuan {quiz.meetingNumber}</span> : null}
                </div>
                {attempt ? (
                  <p className="mt-2 text-xs text-muted">
                    Terakhir dikerjakan {formatDateTime(attempt.submittedAt)}
                  </p>
                ) : null}
                <div className="mt-4">
                  <Link
                    href={`/kuis/${quiz.id}`}
                    className={cn(
                      buttonVariants({
                        variant: attempt ? "outline" : "primary",
                        size: "sm",
                      }),
                    )}
                  >
                    <ClipboardCheck /> {attempt ? "Kerjakan ulang" : "Mulai kuis"}
                  </Link>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
