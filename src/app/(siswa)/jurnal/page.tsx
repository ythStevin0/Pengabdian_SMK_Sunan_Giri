import type { Metadata } from "next";
import { NotebookPen, ShieldCheck, Sparkles, Trash2 } from "lucide-react";
import { FlashMessage } from "@/components/flash-message";
import { PageHeader } from "@/components/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/feedback";
import { Field, Select, Textarea } from "@/components/ui/input";
import { createJournal, deleteJournal } from "@/features/journal/actions";
import { listJournals } from "@/features/journal/queries";
import { requireUser } from "@/lib/session";
import { formatDateTime } from "@/lib/utils";

export const metadata: Metadata = { title: "Jurnal" };

const moodLabels: Record<string, string> = {
  senang: "Senang",
  biasa: "Biasa saja",
  sedih: "Sedih",
  semangat: "Semangat",
};

export default async function JournalPage({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; error?: string }>;
}) {
  const user = await requireUser("/jurnal");
  const [journals, messages] = await Promise.all([listJournals(user.id), searchParams]);

  return (
    <div>
      <FlashMessage ok={messages.ok} error={messages.error} />
      <PageHeader
        eyebrow="Refleksi pribadi"
        title="Jurnal belajar"
        description="Catat apa yang kamu pelajari, kendala yang muncul, dan langkah berikutnya. Jurnal hanya bisa dibaca olehmu."
        actions={
          <Badge tone="leaf">
            <ShieldCheck className="size-3.5" /> Dilindungi RLS
          </Badge>
        }
      />

      <div className="grid gap-5 lg:grid-cols-[0.9fr_1.1fr]">
        <Card className="h-fit p-5">
          <h2 className="font-display text-lg font-bold text-ink dark:text-leaf-50">Tulis refleksi</h2>
          <p className="mt-1 text-sm text-muted">
            Minimal 20 karakter. Dapatkan 10 XP untuk maksimal 3 jurnal per hari.
          </p>
          <form action={createJournal} className="mt-4 space-y-4">
            <Field label="Apa yang kamu pelajari hari ini?" htmlFor="body">
              <Textarea
                id="body"
                name="body"
                required
                minLength={20}
                maxLength={5000}
                placeholder="Hari ini saya belajar membuat kuis di Quizizz. Bagian tersulit adalah..."
                className="min-h-40"
              />
            </Field>
            <Field label="Suasana hati" htmlFor="mood">
              <Select id="mood" name="mood" defaultValue="semangat">
                <option value="semangat">Semangat</option>
                <option value="senang">Senang</option>
                <option value="biasa">Biasa saja</option>
                <option value="sedih">Sedih</option>
              </Select>
            </Field>
            <Button type="submit" className="w-full">
              <NotebookPen /> Simpan jurnal
            </Button>
          </form>
        </Card>

        <div>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-ink dark:text-leaf-50">
              Catatanmu
            </h2>
            <Badge tone="neutral">{journals.length} entri</Badge>
          </div>

          {journals.length === 0 ? (
            <EmptyState
              icon={<NotebookPen />}
              title="Belum ada jurnal"
              description="Mulai dari satu kalimat jujur tentang pengalaman belajarmu hari ini."
            />
          ) : (
            <div className="space-y-3">
              {journals.map((journal) => (
                <Card key={journal.id} className="p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge tone="leaf">{moodLabels[journal.mood ?? "biasa"] ?? "Refleksi"}</Badge>
                        <span className="text-xs text-muted">{formatDateTime(journal.createdAt)}</span>
                      </div>
                      <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-ink dark:text-leaf-100">
                        {journal.body}
                      </p>
                    </div>
                    <form action={deleteJournal}>
                      <input type="hidden" name="id" value={journal.id} />
                      <Button
                        type="submit"
                        variant="ghost"
                        size="icon"
                        aria-label="Hapus jurnal"
                        title="Hapus jurnal"
                      >
                        <Trash2 />
                      </Button>
                    </form>
                  </div>
                </Card>
              ))}
            </div>
          )}

          <Card className="mt-5 flex items-start gap-3 bg-sun-50/70 p-4 dark:bg-sun-700/10">
            <Sparkles className="mt-0.5 size-5 shrink-0 text-sun-600" />
            <p className="text-sm text-muted">
              Guru hanya melihat <strong>jumlah dan tanggal</strong> jurnal, bukan isinya.
              Isi jurnal tetap menjadi ruang pribadimu.
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
}
