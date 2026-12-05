import { readFile } from "node:fs/promises";
import { expect, test, type Page } from "@playwright/test";
import { login } from "./support";

const stamp = Date.now();
const assignmentTitle = `E2E Tugas ${stamp}`;
const journalBody = `Refleksi otomatis E2E ${stamp}: saya belajar menguji alur jurnal.`;
const newUserName = `E2E User ${stamp}`;
const newUserEmail = `e2e-${stamp}@contoh.test`;

async function expectHealthy(page: Page) {
  await expect(
    page.getByRole("heading", { name: "Halaman gagal dimuat" }),
  ).toHaveCount(0);
}

test("siswa dapat membuka seluruh halaman utama", async ({ page }) => {
  await login(page, "siswa1@sunan-giri.sch.id", "Siswa#2026");

  const routes: Array<[string, RegExp]> = [
    ["/dashboard", /Halo, Aisyah/i],
    ["/materi", /Materi pelatihan/i],
    ["/kuis", /Kuis & tes/i],
    ["/tugas", /^Tugas$/i],
    ["/presensi", /Presensi pertemuan/i],
    ["/jurnal", /Jurnal belajar/i],
    ["/perkembangan", /Perkembangan/i],
  ];

  for (const [path, heading] of routes) {
    await page.goto(path);
    await expect(page.getByRole("heading", { name: heading }).first()).toBeVisible({
      timeout: 15_000,
    });
    await expectHealthy(page);
  }

  await page.goto("/materi");
  const firstMaterial = page.getByRole("link", { name: /Baca materi/i }).first();
  await expect(firstMaterial).toBeVisible();
  await firstMaterial.click();
  await expect(page).toHaveURL(/\/materi\/.+/);
  await expectHealthy(page);
});

test("alur tugas: guru membuat, siswa mengumpulkan, guru menilai", async ({ page }) => {
  await login(page, "guru@sunan-giri.sch.id", "Guru#2026");

  await page.goto("/guru/kelas/1");
  await page.locator("#assignment-title").fill(assignmentTitle);
  await page.getByRole("button", { name: /Tambah tugas/i }).click();
  await expect(page.getByText("Tugas ditambahkan.").first()).toBeVisible();

  await page.context().clearCookies();

  await login(page, "siswa6@sunan-giri.sch.id", "Siswa#2026");
  await page.goto("/tugas");

  const assignmentHeading = page.getByRole("heading", { name: assignmentTitle });
  await expect(assignmentHeading).toBeVisible();
  await assignmentHeading
    .locator("xpath=../..")
    .getByRole("link", { name: /Kerjakan/i })
    .click();

  await page.getByLabel("Tautan karya").fill(`https://example.com/e2e/${stamp}`);
  await page
    .getByLabel("Ringkasan produk")
    .fill("Karya uji otomatis untuk memastikan alur pengumpulan dan penilaian bekerja.");
  await page.getByRole("button", { name: /Kumpulkan tugas/i }).click();
  await expect(page.getByText("Tugas berhasil dikumpulkan.").first()).toBeVisible();

  await page.context().clearCookies();
  await login(page, "guru@sunan-giri.sch.id", "Guru#2026");
  await page.goto("/guru/penilaian?status=pending");

  const submission = page
    .locator('[data-testid^="submission-"]')
    .filter({ hasText: assignmentTitle })
    .filter({ hasText: "Farhan Maulana" });
  await expect(submission).toBeVisible();
  await submission.locator('input[name="score"]').fill("90");
  await submission.locator('textarea[name="feedback"]').fill("Kerja bagus, pertahankan.");
  await submission.getByRole("button", { name: /Simpan nilai/i }).click();
  await expect(page.getByText("Nilai tersimpan.").first()).toBeVisible();

  await page.context().clearCookies();
  await login(page, "siswa6@sunan-giri.sch.id", "Siswa#2026");
  await page.goto("/tugas");
  const gradedHeading = page.getByRole("heading", { name: assignmentTitle });
  await expect(gradedHeading.locator("xpath=..")).toContainText("Dinilai 90");
});

test("siswa dapat mengirim kuis, presensi kode, dan jurnal pribadi", async ({ page }) => {
  await login(page, "siswa6@sunan-giri.sch.id", "Siswa#2026");

  await page.goto("/kuis");
  const quizCard = page
    .getByRole("heading", { name: /Kuis Pertemuan 3/i })
    .locator("xpath=..");
  await quizCard.getByRole("link", { name: /Mulai kuis|Kerjakan ulang/i }).click();
  await expect(page).toHaveURL(/\/kuis\/3/);

  for (let index = 0; index < 5; index += 1) {
    await page.locator(`input[name="answer-${index}"]`).first().check();
  }
  await page.getByRole("button", { name: /Kirim jawaban/i }).click();
  await expect(page).toHaveURL(/\/kuis\/3\/hasil\/\d+/, { timeout: 15_000 });
  await expect(page.getByText("Jawaban benar", { exact: true })).toBeVisible();

  await page.goto("/presensi");
  const codeInput = page.getByLabel("Kode kehadiran");
  if (await codeInput.count()) {
    await codeInput.fill("TUMBUH");
    await page.getByRole("button", { name: /Catat kehadiran/i }).click();
    await expect(
      page.getByText(/Kehadiran tercatat|Kehadiranmu sudah tercatat/i).first(),
    ).toBeVisible();
  } else {
    await expect(page.getByText(/Kehadiranmu sudah tercatat/i)).toBeVisible();
  }

  await page.goto("/jurnal");
  await page.getByLabel("Apa yang kamu pelajari hari ini?").fill(journalBody);
  await page.getByRole("button", { name: /Simpan jurnal/i }).click();
  await expect(page.getByText("Jurnal tersimpan.").first()).toBeVisible();

  const journalCard = page
    .getByText(journalBody, { exact: true })
    .locator("xpath=../..");
  await expect(journalCard).toBeVisible();
  await journalCard.getByRole("button", { name: "Hapus jurnal" }).click();
  await expect(page.getByText("Jurnal dihapus.").first()).toBeVisible();
  await expect(page.getByText(journalBody)).toHaveCount(0);
});

test("admin dapat membuat, mengubah peran, dan menghapus akun", async ({ page }) => {
  await login(page, "admin@sunan-giri.sch.id", "Admin#2026");
  await page.goto("/admin/pengguna");

  await page.getByLabel("Nama lengkap").fill(newUserName);
  await page.getByLabel("Email").fill(newUserEmail);
  await page.getByLabel("Kata sandi awal").fill("Rahasia#2026");
  await page.getByLabel("Peran").first().selectOption("siswa");
  await page.getByRole("button", { name: /Buat akun/i }).click();
  await expect(page.getByText(`Akun ${newUserName} berhasil dibuat.`).first()).toBeVisible();

  const userCard = page
    .locator('[data-testid^="user-"]')
    .filter({ hasText: newUserEmail });
  await expect(userCard).toBeVisible();

  await userCard.locator('select[name="role"]').selectOption("guru");
  await userCard.getByRole("button", { name: /Simpan/i }).click();
  await expect(page.getByText("Peran pengguna diperbarui.").first()).toBeVisible();

  page.once("dialog", (dialog) => dialog.accept());
  await userCard.getByRole("button", { name: `Hapus ${newUserName}` }).click();
  await expect(page.getByText("Akun dihapus beserta data terkait.").first()).toBeVisible();
  await expect(page.getByText(newUserEmail)).toHaveCount(0);
});

test("guru dapat mengunduh laporan CSV", async ({ page }) => {
  await login(page, "guru@sunan-giri.sch.id", "Guru#2026");
  await page.goto("/guru/laporan");

  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("link", { name: /Ekspor CSV/i }).click(),
  ]);

  expect(download.suggestedFilename()).toMatch(/^laporan-.*\.csv$/);
  const path = await download.path();
  expect(path).not.toBeNull();
  const content = await readFile(path!, "utf8");
  expect(content).toContain('"Nama"');
  expect(content).toContain('"Nilai Akhir"');
  expect(content).toContain("Aisyah Nur Fadilah");
});
