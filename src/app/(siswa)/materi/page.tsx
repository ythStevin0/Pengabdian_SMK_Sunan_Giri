import type { Metadata } from "next";
import { ArrowRight, BookOpen, Clock } from "lucide-react";
import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/feedback";
import { listMaterials } from "@/features/learning/queries";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Materi" };

export default async function MaterialsPage() {
  await requireUser("/materi");
  const materials = await listMaterials();

  return (
    <div>
      <PageHeader
        eyebrow="Perpustakaan belajar"
        title="Materi pelatihan"
        description="Sepuluh pertemuan, satu alur belajar. Baca ringkasan, buka tautan platform, lalu praktikkan."
      />

      {materials.length === 0 ? (
        <EmptyState
          icon={<BookOpen />}
          title="Belum ada materi"
          description="Materi akan muncul di sini setelah guru atau admin menerbitkannya."
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {materials.map((material) => (
            <Link key={material.id} href={`/materi/${material.slug}`} className="group">
              <Card className="flex h-full flex-col p-5 transition-colors group-hover:border-leaf-300">
                <div className="flex items-center justify-between gap-2">
                  <Badge tone="leaf">
                    {material.meetingNumber
                      ? `Pertemuan ${material.meetingNumber}`
                      : "Materi pendukung"}
                  </Badge>
                  <Clock className="size-4 text-muted" />
                </div>
                <h2 className="mt-3 font-display text-lg font-bold text-ink group-hover:text-leaf-700 dark:text-leaf-50 dark:group-hover:text-leaf-300">
                  {material.title}
                </h2>
                <p className="mt-1.5 line-clamp-3 flex-1 text-sm leading-relaxed text-muted">
                  {material.excerpt ?? "Buka materi untuk membaca selengkapnya."}
                </p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-leaf-700 dark:text-leaf-300">
                  Baca materi <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                </span>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
