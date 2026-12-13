import { defineConfig, devices } from "@playwright/test";

/**
 * Pengujian end-to-end website prodi + CMS.
 *
 *   pnpm build && pnpm test:e2e            → menyalakan server lokal sendiri
 *   BASE_URL=https://... pnpm test:smoke   → cek cepat situs yang sudah live
 *
 * Server lokal memakai data contoh (tanpa DATABASE_URL) dan kata sandi uji.
 */
const BASE_URL = process.env.BASE_URL ?? "http://localhost:3000";
const local = !process.env.BASE_URL;

export default defineConfig({
  testDir: "./tests/e2e",
  timeout: 60_000,
  expect: { timeout: 10_000 },
  fullyParallel: true,
  workers: process.env.CI ? 2 : 4,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : [["list"]],
  use: {
    baseURL: BASE_URL,
    trace: "off",
    screenshot: "only-on-failure",
    ...devices["Desktop Chrome"],
    viewport: { width: 1366, height: 860 },
  },
  webServer: local
    ? {
        command: "pnpm start",
        url: `${BASE_URL}/login`,
        reuseExistingServer: true,
        timeout: 120_000,
        env: {
          CMS_LOGIN_PASSWORD: process.env.CMS_LOGIN_PASSWORD ?? "uji-lokal",
          AUTH_SECRET: process.env.AUTH_SECRET ?? "uji-lokal-secret-123456789012345",
          AUTH_URL: BASE_URL,
        },
      }
    : undefined,
});
