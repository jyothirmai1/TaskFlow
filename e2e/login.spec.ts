
import { test, expect } from "@playwright/test";

test.use({ storageState: { cookies: [], origins: [] } });

test("login page displays correctly", async ({ page }) => {
  await page.goto("/login");

  await expect(
    page.getByRole("heading", { name: "TaskFlow" })
  ).toBeVisible();

  await expect(
    page.getByText("Welcome back!")
  ).toBeVisible();

  await expect(
    page.getByText("Sign in to continue to your workspace.")
  ).toBeVisible();

  await expect(
    page.getByRole("button", {
      name: /continue with github/i,
    })
  ).toBeVisible();
});
