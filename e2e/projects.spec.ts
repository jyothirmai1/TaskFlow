
import { test, expect } from "@playwright/test";

test("authenticated user can create a project", async ({ page }) => {
    const projectName = `E2E Project ${Date.now()}`;

    await page.goto("/projects/new");

    await expect(
        page.getByRole("heading", { name: "Create New Project" })
    ).toBeVisible();

    await page.getByLabel("Project name").fill(projectName);

    await page.getByLabel("Description").fill(
        "Project created using Playwright E2E testing."
    );

    await page.getByRole("button", { name: "Create Project" }).click();

    // ProjectForm redirects to /projects after successful creation.
    await expect(page).toHaveURL(/\/projects$/, {
        timeout: 15_000,
    });

    await expect(page.getByText(projectName)).toBeVisible();
});

test("project form displays validation errors for invalid input", async ({ page }) => {
    await page.goto("/projects/new");

    await page.getByLabel("Project name").fill("AB");

    await page.getByRole("button", { name: "Create Project" }).click();

    await expect(
        page.getByText("Project name must have at least 3 characters")
    ).toBeVisible();

    await expect(page).toHaveURL(/\/projects\/new/);
});


test("authenticated user can create a task inside a project", async ({ page }) => {
    const projectName = `Task E2E Project ${Date.now()}`;
    const taskTitle = `E2E Task ${Date.now()}`;

    await page.goto("/projects/new");

    await page.getByLabel("Project name").fill(projectName);

    await page.getByRole("button", {
        name: "Create Project",
    }).click();

    // Wait for project creation and redirect.
    await expect(page).toHaveURL(/\/projects$/, {
        timeout: 15_000,
    });

    // Find the View Tasks link belonging to this project.
    const viewTasksLink = page
        .getByRole("heading", { name: projectName })
        .locator("../..")
        .getByRole("link", { name: "View Tasks" });

    await expect(viewTasksLink).toHaveCount(1);

    // Navigate to the project details page.
    const projectUrl = await viewTasksLink.getAttribute("href");

    if (!projectUrl) {
        throw new Error("Project URL was not found");
    }

    await page.goto(projectUrl);


    await expect(page).toHaveURL(/\/projects\/[^/]+$/);

    await expect(page.getByLabel("Task Title")).toBeVisible();

    // Wait until the task form is available.
    await expect(page.getByLabel("Task Title")).toBeVisible();

    await page.getByLabel("Task Title").fill(taskTitle);

    await page.getByLabel("Description").last().fill(
        "Created through Playwright E2E testing."
    );

    await page.getByLabel("Priority").selectOption("HIGH");

    await page.getByRole("button", { name: "Add Task" }).click();

    await expect(
        page.getByText("Task created successfully!")
    ).toBeVisible();

    await expect(page.getByText(taskTitle)).toBeVisible();
});


test("authenticated user can update a task status", async ({ page }) => {
  const projectName = `Status E2E Project ${Date.now()}`;
  const taskTitle = `Status Test Task ${Date.now()}`;

  // Create a project.
  await page.goto("/projects/new");

  await page.getByLabel("Project name").fill(projectName);

  await page.getByRole("button", {
    name: "Create Project",
  }).click();

  await expect(page).toHaveURL(/\/projects$/, {
    timeout: 15_000,
  });

  // Open the project details page.
  const viewTasksLink = page
    .getByRole("heading", { name: projectName })
    .locator("../..")
    .getByRole("link", { name: "View Tasks" });

  const projectUrl = await viewTasksLink.getAttribute("href");

  if (!projectUrl) {
    throw new Error("Project URL was not found");
  }

  await page.goto(projectUrl);

  // Create a task.
  await page.getByLabel("Task Title").fill(taskTitle);

  await page.getByRole("button", { name: "Add Task" }).click();

  await expect(page.getByText(taskTitle)).toBeVisible();

  // Change task status from TODO to DONE.
  const statusDropdown = page.getByRole("combobox", {
    name: `Change status for ${taskTitle}`,
  });

  await statusDropdown.selectOption("DONE");

  // Verify the task status update succeeded.
  await expect(statusDropdown).toHaveValue("DONE");

  await expect(
    page.getByText("Task moved to Done!")
  ).toBeVisible();

  await expect(
    page.getByText("100%")
  ).toBeVisible();
});



