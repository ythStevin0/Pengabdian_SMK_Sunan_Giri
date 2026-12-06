"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { cn } from "@/lib/utils";

// Penanda tingkat modul: reset saat full page load, tetap ada saat
// navigasi internal (client-side) agar splash tidak muncul dua kali.
let shownThisLoad = false;

export function OpeningSplash() {
  const [visible, setVisible] = useState(false);
  const [leaving, setLeaving] = useState(false);

  const dismiss = useCallback(() => {
    setLeaving(true);
    window.setTimeout(() => setVisible(false), 500);
  }, []);

  useEffect(() => {
    if (shownThisLoad) return;

    // Tandai hanya setelah benar-benar tampil, supaya StrictMode
    // (double-mount di dev) tidak menelan animasi.
    const raf = window.requestAnimationFrame(() => {
      shownThisLoad = true;
      setVisible(true);
    });
    const toLeave = window.setTimeout(() => setLeaving(true), 2400);
    const toHide = window.setTimeout(() => setVisible(false), 2950);
    return () => {
      window.cancelAnimationFrame(raf);
      window.clearTimeout(toLeave);
      window.clearTimeout(toHide);
    };
  }, []);

  if (!visible) return null;

  return (
    <div
      role="status"
      aria-label="Membuka RuangTumbuh"
      onClick={dismiss}
      className={cn(
        "fixed inset-0 z-[100] flex cursor-pointer flex-col items-center justify-center overflow-hidden bg-gradient-to-b from-white to-leaf-50 dark:from-[#120e1f] dark:to-[#1a1430]",
        leaving && "animate-rt-out",
      )}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute size-[34rem] rounded-full bg-leaf-300/25 blur-3xl dark:bg-leaf-700/25"
      />

      <div className="relative flex flex-col items-center">
        <div className="relative grid place-items-center">
          <span className="absolute size-28 rounded-full border-2 border-leaf-300/60 animate-rt-ring" />
          <Image
            src="/logo-mark.png"
            alt=""
            width={112}
            height={112}
            priority
            className="animate-rt-logo animate-rt-float drop-shadow-sm"
          />
        </div>

        <h1 className="mt-7 animate-rt-name font-display text-3xl font-bold tracking-tight text-leaf-600 sm:text-4xl dark:text-leaf-300">
          RuangTumbuh
        </h1>
        <p className="mt-2 animate-rt-tagline text-center text-sm font-medium text-muted sm:text-base">
          Kenali Diri, Tumbuh Lebih Baik.
        </p>
      </div>

      <span className="absolute bottom-8 animate-rt-tagline text-xs text-muted/70">
        Ketuk untuk melewati
      </span>
    </div>
  );
}
