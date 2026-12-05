import { expect, test } from "@playwright/test";
import { login } from "./support";

test("beranda publik tampil tanpa login", async ({ page }) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: /Belajar digital/i }),
  ).toBeVisible();
  await expect(page.getByRole("link", { name: /Masuk/i }).first()).toBeVisible();
});

test("siswa dapat masuk dan membuka dashboard", async ({ page }) => {
  await login(page, "siswa1@sunan-giri.sch.id", "Siswa#2026");
  await expect(page).toHaveURL(/dashboard/, { timeout: 15_000 });
  await expect(page.getByRole("heading", { name: /Halo, Aisyah/i })).toBeVisible();
});

test("guru melihat halaman penilaian", async ({ page }) => {
  await login(page, "guru@sunan-giri.sch.id", "Guru#2026");
  await expect(page).toHaveURL(/\/guru$/, { timeout: 15_000 });
  await page.goto("/guru/penilaian");
  await expect(
    page.getByRole("heading", { name: "Penilaian", exact: true }),
  ).toBeVisible();
});
