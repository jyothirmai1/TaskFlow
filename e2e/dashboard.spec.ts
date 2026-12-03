
import { test, expect } from "@playwright/test";

test("authenticated user can access dashboard", async ({ page }) => {
  await page.goto("/dashboard");

  await expect(page).toHaveURL(/dashboard/);

  await expect(
    page.getByRole("heading", {
      name: /welcome,/i,
    })
  ).toBeVisible();

  await expect(
    page.getByRole("heading", {
      name: "Recent Projects",
    })
  ).toBeVisible();
});
