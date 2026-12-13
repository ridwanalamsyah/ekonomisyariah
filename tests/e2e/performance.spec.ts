/** Anggaran performa sederhana untuk halaman paling ramai. */
import { test, expect } from "@playwright/test";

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
