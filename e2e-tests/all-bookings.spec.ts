import { test, expect, type Page } from "@playwright/test";

async function signInAsAdmin(page: Page) {
  await page.goto("/login");
  await page.getByLabel("Name").fill("Alex Morgan");
  await page.getByLabel("Email").fill("alex.morgan@example.com");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("heading", { name: "Rooms", exact: true })).toBeVisible();
}

async function openAllBookings(page: Page) {
  await page.getByRole("link", { name: "All bookings" }).click();
  await expect(page.getByRole("heading", { name: "All bookings" })).toBeVisible();
}

test("an admin sees every booking with its room, time, title, attendees and booked-by name [R7.1]", async ({ page }) => {
  await signInAsAdmin(page);
  await openAllBookings(page);

  for (const header of ["Room", "Date", "Time", "Title", "Attendees", "Booked by"]) {
    await expect(page.getByRole("columnheader", { name: header })).toBeVisible();
  }
  const row = page.getByRole("row", { name: /Design review/ });
  await expect(row).toContainText("Aurora");
  await expect(row).toContainText("2025-06-02");
  await expect(row).toContainText("11:00 – 12:00");
  await expect(row).toContainText("4");
  await expect(row).toContainText("Tom Becker");
  await expect(page.getByRole("row")).toHaveCount(11);
});

test("filtering by room shows only that room's bookings [R7.2]", async ({ page }) => {
  await signInAsAdmin(page);
  await openAllBookings(page);

  await page.getByRole("combobox", { name: "Filter by room" }).click();
  await page.getByRole("option", { name: "Cedar" }).click();

  await expect(page.getByRole("row", { name: /Quarterly planning/ })).toBeVisible();
  await expect(page.getByRole("row", { name: /Product roadmap/ })).toBeVisible();
  await expect(page.getByRole("row", { name: /Design review/ })).toHaveCount(0);
  await expect(page.getByRole("row")).toHaveCount(3);
});

test("with no bookings, All bookings shows an empty-state message [R7.3]", async ({ page }) => {
  await signInAsAdmin(page);
  await page.evaluate(() => localStorage.setItem("app:bookings", "[]"));
  await page.reload();
  await openAllBookings(page);

  await expect(page.getByText("No bookings yet.")).toBeVisible();
  await expect(page.getByRole("table")).toHaveCount(0);
});

test("the sample rooms and bookings are loaded into localStorage on first open [R8.1]", async ({ page }) => {
  await page.goto("/login");
  await page.evaluate(() => localStorage.clear());
  await signInAsAdmin(page);

  const stored = await page.evaluate(() => ({
    rooms: localStorage.getItem("app:rooms"),
    bookings: localStorage.getItem("app:bookings"),
  }));
  expect(JSON.parse(stored.rooms ?? "[]").length).toBe(10);
  expect(JSON.parse(stored.bookings ?? "[]").length).toBe(10);
});

test("rooms and bookings are the same after a refresh [R8.2]", async ({ page }) => {
  await signInAsAdmin(page);
  await page.goto("/manage-rooms");
  const dune = page.getByRole("row", { name: /Dune/ });
  await dune.getByRole("button", { name: "Deactivate" }).click();
  await expect(dune).toContainText("Inactive");

  await page.reload();
  await expect(page.getByRole("row", { name: /Dune/ })).toContainText("Inactive");

  await openAllBookings(page);
  await expect(page.getByRole("row", { name: /Quarterly planning/ })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("row", { name: /Quarterly planning/ })).toBeVisible();
});

test("the sample data still shows when localStorage is unavailable [R8.3]", async ({ page }) => {
  await page.addInitScript(() => {
    const fail = () => {
      throw new Error("storage unavailable");
    };
    Storage.prototype.getItem = fail;
    Storage.prototype.setItem = fail;
  });
  await signInAsAdmin(page);
  await openAllBookings(page);

  await expect(page.getByRole("row", { name: /Quarterly planning/ })).toBeVisible();
  await expect(page.getByRole("row")).toHaveCount(11);
});
