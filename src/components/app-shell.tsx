import type { ReactNode } from "react";
import Link from "next/link";
import { BrandLogo } from "@/components/brand-logo";
import { SidebarNav, type NavItem } from "@/components/sidebar-nav";
import { SignOutButton } from "@/components/sign-out-button";
import { ThemeToggle } from "@/components/theme-toggle";
import { Badge } from "@/components/ui/badge";
import { ROLE_LABELS } from "@/lib/constants";
import type { SessionUser } from "@/lib/session";
import { initials } from "@/lib/utils";

const studentNav: NavItem[] = [
  { href: "/dashboard", label: "Beranda", icon: "dashboard", exact: true },
  { href: "/eksplorasi", label: "Eksplorasi Diri", icon: "compass" },
  { href: "/materi", label: "Ruang Belajar", icon: "book" },
  { href: "/jurnal", label: "Ruang Refleksi", icon: "journal" },
  { href: "/perkembangan", label: "Perjalanan Saya", icon: "growth" },
];

const adminNav: NavItem[] = [
  { href: "/admin", label: "Ringkasan", icon: "activity", exact: true },
  { href: "/admin/pengguna", label: "Pengguna", icon: "users" },
  { href: "/admin/materi", label: "Materi", icon: "library" },
  { href: "/admin/presensi", label: "Presensi", icon: "attendance" },
  { href: "/admin/kelas", label: "Kelas", icon: "class" },
];

function navFor(role: SessionUser["role"]) {
  if (role === "admin") return adminNav;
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
        <aside className="sticky top-0 z-30 border-b border-line bg-surface/95 px-4 py-3 backdrop-blur lg:h-dvh lg:w-72 lg:shrink-0 lg:border-b-0 lg:border-r lg:px-5 lg:py-6">
          <div className="flex items-center justify-between gap-3 lg:block">
            <BrandLogo subtitle={ROLE_LABELS[user.role]} />
            <div className="flex items-center gap-1 lg:hidden">
              {user.role !== "admin" ? (
                <Link
                  href="/profil"
                  className="rounded-lg px-2 py-1 text-xs font-semibold text-muted"
                >
                  Profil
                </Link>
              ) : null}
              <ThemeToggle />
              <SignOutButton compact />
            </div>
          </div>

          <div className="mt-4 lg:mt-8">
            <SidebarNav items={navFor(user.role)} />
          </div>

          <div className="mt-6 hidden rounded-2xl border border-line bg-canvas/70 p-4 lg:block">
            <div className="flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-full bg-leaf-100 font-display text-sm font-bold text-leaf-800 dark:bg-leaf-900 dark:text-leaf-100">
                {initials(user.name)}
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-ink dark:text-white">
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
            {user.role !== "admin" ? (
              <Link
                href="/profil"
                className="mt-3 block text-center text-xs font-medium text-muted transition-colors hover:text-leaf-700"
              >
                Profil & nama tampilan
              </Link>
            ) : null}
          </div>
        </aside>

        <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-10">
          <div className="mx-auto w-full max-w-6xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
