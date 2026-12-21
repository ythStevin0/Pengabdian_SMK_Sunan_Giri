import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Compass, NotebookPen, TrendingUp } from "lucide-react";
import { BrandLogo } from "@/components/brand-logo";
import { OpeningSplash } from "@/components/opening-splash";
import { LoginForm } from "@/features/auth/login-form";
import { getSessionUser, homeForRole, isSafeRedirect } from "@/lib/session";

export const metadata: Metadata = { title: "Masuk" };

const highlights = [
  { icon: Compass, text: "Mengenali minat, kekuatan, dan nilai dirimu." },
  { icon: NotebookPen, text: "Ruang refleksi pribadi yang aman dan privat." },
  { icon: TrendingUp, text: "Melihat progres dan tujuanmu dari waktu ke waktu." },
];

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
      <OpeningSplash />
      <div className="relative hidden overflow-hidden bg-gradient-to-br from-leaf-600 to-leaf-800 p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div
          aria-hidden
          className="absolute -right-24 -top-24 size-96 rounded-full bg-leaf-400/40 blur-3xl"
        />
        <div
          aria-hidden
          className="absolute -bottom-32 -left-16 size-96 rounded-full bg-sun-400/20 blur-3xl"
        />
        <div className="relative">
          <BrandLogo href={null} showWordmark className="[&_span]:text-white" />
          <h1 className="mt-8 max-w-lg font-display text-4xl font-bold leading-tight tracking-tight xl:text-5xl">
            Setiap langkah kecil adalah awal dari pertumbuhan.
          </h1>
          <p className="mt-5 max-w-md text-leaf-100/90">
            Satu ruang untuk mengenal diri, mengembangkan potensi, dan
            merefleksikan perjalananmu menjadi versi terbaik.
          </p>
          <ul className="mt-8 space-y-4">
            {highlights.map((item) => (
              <li key={item.text} className="flex items-start gap-3 text-sm text-leaf-50/90">
                <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-white/10">
                  <item.icon className="size-4" />
                </span>
                {item.text}
              </li>
            ))}
          </ul>
        </div>
        <p className="relative text-sm text-leaf-100/80">
          Kenali Diri, Tumbuh Lebih Baik.
        </p>
      </div>

      <div className="flex items-center justify-center px-5 py-12 sm:px-10">
        <div className="w-full max-w-md">
          <div className="mb-8 lg:hidden">
            <BrandLogo />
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
