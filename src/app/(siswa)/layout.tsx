import { AppShell } from "@/components/app-shell";
import { requireRole } from "@/lib/session";

export default async function StudentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireRole(["siswa"], "/dashboard");
  return <AppShell user={user}>{children}</AppShell>;
}
