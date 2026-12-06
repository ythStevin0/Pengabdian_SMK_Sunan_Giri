import type { Metadata } from "next";
import { ArrowRight, CalendarCheck, School, Users } from "lucide-react";
import Link from "next/link";
import { FlashMessage } from "@/components/flash-message";
import { PageHeader } from "@/components/page-header";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/feedback";
import { Field, Input, Textarea } from "@/components/ui/input";
import { createClass } from "@/features/classes/actions";
import { listTeacherClasses } from "@/features/classes/queries";
import { requireRole } from "@/lib/session";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Kelas & Presensi" };

export default async function TeacherClassesPage({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; error?: string }>;
}) {
  const user = await requireRole(["guru", "admin"], "/guru/kelas");
  const [classes, messages] = await Promise.all([
    listTeacherClasses(user.id, user.role === "admin"),
    searchParams,
  ]);

  return (
    <div>
      <FlashMessage ok={messages.ok} error={messages.error} />
      <PageHeader
        eyebrow="Manajemen kelas"
        title="Kelas & presensi"
        description="Buat kelas, tambahkan siswa, jadwalkan 10 pertemuan, dan buka kode kehadiran."
      />

      <div className="grid gap-5 lg:grid-cols-[1.3fr_0.7fr]">
        <div>
          <h2 className="mb-3 font-display text-lg font-bold text-ink dark:text-leaf-50">
            Daftar kelas
          </h2>
          {classes.length === 0 ? (
            <EmptyState
              icon={<School />}
              title="Belum ada kelas"
              description="Gunakan formulir di samping untuk membuat kelas pertamamu."
            />
          ) : (
            <div className="space-y-3">
              {classes.map((classRow) => (
                <Card key={classRow.id} className="p-5">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge tone="leaf">Kode {classRow.code}</Badge>
                        <Badge tone="neutral">{classRow.academicYear}</Badge>
                      </div>
                      <h3 className="mt-2 font-display text-lg font-bold text-ink dark:text-leaf-50">
                        {classRow.name}
                      </h3>
                      <p className="mt-1 text-sm text-muted">
                        {classRow.description || "Tanpa deskripsi"}
                      </p>
                      <div className="mt-2 flex flex-wrap gap-3 text-xs text-muted">
                        <span className="inline-flex items-center gap-1">
                          <Users className="size-3.5" /> {classRow.studentCount} siswa
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <CalendarCheck className="size-3.5" /> {classRow.meetingCount} pertemuan
                        </span>
                        {classRow.teacherName ? <span>Guru: {classRow.teacherName}</span> : null}
                      </div>
                    </div>
                    <Link
                      href={`/guru/kelas/${classRow.id}`}
                      className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
                    >
                      Kelola <ArrowRight />
                    </Link>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>

        <Card className="h-fit p-5">
          <h2 className="font-display text-lg font-bold text-ink dark:text-leaf-50">Buat kelas baru</h2>
          <p className="mt-1 text-sm text-muted">
            Kode kelas dipakai siswa untuk verifikasi saat bergabung.
          </p>
          <form action={createClass} className="mt-4 space-y-3">
            <Field label="Nama kelas" htmlFor="name">
              <Input id="name" name="name" placeholder="Kelas Pengembangan Diri" required />
            </Field>
            <Field label="Kode kelas" htmlFor="code" hint="Huruf, angka, tanda hubung.">
              <Input id="code" name="code" placeholder="TUMBUH-2026" required />
            </Field>
            <Field label="Deskripsi" htmlFor="description">
              <Textarea
                id="description"
                name="description"
                placeholder="Kelas pelatihan untuk..."
                className="min-h-20"
              />
            </Field>
            <Button type="submit" className="w-full">
              <School /> Simpan kelas
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
