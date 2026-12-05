import { expect, test } from "@playwright/test";
import { login } from "./support";

test("halaman terlindungi mengarahkan tamu ke login", async ({ page, request }) => {
  await page.goto("/dashboard");
  await expect(page).toHaveURL(/\/login\?next=%2Fdashboard/);

  const health = await request.get("/api/health");
  expect(health.status()).toBe(200);
  expect((await health.json()).database).toBe("ok");

  const report = await request.get("/api/laporan?classId=1");
  expect(report.status()).toBe(401);
});

test("siswa tidak dapat membuka halaman guru atau admin", async ({ page }) => {
  await login(page, "siswa1@sunan-giri.sch.id", "Siswa#2026");

  await page.goto("/guru/penilaian");
  await expect(page).toHaveURL(/\/dashboard$/);

  await page.goto("/admin/pengguna");
  await expect(page).toHaveURL(/\/dashboard$/);

  const report = await page.request.get("/api/laporan?classId=1");
  expect(report.status()).toBe(401);
});

test("guru tidak dapat membuka halaman admin", async ({ page }) => {
  await login(page, "guru@sunan-giri.sch.id", "Guru#2026");

  await page.goto("/admin");
  await expect(page).toHaveURL(/\/guru$/);

  const report = await page.request.get("/api/laporan?classId=1");
  expect(report.status()).toBe(200);
  expect(report.headers()["content-type"]).toContain("text/csv");
});

test("admin dapat membuka area guru dan admin", async ({ page }) => {
  await login(page, "admin@sunan-giri.sch.id", "Admin#2026");

  for (const path of ["/admin", "/admin/pengguna", "/admin/kelas", "/admin/materi"]) {
    await page.goto(path);
    await expect(
      page.getByRole("heading", { name: "Halaman gagal dimuat" }),
    ).toHaveCount(0);
    await expect(page.locator("main")).toBeVisible();
  }

  await page.goto("/guru/kelas/1");
  await expect(page.getByRole("heading", { name: /TKJ X/i })).toBeVisible();
});
