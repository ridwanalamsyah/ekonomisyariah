/** E2E CMS: masuk, buka menu utama, navigasi HP, keluar. */
import { test, expect, type Page } from "@playwright/test";
import { HAS_LOGIN, LOGIN_EMAIL, LOGIN_PASSWORD } from "./pages";

test.skip(!HAS_LOGIN, "CMS_LOGIN_PASSWORD tidak diisi untuk situs ini");

async function login(page: Page) {
  await page.goto("/login");
  await page.getByText("Tidak bisa pakai Google?").click();
  await page.fill("input[type=email]", LOGIN_EMAIL);
  await page.fill("input[type=password]", LOGIN_PASSWORD);
  await page.click("button[type=submit]");
  await page.waitForURL(/\/dashboard/, { timeout: 60_000 });
}

const MENUS: [string, RegExp][] = [
  ["/dashboard", /assalamu|beranda/i],
  ["/content", /artikel|konten/i],
  ["/content/new", /tulis|konten/i],
  ["/calendar", /jadwal|kalender/i],
  ["/media", /media/i],
  ["/settings", /pengaturan/i],
  ["/settings/website", /website/i],
  ["/settings/members", /anggota/i],
  ["/settings/formulir", /kotak masuk|formulir/i],
];

test("admin bisa masuk dan membuka semua menu utama", async ({ page }) => {
  test.setTimeout(180_000);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(`${page.url()}: ${e.message}`));
  await login(page);
  for (const [path, heading] of MENUS) {
    const res = await page.goto(path, { waitUntil: "load" });
    expect(res?.status(), path).toBeLessThan(400);
    await expect(page.locator("h1, h2").filter({ hasText: heading }).first(), path).toBeVisible();
    const scroll = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(scroll, `${path} melebar ke samping`).toBeLessThanOrEqual(1);
  }
  expect(errors).toEqual([]);
});

test("daftar konten bisa dicari", async ({ page }) => {
  await login(page);
  await page.goto("/content");
  const rows = page.locator("table tbody tr");
  const before = await rows.count();
  expect(before).toBeGreaterThan(0);
  await page.getByPlaceholder(/cari/i).first().fill("Sukuk");
  await expect.poll(() => rows.count()).toBeLessThan(before);
});

test.describe("HP", () => {
  test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  test("navigasi bawah dan menu Lainnya berfungsi", async ({ page }) => {
    await login(page);
    await page.getByRole("button", { name: /lainnya/i }).click();
    await page.getByRole("link", { name: /pengaturan/i }).first().click();
    await expect(page).toHaveURL(/\/settings/);
    await expect(page.getByRole("heading", { name: /pengaturan/i })).toBeVisible();
  });
});

test("keluar dari akun menutup akses CMS", async ({ page }) => {
  await login(page);
  await page.goto("/settings");
  await page.getByRole("button", { name: /keluar/i }).first().click();
  await page.waitForURL(/\/login/);
  const res = await page.request.get("/dashboard", { maxRedirects: 0 });
  expect([302, 307, 308]).toContain(res.status());
});

test("profil: angkatan dan NIM bisa diubah dari halaman profil", async ({ page }) => {
  test.skip(Boolean(process.env.BASE_URL), "mengubah data; hanya di server lokal");
  test.setTimeout(120_000);
  await login(page);
  await page.goto("/profile");
  await page.getByRole("link", { name: /edit profil/i }).click();
  await page.waitForURL(/\/profile\/edit/);
  // Nilai berbeda tiap putaran agar tes tidak lulus karena data lama.
  const year = String(2020 + (Date.now() % 5));
  const nim = String(1239220000 + (Date.now() % 97));
  await page.getByLabel("Angkatan").fill(year);
  await page.getByLabel("NIM").fill(nim);
  await page.getByRole("button", { name: /simpan/i }).click();
  await page.waitForURL(/\/members\//);
  await expect(page.getByText(`Angkatan ${year}`)).toBeVisible();
  await expect(page.getByText(`NIM ${nim}`)).toBeVisible();
});
