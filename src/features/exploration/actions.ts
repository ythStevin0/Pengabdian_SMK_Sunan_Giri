"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { withRlsContext } from "@/db";
import { explorationEntries } from "@/db/schema";
import { getExplorationTheme } from "@/lib/learning-content";
import { requireUser } from "@/lib/session";

function back(tone: "ok" | "error", message: string, theme?: string): never {
  const query = new URLSearchParams({ [tone]: message });
  if (theme) query.set("tema", theme);
  redirect(`/eksplorasi?${query.toString()}`);
}

export async function saveExploration(formData: FormData) {
  const user = await requireUser("/eksplorasi");
  const themeKey = String(formData.get("theme") ?? "");
  const theme = getExplorationTheme(themeKey);

  if (!theme) {
    back("error", "Tema eksplorasi tidak ditemukan.");
  }

  const answers = theme.prompts.map((_, index) =>
    String(formData.get(`answer-${index}`) ?? "").trim(),
  );

  if (answers.every((answer) => answer.length === 0)) {
    back("error", "Isi minimal satu pertanyaan sebelum menyimpan.", themeKey);
  }

  await withRlsContext({ userId: user.id, role: user.role }, (tx) =>
    tx.insert(explorationEntries).values({
      userId: user.id,
      theme: theme.key,
      answers,
      summary: answers.find((answer) => answer.length > 0)?.slice(0, 240) ?? null,
    }),
  );

  revalidatePath("/eksplorasi");
  revalidatePath("/dashboard");
  revalidatePath("/perkembangan");
  back("ok", "Hasil eksplorasi tersimpan. Baca kembali sebagai bahan refleksi.", themeKey);
}
