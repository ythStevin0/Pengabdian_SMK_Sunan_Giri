import {
  ArrowRight,
  BarChart3,
  BookOpenCheck,
  CalendarCheck,
  ClipboardCheck,
  Leaf,
  LogIn,
  NotebookPen,
  Sparkles,
  Trophy,
  Users,
} from "lucide-react";
import Link from "next/link";
import { ThemeToggle } from "@/components/theme-toggle";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PROGRAM_TAGLINE, SCHOOL_NAME } from "@/lib/constants";
import { getSessionUser, homeForRole } from "@/lib/session";
import { cn } from "@/lib/utils";

const meetings = [
  ["01", "Literasi digital", "Fondasi berpikir kritis dan bijak di ruang digital."],
  ["02", "Mengenal website edukasi", "Jenis, contoh, dan kriteria memilih platform."],
  ["03", "Kuis gamifikasi", "Quizizz dan Kahoot! untuk belajar aktif."],
  ["04", "Game edukasi", "Wordwall, LearningApps, dan Educaplay."],
  ["05", "Simulasi & konten", "PhET, Khan Academy, dan Rumah Belajar."],
  ["06", "Desain & kolaborasi", "Canva dan Padlet untuk karya visual."],
  ["07", "Platform khusus TKJ", "Packet Tracer, W3Schools, freeCodeCamp."],
  ["08", "Etika & keamanan", "Jejak digital dan perlindungan data pribadi."],
  ["09", "Proyek kelompok", "Merancang produk pembelajaran digital."],
  ["10", "Presentasi & refleksi", "Post-test, pameran karya, dan penutupan."],
];

const features = [
  {
    icon: BookOpenCheck,
    title: "Materi 10 pertemuan",
    body: "Ringkasan materi, tautan platform, dan panduan praktik yang bisa dibuka kapan saja.",
  },
  {
    icon: ClipboardCheck,
    title: "Kuis dinilai server",
    body: "Pre-test, post-test, dan kuis pertemuan dengan skor yang dihitung di server.",
  },
  {
    icon: CalendarCheck,
    title: "Presensi dengan kode",
    body: "Guru membuka kode pertemuan, siswa menandai kehadiran, rekap terbentuk otomatis.",
  },
  {
    icon: NotebookPen,
    title: "Jurnal pribadi",
    body: "Refleksi belajar yang hanya bisa dibaca pemiliknya, dilindungi Row Level Security.",
  },
  {
    icon: Trophy,
    title: "XP dan level",
    body: "Setiap kuis, tugas, dan jurnal memberi pengalaman yang dihitung di server.",
  },
  {
    icon: BarChart3,
    title: "Laporan siap KKN",
    body: "Nilai akhir, N-gain, kehadiran, dan ekspor CSV untuk dokumentasi program.",
  },
];

export default async function LandingPage() {
  const user = await getSessionUser();

  return (
    <div className="min-h-dvh bg-canvas">
      <header className="sticky top-0 z-40 border-b border-line bg-canvas/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="grid size-10 place-items-center rounded-2xl bg-leaf-600 text-white">
              <Leaf className="size-5" />
            </span>
            <span className="leading-tight">
              <span className="block font-display text-lg font-bold tracking-tight text-ink dark:text-leaf-50">
                RuangTumbuh
              </span>
              <span className="block text-[11px] font-medium uppercase tracking-[0.14em] text-muted">
                {SCHOOL_NAME}
              </span>
            </span>
          </Link>
          <nav className="flex items-center gap-1.5">
            <Link href="#program" className="hidden rounded-full px-3 py-2 text-sm font-medium text-muted hover:text-leaf-700 sm:block">
              Program
            </Link>
            <Link href="#fitur" className="hidden rounded-full px-3 py-2 text-sm font-medium text-muted hover:text-leaf-700 sm:block">
              Fitur
            </Link>
            <ThemeToggle />
            {user ? (
              <Link href={homeForRole(user.role)} className={cn(buttonVariants({ size: "sm" }))}>
                Buka dashboard <ArrowRight />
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
            className="pointer-events-none absolute -right-32 -top-24 size-[32rem] rounded-full bg-leaf-200/50 blur-3xl dark:bg-leaf-900/40"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute -bottom-40 -left-24 size-[28rem] rounded-full bg-sun-200/40 blur-3xl dark:bg-sun-700/10"
          />
          <div className="relative mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:py-24">
            <div>
              <Badge tone="leaf" className="mb-5">
                <Sparkles className="size-3.5" /> Program Pengabdian Masyarakat 2026
              </Badge>
              <h1 className="font-display text-4xl font-bold leading-[1.08] tracking-tight text-ink sm:text-5xl lg:text-6xl dark:text-leaf-50">
                Belajar digital,{" "}
                <span className="text-leaf-600 dark:text-leaf-300">tumbuh bersama</span>.
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
                {PROGRAM_TAGLINE} Platform pelatihan website edukasi interaktif
                untuk siswa SMK Sunan Giri Menganti: materi, kuis, tugas, presensi,
                jurnal, dan laporan dalam satu tempat.
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link href={user ? homeForRole(user.role) : "/login"} className={cn(buttonVariants({ size: "lg" }))}>
                  {user ? "Lanjut belajar" : "Masuk ke ruang belajar"} <ArrowRight />
                </Link>
                <Link href="#program" className={cn(buttonVariants({ variant: "outline", size: "lg" }))}>
                  Lihat 10 pertemuan
                </Link>
              </div>
              <dl className="mt-10 grid max-w-lg grid-cols-3 gap-4">
                {[
                  ["10", "Pertemuan"],
                  ["±30", "Siswa"],
                  ["20 JP", "Praktik"],
                ].map(([value, label]) => (
                  <div key={label}>
                    <dt className="font-display text-2xl font-bold text-ink dark:text-leaf-50">{value}</dt>
                    <dd className="text-xs font-medium uppercase tracking-wider text-muted">{label}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="relative">
              <Card className="overflow-hidden p-0">
                <div className="bg-leaf-700 p-6 text-white">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-bold uppercase tracking-[0.18em] text-leaf-200">
                      Progres belajar
                    </p>
                    <Trophy className="size-5 text-sun-300" />
                  </div>
                  <p className="mt-6 font-display text-3xl font-bold">Level 3 · Penjelajah</p>
                  <p className="mt-1 text-sm text-leaf-100/85">640 XP dari 10 pertemuan</p>
                  <div className="mt-5 h-2.5 rounded-full bg-white/20">
                    <div className="h-2.5 w-[64%] rounded-full bg-sun-300" />
                  </div>
                </div>
                <div className="grid gap-3 p-5 sm:grid-cols-2">
                  {[
                    [CalendarCheck, "Kehadiran", "8/10"],
                    [ClipboardCheck, "Rata-rata tes", "84"],
                    [BookOpenCheck, "Tugas selesai", "6/7"],
                    [NotebookPen, "Jurnal", "12 entri"],
                  ].map(([Icon, label, value]) => {
                    const IconComponent = Icon as typeof CalendarCheck;
                    return (
                      <div key={label as string} className="rounded-xl border border-line p-3.5">
                        <IconComponent className="size-4 text-leaf-600" />
                        <p className="mt-2 text-xs text-muted">{label as string}</p>
                        <p className="font-display text-xl font-bold text-ink dark:text-leaf-50">
                          {value as string}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </Card>
              <div className="absolute -bottom-6 -left-5 hidden rounded-2xl border border-line bg-surface px-4 py-3 shadow-lg sm:block">
                <p className="flex items-center gap-2 text-sm font-semibold text-ink dark:text-leaf-50">
                  <Users className="size-4 text-leaf-600" /> Satu kelas, satu tujuan
                </p>
              </div>
            </div>
          </div>
        </section>

        <section id="fitur" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <div className="mb-9 max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-leaf-600 dark:text-leaf-300">
              Bukan sekadar tautan
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-ink dark:text-leaf-50">
              Semua kebutuhan pelatihan dalam satu alur
            </h2>
            <p className="mt-2 text-muted">
              Dirancang mengikuti modul 10 pertemuan, lengkap dengan evaluasi dan
              dokumentasi yang dibutuhkan sekolah.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => (
              <Card key={feature.title} className="p-5">
                <span className="grid size-11 place-items-center rounded-2xl bg-leaf-50 text-leaf-700 dark:bg-leaf-900/50 dark:text-leaf-200">
                  <feature.icon className="size-5" />
                </span>
                <h3 className="mt-4 font-display text-lg font-bold text-ink dark:text-leaf-50">
                  {feature.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">{feature.body}</p>
              </Card>
            ))}
          </div>
        </section>

        <section id="program" className="border-y border-line bg-surface/60 dark:bg-[#101c15]">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
            <div className="mb-9 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-leaf-600 dark:text-leaf-300">
                  Peta perjalanan
                </p>
                <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-ink dark:text-leaf-50">
                  10 pertemuan, satu semester
                </h2>
              </div>
              <p className="max-w-sm text-sm text-muted">
                Setiap pertemuan 2 JP. Urutan materi dapat digeser mengikuti kalender
                sekolah tanpa mengubah capaian.
              </p>
            </div>
            <ol className="grid gap-3 sm:grid-cols-2">
              {meetings.map(([number, title, body]) => (
                <li
                  key={number}
                  className="flex gap-4 rounded-2xl border border-line bg-surface p-4 dark:bg-[#14211a]"
                >
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-leaf-600 font-display text-sm font-bold text-white">
                    {number}
                  </span>
                  <div>
                    <p className="font-semibold text-ink dark:text-leaf-50">{title}</p>
                    <p className="mt-0.5 text-sm text-muted">{body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <div className="rounded-3xl bg-leaf-800 p-8 text-white sm:p-12">
            <div className="grid items-center gap-8 lg:grid-cols-[1fr_auto]">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-leaf-200">
                  Siap bertumbuh?
                </p>
                <h2 className="mt-2 font-display text-3xl font-bold tracking-tight sm:text-4xl">
                  Mulai dari satu langkah kecil hari ini.
                </h2>
                <p className="mt-3 max-w-xl text-leaf-100/90">
                  Gunakan akun yang diberikan guru untuk membuka materi, mengerjakan
                  kuis, dan mencatat refleksimu.
                </p>
              </div>
              <Link href="/login" className={cn(buttonVariants({ variant: "sun", size: "lg" }))}>
                Masuk sekarang <ArrowRight />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-line py-8">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 text-sm text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>© 2026 RuangTumbuh · Program Pengabdian Masyarakat</p>
          <p>SMK Sunan Giri Menganti, Gresik</p>
        </div>
      </footer>
    </div>
  );
}
