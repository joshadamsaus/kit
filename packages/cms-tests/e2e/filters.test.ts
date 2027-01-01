import { expect, test } from "./fixtures";

test("filters and search narrow the list together, and can be cleared", async ({
  page,
}) => {
  await page.goto("/all");
  const cards = page.getByRole("main").getByRole("link");
  await expect(cards).toHaveCount(7);

  await page.getByRole("button", { name: "Type" }).click();
  await page.getByRole("menuitemcheckbox", { name: "Rocket docs" }).click();
  await page.keyboard.press("Escape");
  await expect(cards).toHaveCount(2);
  await expect(cards.filter({ hasText: "Start the engines" })).toBeVisible();
  await expect(cards.filter({ hasText: "Land safely" })).toBeVisible();

  await page.getByRole("searchbox", { name: "Search posts" }).fill("last step");
  await expect(cards).toHaveText([/Land safely/]);

  await page.getByRole("button", { name: "Clear filters" }).click();
  await expect(cards).toHaveCount(7);
  await expect(page).toHaveURL("/all");
});

test("several options can be picked from one filter", async ({ page }) => {
  await page.goto("/all");
  // Not by role, as an open menu hides the rest of the page from screen readers.
  const cards = page.locator("main a");

  await page.getByRole("button", { name: "Type" }).click();
  await page.getByRole("menuitemcheckbox", { name: "Blog" }).click();
  await expect(cards).toHaveCount(5);
  await page.getByRole("menuitemcheckbox", { name: "Rocket docs" }).click();
  await expect(cards).toHaveCount(7);
  await page.getByRole("menuitemcheckbox", { name: "Blog" }).click();
  await expect(cards).toHaveCount(2);
});

test("a filtered list can be shared, and is kept when going back", async ({
  page,
}) => {
  // "secret" isn't a type, so it's ignored.
  await page.goto("/all?type=secret&format=mdx");
  const cards = page.getByRole("main").getByRole("link");
  await expect(cards).toHaveText([/Choosing a landing pad/]);

  await cards.click();
  await expect(page).toHaveURL("/blog/middle");
  await page.goBack();

  await expect(cards).toHaveText([/Choosing a landing pad/]);
});
