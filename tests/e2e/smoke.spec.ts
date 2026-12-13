/** Smoke test: setiap halaman publik terbuka tanpa error. */
import { test, expect } from "@playwright/test";
import { ARTICLE_PAGES, PUBLIC_PAGES } from "./pages";

for (const path of [...PUBLIC_PAGES, ...ARTICLE_PAGES]) {
  test(`terbuka: ${path}`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    const res = await page.goto(path, { waitUntil: "domcontentloaded" });
    expect(res?.status(), "kode HTTP").toBeLessThan(400);
    await expect(page.locator("h1:visible").first()).toBeVisible();
    await page.waitForLoadState("load");
    expect(errors, "error JavaScript di halaman").toEqual([]);
  });
}

test("halaman tidak dikenal memberi 404 yang ramah", async ({ page }) => {
  const res = await page.goto("/prodi/halaman-yang-tidak-ada");
  expect(res?.status()).toBe(404);
  await expect(page.getByRole("link").first()).toBeVisible();
});
