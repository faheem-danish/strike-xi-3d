import path from "node:path";
import { defineConfig, devices } from "@playwright/test";

/**
 * STRIKE XI — Playwright config (TASK-037).
 *
 * Tests run against a production build: the webServer command builds
 * then serves via `next start`. Local runs reuse any server already
 * listening on :3000 (e.g. `npm run dev` during visual review).
 *
 * Browser binaries are redirected to the workspace .tools directory
 * (outside the repo) so the system drive is never required to hold
 * the ~500 MB chromium install. Override by setting the env var.
 */
process.env.PLAYWRIGHT_BROWSERS_PATH ??= path.resolve(
  __dirname,
  "..",
  ".tools",
  "ms-playwright",
);

const previewUrl = process.env.STRIKE_XI_PREVIEW_URL;

export default defineConfig({
  testDir: "./tests",
  outputDir: "./test-results",
  timeout: 90_000,
  expect: { timeout: 20_000 },
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: 2,
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL: previewUrl ?? "http://localhost:3000",
    launchOptions: { args: ["--enable-unsafe-swiftshader"] },
    trace: "on-first-retry",
    screenshot: "only-on-failure",
    actionTimeout: 15_000,
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
  webServer: previewUrl ? undefined : {
    command: "npm run build && npm run start",
    url: "http://localhost:3000",
    reuseExistingServer: !process.env.CI,
    timeout: 300_000,
  },
});
