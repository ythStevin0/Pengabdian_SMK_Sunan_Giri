import type { Metadata } from "next";
import Image from "next/image";
import { eq } from "drizzle-orm";
import { CalendarDays, Mail, ShieldCheck, UserRound } from "lucide-react";
import { FlashMessage } from "@/components/flash-message";
import { PageHeader } from "@/components/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, Input } from "@/components/ui/input";
import { db } from "@/db";
import { user as userTable } from "@/db/schema";
import { updateDisplayName } from "@/features/profile/actions";
import { ROLE_LABELS } from "@/lib/constants";
import { requireUser } from "@/lib/session";
import { formatDate, initials } from "@/lib/utils";

export const metadata: Metadata = { title: "Profil" };

export default async function ProfilePage({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; error?: string }>;
}) {
  const current = await requireUser("/profil");
  const [profile, messages] = await Promise.all([
    db
      .select({ image: userTable.image, createdAt: userTable.createdAt })
      .from(userTable)
      .where(eq(userTable.id, current.id))
      .limit(1)
      .then((rows) => rows[0] ?? null),
    searchParams,
  ]);

  return (
    <div>
      <FlashMessage ok={messages.ok} error={messages.error} />
      <PageHeader
        eyebrow="Profil"
        title="Identitasmu di RuangTumbuh"
        description="Atur nama tampilan yang akan muncul di beranda dan perjalananmu."
      />

      <div className="grid gap-5 lg:grid-cols-[0.9fr_1.1fr]">
        <Card className="p-5 sm:p-6">
          <div className="flex items-center gap-4">
            {profile?.image ? (
              <Image
                src={profile.image}
                alt={current.name}
                width={64}
                height={64}
                className="size-16 rounded-full object-cover"
              />
            ) : (
              <span className="grid size-16 place-items-center rounded-full bg-leaf-100 font-display text-xl font-bold text-leaf-800 dark:bg-leaf-900 dark:text-leaf-100">
                {initials(current.name)}
              </span>
            )}
            <div className="min-w-0">
              <p className="truncate font-display text-lg font-bold text-ink dark:text-white">
                {current.name}
              </p>
              <Badge tone={current.role === "admin" ? "sun" : "leaf"} className="mt-1">
                {ROLE_LABELS[current.role]}
              </Badge>
            </div>
          </div>

          <dl className="mt-5 space-y-3 text-sm">
            <div className="flex items-center gap-2 text-muted">
              <Mail className="size-4 shrink-0" />
              <span className="truncate">{current.email}</span>
            </div>
            {profile?.createdAt ? (
              <div className="flex items-center gap-2 text-muted">
                <CalendarDays className="size-4 shrink-0" />
                <span>Bergabung {formatDate(profile.createdAt)}</span>
              </div>
            ) : null}
            <div className="flex items-center gap-2 text-muted">
              <ShieldCheck className="size-4 shrink-0" />
              <span>Data pribadi hanya dapat diakses olehmu.</span>
            </div>
          </dl>
        </Card>

        <Card className="p-5 sm:p-6">
          <h2 className="font-display text-lg font-bold text-ink dark:text-white">
            Nama tampilan
          </h2>
          <p className="mt-1 text-sm text-muted">
            Gunakan nama yang nyaman kamu lihat. Nama ini tidak memengaruhi akun Google-mu.
          </p>
          <form action={updateDisplayName} className="mt-4 space-y-4">
            <Field label="Nama tampilan" htmlFor="name">
              <Input
                id="name"
                name="name"
                defaultValue={current.name}
                required
                minLength={2}
                maxLength={60}
                autoComplete="name"
              />
            </Field>
            <Button type="submit">
              <UserRound /> Simpan nama
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
