import type { Metadata } from "next";
import { ArrowLeft, ExternalLink, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FlashMessage } from "@/components/flash-message";
import { PageHeader } from "@/components/page-header";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, Input, Textarea } from "@/components/ui/input";
import { Alert } from "@/components/ui/feedback";
import { submitAssignment } from "@/features/assessment/actions";
import { getAssignmentForStudent } from "@/features/learning/queries";
import { requireUser } from "@/lib/session";
import { cn, formatDateTime } from "@/lib/utils";

export const metadata: Metadata = { title: "Detail tugas" };

export default async function AssignmentDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ ok?: string; error?: string }>;
}) {
  const user = await requireUser("/tugas");
  const [{ id }, messages] = await Promise.all([params, searchParams]);
  const assignment = await getAssignmentForStudent(Number(id), user.id);

  if (!assignment) notFound();

  const graded = assignment.score !== null && assignment.score !== undefined;

  return (
    <div>
      <Link
        href="/tugas"
        className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "mb-4 -ml-2")}
      >
        <ArrowLeft /> Semua tugas
      </Link>
      <FlashMessage ok={messages.ok} error={messages.error} />
      <PageHeader
        eyebrow={assignment.meetingNumber ? `Pertemuan ${assignment.meetingNumber}` : "Tugas"}
        title={assignment.title}
        description={assignment.description ?? undefined}
        actions={
          <>
            <Badge tone="leaf">Nilai maksimal {assignment.maxScore}</Badge>
            {graded ? <Badge tone="sun">Nilai {assignment.score}</Badge> : null}
          </>
        }
      />

      {graded ? (
        <Alert tone="success" className="mb-5">
          Tugas sudah dinilai. Umpan balik guru: {assignment.feedback || "Tidak ada catatan tambahan."}
        </Alert>
      ) : null}

      {assignment.submittedAt && !graded ? (
        <Alert tone="info" className="mb-5">
          Kamu sudah mengumpulkan pada {formatDateTime(assignment.submittedAt)}. Kamu masih
          dapat memperbarui sebelum dinilai.
        </Alert>
      ) : null}

      <div className="grid gap-5 lg:grid-cols-[1.2fr_0.8fr]">
        <Card className="p-5 sm:p-6">
          <form action={submitAssignment} className="space-y-4">
            <input type="hidden" name="assignmentId" value={assignment.id} />

            <Field
              label="Tautan karya"
              htmlFor="link"
              hint="Tempel tautan Canva, Quizizz, Wordwall, Google Drive, atau platform lain."
            >
              <Input
                id="link"
                name="link"
                type="url"
                placeholder="https://..."
                defaultValue={assignment.link ?? ""}
                disabled={graded}
              />
            </Field>

            <Field
              label="Ringkasan produk"
              htmlFor="content"
              hint="Jelaskan apa yang kamu buat, platform yang dipakai, dan manfaatnya."
            >
              <Textarea
                id="content"
                name="content"
                placeholder="Produk ini adalah kuis 5 soal tentang..."
                defaultValue={assignment.content ?? ""}
                disabled={graded}
              />
            </Field>

            <Field
              label="Unggah berkas"
              htmlFor="file"
              hint="Opsional, maksimal 5 MB. PDF, gambar, dokumen, atau ZIP."
            >
              <Input
                id="file"
                name="file"
                type="file"
                accept=".pdf,.png,.jpg,.jpeg,.webp,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.zip,.txt"
                disabled={graded}
                className="file:mr-3 file:rounded-lg file:border-0 file:bg-leaf-100 file:px-3 file:py-1 file:text-xs file:font-semibold file:text-leaf-800"
              />
            </Field>

            <Field label="Catatan untuk guru" htmlFor="note">
              <Input
                id="note"
                name="note"
                placeholder="Opsional"
                defaultValue={assignment.note ?? ""}
                disabled={graded}
              />
            </Field>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
              <p className="inline-flex items-center gap-1.5 text-xs text-muted">
                <ShieldCheck className="size-4" /> Hanya kamu dan gurumu yang dapat melihat kiriman ini.
              </p>
              {graded ? (
                <Badge tone="sun">Sudah dinilai</Badge>
              ) : (
                <Button type="submit">
                  {assignment.submissionId ? "Perbarui kiriman" : "Kumpulkan tugas"}
                </Button>
              )}
            </div>
          </form>
        </Card>

        <div className="space-y-4">
          <Card className="p-5">
            <h2 className="font-display text-base font-bold text-ink dark:text-leaf-50">Informasi</h2>
            <dl className="mt-3 space-y-2.5 text-sm">
              <div className="flex justify-between gap-3">
                <dt className="text-muted">Jenis</dt>
                <dd className="font-semibold capitalize">{assignment.kind}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted">Tenggat</dt>
                <dd className="text-right font-semibold">
                  {assignment.dueAt ? formatDateTime(assignment.dueAt) : "Tidak ada"}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted">Nilai maksimal</dt>
                <dd className="font-semibold">{assignment.maxScore}</dd>
              </div>
            </dl>
          </Card>

          {assignment.link || assignment.fileName ? (
            <Card className="p-5">
              <h2 className="font-display text-base font-bold text-ink dark:text-leaf-50">Berkas terkumpul</h2>
              {assignment.link ? (
                <a
                  href={assignment.link}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="mt-2 inline-flex items-center gap-1.5 break-all text-sm font-semibold text-leaf-700 hover:underline dark:text-leaf-300"
                >
                  <ExternalLink className="size-4 shrink-0" /> {assignment.link}
                </a>
              ) : null}
              {assignment.fileName && assignment.submissionId ? (
                <a
                  href={`/api/unduhan/${assignment.submissionId}`}
                  className="mt-2 inline-flex items-center gap-1.5 break-all text-sm font-semibold text-leaf-700 hover:underline dark:text-leaf-300"
                >
                  <ExternalLink className="size-4 shrink-0" /> {assignment.fileName}
                </a>
              ) : null}
            </Card>
          ) : null}
        </div>
      </div>
    </div>
  );
}
