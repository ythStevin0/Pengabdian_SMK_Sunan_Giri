import type { Page } from "@playwright/test";

const RATE_LIMIT_MESSAGE = "Gagal masuk. Periksa koneksi lalu coba lagi.";
const INVALID_CREDENTIALS_MESSAGE = "Email atau kata sandi tidak sesuai.";

/**
 * Masuk melalui formulir login. Better Auth membatasi 3 percobaan masuk per
 * 10 detik ketika berjalan di mode produksi, jadi percobaan keempat diberi
 * jeda lalu diulang sekali.
 */
export async function login(page: Page, email: string, password: string) {
  for (let attempt = 0; attempt < 2; attempt += 1) {
    await page.goto("/login");
    await page.getByLabel("Email").fill(email);
    await page.getByLabel("Kata sandi", { exact: true }).fill(password);
    await page.getByRole("button", { name: /^Masuk$/ }).click();

    const outcome = await Promise.race([
      page
        .waitForURL((url) => !url.pathname.startsWith("/login"), {
          timeout: 15_000,
        })
        .then(() => "ok" as const),
      page
        .getByText(RATE_LIMIT_MESSAGE)
        .waitFor({ state: "visible", timeout: 15_000 })
        .then(() => "limited" as const),
      page
        .getByText(INVALID_CREDENTIALS_MESSAGE)
        .waitFor({ state: "visible", timeout: 15_000 })
        .then(() => "invalid" as const),
    ]).catch(() => "timeout" as const);

    if (outcome === "ok") return;

    if (outcome === "limited" && attempt === 0) {
      await page.waitForTimeout(11_000);
      continue;
    }

    throw new Error(`Login ${email} gagal: ${outcome}.`);
  }
}
