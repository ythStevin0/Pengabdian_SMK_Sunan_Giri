import {
  ArrowRight,
  BookOpen,
  Compass,
  HeartHandshake,
  LogIn,
  NotebookPen,
  Sparkles,
  Target,
  Trophy,
  TrendingUp,
} from "lucide-react";
import Link from "next/link";
import { BrandLogo } from "@/components/brand-logo";
import { OpeningSplash } from "@/components/opening-splash";
import { ThemeToggle } from "@/components/theme-toggle";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PROGRAM_TAGLINE } from "@/lib/constants";
import { getSessionUser, homeForRole } from "@/lib/session";
import { cn } from "@/lib/utils";

const features = [
  {
    icon: Compass,
    title: "Kenali dirimu",
    body: "Aktivitas singkat untuk memetakan minat, kekuatan, dan nilai yang kamu pegang.",
  },
  {
    icon: NotebookPen,
    title: "Jurnal refleksi",
    body: "Ruang privat untuk menulis pikiran, rasa syukur, dan pelajaran harianmu.",
  },
  {
    icon: BookOpen,
    title: "Materi terarah",
    body: "Modul pengembangan diri yang ringkas dan bisa diikuti sesuai ritmemu.",
  },
  {
    icon: Trophy,
    title: "Perjalanan & pencapaian",
    body: "Lihat rekam jejak materi, eksplorasi, refleksi, dan kehadiranmu dalam satu tempat.",
  },
  {
    icon: Target,
    title: "Tujuan pribadi",
    body: "Tentukan target, pecah menjadi langkah kecil, lalu pantau perkembangannya.",
  },
  {
    icon: HeartHandshake,
    title: "Tumbuh bersama",
    body: "Belajar memahami diri sekaligus membangun relasi yang lebih sehat dengan sekitar.",
  },
];

const pillars = [
  ["Kesadaran diri", "Mengenali emosi, kekuatan, dan batasan diri."],
  ["Pengembangan potensi", "Menemukan bakat dan cara mengasahnya."],
  ["Kebiasaan sehat", "Membangun rutinitas kecil yang bertahan lama."],
  ["Relasi & empati", "Berkomunikasi dan memahami orang lain dengan baik."],
  ["Tujuan hidup", "Menyusun arah dan langkah menuju versi terbaik dirimu."],
];

export default async function LandingPage() {
  const user = await getSessionUser();

  return (
    <div className="min-h-dvh bg-canvas">
      <OpeningSplash />

      <header className="sticky top-0 z-40 border-b border-line bg-canvas/85 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <BrandLogo />
          <nav className="flex items-center gap-1">
            <Link
              href="#fitur"
              className="hidden rounded-full px-3 py-2 text-sm font-medium text-muted hover:text-leaf-700 sm:block"
            >
              Fitur
            </Link>
            <Link
              href="#pilar"
              className="hidden rounded-full px-3 py-2 text-sm font-medium text-muted hover:text-leaf-700 sm:block"
            >
              Pilar
            </Link>
            <ThemeToggle />
            {user ? (
              <Link href={homeForRole(user.role)} className={cn(buttonVariants({ size: "sm" }))}>
                Buka ruang <ArrowRight />
              </Link>
            ) : (
              <Link href="/login" className={cn(buttonVariants({ size: "sm" }))}>
                <LogIn /> Masuk
              </Link>
            )}
          </nav>
        </div>
      </header>

      <main>
        <section className="relative overflow-hidden">
          <div
            aria-hidden
            className="pointer-events-none absolute -right-40 -top-32 size-[34rem] rounded-full bg-leaf-200/60 blur-3xl dark:bg-leaf-800/30"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute -bottom-44 -left-32 size-[30rem] rounded-full bg-sun-200/40 blur-3xl dark:bg-sun-700/10"
          />
          <div className="relative mx-auto grid max-w-6xl gap-12 px-4 py-16 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:py-24">
            <div>
              <Badge tone="leaf" className="mb-5">
                <Sparkles className="size-3.5" /> Platform pengembangan diri
              </Badge>
              <h1 className="font-display text-4xl font-bold leading-[1.08] tracking-tight text-ink sm:text-5xl lg:text-6xl dark:text-white">
                Kenali dirimu,{" "}
                <span className="text-leaf-600 dark:text-leaf-300">
                  tumbuh lebih baik
                </span>
                .
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
                {PROGRAM_TAGLINE} RuangTumbuh membantumu memahami diri,
                mengembangkan potensi, dan membangun kebiasaan baik lewat
                materi, refleksi, dan progres yang terasa nyata.
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link
                  href={user ? homeForRole(user.role) : "/login"}
                  className={cn(buttonVariants({ size: "lg" }))}
                >
                  {user ? "Lanjut bertumbuh" : "Mulai sekarang"} <ArrowRight />
                </Link>
                <Link
                  href="#fitur"
                  className={cn(buttonVariants({ variant: "outline", size: "lg" }))}
                >
                  Lihat fitur
                </Link>
              </div>
              <dl className="mt-10 grid max-w-lg grid-cols-3 gap-4">
                {[
                  ["5", "Pilar tumbuh"],
                  ["100%", "Milikmu"],
                  ["1", "Langkah kecil"],
                ].map(([value, label]) => (
                  <div key={label}>
                    <dt className="font-display text-2xl font-bold text-ink dark:text-white">
                      {value}
                    </dt>
                    <dd className="text-xs font-medium uppercase tracking-wider text-muted">
                      {label}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="relative">
              <Card className="overflow-hidden">
                <div className="bg-gradient-to-br from-leaf-600 to-leaf-800 p-6 text-white">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-bold uppercase tracking-[0.18em] text-leaf-100">
                      Perjalanan tumbuh
                    </p>
                    <TrendingUp className="size-5 text-sun-300" />
                  </div>
                  <p className="mt-6 font-display text-2xl font-bold">
                    Minggu ini kamu bertumbuh
                  </p>
                  <p className="mt-1 text-sm text-leaf-100/85">
                    3 refleksi · 2 materi · 1 tujuan tercapai
                  </p>
                  <div className="mt-5 h-2.5 rounded-full bg-white/20">
                    <div className="h-2.5 w-[68%] rounded-full bg-sun-300" />
                  </div>
                </div>
                <div className="grid gap-3 p-5 sm:grid-cols-2">
                  {[
                    [Compass, "Kesadaran diri", "Tumbuh"],
                    [NotebookPen, "Jurnal", "12 entri"],
                    [Target, "Tujuan aktif", "2"],
                    [Trophy, "Lencana", "4"],
                  ].map(([Icon, label, value]) => {
                    const IconComponent = Icon as typeof Compass;
                    return (
                      <div key={label as string} className="rounded-xl border border-line p-3.5">
                        <IconComponent className="size-4 text-leaf-600 dark:text-leaf-300" />
                        <p className="mt-2 text-xs text-muted">{label as string}</p>
                        <p className="font-display text-lg font-bold text-ink dark:text-white">
                          {value as string}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </Card>
              <div className="absolute -bottom-6 -left-5 hidden rounded-2xl border border-line bg-surface px-4 py-3 shadow-sm sm:block">
                <p className="flex items-center gap-2 text-sm font-semibold text-ink dark:text-white">
                  <SunBadge /> Sedikit demi sedikit, tetap tumbuh
                </p>
              </div>
            </div>
          </div>
        </section>

        <section id="fitur" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <div className="mb-9 max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-leaf-600 dark:text-leaf-300">
              Untuk siapa saja
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-ink dark:text-white">
              Satu ruang untuk mengenal dan mengembangkan diri
            </h2>
            <p className="mt-2 text-muted">
              Dirancang untuk pelajar, mahasiswa, dan siapa pun yang ingin
              bertumbuh dengan cara yang sehat dan terarah.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => (
              <Card key={feature.title} className="p-5 shadow-none">
                <span className="grid size-11 place-items-center rounded-2xl bg-leaf-50 text-leaf-700 dark:bg-leaf-900/50 dark:text-leaf-200">
                  <feature.icon className="size-5" />
                </span>
                <h3 className="mt-4 font-display text-lg font-bold text-ink dark:text-white">
                  {feature.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">{feature.body}</p>
              </Card>
            ))}
          </div>
        </section>

        <section id="pilar" className="border-y border-line bg-surface/70 dark:bg-[#1a1430]">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
            <div className="mb-9 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-leaf-600 dark:text-leaf-300">
                  Lima pilar
                </p>
                <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-ink dark:text-white">
                  Arah pertumbuhan yang seimbang
                </h2>
              </div>
              <p className="max-w-sm text-sm text-muted">
                Tidak harus sempurna. Cukup satu langkah kecil setiap hari untuk
                bergerak maju.
              </p>
            </div>
            <ol className="grid gap-3 sm:grid-cols-2">
              {pillars.map(([title, body], index) => (
                <li
                  key={title}
                  className="flex gap-4 rounded-2xl border border-line bg-surface p-4"
                >
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-leaf-600 font-display text-sm font-bold text-white">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <p className="font-semibold text-ink dark:text-white">{title}</p>
                    <p className="mt-0.5 text-sm text-muted">{body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <div className="rounded-3xl bg-gradient-to-br from-leaf-600 to-leaf-800 p-8 text-white sm:p-12">
            <div className="grid items-center gap-8 lg:grid-cols-[1fr_auto]">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-leaf-100">
                  Siap bertumbuh?
                </p>
                <h2 className="mt-2 font-display text-3xl font-bold tracking-tight sm:text-4xl">
                  Mulai dari satu langkah kecil hari ini.
                </h2>
                <p className="mt-3 max-w-xl text-leaf-100/90">
                  Masuk untuk membuka materi, menulis refleksi, dan melihat
                  perkembanganmu dari waktu ke waktu.
                </p>
              </div>
              <Link
                href={user ? homeForRole(user.role) : "/login"}
                className={cn(buttonVariants({ variant: "sun", size: "lg" }))}
              >
                {user ? "Buka ruang" : "Masuk sekarang"} <ArrowRight />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-line py-8">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 text-sm text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>© 2026 RuangTumbuh · Kenali Diri, Tumbuh Lebih Baik.</p>
          <p className="flex items-center gap-1.5">
            Dibuat untuk siapa saja yang ingin bertumbuh
          </p>
        </div>
      </footer>
    </div>
  );
}

function SunBadge() {
  return <Sparkles className="size-4 text-sun-500" />;
}
