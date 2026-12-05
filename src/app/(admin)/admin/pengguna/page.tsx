import type { Metadata } from "next";
import { Trash2, UserPlus, Users } from "lucide-react";
import { ConfirmSubmit } from "@/components/confirm-submit";
import { FlashMessage } from "@/components/flash-message";
import { PageHeader } from "@/components/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, Input, Select } from "@/components/ui/input";
import { createUser, deleteUser, updateUserRole } from "@/features/auth/actions";
import { listAllClasses, listAllUsers } from "@/features/admin/queries";
import { ROLE_LABELS } from "@/lib/constants";
import { requireRole } from "@/lib/session";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Pengguna" };

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; error?: string }>;
}) {
  await requireRole(["admin"], "/admin/pengguna");
  const [users, classes, messages] = await Promise.all([
    listAllUsers(),
    listAllClasses(),
    searchParams,
  ]);

  return (
    <div>
      <FlashMessage ok={messages.ok} error={messages.error} />
      <PageHeader
        eyebrow="Administrasi"
        title="Pengguna"
        description="Buat akun, atur peran, dan daftarkan siswa ke kelas. Kata sandi awal sebaiknya diganti setelah login pertama."
        actions={
          <Badge tone="leaf">
            <Users className="size-3.5" /> {users.length} akun
          </Badge>
        }
      />

      <div className="grid gap-5 lg:grid-cols-[0.75fr_1.25fr]">
        <Card className="h-fit p-5">
          <h2 className="font-display text-lg font-bold text-ink dark:text-leaf-50">Buat akun baru</h2>
          <form action={createUser} className="mt-4 space-y-3">
            <Field label="Nama lengkap" htmlFor="name">
              <Input id="name" name="name" placeholder="Nama siswa atau guru" required minLength={2} />
            </Field>
            <Field label="Email" htmlFor="email">
              <Input id="email" name="email" type="email" placeholder="nama@sekolah.sch.id" required />
            </Field>
            <Field label="Kata sandi awal" htmlFor="password" hint="Minimal 8 karakter.">
              <Input
                id="password"
                name="password"
                type="text"
                placeholder="Contoh: Tumbuh#2026"
                required
                minLength={8}
                autoComplete="new-password"
              />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Peran" htmlFor="role">
                <Select id="role" name="role" defaultValue="siswa">
                  <option value="siswa">Siswa</option>
                  <option value="guru">Guru</option>
                  <option value="admin">Admin</option>
                </Select>
              </Field>
              <Field label="NIS" htmlFor="nis">
                <Input id="nis" name="nis" placeholder="Opsional" />
              </Field>
            </div>
            <Field label="Kelas" htmlFor="classId" hint="Khusus siswa. Dapat ditambahkan nanti.">
              <Select id="classId" name="classId" defaultValue="">
                <option value="">— Belum masuk kelas —</option>
                {classes.map((classRow) => (
                  <option key={classRow.id} value={classRow.id}>
                    {classRow.name}
                  </option>
                ))}
              </Select>
            </Field>
            <Button type="submit" className="w-full">
              <UserPlus /> Buat akun
            </Button>
          </form>
        </Card>

        <div>
          <h2 className="mb-3 font-display text-lg font-bold text-ink dark:text-leaf-50">
            Daftar akun
          </h2>
          <div className="space-y-3">
            {users.map((account) => (
              <Card key={account.id} className="p-4" data-testid={`user-${account.id}`}>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge
                        tone={
                          account.role === "admin" ? "sun" : account.role === "guru" ? "sky" : "leaf"
                        }
                      >
                        {ROLE_LABELS[account.role] ?? account.role}
                      </Badge>
                      {account.nis ? <Badge tone="neutral">NIS {account.nis}</Badge> : null}
                    </div>
                    <p className="mt-1.5 font-semibold text-ink dark:text-leaf-50">{account.name}</p>
                    <p className="text-xs text-muted">{account.email}</p>
                    <p className="mt-1 text-xs text-muted">
                      Dibuat {formatDate(account.createdAt)}
                      {account.classes.length
                        ? ` · ${account.classes.map((classRow) => classRow.name).join(", ")}`
                        : ""}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-end gap-2">
                    <form action={updateUserRole} className="flex items-end gap-1.5">
                      <input type="hidden" name="userId" value={account.id} />
                      <Select
                        name="role"
                        defaultValue={account.role}
                        aria-label={`Peran ${account.name}`}
                        className="h-9 w-28 py-1.5 text-xs"
                      >
                        <option value="siswa">Siswa</option>
                        <option value="guru">Guru</option>
                        <option value="admin">Admin</option>
                      </Select>
                      <Button type="submit" size="sm" variant="outline">
                        Simpan
                      </Button>
                    </form>
                    <form action={deleteUser}>
                      <input type="hidden" name="userId" value={account.id} />
                      <ConfirmSubmit
                        type="submit"
                        variant="ghost"
                        size="icon"
                        message={`Hapus akun ${account.name}? Semua data terkait akan ikut terhapus.`}
                        aria-label={`Hapus ${account.name}`}
                      >
                        <Trash2 />
                      </ConfirmSubmit>
                    </form>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
