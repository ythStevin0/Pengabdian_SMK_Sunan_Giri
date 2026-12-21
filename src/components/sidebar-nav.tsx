"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  BookOpen,
  CalendarCheck,
  ClipboardCheck,
  ClipboardList,
  Compass,
  FileSpreadsheet,
  GraduationCap,
  LayoutDashboard,
  Library,
  NotebookPen,
  School,
  Sparkles,
  Users,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

const ICONS = {
  dashboard: LayoutDashboard,
  book: BookOpen,
  quiz: ClipboardCheck,
  assignment: ClipboardList,
  attendance: CalendarCheck,
  journal: NotebookPen,
  growth: Sparkles,
  school: School,
  report: FileSpreadsheet,
  activity: Activity,
  users: Users,
  class: GraduationCap,
  library: Library,
  compass: Compass,
} satisfies Record<string, LucideIcon>;

export type NavIcon = keyof typeof ICONS;

export type NavItem = {
  href: string;
  label: string;
  icon: NavIcon;
  exact?: boolean;
};

export function SidebarNav({ items }: { items: NavItem[] }) {
  const pathname = usePathname();

  return (
    <nav className="flex gap-1 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0">
      {items.map((item) => {
        const active = item.exact
          ? pathname === item.href
          : pathname === item.href || pathname.startsWith(`${item.href}/`);
        const Icon = ICONS[item.icon];
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex shrink-0 items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
              active
                ? "bg-leaf-600 text-white shadow-sm"
                : "text-muted hover:bg-leaf-50 hover:text-leaf-800 dark:hover:bg-leaf-900/50 dark:hover:text-leaf-100",
            )}
            aria-current={active ? "page" : undefined}
          >
            <Icon className="size-4" />
            <span className="whitespace-nowrap">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
