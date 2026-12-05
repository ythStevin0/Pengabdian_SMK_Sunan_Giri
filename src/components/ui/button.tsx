import { cva, type VariantProps } from "class-variance-authority";
import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 rounded-full text-sm font-semibold transition-colors disabled:pointer-events-none disabled:opacity-55 [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary:
          "bg-leaf-600 text-white shadow-sm hover:bg-leaf-700 focus-visible:outline-leaf-500",
        secondary:
          "bg-leaf-50 text-leaf-800 hover:bg-leaf-100 dark:bg-leaf-900/50 dark:text-leaf-100 dark:hover:bg-leaf-900",
        outline:
          "border border-line bg-transparent text-ink hover:bg-leaf-50 dark:text-leaf-50 dark:hover:bg-leaf-900/50",
        ghost:
          "text-muted hover:bg-leaf-50 hover:text-leaf-800 dark:hover:bg-leaf-900/50 dark:hover:text-leaf-100",
        danger:
          "bg-red-600 text-white hover:bg-red-700 focus-visible:outline-red-500",
        sun: "bg-sun-400 text-sun-900 hover:bg-sun-300",
      },
      size: {
        sm: "h-9 px-3.5 text-xs",
        md: "h-11 px-5",
        lg: "h-12 px-6 text-base",
        icon: "size-10 p-0",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  },
);

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> &
  VariantProps<typeof buttonVariants>;

export function Button({ className, variant, size, ...props }: ButtonProps) {
  return (
    <button
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  );
}

export { buttonVariants };
