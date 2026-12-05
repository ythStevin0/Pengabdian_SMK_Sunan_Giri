import type { Metadata } from "next";
import { ArrowLeft, CalendarDays } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MarkdownContent } from "@/components/markdown-content";
import { PageHeader } from "@/components/page-header";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getMaterialBySlug } from "@/features/learning/queries";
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
}: {
  params: Promise<{ slug: string }>;
}) {
  await requireUser("/materi");
  const { slug } = await params;
  const material = await getMaterialBySlug(slug);

  if (!material || !material.published) notFound();

  return (
    <div>
      <Link
        href="/materi"
        className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "mb-4 -ml-2")}
      >
        <ArrowLeft /> Semua materi
      </Link>
      <PageHeader
        eyebrow={material.meetingNumber ? `Pertemuan ${material.meetingNumber}` : "Materi pendukung"}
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
    </div>
  );
}
