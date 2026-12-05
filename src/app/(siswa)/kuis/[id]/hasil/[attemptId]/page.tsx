import type { Metadata } from "next";
import { ArrowLeft, CheckCircle2, RotateCcw, XCircle } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/page-header";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Alert } from "@/components/ui/feedback";
import { getAttemptDetail } from "@/features/learning/queries";
import { requireUser } from "@/lib/session";
import { cn, formatDateTime } from "@/lib/utils";

export const metadata: Metadata = { title: "Hasil kuis" };

export default async function QuizResultPage({
  params,
}: {
  params: Promise<{ id: string; attemptId: string }>;
}) {
  const user = await requireUser("/kuis");
  const { id, attemptId } = await params;
  const data = await getAttemptDetail(Number(attemptId), user.id);

  if (!data || data.quiz.id !== Number(id)) notFound();

  const passed = data.attempt.score >= data.quiz.passingScore;

  return (
    <div>
      <Link
        href={`/kuis/${data.quiz.id}`}
        className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "mb-4 -ml-2")}
      >
        <ArrowLeft /> Kembali ke kuis
      </Link>
      <PageHeader
        eyebrow="Hasil penilaian"
        title={data.quiz.title}
        description={`Dikumpulkan ${formatDateTime(data.attempt.submittedAt)}.`}
        actions={
          <Badge tone={passed ? "leaf" : "danger"}>
            {passed ? "Lulus" : "Belum lulus"} · nilai lulus {data.quiz.passingScore}
          </Badge>
        }
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="p-5 text-center">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">Nilai</p>
          <p className="mt-1 font-display text-4xl font-bold text-leaf-700 dark:text-leaf-200">
            {data.attempt.score}
          </p>
        </Card>
        <Card className="p-5 text-center">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">Jawaban benar</p>
          <p className="mt-1 font-display text-4xl font-bold text-ink dark:text-leaf-50">
            {data.attempt.correctCount}/{data.questions.length}
          </p>
        </Card>
        <Card className="p-5 text-center">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">Status</p>
          <p className="mt-2 font-display text-xl font-bold text-ink dark:text-leaf-50">
            {passed ? "Tuntas" : "Perlu belajar lagi"}
          </p>
        </Card>
      </div>

      <Alert tone={passed ? "success" : "info"} className="mt-5">
        {passed
          ? "Selamat! Kamu mencapai nilai ketuntasan. Pelajari pembahasan di bawah untuk memperkuat pemahaman."
          : "Belum apa-apa. Baca pembahasan, lalu kerjakan ulang saat sudah siap."}
      </Alert>

      <div className="mt-6 space-y-4">
        {data.questions.map((question, index) => {
          const chosen = data.attempt.answers[index];
          const correct = chosen === question.correctIndex;
          return (
            <Card key={question.id} className="p-5">
              <div className="flex items-start gap-3">
                <span
                  className={cn(
                    "mt-0.5 grid size-8 shrink-0 place-items-center rounded-full",
                    correct
                      ? "bg-leaf-100 text-leaf-700 dark:bg-leaf-900 dark:text-leaf-200"
                      : "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-200",
                  )}
                >
                  {correct ? <CheckCircle2 className="size-4" /> : <XCircle className="size-4" />}
                </span>
                <div className="min-w-0">
                  <p className="font-semibold text-ink dark:text-leaf-50">
                    {index + 1}. {question.prompt}
                  </p>
                  <div className="mt-2 space-y-1.5 text-sm">
                    <p className={correct ? "text-leaf-700 dark:text-leaf-300" : "text-red-700 dark:text-red-300"}>
                      Jawabanmu:{" "}
                      <span className="font-semibold">
                        {chosen >= 0
                          ? `${String.fromCharCode(65 + chosen)}. ${question.options[chosen]}`
                          : "Tidak dijawab"}
                      </span>
                    </p>
                    {!correct ? (
                      <p className="text-leaf-700 dark:text-leaf-300">
                        Jawaban benar:{" "}
                        <span className="font-semibold">
                          {String.fromCharCode(65 + question.correctIndex)}.{" "}
                          {question.options[question.correctIndex]}
                        </span>
                      </p>
                    ) : null}
                  </div>
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        <Link href={`/kuis/${data.quiz.id}`} className={cn(buttonVariants({ variant: "outline" }))}>
          <RotateCcw /> Kerjakan ulang
        </Link>
        <Link href="/perkembangan" className={cn(buttonVariants({ size: "md" }))}>
          Lihat perkembangan
        </Link>
      </div>
    </div>
  );
}
