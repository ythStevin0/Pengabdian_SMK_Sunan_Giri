import type { Components } from "react-markdown";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { cn } from "@/lib/utils";

const markdownComponents: Components = {
  h1: ({ className, ...props }) => (
    <h1
      className={cn(
        "mt-7 mb-2.5 font-display text-[1.9rem] font-bold tracking-tight text-ink first:mt-0 dark:text-leaf-50",
        className,
      )}
      {...props}
    />
  ),
  h2: ({ className, ...props }) => (
    <h2
      className={cn(
        "mt-7 mb-2.5 font-display text-[1.4rem] font-bold tracking-tight text-ink first:mt-0 dark:text-leaf-50",
        className,
      )}
      {...props}
    />
  ),
  h3: ({ className, ...props }) => (
    <h3
      className={cn(
        "mt-6 mb-2 font-display text-[1.15rem] font-bold tracking-tight text-ink first:mt-0 dark:text-leaf-50",
        className,
      )}
      {...props}
    />
  ),
  p: ({ className, ...props }) => (
    <p className={cn("mb-4 last:mb-0", className)} {...props} />
  ),
  ul: ({ className, ...props }) => (
    <ul className={cn("mb-4 list-disc space-y-1 pl-6", className)} {...props} />
  ),
  ol: ({ className, ...props }) => (
    <ol className={cn("mb-4 list-decimal space-y-1 pl-6", className)} {...props} />
  ),
  a: ({ className, ...props }) => (
    <a
      className={cn(
        "font-medium text-leaf-600 underline underline-offset-[3px] hover:text-leaf-700 dark:text-leaf-400 dark:hover:text-leaf-300",
        className,
      )}
      {...props}
    />
  ),
  blockquote: ({ className, ...props }) => (
    <blockquote
      className={cn(
        "mb-4 border-l-4 border-leaf-300 pl-4 text-muted dark:border-leaf-700",
        className,
      )}
      {...props}
    />
  ),
  pre: ({ className, ...props }) => (
    <pre
      className={cn(
        "mb-4 overflow-x-auto rounded-xl border border-line bg-[#eef3ec] p-4 text-sm dark:bg-[#23352a] [&_code]:bg-transparent [&_code]:p-0",
        className,
      )}
      {...props}
    />
  ),
  code: ({ className, ...props }) => (
    <code
      className={cn(
        "rounded bg-[#eef3ec] px-1.5 py-0.5 text-[0.9em] dark:bg-[#23352a]",
        className,
      )}
      {...props}
    />
  ),
  table: ({ className, ...props }) => (
    <div className="mb-5 overflow-x-auto">
      <table className={cn("w-full border-collapse text-[0.925rem]", className)} {...props} />
    </div>
  ),
  th: ({ className, ...props }) => (
    <th
      className={cn(
        "border border-line bg-[#f0f5ee] px-3 py-2 text-left align-top font-semibold text-ink dark:bg-[#1d2d23] dark:text-leaf-50",
        className,
      )}
      {...props}
    />
  ),
  td: ({ className, ...props }) => (
    <td className={cn("border border-line px-3 py-2 text-left align-top", className)} {...props} />
  ),
  hr: ({ className, ...props }) => (
    <hr className={cn("my-6 border-line", className)} {...props} />
  ),
};

export function MarkdownContent({
  content,
  className,
}: {
  content: string;
  className?: string;
}) {
  return (
    <div className={cn("leading-[1.75] text-ink", className)}>
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownComponents}>
        {content}
      </ReactMarkdown>
    </div>
  );
}
