import type { Metadata } from "next";
import { CheckCircle2, ClipboardCheck, ExternalLink, Inbox } from "lucide-react";
import Link from "next/link";
import { FlashMessage } from "@/components/flash-message";
import { PageHeader } from "@/components/page-header";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/feedback";
import { Input, Textarea } from "@/components/ui/input";
import { gradeSubmission } from "@/features/assessment/actions";
import { listSubmissionsForTeacher } from "@/features/classes/queries";
import { requireRole } from "@/lib/session";
import { cn, formatDateTime } from "@/lib/utils";

export const metadata: Metadata = { title: "Penilaian" };

export default async function GradingPage({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; error?: string; status?: string }>;
}) {
  const user = await requireRole(["guru", "admin"], "/guru/penilaian");
  const [all, query] = await Promise.all([
    listSubmissionsForTeacher(user.id, user.role === "admin"),
    searchParams,
  ]);

  const status = query.status === "graded" ? "graded" : query.status === "pending" ? "pending" : "all";
  const submissions = all.filter((row) => {
    if (status === "graded") return row.score !== null;
    if (status === "pending") return row.score === null;
    return true;
  });
  const pendingCount = all.filter((row) => row.score === null).length;

  return (
    <div>
      <FlashMessage ok={query.ok} error={query.error} />
      <PageHeader
        eyebrow="Asesmen tugas"
        title="Penilaian"
        description="Beri nilai 0 sampai nilai maksimal tugas. Umpan balik akan langsung terlihat oleh siswa."
        actions={
          <Badge tone={pendingCount ? "sun" : "leaf"}>
            <ClipboardCheck className="size-3.5" /> {pendingCount} menunggu
          </Badge>
        }
      />

      <div className="mb-5 flex flex-wrap gap-2">
        {[
          ["all", "Semua", all.length],
          ["pending", "Menunggu", pendingCount],
          ["graded", "Sudah dinilai", all.length - pendingCount],
        ].map(([value, label, count]) => (
          <Link
            key={value}
            href={`/guru/penilaian?status=${value}`}
            className={cn(
              buttonVariants({
                variant: status === value ? "primary" : "outline",
                size: "sm",
              }),
            )}
          >
            {label} ({count})
          </Link>
        ))}
      </div>

      {submissions.length === 0 ? (
        <EmptyState
          icon={<Inbox />}
          title={status === "pending" ? "Tidak ada yang menunggu" : "Belum ada kiriman"}
          description={
            status === "pending"
              ? "Semua tugas sudah dinilai. Kerja bagus!"
              : "Kiriman siswa akan muncul di sini setelah mereka mengumpulkan tugas."
          }
        />
      ) : (
        <div className="space-y-4">
          {submissions.map((row) => (
            <Card key={row.id} className="p-5" data-testid={`submission-${row.id}`}>
              <div className="flex flex-col gap-4 lg:flex-row lg:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone={row.score === null ? "sun" : "leaf"}>
                      {row.score === null ? "Menunggu" : `Nilai ${row.score}/${row.maxScore}`}
                    </Badge>
                    <Badge tone="neutral">{row.assignmentKind}</Badge>
                    <span className="text-xs text-muted">{row.className}</span>
                  </div>
                  <h2 className="mt-2 font-display text-lg font-bold text-ink dark:text-leaf-50">
                    {row.studentName}
                  </h2>
                  <p className="text-sm font-medium text-muted">{row.assignmentTitle}</p>
                  <p className="mt-1 text-xs text-muted">
                    Dikumpulkan {formatDateTime(row.submittedAt)}
                  </p>

                  {row.content ? (
                    <p className="mt-3 whitespace-pre-wrap rounded-xl bg-slate-50 p-3 text-sm text-ink dark:bg-slate-800/60 dark:text-leaf-100">
                      {row.content}
                    </p>
                  ) : null}
                  {row.link ? (
                    <a
                      href={row.link}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="mt-2 inline-flex items-center gap-1.5 break-all text-sm font-semibold text-leaf-700 hover:underline dark:text-leaf-300"
                    >
                      <ExternalLink className="size-4 shrink-0" /> {row.link}
                    </a>
                  ) : null}
                  {row.fileName ? (
                    <a
                      href={`/api/unduhan/${row.id}`}
                      className="mt-2 inline-flex items-center gap-1.5 break-all text-sm font-semibold text-leaf-700 hover:underline dark:text-leaf-300"
                    >
                      <ExternalLink className="size-4 shrink-0" /> {row.fileName}
                    </a>
                  ) : null}
                  {row.note ? (
                    <p className="mt-2 text-xs text-muted">Catatan siswa: {row.note}</p>
                  ) : null}
                </div>

                <form
                  action={gradeSubmission}
                  className="w-full shrink-0 space-y-2 rounded-xl border border-line p-3.5 lg:w-72"
                >
                  <input type="hidden" name="submissionId" value={row.id} />
                  <label htmlFor={`score-${row.id}`} className="text-xs font-semibold text-ink dark:text-leaf-50">
                    Nilai (0–{row.maxScore})
                  </label>
                  <Input
                    id={`score-${row.id}`}
                    name="score"
                    type="number"
                    min={0}
                    max={row.maxScore}
                    defaultValue={row.score ?? ""}
                    required
                  />
                  <label htmlFor={`feedback-${row.id}`} className="text-xs font-semibold text-ink dark:text-leaf-50">
                    Umpan balik
                  </label>
                  <Textarea
                    id={`feedback-${row.id}`}
                    name="feedback"
                    defaultValue={row.feedback ?? ""}
                    placeholder="Kuat di..., tingkatkan..."
                    className="min-h-16 text-xs"
                  />
                  <Button type="submit" size="sm" className="w-full">
                    <CheckCircle2 /> Simpan nilai
                  </Button>
                  {row.score !== null ? (
                    <p className="text-center text-[11px] text-muted">
                      Dinilai {formatDateTime(row.gradedAt)}
                    </p>
                  ) : null}
                </form>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
