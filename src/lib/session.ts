import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { auth } from "@/lib/auth";

export type UserRole = "siswa" | "guru" | "admin";

export type SessionUser = {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  role: UserRole;
};

function normalizeRole(role: unknown): UserRole {
  if (role === "guru" || role === "admin") return role;
  return "siswa";
}

export const getSessionUser = cache(async (): Promise<SessionUser | null> => {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) return null;

  return {
    id: session.user.id,
    name: session.user.name,
    email: session.user.email,
    image: session.user.image,
    role: normalizeRole((session.user as { role?: string }).role),
  };
});

export async function requireUser(nextPath = "/dashboard"): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) {
    redirect(`/login?next=${encodeURIComponent(nextPath)}`);
  }
  return user;
}

export async function requireRole(
  roles: UserRole[],
  nextPath = "/dashboard",
): Promise<SessionUser> {
  const user = await requireUser(nextPath);
  if (!roles.includes(user.role)) {
    redirect(homeForRole(user.role));
  }
  return user;
}

export function homeForRole(role: UserRole): string {
  if (role === "admin") return "/admin";
  if (role === "guru") return "/guru";
  return "/dashboard";
}

export function isSafeRedirect(value: string | null | undefined): value is string {
  if (!value) return false;
  if (!value.startsWith("/") || value.startsWith("//")) return false;
  if (value.includes("\\")) return false;
  return true;
}
