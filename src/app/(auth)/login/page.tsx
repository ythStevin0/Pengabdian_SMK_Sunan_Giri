import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LoginForm } from "@/features/auth/login-form";
import { getSessionUser, homeForRole, isSafeRedirect } from "@/lib/session";

export const metadata: Metadata = { title: "Masuk" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const user = await getSessionUser();
  const params = await searchParams;
  const next = isSafeRedirect(params.next) ? params.next : null;

  if (user) redirect(next ?? homeForRole(user.role));

  return (
    <div className="grid min-h-dvh lg:grid-cols-[1.05fr_1fr]">
      <div className="relative hidden overflow-hidden bg-leaf-800 p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div
          aria-hidden
          className="absolute -right-24 -top-24 size-96 rounded-full bg-leaf-600/60 blur-3xl"
        />
        <div
          aria-hidden
          className="absolute -bottom-32 -left-16 size-96 rounded-full bg-sun-400/20 blur-3xl"
        />
        <div className="relative">
          <p className="text-xs font-bold uppercase tracking-[0.24em] text-leaf-200">
            SMK Sunan Giri Menganti
          </p>
          <h1 className="mt-6 max-w-lg font-display text-4xl font-bold leading-tight tracking-tight xl:text-5xl">
            Setiap langkah belajar adalah benih yang tumbuh.
          </h1>
          <p className="mt-5 max-w-md text-leaf-100/90">
            Satu ruang untuk materi, kuis, tugas, presensi, jurnal refleksi, dan
            perkembangan belajarmu selama 10 pertemuan.
          </p>
        </div>
        <div className="relative grid grid-cols-3 gap-4 text-sm">
          {[
            ["10", "Pertemuan terstruktur"],
            ["30", "Siswa per kelas"],
            ["1", "Ruang untuk bertumbuh"],
          ].map(([value, label]) => (
            <div key={label} className="rounded-2xl border border-white/15 bg-white/10 p-4">
              <p className="font-display text-2xl font-bold">{value}</p>
              <p className="mt-1 text-xs text-leaf-100/85">{label}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-center px-5 py-12 sm:px-10">
        <div className="w-full max-w-md">
          <div className="mb-8 lg:hidden">
            <p className="font-display text-2xl font-bold text-ink dark:text-leaf-50">
              RuangTumbuh
            </p>
            <p className="text-sm text-muted">SMK Sunan Giri Menganti</p>
          </div>
          <LoginForm
            next={next}
            googleEnabled={Boolean(process.env.GOOGLE_CLIENT_ID)}
          />
        </div>
      </div>
    </div>
  );
}
