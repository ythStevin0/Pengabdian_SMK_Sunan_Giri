import type { Metadata } from "next";
import { Eye, EyeOff, FileText, Plus, Trash2 } from "lucide-react";
import { ConfirmSubmit } from "@/components/confirm-submit";
import { FlashMessage } from "@/components/flash-message";
import { PageHeader } from "@/components/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/feedback";
import { Field, Input, Select, Textarea } from "@/components/ui/input";
import { createMaterial, deleteMaterial, toggleMaterial } from "@/features/content/actions";
import { listAllMaterials } from "@/features/admin/queries";
import { requireRole } from "@/lib/session";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Materi" };

export default async function AdminMaterialsPage({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; error?: string }>;
}) {
  await requireRole(["admin"], "/admin/materi");
  const [materials, messages] = await Promise.all([listAllMaterials(), searchParams]);

  return (
    <div>
      <FlashMessage ok={messages.ok} error={messages.error} />
      <PageHeader
        eyebrow="Konten pembelajaran"
        title="Materi"
        description="Tulis materi dalam Markdown. Materi yang diterbitkan langsung muncul di halaman siswa."
        actions={<Badge tone="leaf">{materials.length} materi</Badge>}
      />

      <div className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <h2 className="mb-3 font-display text-lg font-bold text-ink dark:text-leaf-50">
            Daftar materi
          </h2>
          {materials.length === 0 ? (
            <EmptyState
              icon={<FileText />}
              title="Belum ada materi"
              description="Gunakan formulir di samping untuk menulis materi pertama."
            />
          ) : (
            <div className="space-y-3">
              {materials.map((material) => (
                <Card key={material.id} className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge tone={material.published ? "leaf" : "neutral"}>
                          {material.published ? "Terbit" : "Draf"}
                        </Badge>
                        {material.meetingNumber ? (
                          <Badge tone="sun">Pertemuan {material.meetingNumber}</Badge>
                        ) : null}
                      </div>
                      <p className="mt-1.5 font-semibold text-ink dark:text-leaf-50">
                        {material.title}
                      </p>
                      <p className="text-xs text-muted">
                        /{material.slug} · diperbarui {formatDate(material.updatedAt)}
                      </p>
                      {material.excerpt ? (
                        <p className="mt-1 line-clamp-2 text-sm text-muted">{material.excerpt}</p>
                      ) : null}
                    </div>
                    <div className="flex shrink-0 gap-1">
                      <form action={toggleMaterial}>
                        <input type="hidden" name="id" value={material.id} />
                        <input
                          type="hidden"
                          name="published"
                          value={material.published ? "false" : "true"}
                        />
                        <Button
                          type="submit"
                          variant="ghost"
                          size="icon"
                          aria-label={material.published ? "Sembunyikan" : "Terbitkan"}
                          title={material.published ? "Sembunyikan" : "Terbitkan"}
                        >
                          {material.published ? <EyeOff /> : <Eye />}
                        </Button>
                      </form>
                      <form action={deleteMaterial}>
                        <input type="hidden" name="id" value={material.id} />
                        <ConfirmSubmit
                          type="submit"
                          variant="ghost"
                          size="icon"
                          message={`Hapus materi "${material.title}"?`}
                          aria-label="Hapus materi"
                        >
                          <Trash2 />
                        </ConfirmSubmit>
                      </form>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>

        <Card className="h-fit p-5">
          <h2 className="font-display text-lg font-bold text-ink dark:text-leaf-50">Tulis materi</h2>
          <p className="mt-1 text-sm text-muted">
            Gunakan Markdown untuk judul, daftar, tabel, dan tautan.
          </p>
          <form action={createMaterial} className="mt-4 space-y-3">
            <Field label="Judul" htmlFor="title">
              <Input id="title" name="title" placeholder="Mengenal Website Edukasi" required />
            </Field>
            <div className="grid grid-cols-[1fr_0.6fr] gap-3">
              <Field label="Slug" htmlFor="slug" hint="Huruf kecil dan tanda hubung.">
                <Input id="slug" name="slug" placeholder="mengenal-website-edukasi" required />
              </Field>
              <Field label="Pertemuan" htmlFor="meetingNumber">
                <Select id="meetingNumber" name="meetingNumber" defaultValue="">
                  <option value="">—</option>
                  {Array.from({ length: 10 }, (_, index) => index + 1).map((number) => (
                    <option key={number} value={number}>
                      {number}
                    </option>
                  ))}
                </Select>
              </Field>
            </div>
            <Field label="Ringkasan" htmlFor="excerpt">
              <Input id="excerpt" name="excerpt" placeholder="Satu kalimat tentang materi ini" />
            </Field>
            <Field label="Isi materi (Markdown)" htmlFor="content">
              <Textarea
                id="content"
                name="content"
                required
                minLength={20}
                placeholder={"## Tujuan\n\nSetelah membaca materi ini, kamu dapat...\n\n- Poin pertama\n- Poin kedua"}
                className="min-h-60 font-mono text-xs"
              />
            </Field>
            <label className="flex items-center gap-2 text-sm text-ink dark:text-leaf-50">
              <input type="checkbox" name="published" defaultChecked className="size-4 accent-leaf-600" />
              Terbitkan sekarang
            </label>
            <Button type="submit" className="w-full">
              <Plus /> Simpan materi
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
