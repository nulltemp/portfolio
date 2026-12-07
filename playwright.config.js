import { defineConfig, devices } from "@playwright/test";

// vite.config.js の preview.port とそろえる（兄弟サイトの E2E と重ならない番号、#136）
const port = 4223;
const baseURL = `http://127.0.0.1:${port}`;

// UI テストは、本番と同じく vite-ssg でプリレンダリングした dist/ を vite preview で配信して実行する。
// https://playwright.dev/docs/test-configuration
export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.CI ? "github" : "list",
  use: {
    baseURL,
    trace: "on-first-retry"
  },
  projects: [
    {
      name: "desktop",
      use: { ...devices["Desktop Chrome"] }
    },
    {
      name: "mobile",
      use: { ...devices["Pixel 7"] }
    }
  ],
  webServer: {
    command: "npm run build && npm run serve",
    url: baseURL,
    reuseExistingServer: !process.env.CI,
    timeout: 180 * 1000
  }
});
