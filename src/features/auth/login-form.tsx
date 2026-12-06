"use client";

import { Eye, EyeOff, Loader2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Alert } from "@/components/ui/feedback";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/input";
import { authClient } from "@/lib/auth-client";

export function LoginForm({
  next,
  googleEnabled,
}: {
  next: string | null;
  googleEnabled: boolean;
}) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setLoading(true);

    const { data, error: signInError } = await authClient.signIn.email({
      email: email.trim(),
      password,
    });

    if (signInError) {
      setError(
        signInError.status === 401
          ? "Email atau kata sandi tidak sesuai."
          : "Gagal masuk. Periksa koneksi lalu coba lagi.",
      );
      setLoading(false);
      return;
    }

    const role = (data?.user as { role?: string } | undefined)?.role;
    const defaultHome =
      role === "admin" ? "/admin" : role === "guru" ? "/guru" : "/dashboard";

    router.push(next ?? defaultHome);
    router.refresh();
  }

  async function onGoogle() {
    setError(null);
    await authClient.signIn.social({
      provider: "google",
      callbackURL: next ?? "/dashboard",
      errorCallbackURL: "/login",
    });
  }

  return (
    <div>
      <div className="mb-7">
        <span className="mb-4 grid size-12 place-items-center rounded-2xl bg-leaf-50">
          <Image
            src="/logo-mark.png"
            alt="RuangTumbuh"
            width={32}
            height={32}
            className="object-contain"
          />
        </span>
        <h1 className="font-display text-3xl font-bold tracking-tight text-ink dark:text-white">
          Selamat datang kembali
        </h1>
        <p className="mt-1.5 text-sm text-muted">
          Masuk untuk melanjutkan perjalanan bertumbuhmu.
        </p>
      </div>

      {error ? <Alert tone="error" className="mb-4">{error}</Alert> : null}

      <form onSubmit={onSubmit} className="space-y-4">
        <Field label="Email" htmlFor="email">
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="nama@email.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
        </Field>

        <Field label="Kata sandi" htmlFor="password">
          <div className="relative">
            <Input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="Minimal 8 karakter"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="pr-11"
              required
              minLength={8}
            />
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              className="absolute right-1 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-lg text-muted hover:text-ink"
              aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
            >
              {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
        </Field>

        <Button type="submit" className="w-full" size="lg" disabled={loading}>
          {loading ? <Loader2 className="animate-spin" /> : null}
          {loading ? "Memeriksa…" : "Masuk"}
        </Button>
      </form>

      {googleEnabled ? (
        <>
          <div className="my-5 flex items-center gap-3 text-xs text-muted">
            <span className="h-px flex-1 bg-line" />
            atau
            <span className="h-px flex-1 bg-line" />
          </div>
          <Button variant="outline" className="w-full" size="lg" onClick={onGoogle}>
            Masuk dengan Google
          </Button>
        </>
      ) : null}

      <p className="mt-8 text-center text-sm text-muted">
        Belum punya akun? Hubungi admin atau{" "}
        <Link href="/" className="font-semibold text-leaf-700 hover:underline dark:text-leaf-300">
          kembali ke beranda
        </Link>
        .
      </p>
    </div>
  );
}
