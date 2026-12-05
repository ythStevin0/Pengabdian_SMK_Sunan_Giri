import { Leaf } from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function NotFound() {
  return (
    <div className="grid min-h-dvh place-items-center px-6">
      <div className="text-center">
        <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-leaf-100 text-leaf-700 dark:bg-leaf-900 dark:text-leaf-200">
          <Leaf className="size-7" />
        </span>
        <p className="mt-6 font-display text-5xl font-bold text-ink dark:text-leaf-50">404</p>
        <h1 className="mt-2 font-display text-2xl font-bold text-ink dark:text-leaf-50">
          Halaman tidak ditemukan
        </h1>
        <p className="mt-2 text-sm text-muted">
          Alamat yang kamu buka mungkin sudah dipindahkan atau tidak tersedia.
        </p>
        <Link href="/" className={cn(buttonVariants({ size: "md" }), "mt-6")}>
          Kembali ke beranda
        </Link>
      </div>
    </div>
  );
}
