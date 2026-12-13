/** Anggaran performa sederhana untuk halaman paling ramai. */
import { test, expect } from "@playwright/test";
import { ARTICLE_PAGES, PUBLIC_PAGES } from "./pages";

for (const path of ["/", "/prodi/berita", "/prodi/akademik"]) {
  test(`ringan & cepat: ${path}`, async ({ page }) => {
    let bytes = 0;
    page.on("response", async (r) => {
      const len = Number(r.headers()["content-length"] ?? 0);
      bytes += len;
    });
    await page.goto(path, { waitUntil: "load" });
    const t = await page.evaluate(() => {
      const nav = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming;
      return { dcl: nav.domContentLoadedEventEnd, load: nav.loadEventEnd };
    });
    console.log(`${path}: DOMContentLoaded ${Math.round(t.dcl)} ms, load ${Math.round(t.load)} ms, ±${Math.round(bytes / 1024)} KB`);
    expect(t.dcl, "DOMContentLoaded (ms)").toBeLessThan(4000);
    expect(bytes, "total unduhan (byte)").toBeLessThan(4 * 1024 * 1024);
  });
}

/** Gambar wajib disajikan dari situs sendiri: server kampus kadang lambat/memblokir. */
for (const path of [...PUBLIC_PAGES, ...ARTICLE_PAGES]) {
  test(`gambar tidak hotlink ke uinsgd.ac.id: ${path}`, async ({ page }) => {
    const hot: string[] = [];
    page.on("request", (r) => {
      if (r.resourceType() === "image" && /(^|\.)uinsgd\.ac\.id$/.test(new URL(r.url()).hostname)) hot.push(r.url());
    });
    await page.goto(path, { waitUntil: "domcontentloaded" });
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForTimeout(500);
    expect(hot, hot.join("\n")).toEqual([]);
  });
}
