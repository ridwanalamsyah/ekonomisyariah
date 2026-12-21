/** Editor naskah: subjudul, tebal, daftar, foto di tengah tulisan → tampil benar di website. */
import { test, expect, type Page } from "@playwright/test";
import { HAS_LOGIN, LOGIN_EMAIL, LOGIN_PASSWORD } from "./pages";

test.skip(!HAS_LOGIN || Boolean(process.env.BASE_URL), "Hanya di server uji lokal (menerbitkan tulisan contoh)");

async function login(page: Page) {
  await page.goto("/login");
  await page.getByText("Tidak bisa pakai Google?").click();
  await page.fill("input[type=email]", LOGIN_EMAIL);
  await page.fill("input[type=password]", LOGIN_PASSWORD);
  await page.click("button[type=submit]");
  await page.waitForURL(/\/dashboard/, { timeout: 60_000 });
}

test("menulis naskah berformat dengan foto lalu terbit di website", async ({ page }) => {
  test.setTimeout(120_000);
  await login(page);
  await page.goto("/content/new");
  const judul = `Uji Editor Naskah ${Date.now()}`;
  await page.getByLabel("Judul", { exact: true }).fill(judul);

  const ed = page.locator(".ProseMirror");
  await ed.click();
  await page.keyboard.type("Paragraf pembuka berita.");
  await page.keyboard.press("Enter");
  await page.getByRole("button", { name: "Subjudul besar" }).click();
  await page.keyboard.type("Jalannya Acara");
  await page.keyboard.press("Enter");
  await page.keyboard.type("Ini ");
  await page.getByRole("button", { name: "Tebal (Ctrl+B)" }).click();
  await page.keyboard.type("penting sekali");
  await page.getByRole("button", { name: "Tebal (Ctrl+B)" }).click();
  await page.keyboard.type(" untuk dibaca.");
  await page.keyboard.press("Enter");
  await page.getByRole("button", { name: "Daftar berpoin" }).click();
  await page.keyboard.type("Poin satu");
  await page.keyboard.press("Enter");
  await page.keyboard.type("Poin dua");
  await page.keyboard.press("Enter");
  await page.keyboard.press("Enter");

  // Foto dari Pustaka Media di tengah tulisan + keterangan
  await page.getByRole("button", { name: "Sisipkan foto dari Pustaka Media" }).click();
  await page.locator("[title]").filter({ has: page.locator("img") }).first().click();
  await expect(ed.locator("img")).toHaveCount(1);
  await ed.locator("img").click();
  await page.getByLabel("Keterangan foto").fill("Suasana acara di aula");
  await page.getByLabel("Keterangan foto").press("Enter");
  await ed.click({ position: { x: 10, y: 5 } });
  await page.keyboard.press("Control+End");
  await page.keyboard.type("Penutup tulisan.");

  await expect(ed.locator("h2")).toHaveText("Jalannya Acara");
  await expect(ed.locator("strong")).toHaveText("penting sekali");
  await expect(ed.locator("ul li")).toHaveCount(2);

  await page.getByRole("button", { name: /^Terbitkan/ }).click();
  await page.waitForURL(/\/content\/(?!new)[^/]+$/, { timeout: 30_000 });

  // Pratinjau di CMS
  await expect(page.locator(".rich-prose h2", { hasText: "Jalannya Acara" })).toBeVisible();

  // Tampil di website
  await page.goto("/prodi/berita");
  await page.getByRole("link", { name: judul }).first().click();
  const art = page.locator(".site-prose");
  await expect(art.locator("h2", { hasText: "Jalannya Acara" })).toBeVisible();
  await expect(art.locator("strong", { hasText: "penting sekali" })).toBeVisible();
  await expect(art.locator("ul li")).toHaveCount(2);
  await expect(art.locator("figure img")).toHaveCount(1);
  await expect(art.locator("figcaption")).toHaveText("Suasana acara di aula");
  await expect(art).toContainText("Penutup tulisan.");
});
