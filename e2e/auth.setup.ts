
import { test as setup, expect } from "@playwright/test";
import fs from "node:fs";

const authFile = "playwright/.auth/user.json";

setup("authenticate with GitHub", async ({ page }) => {
  // Reuse an existing authenticated session.
  if (fs.existsSync(authFile)) {
    console.log("Using existing GitHub authentication.");
    setup.skip();
  }

  setup.setTimeout(180_000);

  await page.goto("/login");

  await page.getByRole("button", {
    name: /continue with github/i,
  }).click();

  await expect(page).toHaveURL(/dashboard/, {
    timeout: 180_000,
  });

  await fs.promises.mkdir("playwright/.auth", {
    recursive: true,
  });

  await page.context().storageState({ path: authFile });
});
