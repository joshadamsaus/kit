import { expect, test } from "./fixtures";

// The search and filters are in search-and-filters.test.ts.

test.describe("metadata", () => {
  test("tells search engines and link previews about the list", async ({
    page,
  }) => {
    await page.goto("/blog");
    const url = "https://acme.example/blog";

    await expect(page).toHaveTitle("Blog · Acme");
    for (const [selector, attribute, value] of [
      ['link[rel="canonical"]', "href", url],
      ['[name="description"]', "content", "News from the Acme team."],
      ['[property="og:type"]', "content", "website"],
      ['[property="og:site_name"]', "content", "Acme"],
      ['[property="og:url"]', "content", url],
      ['[property="og:title"]', "content", "Blog · Acme"],
      ['[property="og:description"]', "content", "News from the Acme team."],
    ] as const) {
      await expect(page.locator(selector)).toHaveAttribute(attribute, value);
    }
  });
});

test.describe("header", () => {
  test("shows the collection's name and intro", async ({ page }) => {
    await page.goto("/blog");
    await expect(page).toHaveURL("/blog");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Blog");
    await expect(page.getByText("News from the Acme team.")).toBeVisible();
  });
});

test.describe("cards", () => {
  test("show every published post, newest first, and no drafts", async ({
    page,
  }) => {
    await page.goto("/blog");
    await expect(page.getByRole("main").getByRole("link")).toHaveText([
      /The rocket has landed/,
      /Choosing a landing pad/,
      /Everything markdown can do/,
      /Tea on the launch pad/,
      /Hello from Acme/,
    ]);
  });

  test("show the post's details", async ({ page }) => {
    await page.goto("/blog");
    const card = page.getByRole("link", { name: "The rocket has landed" });
    await expect(card.getByText("Blog", { exact: true })).toBeVisible();
    await expect(card.getByText("20 Mar 2026")).toBeVisible();
    await expect(
      card.getByText("Our first trip came home in one piece."),
    ).toBeVisible();
    await expect(card.getByText("Sam Rivers, Alex Stone")).toBeVisible();
  });

  test("each open their own post", async ({ page }) => {
    await page.goto("/blog");
    for (const [title, url] of [
      ["The rocket has landed", "/blog/newest"],
      ["Choosing a landing pad", "/blog/middle"],
      ["Everything markdown can do", "/blog/everything"],
      ["Tea on the launch pad", "/blog/second-oldest"],
      ["Hello from Acme", "/blog/oldest"],
    ] as const) {
      await page.getByRole("main").getByRole("link", { name: title }).click();
      await expect(page).toHaveURL(url);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(title);
      await page.goBack();
      await expect(page).toHaveURL("/blog");
    }
  });

  test("open without reloading the page", async ({ page }) => {
    await page.goto("/blog");
    // A reload would lose this.
    await page.evaluate(() => {
      document.body.dataset.kept = "yes";
    });
    // Searching only works once React has loaded. Before that, every link reloads the page.
    await page.getByRole("searchbox", { name: "Search" }).fill("tea");
    const cards = page.getByRole("main").getByRole("link");
    await expect(cards).toHaveText([/Tea on the launch pad/]);

    await cards.click();

    await expect(page).toHaveURL("/blog/second-oldest");
    await expect(page.locator("body")).toHaveAttribute("data-kept", "yes");
  });
});

test.describe("changelog", () => {
  test("shows each release's version, date and details, and opens it", async ({
    page,
  }) => {
    await page.goto("/releases");
    const rows = page.getByRole("main").getByRole("link");
    await expect(rows).toHaveCount(5);
    await expect(rows.first()).toHaveText(
      /^1\.2\.0.*20 Mar 2026.*The rocket has landed.*Our first trip came home/,
    );
    await expect(rows.last()).toHaveText(
      /^1\.0\.0.*5 Jan 2026.*Hello from Acme.*Who we are/,
    );

    await rows.first().click();

    await expect(page).toHaveURL("/blog/newest");
  });
});

test.describe("other collections", () => {
  // Shown as rows.
  test("a nested one uses its folder path and its own order", async ({
    page,
  }) => {
    await page.goto("/products/rocket/docs");
    const rows = page.getByRole("main").getByRole("link");
    await expect(rows).toHaveText([
      /^Start the engines.*The first step\./,
      /^Land safely.*The last step\./,
    ]);

    await rows.first().click();

    await expect(page).toHaveURL("/products/rocket/docs/start");
    await expect(page.getByText("Press the big button.")).toBeVisible();
  });

  test("one without posts says so", async ({ page }) => {
    await page.goto("/empty");
    await expect(page.getByText("Nothing here yet.")).toBeVisible();
  });
});
