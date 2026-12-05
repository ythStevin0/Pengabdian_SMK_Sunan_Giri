import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type BadgeTone = "leaf" | "sun" | "neutral" | "danger" | "sky";

const tones: Record<BadgeTone, string> = {
  leaf: "bg-leaf-100 text-leaf-800 dark:bg-leaf-900/60 dark:text-leaf-100",
  sun: "bg-sun-100 text-sun-700 dark:bg-sun-700/20 dark:text-sun-200",
  neutral: "bg-slate-100 text-slate-700 dark:bg-slate-700/40 dark:text-slate-100",
  danger: "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-100",
  sky: "bg-sky-100 text-sky-800 dark:bg-sky-900/40 dark:text-sky-100",
};

export function Badge({
  tone = "neutral",
  className,
  ...props
}: HTMLAttributes<HTMLSpanElement> & { tone?: BadgeTone }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold",
        tones[tone],
        className,
      )}
      {...props}
    />
  );
}
