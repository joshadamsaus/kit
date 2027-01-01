import { defineConfig } from "@playwright/test";

const baseURL = "http://localhost:4310";

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  use: { baseURL, trace: "retain-on-failure" },
  webServer: {
    // Development shows React and Next.js errors that production builds hide.
    command: "pnpm dev",
    url: baseURL,
    reuseExistingServer: !process.env.CI,
  },
});
