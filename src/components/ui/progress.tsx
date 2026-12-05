import { cn } from "@/lib/utils";

export function Progress({
  value,
  className,
  barClassName,
  label,
}: {
  value: number;
  className?: string;
  barClassName?: string;
  label?: string;
}) {
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div
      className={cn("h-2.5 w-full overflow-hidden rounded-full bg-leaf-100 dark:bg-leaf-900/60", className)}
      role="progressbar"
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label ?? "Progres"}
    >
      <div
        className={cn("h-full rounded-full bg-leaf-500 transition-[width]", barClassName)}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}
