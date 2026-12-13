/** SEO & berbagi tautan: judul, deskripsi, gambar pratinjau, sitemap, robots. */
import { test, expect } from "@playwright/test";
import { ARTICLE_PAGES, PUBLIC_PAGES } from "./pages";

for (const path of [...PUBLIC_PAGES.filter((p) => p !== "/login"), ...ARTICLE_PAGES]) {
  test(`meta: ${path}`, async ({ page }) => {
    await page.goto(path, { waitUntil: "domcontentloaded" });
    expect((await page.title()).length, "judul halaman").toBeGreaterThan(5);
    const desc = await page.locator('meta[name="description"]').getAttribute("content");
    expect(desc?.length ?? 0, "meta description").toBeGreaterThan(30);
    await expect(page.locator('meta[property="og:image"]').first()).toHaveAttribute("content", /^https?:\/\//);
    await expect(page.locator("html")).toHaveAttribute("lang", "id");
  });
}

test("sitemap.xml dan robots.txt tersedia", async ({ request }) => {
  const sm = await request.get("/sitemap.xml");
  expect(sm.status()).toBe(200);
  expect((await sm.text()).match(/<loc>/g)?.length ?? 0).toBeGreaterThan(20);
  const robots = await request.get("/robots.txt");
  expect(robots.status()).toBe(200);
  expect(await robots.text()).toMatch(/Sitemap:/i);
});
