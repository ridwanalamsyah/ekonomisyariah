/** Aksesibilitas (WCAG 2.1 AA) dengan axe-core; gagal bila ada pelanggaran serius/kritis. */
import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { ARTICLE_PAGES, PUBLIC_PAGES } from "./pages";

for (const scheme of ["light", "dark"] as const) {
  test.describe(`mode ${scheme === "light" ? "terang" : "gelap"}`, () => {
    test.use({ colorScheme: scheme, reducedMotion: "reduce" });
    for (const path of [...PUBLIC_PAGES, ...ARTICLE_PAGES]) {
      test(path, async ({ page }) => {
        await page.goto(path, { waitUntil: "load" });
        await page.waitForTimeout(1200); // animasi masuk selesai
        const { violations } = await new AxeBuilder({ page })
          .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
          .exclude("[aria-hidden=true]")
          .analyze();
        const bad = violations.filter((v) => v.impact === "serious" || v.impact === "critical");
        const report = bad.map(
          (v) => `${v.id} (${v.impact}): ${v.help}\n${v.nodes.slice(0, 6).map((n) => `    ${n.html.slice(0, 200)}`).join("\n")}`,
        );
        expect(report, report.join("\n")).toEqual([]);
      });
    }
  });
}
