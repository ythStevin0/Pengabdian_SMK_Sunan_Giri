import { AppShell } from "@/components/app-shell";
import { requireRole } from "@/lib/session";

export default async function TeacherLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireRole(["guru", "admin"], "/guru");
  return <AppShell user={user}>{children}</AppShell>;
}
