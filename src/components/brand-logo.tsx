import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

export function BrandLogo({
  href = "/",
  showWordmark = true,
  size = 40,
  subtitle,
  className,
}: {
  href?: string | null;
  showWordmark?: boolean;
  size?: number;
  subtitle?: string;
  className?: string;
}) {
  const content = (
    <span className={cn("flex items-center gap-2.5", className)}>
      <Image
        src="/logo-mark.png"
        alt="Logo RuangTumbuh"
        width={size}
        height={size}
        priority
        className="shrink-0 object-contain"
        style={{ width: size, height: size }}
      />
      {showWordmark ? (
        <span className="leading-tight">
          <span className="block font-display text-lg font-bold tracking-tight text-ink dark:text-white">
            RuangTumbuh
          </span>
          {subtitle ? (
            <span className="block text-[11px] font-medium uppercase tracking-[0.14em] text-muted">
              {subtitle}
            </span>
          ) : null}
        </span>
      ) : null}
    </span>
  );

  if (!href) return content;

  return (
    <Link href={href} className="inline-flex items-center">
      {content}
    </Link>
  );
}
