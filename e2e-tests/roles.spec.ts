import { test, expect } from "@playwright/test";

async function signIn(page: import("@playwright/test").Page, name: string, email: string) {
  await page.goto("/");
  await page.getByLabel("Name").fill(name);
  await page.getByLabel("Email").fill(email);
  await page.getByRole("button", { name: "Sign in" }).click();
}

test("a team member has no admin pages and a direct visit goes to rooms [R9.1]", async ({ page }) => {
  await signIn(page, "Sam Okafor", "sam.okafor@example.com");
  await expect(page.getByRole("heading", { name: "Rooms" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Manage rooms" })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "All bookings" })).toHaveCount(0);

  await page.goto("/manage-rooms");
  await expect(page).toHaveURL(/\/rooms$/);
  await expect(page.getByRole("heading", { name: "Rooms" })).toBeVisible();
});

test("an admin sees Manage rooms and All bookings in the navigation [R9.2]", async ({ page }) => {
  await signIn(page, "Alex Morgan", "alex.morgan@example.com");
  await expect(page.getByRole("link", { name: "Manage rooms" })).toBeVisible();
  await expect(page.getByRole("link", { name: "All bookings" })).toBeVisible();

  await page.getByRole("link", { name: "All bookings" }).click();
  await expect(page.getByRole("heading", { name: "All bookings" })).toBeVisible();
});
