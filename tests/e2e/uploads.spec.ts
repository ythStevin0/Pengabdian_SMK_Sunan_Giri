import { expect, test } from "@playwright/test";
import { login } from "./support";

const stamp = Date.now();
const assignmentTitle = `E2E Unggah ${stamp}`;
const fileContent = `Berkas uji RuangTumbuh ${stamp}`;

test("unggahan divalidasi dan hanya dapat diunduh pihak berhak", async ({ page }) => {
  await login(page, "guru@sunan-giri.sch.id", "Guru#2026");
  await page.goto("/guru/kelas/1");
  await page.locator("#assignment-title").fill(assignmentTitle);
  await page.getByRole("button", { name: /Tambah tugas/i }).click();
  await expect(page.getByText("Tugas ditambahkan.").first()).toBeVisible();

  await page.context().clearCookies();
  await login(page, "siswa6@sunan-giri.sch.id", "Siswa#2026");
  await page.goto("/tugas");
  await page
    .getByRole("heading", { name: assignmentTitle })
    .locator("xpath=../..")
    .getByRole("link", { name: /Kerjakan/i })
    .click();

  await page.locator("#file").setInputFiles({
    name: "berbahaya.exe",
    mimeType: "application/octet-stream",
    buffer: Buffer.from("MZ"),
  });
  await page.getByRole("button", { name: /Kumpulkan tugas/i }).click();
  await expect(page.getByText(/Jenis berkas tidak didukung/i).first()).toBeVisible();

  await page.locator("#link").fill(`https://example.com/unggah/${stamp}`);
  await page.locator("#file").setInputFiles({
    name: "catatan.txt",
    mimeType: "text/plain",
    buffer: Buffer.from(fileContent),
  });
  await page.getByRole("button", { name: /Kumpulkan tugas/i }).click();
  await expect(page.getByText("Tugas berhasil dikumpulkan.").first()).toBeVisible();

  await page.context().clearCookies();
  await login(page, "guru@sunan-giri.sch.id", "Guru#2026");
  await page.goto("/guru/penilaian?status=pending");

  const submission = page
    .locator('[data-testid^="submission-"]')
    .filter({ hasText: assignmentTitle })
    .filter({ hasText: "Farhan Maulana" });
  const downloadLink = submission.getByRole("link", { name: "catatan.txt" });
  const href = await downloadLink.getAttribute("href");
  expect(href).toMatch(/^\/api\/unduhan\/\d+$/);

  const allowed = await page.request.get(href!);
  expect(allowed.status()).toBe(200);
  expect(await allowed.text()).toBe(fileContent);

  await page.context().clearCookies();
  await login(page, "siswa1@sunan-giri.sch.id", "Siswa#2026");
  const forbidden = await page.request.get(href!);
  expect(forbidden.status()).toBe(404);
});
