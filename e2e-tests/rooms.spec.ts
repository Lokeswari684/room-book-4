import { test, expect, type Page } from "@playwright/test";

async function signInAsTeamMember(page: Page) {
  await page.goto("/login");
  await page.getByLabel("Name").fill("Jordan Lee");
  await page.getByLabel("Email").fill("jordan.lee@example.com");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/rooms$/);
}

async function checkAvailability(page: Page, date: string, start: string, end: string, attendees: string) {
  await page.getByLabel("Date").first().fill(date);
  await page.getByLabel("Start time").first().fill(start);
  await page.getByLabel("End time").first().fill(end);
  await page.getByLabel("Attendees").first().fill(attendees);
  await page.getByRole("button", { name: "Check availability" }).click();
}

test("the rooms page lists active rooms with their details [R2.1]", async ({ page }) => {
  await signInAsTeamMember(page);

  await expect(page.getByRole("cell", { name: "Aurora", exact: true })).toBeVisible();
  await expect(page.getByRole("cell", { name: "Floor 1, East" }).first()).toBeVisible();
  await expect(page.getByRole("cell", { name: "Whiteboard, TV screen" })).toBeVisible();
  await expect(page.getByRole("cell", { name: "Juniper", exact: true })).toHaveCount(0);
});

test("with no active rooms the page shows an empty message [R2.2]", async ({ page }) => {
  await page.goto("/login");
  await page.evaluate(() => {
    localStorage.setItem(
      "app:rooms",
      JSON.stringify([
        { id: "r1", name: "Aurora", capacity: 4, location: "Floor 1, East", amenities: [], active: false },
      ]),
    );
  });
  await signInAsTeamMember(page);

  await expect(page.getByText("There are no active rooms right now.")).toBeVisible();
});

test("the search box shows only rooms matching the name or location [R2.3]", async ({ page }) => {
  await signInAsTeamMember(page);

  await page.getByRole("searchbox", { name: "Search rooms" }).fill("Floor 3");

  await expect(page.getByRole("cell", { name: "Fern", exact: true })).toBeVisible();
  await expect(page.getByRole("cell", { name: "Elm", exact: true })).toBeVisible();
  await expect(page.getByRole("cell", { name: "Aurora", exact: true })).toHaveCount(0);
});

test("the availability search lists only free rooms with enough capacity [R3.1]", async ({ page }) => {
  await signInAsTeamMember(page);
  await checkAvailability(page, "2025-06-02", "09:00", "10:00", "4");

  const results = page.getByTestId("availability-results");
  await expect(results.getByRole("cell", { name: "Birch", exact: true })).toBeVisible();
  await expect(results.getByRole("cell", { name: "Cedar", exact: true })).toHaveCount(0);
  await expect(results.getByRole("cell", { name: "Dune", exact: true })).toHaveCount(0);
});

test("an end time before the start time is refused [R3.2]", async ({ page }) => {
  await signInAsTeamMember(page);
  await checkAvailability(page, "2025-06-02", "10:00", "09:00", "2");

  await expect(page.getByText("The end time must be after the start time.")).toBeVisible();
  await expect(page.getByTestId("availability-results")).toHaveCount(0);
});

test("a search with no free room says so [R3.3]", async ({ page }) => {
  await signInAsTeamMember(page);
  await checkAvailability(page, "2025-06-02", "09:00", "10:00", "21");

  await expect(page.getByText("No rooms are available for this time.")).toBeVisible();
});

test("a free room can be booked and the booking is saved [R4.1]", async ({ page }) => {
  await signInAsTeamMember(page);
  await checkAvailability(page, "2025-06-02", "11:30", "12:30", "2");

  await page
    .getByTestId("availability-results")
    .getByRole("row", { name: /Birch/ })
    .getByRole("button", { name: "Book" })
    .click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Meeting title").fill("Team sync");
  await dialog.getByRole("button", { name: "Book room" }).click();

  await expect(dialog).toBeHidden();
  await expect(page.getByText("Birch is booked for Team sync.")).toBeVisible();
  const saved = await page.evaluate(() => localStorage.getItem("app:bookings") ?? "");
  expect(saved).toContain("Team sync");
});

test("a blank meeting title is refused [R4.2]", async ({ page }) => {
  await signInAsTeamMember(page);
  await checkAvailability(page, "2025-06-02", "11:30", "12:30", "2");
  await page
    .getByTestId("availability-results")
    .getByRole("row", { name: /Birch/ })
    .getByRole("button", { name: "Book" })
    .click();

  const dialog = page.getByRole("dialog");
  await dialog.getByRole("button", { name: "Book room" }).click();

  await expect(dialog.getByText("Enter a meeting title.")).toBeVisible();
  await expect(dialog).toBeVisible();
});

test("a booking for more people than the room seats is refused [R4.3]", async ({ page }) => {
  await signInAsTeamMember(page);
  await checkAvailability(page, "2025-06-07", "10:00", "11:00", "4");
  await page
    .getByTestId("availability-results")
    .getByRole("row", { name: /Aurora/ })
    .getByRole("button", { name: "Book" })
    .click();

  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Meeting title").fill("Big group");
  await dialog.getByLabel("Attendees").fill("5");
  await dialog.getByRole("button", { name: "Book room" }).click();

  await expect(dialog.getByText("Aurora is too small for 5 people.")).toBeVisible();
  await expect(dialog).toBeVisible();
});

test("a slot that overlaps an existing booking is refused [R4.4]", async ({ page }) => {
  await signInAsTeamMember(page);
  await checkAvailability(page, "2025-06-03", "08:00", "09:00", "2");
  await page
    .getByTestId("availability-results")
    .getByRole("row", { name: /Birch/ })
    .getByRole("button", { name: "Book" })
    .click();

  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Meeting title").fill("Overlap test");
  await dialog.getByLabel("Start time").fill("10:00");
  await dialog.getByLabel("End time").fill("11:00");
  await dialog.getByRole("button", { name: "Book room" }).click();

  await expect(dialog.getByText("That time is already taken in this room.")).toBeVisible();
});
