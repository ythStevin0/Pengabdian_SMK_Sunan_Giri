import Link from "next/link";
import { Leaf } from "lucide-react";
import type { ReactNode } from "react";
import { SidebarNav, type NavItem } from "@/components/sidebar-nav";
import { SignOutButton } from "@/components/sign-out-button";
import { ThemeToggle } from "@/components/theme-toggle";
import { Badge } from "@/components/ui/badge";
import { ROLE_LABELS, SCHOOL_NAME } from "@/lib/constants";
import type { SessionUser } from "@/lib/session";
import { initials } from "@/lib/utils";

const studentNav: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: "dashboard", exact: true },
  { href: "/materi", label: "Materi", icon: "book" },
  { href: "/kuis", label: "Kuis & Tes", icon: "quiz" },
  { href: "/tugas", label: "Tugas", icon: "assignment" },
  { href: "/presensi", label: "Presensi", icon: "attendance" },
  { href: "/jurnal", label: "Jurnal", icon: "journal" },
  { href: "/perkembangan", label: "Perkembangan", icon: "growth" },
];

const teacherNav: NavItem[] = [
  { href: "/guru", label: "Dashboard Guru", icon: "dashboard", exact: true },
  { href: "/guru/kelas", label: "Kelas & Presensi", icon: "school" },
  { href: "/guru/penilaian", label: "Penilaian", icon: "quiz" },
  { href: "/guru/laporan", label: "Laporan", icon: "report" },
];

const adminNav: NavItem[] = [
  { href: "/admin", label: "Ringkasan", icon: "activity", exact: true },
  { href: "/admin/pengguna", label: "Pengguna", icon: "users" },
  { href: "/admin/kelas", label: "Kelas", icon: "class" },
  { href: "/admin/materi", label: "Materi", icon: "library" },
];

function navFor(role: SessionUser["role"]) {
  if (role === "admin") return adminNav;
  if (role === "guru") return teacherNav;
  return studentNav;
}

export function AppShell({
  user,
  children,
}: {
  user: SessionUser;
  children: ReactNode;
}) {
  return (
    <div className="min-h-dvh bg-canvas">
      <div className="mx-auto flex w-full max-w-[1500px] flex-col lg:flex-row">
        <aside className="sticky top-0 z-30 border-b border-line bg-surface/95 px-4 py-3 backdrop-blur lg:h-dvh lg:w-72 lg:shrink-0 lg:border-b-0 lg:border-r lg:px-5 lg:py-6 dark:bg-[#14211a]/95">
          <div className="flex items-center justify-between gap-3 lg:block">
            <Link href="/" className="flex items-center gap-2.5">
              <span className="grid size-10 place-items-center rounded-2xl bg-leaf-600 text-white shadow-sm">
                <Leaf className="size-5" />
              </span>
              <span className="leading-tight">
                <span className="block font-display text-lg font-bold tracking-tight text-ink dark:text-leaf-50">
                  RuangTumbuh
                </span>
                <span className="block text-[11px] font-medium uppercase tracking-[0.14em] text-muted">
                  {SCHOOL_NAME}
                </span>
              </span>
            </Link>
            <div className="flex items-center gap-1 lg:hidden">
              <ThemeToggle />
              <SignOutButton compact />
            </div>
          </div>

          <div className="mt-4 lg:mt-8">
            <SidebarNav items={navFor(user.role)} />
          </div>

          <div className="mt-6 hidden rounded-2xl border border-line bg-canvas/70 p-4 lg:block dark:bg-[#0f1a14]">
            <div className="flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-full bg-leaf-100 font-display text-sm font-bold text-leaf-800 dark:bg-leaf-900 dark:text-leaf-100">
                {initials(user.name)}
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-ink dark:text-leaf-50">
                  {user.name}
                </p>
                <Badge tone={user.role === "admin" ? "sun" : "leaf"} className="mt-1">
                  {ROLE_LABELS[user.role]}
                </Badge>
              </div>
            </div>
            <div className="mt-4 flex items-center justify-between gap-2">
              <ThemeToggle />
              <SignOutButton />
            </div>
          </div>
        </aside>

        <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-10">
          <div className="mx-auto w-full max-w-6xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
