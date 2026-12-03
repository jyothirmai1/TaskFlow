import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",

  fullyParallel: true,

  reporter: "html",

  use: {
    baseURL: "http://localhost:3000",
    trace: "on-first-retry",
  },

  projects: [
     {
      name: "setup",
      testMatch: /auth\.setup\.ts/,
    },
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"],
        storageState: "playwright/.auth/user.json",
       },
      dependencies: ["setup"],
      testIgnore: /auth\.setup\.ts/,
      
    },
  ],

  webServer: {
    command: "npm run dev:test",
    url: "http://localhost:3000",
    reuseExistingServer: false,
    timeout: 120_000,
  },
});