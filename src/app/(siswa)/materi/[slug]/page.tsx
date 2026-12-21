import type { Metadata } from "next";
import { ArrowLeft, CalendarDays, CheckCircle2 } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FlashMessage } from "@/components/flash-message";
import { MarkdownContent } from "@/components/markdown-content";
import { PageHeader } from "@/components/page-header";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getMaterialBySlug } from "@/features/learning/queries";
import { markMaterialComplete } from "@/features/materials/actions";
import { isMaterialComplete } from "@/features/materials/queries";
import { requireUser } from "@/lib/session";
import { cn, formatDate } from "@/lib/utils";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const material = await getMaterialBySlug(slug);
  return { title: material?.title ?? "Materi" };
}

export default async function MaterialDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ ok?: string; error?: string }>;
}) {
  const user = await requireUser("/materi");
  const { slug } = await params;
  const [material, messages] = await Promise.all([
    getMaterialBySlug(slug),
    searchParams,
  ]);

  if (!material || !material.published) notFound();

  const completed = await isMaterialComplete(user.id, material.id);

  return (
    <div>
      <FlashMessage ok={messages.ok} error={messages.error} />
      <Link
        href="/materi"
        className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "mb-4 -ml-2")}
      >
        <ArrowLeft /> Semua materi
      </Link>
      <PageHeader
        eyebrow={material.meetingNumber ? `Tema ${material.meetingNumber}` : "Materi pendukung"}
        title={material.title}
        description={material.excerpt ?? undefined}
        actions={
          <Badge tone="leaf">
            <CalendarDays className="size-3.5" /> Diperbarui {formatDate(material.updatedAt)}
          </Badge>
        }
      />
      <Card className="p-6 sm:p-8">
        <article className="max-w-none">
          <MarkdownContent content={material.content} />
        </article>
      </Card>

      <Card className="mt-5 flex flex-col items-start gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
        {completed ? (
          <p className="inline-flex items-center gap-2 text-sm font-semibold text-leaf-700 dark:text-leaf-300">
            <CheckCircle2 className="size-5" /> Kamu sudah menandai materi ini selesai.
          </p>
        ) : (
          <>
            <div>
              <p className="font-semibold text-ink dark:text-white">
                Sudah selesai membaca?
              </p>
              <p className="mt-0.5 text-sm text-muted">
                Tandai materi ini agar tercatat di Perjalanan Saya.
              </p>
            </div>
            <form action={markMaterialComplete}>
              <input type="hidden" name="materialId" value={material.id} />
              <input type="hidden" name="slug" value={material.slug} />
              <Button type="submit">
                <CheckCircle2 /> Tandai selesai
              </Button>
            </form>
          </>
        )}
      </Card>
    </div>
  );
}
