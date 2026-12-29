import { test, expect, type Page } from "@playwright/test";

async function signInAs(page: Page, name: string, email: string) {
  await page.goto("/login");
  await page.getByLabel("Name").fill(name);
  await page.getByLabel("Email").fill(email);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/rooms$/);
}

async function openMyBookings(page: Page) {
  await page.getByRole("link", { name: "My bookings" }).click();
  await expect(page).toHaveURL(/\/my-bookings$/);
}

test("my bookings lists only the signed-in person's bookings [R5.1]", async ({ page }) => {
  await signInAs(page, "Tom Becker", "tom.becker@example.com");
  await openMyBookings(page);

  await expect(page.getByRole("cell", { name: "Design review", exact: true })).toBeVisible();
  await expect(page.getByRole("cell", { name: "Vendor demo", exact: true })).toBeVisible();
  await expect(page.getByRole("cell", { name: "Quarterly planning", exact: true })).toHaveCount(0);
});

test("cancelling a booking removes it from the active list [R5.2]", async ({ page }) => {
  await signInAs(page, "Tom Becker", "tom.becker@example.com");
  await openMyBookings(page);

  const row = page.getByRole("row", { name: /Vendor demo/ });
  await row.getByRole("button", { name: "Cancel" }).click();
  await page.getByRole("button", { name: "Yes, cancel" }).click();

  await expect(page.getByRole("cell", { name: "Vendor demo", exact: true })).toHaveCount(0);
  const saved = await page.evaluate(() => localStorage.getItem("app:bookings") ?? "");
  expect(saved).toContain('"status":"cancelled"');
});

test("a person with no bookings sees an empty message [R5.3]", async ({ page }) => {
  await signInAs(page, "Jordan Lee", "jordan.lee@example.com");
  await openMyBookings(page);

  await expect(page.getByText("You have no bookings yet.")).toBeVisible();
});
