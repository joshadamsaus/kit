import { expect, test } from "./fixtures";

test.beforeEach(({ page }) => page.goto("/blog"));

test("shows every published post, newest first, and no drafts", async ({
  page,
}) => {
  await expect(page).toHaveTitle("Blog · Acme");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Blog");
  await expect(page.getByText("News from the Acme team.")).toBeVisible();
  await expect(page.getByRole("main").getByRole("link")).toHaveText([
    /The rocket has landed/,
    /Choosing a landing pad/,
    /Everything markdown can do/,
    /Tea on the launch pad/,
    /Hello from Acme/,
  ]);
});

test("each card shows the post's details and opens it", async ({ page }) => {
  const card = page.getByRole("link", { name: "The rocket has landed" });
  await expect(card).toContainText("20 Mar 2026");
  await expect(card).toContainText("Our first trip came home in one piece.");
  await expect(card).toContainText("Sam Rivers, Alex Stone");

  await card.click();

  await expect(page).toHaveURL("/blog/newest");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "The rocket has landed",
  );
});

test("search matches titles and descriptions, and can be cleared", async ({
  page,
}) => {
  const cards = page.getByRole("main").getByRole("link");
  const search = page.getByRole("searchbox", { name: "Search posts" });

  // In one post's title and another's description.
  await search.fill("ROCKET");
  await expect(cards).toHaveText([/The rocket has landed/, /Hello from Acme/]);

  await search.fill("submarine");
  await expect(page.getByText("No results.")).toBeVisible();
  await expect(cards).toHaveCount(0);

  await page.getByRole("button", { name: "Clear search" }).click();
  await expect(cards).toHaveCount(5);
  await expect(page).toHaveURL("/blog");
});

test("a search can be corrected in the middle", async ({ page }) => {
  const search = page.getByRole("searchbox", { name: "Search posts" });
  await search.fill("rot");
  await expect(page).toHaveURL("/blog?q=rot");
  await search.press("ArrowLeft");

  // One key at a time, as a cursor that jumps would put the next letter in the wrong place.
  await search.pressSequentially("cke");

  await expect(search).toHaveValue("rocket");
});

test("a search can be shared, and is kept when going back", async ({
  page,
}) => {
  const cards = page.getByRole("main").getByRole("link");
  await page.goto("/blog?q=tea");
  await expect(cards).toHaveText([/Tea on the launch pad/]);

  await cards.click();
  await expect(page).toHaveURL("/blog/second-oldest");
  await page.goBack();

  await expect(page).toHaveURL("/blog?q=tea");
  await expect(cards).toHaveText([/Tea on the launch pad/]);
});

test("a nested collection uses its folder path and its own order", async ({
  page,
}) => {
  await page.goto("/products/rocket/docs");
  const cards = page.getByRole("main").getByRole("link");
  await expect(cards).toHaveText([/Start the engines/, /Land safely/]);

  await cards.first().click();

  await expect(page).toHaveURL("/products/rocket/docs/start");
  await expect(page.getByText("Press the big button.")).toBeVisible();
});

test("a collection without posts says so", async ({ page }) => {
  await page.goto("/empty");
  await expect(page.getByText("Nothing here yet.")).toBeVisible();
});
