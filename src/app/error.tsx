"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="grid min-h-dvh place-items-center px-6">
      <div className="max-w-md text-center">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-leaf-600">Terjadi kendala</p>
        <h1 className="mt-2 font-display text-2xl font-bold text-ink dark:text-leaf-50">
          Halaman gagal dimuat
        </h1>
        <p className="mt-2 text-sm text-muted">
          Coba muat ulang. Bila masalah berlanjut, hubungi guru atau admin sekolah.
        </p>
        <Button className="mt-6" onClick={reset}>
          Coba lagi
        </Button>
      </div>
    </div>
  );
}
