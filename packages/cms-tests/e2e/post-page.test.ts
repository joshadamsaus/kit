import { expect, test } from "./fixtures";

test("shows the post's details", async ({ page }) => {
  await page.goto("/blog/newest");
  const main = page.getByRole("main");

  await expect(main.getByRole("heading", { level: 1 })).toHaveText(
    "The rocket has landed",
  );
  await expect(
    main.getByText("Our first trip came home in one piece."),
  ).toBeVisible();
  await expect(main.getByText("Alex Stone").first()).toBeVisible();
  await expect(
    main.getByRole("link", { name: "Sam Rivers on github" }),
  ).toHaveAttribute("href", "https://github.example/sam");
  await expect(main.locator("dl")).toHaveText(
    "Published20 Mar 2026Updated25 Mar 2026Reading time1 min read",
  );
});

test("only shows an updated date when it differs", async ({ page }) => {
  await page.goto("/blog/oldest");
  await expect(page.locator("dl")).toHaveText(
    "Published5 Jan 2026Reading time1 min read",
  );
});

test("tells search engines and link previews about the post", async ({
  page,
}) => {
  await page.goto("/blog/newest");
  const url = "https://acme.example/blog/newest";
  const description = "Our first trip came home in one piece.";

  await expect(page).toHaveTitle("The rocket has landed · Blog · Acme");
  for (const [selector, attribute, value] of [
    ['link[rel="canonical"]', "href", url],
    ['link[type="text/markdown"]', "href", `${url}.md`],
    ['[name="description"]', "content", description],
    ['[property="og:title"]', "content", "The rocket has landed"],
    ['[property="og:url"]', "content", url],
    ['[property="article:published_time"]', "content", "2026-03-20"],
    ['[property="article:modified_time"]', "content", "2026-03-25"],
  ] as const) {
    await expect(page.locator(selector)).toHaveAttribute(attribute, value);
  }
});

test("the breadcrumb leads back to the list", async ({ page }) => {
  await page.goto("/blog/newest");
  const breadcrumb = page.getByRole("navigation", { name: "breadcrumb" });
  await expect(breadcrumb.getByRole("listitem")).toHaveText([
    "Home",
    "Blog",
    "The rocket has landed",
  ]);

  await breadcrumb.getByRole("link", { name: "Blog" }).click();

  await expect(page).toHaveURL("/blog");
});

test("shows every kind of markdown", async ({ page }) => {
  await page.goto("/blog/everything");
  const article = page.getByRole("article");

  const [bullets, steps] = [
    article.getByRole("list").first(),
    article.getByRole("list").last(),
  ];

  await expect(article.getByRole("strong")).toHaveText("very important");
  await expect(
    article.getByRole("link", { name: "flight manual" }),
  ).toHaveAttribute("href", "https://manual.example/flight");
  await expect(bullets.getByRole("listitem")).toHaveText(["Helmet", "Gloves"]);
  await expect(steps.getByRole("listitem")).toHaveText([
    "Count down",
    "Lift off",
  ]);
  await expect(article.getByRole("cell", { name: "Falco" })).toBeVisible();
  await expect(article.getByRole("blockquote")).toHaveText(
    "That's one small step.",
  );
  await expect(article.locator("pre")).toContainText("launch --from Perth");
  await expect(article.getByRole("math")).toHaveCount(1);
  await expect(article.getByText("This is the last line")).toBeVisible();
});

test("an .mdx post can use the site's components", async ({ page }) => {
  await page.goto("/blog/middle");
  await expect(page.getByRole("note")).toHaveText("Keep your seatbelt on.");
});

test("the contents list the headings and jump to them", async ({ page }) => {
  await page.goto("/blog/everything");
  const contents = page.getByRole("navigation", { name: "On this page" });
  const lastHeading = page.getByRole("heading", { name: "The end" });
  await expect(contents.getByRole("link")).toHaveText([
    "Words",
    "Lists",
    "Table",
    "Quote",
    "Code",
    "Maths",
    "The end",
  ]);
  await expect(lastHeading).not.toBeInViewport();

  await contents.getByRole("link", { name: "The end" }).click();

  await expect(lastHeading).toBeInViewport();
});

test("the markdown can be copied, or opened from the menu", async ({
  page,
  context,
}) => {
  const markdown =
    "# Hello from Acme\n\n> Who we are and why we build rockets.\n\nWe build them in a shed.\n";
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/blog/oldest");

  await page.getByRole("button", { name: "Copy page" }).click();

  await expect(page.getByRole("button", { name: "Copied" })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    markdown,
  );

  await page.getByRole("button", { name: "More copy options" }).click();
  await expect(
    page.getByRole("menuitem", { name: "View as Markdown" }),
  ).toHaveAttribute("href", "/blog/oldest.md");
});

test("More to read shows the author's picks from any collection, without drafts", async ({
  page,
}) => {
  await page.goto("/blog/newest");
  await expect(
    page.getByRole("region", { name: "More to read" }).getByRole("link"),
  ).toHaveText([/Hello from Acme/, /Start the engines/]);
});

test("More to read shows the three newest others without picks", async ({
  page,
}) => {
  await page.goto("/blog/oldest");
  await expect(
    page.getByRole("region", { name: "More to read" }).getByRole("link"),
  ).toHaveText([
    /The rocket has landed/,
    /Choosing a landing pad/,
    /Everything markdown can do/,
  ]);
});

for (const path of ["/blog/draft", "/blog/missing"]) {
  test(`${path} isn't found, and is hidden from search engines`, async ({
    page,
  }) => {
    await page.goto(path);
    await expect(page.getByText("This page could not be found.")).toBeVisible();
    await expect(
      page.locator('meta[name="robots"][content="noindex"]').first(),
    ).toBeAttached();
  });
}
