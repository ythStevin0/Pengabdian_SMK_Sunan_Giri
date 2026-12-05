import type { Metadata } from "next";
import { ArrowLeft, ListChecks, ShieldCheck, Target } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/page-header";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Alert, EmptyState } from "@/components/ui/feedback";
import { getQuizWithQuestions, getStudentQuizHistory } from "@/features/learning/queries";
import { submitQuiz } from "@/features/learning/actions";
import { requireUser } from "@/lib/session";
import { cn, formatDateTime } from "@/lib/utils";

const kindLabels: Record<string, string> = {
  pretest: "Pre-test",
  posttest: "Post-test",
  kuis: "Kuis",
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const data = await getQuizWithQuestions(Number(id));
  return { title: data?.quiz.title ?? "Kuis" };
}

export default async function QuizDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireUser("/kuis");
  const { id } = await params;
  const data = await getQuizWithQuestions(Number(id));

  if (!data || !data.quiz.published) notFound();

  const history = await getStudentQuizHistory(user.id, data.quiz.id);
  const best = history.reduce((max, row) => Math.max(max, row.score), 0);

  return (
    <div>
      <Link
        href="/kuis"
        className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "mb-4 -ml-2")}
      >
        <ArrowLeft /> Semua kuis
      </Link>
      <PageHeader
        eyebrow={kindLabels[data.quiz.kind] ?? "Kuis"}
        title={data.quiz.title}
        description={data.quiz.description ?? undefined}
        actions={
          <>
            <Badge tone="leaf">
              <ListChecks className="size-3.5" /> {data.questions.length} soal
            </Badge>
            <Badge tone="sun">
              <Target className="size-3.5" /> Lulus ≥ {data.quiz.passingScore}
            </Badge>
          </>
        }
      />

      {history.length > 0 ? (
        <Alert tone={best >= data.quiz.passingScore ? "success" : "info"} className="mb-5">
          Nilai terbaikmu {best}. Riwayat terakhir: {history.length} percobaan. Kamu
          boleh mengerjakan ulang; nilai terbaru yang dipakai untuk laporan.
        </Alert>
      ) : null}

      {data.questions.length === 0 ? (
        <EmptyState
          icon={<ListChecks />}
          title="Soal belum tersedia"
          description="Guru belum menambahkan soal untuk kuis ini."
        />
      ) : (
        <form action={submitQuiz} className="space-y-4">
          <input type="hidden" name="quizId" value={data.quiz.id} />
          {data.questions.map((question, index) => (
            <Card key={question.id} className="p-5">
              <div className="flex gap-3">
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-leaf-100 font-display text-sm font-bold text-leaf-800 dark:bg-leaf-900 dark:text-leaf-100">
                  {index + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-ink dark:text-leaf-50">{question.prompt}</p>
                  <div className="mt-3 grid gap-2">
                    {question.options.map((option, optionIndex) => (
                      <label
                        key={optionIndex}
                        className="flex cursor-pointer items-start gap-3 rounded-xl border border-line px-3.5 py-2.5 text-sm transition-colors hover:border-leaf-300 hover:bg-leaf-50/50 dark:hover:bg-leaf-900/30"
                      >
                        <input
                          type="radio"
                          name={`answer-${index}`}
                          value={optionIndex}
                          required
                          className="mt-0.5 size-4 accent-leaf-600"
                        />
                        <span>
                          <span className="mr-2 font-bold text-leaf-700 dark:text-leaf-300">
                            {String.fromCharCode(65 + optionIndex)}.
                          </span>
                          {option}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            </Card>
          ))}

          <Card className="flex flex-col items-start justify-between gap-3 p-5 sm:flex-row sm:items-center">
            <p className="inline-flex items-center gap-2 text-xs text-muted">
              <ShieldCheck className="size-4" /> Jawaban dikirim ke server dan dinilai di sana.
            </p>
            <Button type="submit">
              Kirim jawaban
            </Button>
          </Card>
        </form>
      )}

      {history.length > 0 ? (
        <Card className="mt-6 p-5">
          <h2 className="font-display text-lg font-bold text-ink dark:text-leaf-50">Riwayat percobaan</h2>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-line text-left text-xs uppercase tracking-wide text-muted">
                  <th className="pb-2 pr-4 font-semibold">Waktu</th>
                  <th className="pb-2 pr-4 font-semibold">Benar</th>
                  <th className="pb-2 font-semibold">Nilai</th>
                </tr>
              </thead>
              <tbody>
                {history.map((row) => (
                  <tr key={row.id} className="border-b border-line/70 last:border-0">
                    <td className="py-2 pr-4 text-muted">{formatDateTime(row.submittedAt)}</td>
                    <td className="py-2 pr-4">{row.correctCount}/{data.questions.length}</td>
                    <td className="py-2 font-semibold">{row.score}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      ) : null}
    </div>
  );
}
