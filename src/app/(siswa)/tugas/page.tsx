import type { Metadata } from "next";
import { ArrowRight, CheckCircle2, ClipboardList, Clock } from "lucide-react";
import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/feedback";
import { getStudentAssignments } from "@/features/learning/queries";
import { requireUser } from "@/lib/session";
import { cn, formatDateTime } from "@/lib/utils";

export const metadata: Metadata = { title: "Tugas" };

const kindLabels: Record<string, string> = {
  tugas: "Tugas",
  proyek: "Proyek",
  kuis: "Kuis",
  game: "Game edukasi",
  poster: "Poster",
  laporan: "Laporan",
  latihan: "Latihan",
};

export default async function AssignmentsPage() {
  const user = await requireUser("/tugas");
  const assignments = await getStudentAssignments(user.id);

  return (
    <div>
      <PageHeader
        eyebrow="Karya & produk"
        title="Tugas"
        description="Kumpulkan tautan karya atau ringkasan produk. Admin akan menilai dengan rubrik yang disepakati."
      />

      {assignments.length === 0 ? (
        <EmptyState
          icon={<ClipboardList />}
          title="Belum ada tugas"
          description="Tugas akan muncul setelah admin menambahkannya ke kelasmu."
        />
      ) : (
        <div className="space-y-3">
          {assignments.map((assignment) => {
            const submitted = assignment.submissionId !== null;
            const graded = assignment.score !== null && assignment.score !== undefined;
            return (
              <Card key={assignment.id} className="p-5">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge tone="leaf">{kindLabels[assignment.kind] ?? assignment.kind}</Badge>
                      {assignment.meetingNumber ? (
                        <Badge tone="neutral">Pertemuan {assignment.meetingNumber}</Badge>
                      ) : null}
                      {graded ? (
                        <Badge tone="sun">
                          <CheckCircle2 className="size-3.5" /> Dinilai {assignment.score}
                        </Badge>
                      ) : submitted ? (
                        <Badge tone="sky">Terkumpul</Badge>
                      ) : (
                        <Badge tone="neutral">Belum dikumpulkan</Badge>
                      )}
                    </div>
                    <h2 className="mt-2.5 font-display text-lg font-bold text-ink dark:text-leaf-50">
                      {assignment.title}
                    </h2>
                    <p className="mt-1 line-clamp-2 text-sm text-muted">
                      {assignment.description ?? "Buka detail tugas untuk melihat petunjuk."}
                    </p>
                    <p className="mt-2 inline-flex items-center gap-1.5 text-xs text-muted">
                      <Clock className="size-3.5" />
                      {assignment.dueAt
                        ? `Tenggat ${formatDateTime(assignment.dueAt)}`
                        : "Tanpa tenggat"}
                    </p>
                  </div>
                  <Link
                    href={`/tugas/${assignment.id}`}
                    className={cn(
                      buttonVariants({
                        variant: graded ? "outline" : submitted ? "secondary" : "primary",
                        size: "sm",
                      }),
                    )}
                  >
                    {graded ? "Lihat nilai" : submitted ? "Perbarui" : "Kerjakan"}
                    <ArrowRight />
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
