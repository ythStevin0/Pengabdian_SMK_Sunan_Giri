import type { Metadata } from "next";
import { ArrowRight, GraduationCap, Plus, Users } from "lucide-react";
import Link from "next/link";
import { FlashMessage } from "@/components/flash-message";
import { PageHeader } from "@/components/page-header";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/feedback";
import { Field, Input, Textarea } from "@/components/ui/input";
import { createClass } from "@/features/classes/actions";
import { listAllClasses } from "@/features/admin/queries";
import { requireRole } from "@/lib/session";
import { cn, formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Kelas" };

export default async function AdminClassesPage({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; error?: string }>;
}) {
  await requireRole(["admin"], "/admin/kelas");
  const [classes, messages] = await Promise.all([listAllClasses(), searchParams]);

  return (
    <div>
      <FlashMessage ok={messages.ok} error={messages.error} />
      <PageHeader
        eyebrow="Administrasi"
        title="Kelas"
        description="Buat dan pantau kelas pelatihan. Buka kelas untuk mengelola pertemuan, presensi, dan tugas."
        actions={<Badge tone="leaf">{classes.length} kelas</Badge>}
      />

      <div className="grid gap-5 lg:grid-cols-[1.25fr_0.75fr]">
        <div>
          {classes.length === 0 ? (
            <EmptyState
              icon={<GraduationCap />}
              title="Belum ada kelas"
              description="Buat kelas pertama melalui formulir di samping."
            />
          ) : (
            <div className="space-y-3">
              {classes.map((classRow) => (
                <Card key={classRow.id} className="p-5">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge tone="leaf">{classRow.code}</Badge>
                        <Badge tone="neutral">{classRow.academicYear}</Badge>
                      </div>
                      <h2 className="mt-2 font-display text-lg font-bold text-ink dark:text-leaf-50">
                        {classRow.name}
                      </h2>
                      <p className="mt-0.5 text-sm text-muted">
                        {classRow.description || "Tanpa deskripsi"}
                      </p>
                      <p className="mt-1 text-xs text-muted">
                        {classRow.studentCount} siswa · Guru {classRow.teacherName ?? "belum ditetapkan"} ·
                        Dibuat {formatDate(classRow.createdAt)}
                      </p>
                    </div>
                    <Link
                      href={`/guru/kelas/${classRow.id}`}
                      className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
                    >
                      <Users /> Kelola <ArrowRight />
                    </Link>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>

        <Card className="h-fit p-5">
          <h2 className="font-display text-lg font-bold text-ink dark:text-leaf-50">Buat kelas</h2>
          <form action={createClass} className="mt-4 space-y-3">
            <Field label="Nama kelas" htmlFor="name">
              <Input id="name" name="name" placeholder="Kelas Pengembangan Diri" required />
            </Field>
            <Field label="Kode kelas" htmlFor="code">
              <Input id="code" name="code" placeholder="TUMBUH-2026" required />
            </Field>
            <Field label="Deskripsi" htmlFor="description">
              <Textarea id="description" name="description" className="min-h-20" />
            </Field>
            <Button type="submit" className="w-full">
              <Plus /> Simpan kelas
            </Button>
            <p className="text-xs text-muted">
              Kelas akan tercatat atas namamu sebagai guru pengampu. Peran guru dapat diubah
              melalui halaman pengguna.
            </p>
          </form>
        </Card>
      </div>
    </div>
  );
}
