import { chromium } from "playwright-core";

const BASE = process.env.E2E_BASE_URL ?? "http://localhost:3000";
const ADMIN = { email: "admin@ruangtumbuh.id", password: "Admin#2026" };
const SISWA = { email: "siswa1@ruangtumbuh.id", password: "Siswa#2026" };

const log = (step) => console.log(`\n▶ ${step}`);
const ok = (msg) => console.log(`  ✓ ${msg}`);

function pad(value) {
  return String(value).padStart(2, "0");
}
function timeInput(date) {
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
}
function dateInput(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}
function dateTimeInput(date) {
  return `${dateInput(date)}T${timeInput(date)}`;
}

async function waitForText(page, text, timeout = 15000) {
  await page.getByText(text, { exact: false }).first().waitFor({ state: "visible", timeout });
}

async function skipSplash(page) {
  const skip = page.getByRole("button", { name: "Lewati" });
  try {
    await skip.waitFor({ state: "visible", timeout: 1500 });
    await skip.click();
  } catch {
    // Splash not shown on this page.
  }
}

async function login(page, { email, password }, expectedPath) {
  await page.goto(`${BASE}/login`, { waitUntil: "domcontentloaded" });
  await skipSplash(page);
  await page.fill("#email", email);
  await page.fill("#password", password);
  await page.getByRole("button", { name: "Masuk", exact: true }).click();
  await page.waitForURL(`**${expectedPath}`, { timeout: 20000 });
}

const errors = [];

async function main() {
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  const adminContext = await browser.newContext({ viewport: { width: 1360, height: 900 } });
  const userContext = await browser.newContext({ viewport: { width: 1360, height: 900 } });
  const adminPage = await adminContext.newPage();
  const userPage = await userContext.newPage();

  for (const [name, page] of [
    ["admin", adminPage],
    ["siswa", userPage],
  ]) {
    page.on("pageerror", (error) => errors.push(`${name} pageerror: ${error.message}`));
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(`${name} console: ${msg.text()}`);
    });
  }

  const now = new Date();
  const start = new Date(now.getTime() - 30 * 60 * 1000);
  const end = new Date(now.getTime() + 90 * 60 * 1000);
  const deadline = new Date(now.getTime() + 45 * 60 * 1000);
  const activityTitle = `Uji Presensi ${now.getTime()}`;

  log("Login admin");
  await login(adminPage, ADMIN, "/admin");
  ok("admin masuk ke /admin");

  log("Admin membuat & memublikasikan kegiatan presensi");
  await adminPage.goto(`${BASE}/admin/presensi`, { waitUntil: "domcontentloaded" });
  await waitForText(adminPage, "Kegiatan dan presensi");
  await adminPage.fill("#title", activityTitle);
  await adminPage.fill("#description", "Kegiatan uji coba otomatis untuk memastikan presensi berjalan.");
  await adminPage.fill("#location", "Ruang virtual");
  await adminPage.fill("#date", dateInput(now));
  await adminPage.fill("#startTime", timeInput(start));
  await adminPage.fill("#endTime", timeInput(end));
  await adminPage.fill("#checkInDeadline", dateTimeInput(deadline));
  await adminPage.check('input[name="publish"]');
  await adminPage.getByRole("button", { name: /Simpan kegiatan/i }).click();
  await waitForText(adminPage, "Kegiatan dipublikasikan.");
  ok("kegiatan dipublikasikan");

  const recapHref = await adminPage
    .getByRole("link", { name: "Rekap", exact: true })
    .first()
    .getAttribute("href");
  if (!recapHref) throw new Error("Link rekap tidak ditemukan setelah membuat kegiatan.");
  ok(`link rekap: ${recapHref}`);

  log("Login pengguna (siswa)");
  await login(userPage, SISWA, "/dashboard");
  ok("siswa masuk ke /dashboard");

  log("Verifikasi lima menu utama");
  for (const label of [
    "Beranda",
    "Eksplorasi Diri",
    "Ruang Belajar",
    "Ruang Refleksi",
    "Perjalanan Saya",
  ]) {
    await userPage.getByRole("link", { name: label, exact: true }).first().waitFor({ timeout: 10000 });
  }
  ok("menu Beranda, Eksplorasi Diri, Ruang Belajar, Ruang Refleksi, Perjalanan Saya tampil");

  const navLabels = await userPage
    .locator("aside nav a")
    .allTextContents();
  const forbidden = ["Presensi", "Kuis", "Tugas", "Jurnal", "Materi", "Perkembangan", "Dashboard"];
  for (const label of forbidden) {
    if (navLabels.some((text) => text.trim() === label)) {
      throw new Error(`Menu lama masih tampil di navigasi: ${label}`);
    }
  }
  ok("menu lama (Presensi/Kuis/Tugas/Jurnal/Materi/Perkembangan) tidak tampil di navigasi utama");

  log("Verifikasi kegiatan muncul otomatis di Beranda");
  await waitForText(userPage, activityTitle);
  ok("kegiatan tampil di Beranda");

  log("Siswa melakukan presensi");
  await userPage.getByRole("button", { name: /Lakukan Presensi/i }).click();
  await waitForText(userPage, "berhasil dicatat");
  await waitForText(userPage, "Sudah Hadir");
  ok("presensi tercatat dan status berubah menjadi Sudah Hadir");
  if (await userPage.getByRole("button", { name: /Lakukan Presensi/i }).count()) {
    throw new Error("Tombol presensi masih muncul setelah check-in.");
  }
  ok("tombol presensi hilang setelah check-in (mencegah duplikat)");

  log("Eksplorasi Diri");
  await userPage.goto(`${BASE}/eksplorasi?tema=karakteristik`, { waitUntil: "domcontentloaded" });
  const areas = userPage.locator('textarea[name^="answer-"]');
  await areas.nth(0).fill("Aku cukup sabar dan suka mendengarkan orang lain.");
  await areas.nth(1).fill("Saat belajar hal baru bersama teman.");
  await areas.nth(2).fill("Teman bilang aku tenang saat menghadapi masalah.");
  await userPage.getByRole("button", { name: /Simpan hasil eksplorasi/i }).click();
  await waitForText(userPage, "Hasil eksplorasi tersimpan");
  ok("hasil eksplorasi tersimpan");

  log("Ruang Belajar: buka materi & tandai selesai");
  await userPage.goto(`${BASE}/materi`, { waitUntil: "domcontentloaded" });
  await userPage.getByRole("link", { name: /Mengenal Diri Sendiri/i }).first().click();
  await userPage.waitForURL("**/materi/mengenal-diri-sendiri", { timeout: 10000 });
  await userPage.getByRole("button", { name: /Tandai selesai/i }).click();
  await waitForText(userPage, "sudah menandai materi ini selesai");
  ok("materi ditandai selesai");

  log("Ruang Refleksi: tulis jurnal");
  await userPage.goto(`${BASE}/jurnal`, { waitUntil: "domcontentloaded" });
  await userPage
    .locator('textarea[name="body"]')
    .fill("Hari ini aku belajar bahwa mengenali emosi membantu mengambil keputusan yang lebih tenang.");
  await userPage.getByRole("button", { name: /Simpan jurnal/i }).click();
  await waitForText(userPage, "Jurnal tersimpan");
  ok("jurnal tersimpan");

  log("Perjalanan Saya: cek riwayat");
  await userPage.goto(`${BASE}/perkembangan`, { waitUntil: "domcontentloaded" });
  await waitForText(userPage, "Riwayat presensi");
  await waitForText(userPage, activityTitle);
  await waitForText(userPage, "Mengenal Diri Sendiri");
  await waitForText(userPage, "Hadir");
  ok("riwayat presensi, materi, dan refleksi tampil di Perjalanan Saya");

  log("Kontrol akses: siswa tidak boleh membuka /admin");
  await userPage.goto(`${BASE}/admin`, { waitUntil: "domcontentloaded" });
  await userPage.waitForURL("**/dashboard", { timeout: 10000 });
  ok("siswa diarahkan kembali ke /dashboard");

  log("Admin melihat rekap kehadiran");
  await adminPage.goto(`${BASE}${recapHref}`, { waitUntil: "domcontentloaded" });
  await waitForText(adminPage, "Rekap presensi");
  await waitForText(adminPage, "Aisyah Nur Fadilah");
  ok("nama siswa muncul di rekap kehadiran");

  log("Cek responsif mobile (tanpa overflow horizontal)");
  await userPage.setViewportSize({ width: 390, height: 844 });
  await userPage.goto(`${BASE}/dashboard`, { waitUntil: "domcontentloaded" });
  const overflow = await userPage.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  if (overflow > 2) {
    throw new Error(`Halaman Beranda meluber horizontal sebesar ${overflow}px pada mobile.`);
  }
  ok("Beranda muat di layar mobile tanpa scroll horizontal");

  await browser.close();

  if (errors.length) {
    console.log("\n⚠ Kesalahan konsol/halaman terdeteksi:");
    for (const error of errors) console.log(`  - ${error}`);
    process.exitCode = 1;
  } else {
    console.log("\n✅ Semua skenario E2E lulus.");
  }
}

main().catch((error) => {
  console.error("\n❌ E2E gagal:", error);
  process.exitCode = 1;
});
