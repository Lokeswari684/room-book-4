import { test, expect, type Page } from "@playwright/test";

async function signInAsAdmin(page: Page) {
  await page.goto("/login");
  await page.getByLabel("Name").fill("Alex Morgan");
  await page.getByLabel("Email").fill("alex.morgan@example.com");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/rooms$/);
  await page.getByRole("link", { name: "Manage rooms" }).click();
  await expect(page).toHaveURL(/\/manage-rooms$/);
}

test("an admin adds a room and it is listed [R6.1]", async ({ page }) => {
  await signInAsAdmin(page);
  await page.getByRole("button", { name: "Add room" }).click();

  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Name").fill("Oak");
  await dialog.getByLabel("Capacity").fill("5");
  await dialog.getByLabel("Location").fill("Floor 4");
  await dialog.getByRole("button", { name: "Save room" }).click();

  await expect(dialog).toBeHidden();
  await expect(page.getByRole("cell", { name: "Oak", exact: true })).toBeVisible();
});

test("a blank name or a capacity below 1 is refused [R6.2]", async ({ page }) => {
  await signInAsAdmin(page);
  await page.getByRole("button", { name: "Add room" }).click();

  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Capacity").fill("0");
  await dialog.getByRole("button", { name: "Save room" }).click();

  await expect(dialog.getByText("Enter a room name.")).toBeVisible();
  await expect(dialog.getByText("Capacity must be 1 or more.")).toBeVisible();
  await expect(dialog).toBeVisible();
});

test("an edited room is updated in the room list [R6.3]", async ({ page }) => {
  await signInAsAdmin(page);
  const row = page.getByRole("row", { name: /Aurora/ });
  await row.getByRole("button", { name: "Edit" }).click();

  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Location").fill("Floor 9");
  await dialog.getByRole("button", { name: "Save room" }).click();

  await expect(dialog).toBeHidden();
  await expect(page.getByRole("row", { name: /Aurora.*Floor 9/ })).toBeVisible();

  await page.getByRole("link", { name: "Rooms", exact: true }).click();
  await expect(page.getByRole("cell", { name: "Floor 9" })).toBeVisible();
});

test("a deactivated room is hidden from rooms but keeps its bookings [R6.4]", async ({ page }) => {
  await signInAsAdmin(page);
  const row = page.getByRole("row", { name: /Aurora/ });
  await row.getByRole("button", { name: "Deactivate" }).click();
  await expect(page.getByRole("row", { name: /Aurora/ }).getByText("Inactive")).toBeVisible();

  await page.getByRole("link", { name: "Rooms", exact: true }).click();
  await expect(page.getByRole("cell", { name: "Aurora", exact: true })).toHaveCount(0);

  await page.getByRole("link", { name: "All bookings" }).click();
  await expect(page.getByText("Design review").first()).toBeVisible();
});
