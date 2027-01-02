import { expect, test } from "./fixtures";

test.describe("search", () => {
  test("matches titles and descriptions, and can be cleared", async ({
    page,
  }) => {
    await page.goto("/blog");
    const cards = page.getByRole("main").getByRole("link");
    const search = page.getByRole("searchbox", { name: "Search posts" });

    // In one post's title and another's description.
    await search.fill("ROCKET");
    await expect(cards).toHaveText([
      /The rocket has landed/,
      /Hello from Acme/,
    ]);

    await search.fill("submarine");
    await expect(page.getByText("No results.")).toBeVisible();
    await expect(cards).toHaveCount(0);

    await page.getByRole("button", { name: "Clear search" }).click();
    await expect(cards).toHaveCount(5);
    await expect(page).toHaveURL("/blog");
  });

  test("can be corrected in the middle", async ({ page }) => {
    await page.goto("/blog");
    const search = page.getByRole("searchbox", { name: "Search posts" });
    await search.fill("rot");
    await expect(page).toHaveURL("/blog?q=rot");
    await search.press("ArrowLeft");

    // One key at a time, as a cursor that jumps would put the next letter in the wrong place.
    await search.pressSequentially("cke");

    await expect(search).toHaveValue("rocket");
  });

  test("can be shared, and is kept when going back", async ({ page }) => {
    const cards = page.getByRole("main").getByRole("link");
    await page.goto("/blog?q=tea");
    await expect(cards).toHaveText([/Tea on the launch pad/]);

    await cards.click();
    await expect(page).toHaveURL("/blog/second-oldest");
    await page.goBack();

    await expect(page).toHaveURL("/blog?q=tea");
    await expect(cards).toHaveText([/Tea on the launch pad/]);
  });
});

test.describe("filters", () => {
  test("one filter and a search narrow the list together, and can be cleared", async ({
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

    await page
      .getByRole("searchbox", { name: "Search posts" })
      .fill("last step");
    await expect(cards).toHaveText([/Land safely/]);

    await page.getByRole("button", { name: "Clear filters" }).click();
    await expect(cards).toHaveCount(7);
    await expect(page).toHaveURL("/all");
  });

  test("two filters narrow the list together, and can match nothing", async ({
    page,
  }) => {
    await page.goto("/all");
    const cards = page.getByRole("main").getByRole("link");

    await page.getByRole("button", { name: "Format" }).click();
    await page.getByRole("menuitemcheckbox", { name: "MDX" }).click();
    await page.keyboard.press("Escape");
    await expect(page).toHaveURL("/all?format=mdx");
    await expect(cards).toHaveText([/Choosing a landing pad/]);

    // None of the docs are .mdx files.
    await page.getByRole("button", { name: "Type" }).click();
    await page.getByRole("menuitemcheckbox", { name: "Rocket docs" }).click();
    await page.keyboard.press("Escape");
    const noResults = page.getByText("No results.");
    await expect(noResults).toBeVisible();
    await expect(cards).toHaveCount(0);

    await noResults.getByRole("button", { name: "Clear filters" }).click();
    await expect(cards).toHaveCount(7);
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

  test("can be shared, and are kept when going back", async ({ page }) => {
    // "secret" isn't a type, so it's ignored.
    await page.goto("/all?type=secret&format=mdx");
    const cards = page.getByRole("main").getByRole("link");
    await expect(cards).toHaveText([/Choosing a landing pad/]);

    await cards.click();
    await expect(page).toHaveURL("/blog/middle");
    await page.goBack();

    await expect(cards).toHaveText([/Choosing a landing pad/]);
  });
});
