import { readFile } from "node:fs/promises";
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
    ['[property="og:type"]', "content", "article"],
    ['[property="og:site_name"]', "content", "Acme"],
    ['[property="og:title"]', "content", "The rocket has landed"],
    ['[property="og:description"]', "content", description],
    ['[property="og:url"]', "content", url],
    ['[property="article:published_time"]', "content", "2026-03-20"],
    ['[property="article:modified_time"]', "content", "2026-03-25"],
  ] as const) {
    await expect(page.locator(selector)).toHaveAttribute(attribute, value);
  }
});

test("the breadcrumb leads back to the list and the home page", async ({
  page,
}) => {
  await page.goto("/blog/newest");
  const breadcrumb = page.getByRole("navigation", { name: "breadcrumb" });
  await expect(breadcrumb.getByRole("listitem")).toHaveText([
    "Home",
    "Blog",
    "The rocket has landed",
  ]);

  await breadcrumb.getByRole("link", { name: "Blog" }).click();
  await expect(page).toHaveURL("/blog");

  await page.goBack();
  await breadcrumb.getByRole("link", { name: "Home" }).click();
  await expect(page).toHaveURL("/");
});

test("shows every kind of markdown", async ({ page }) => {
  await page.goto("/blog/everything");
  const article = page.getByRole("article");
  const listWith = (text: string) =>
    article.getByRole("list").filter({ hasText: text }).getByRole("listitem");

  // Text
  await expect(article.getByRole("strong")).toHaveText("very important");
  await expect(article.getByRole("emphasis")).toHaveText("urgent");
  await expect(article.getByRole("deletion")).toHaveText("wrong");
  await expect(article.getByRole("code")).toHaveText("typed");
  await expect(
    article.getByRole("link", { name: "flight manual" }),
  ).toHaveAttribute("href", "https://manual.example/flight");
  await expect(article.getByText("It was a cold morning.")).toBeVisible();
  await expect(
    article.getByRole("heading", { level: 3, name: "Smaller words" }),
  ).toBeVisible();
  await expect(article.getByRole("separator")).toBeVisible();

  // Lists
  await expect(listWith("Helmet")).toHaveText(["Helmet", "Gloves"]);
  await expect(listWith("Count down")).toHaveText(["Count down", "Lift off"]);
  await expect(listWith("Pack the fuel")).toHaveText([
    "Pack the fuel",
    "Pack the snacks",
  ]);
  await expect(article.getByRole("checkbox").first()).toBeChecked();
  await expect(article.getByRole("checkbox").last()).not.toBeChecked();

  // Everything else
  await expect(article.getByRole("cell", { name: "Falco" })).toBeVisible();
  await expect(article.getByRole("blockquote")).toHaveText(
    "That's one small step.",
  );
  await expect(
    article.getByRole("img", { name: "A small orange rocket" }),
  ).toBeVisible();
  await expect(article.locator("pre")).toContainText("launch --from Perth");
  await expect(article.getByRole("math")).toHaveCount(1);
  await expect(article.locator("svg text")).toHaveText(["Launch", "Land"]);
  await expect(article.getByText("This is the last line")).toBeVisible();
});

test("an .mdx post can mix the site's components with markdown", async ({
  page,
}) => {
  await page.goto("/blog/middle");
  const article = page.getByRole("article");

  await expect(article.getByRole("note")).toHaveText("Keep your seatbelt on.");
  await expect(article.getByRole("listitem")).toHaveText(["Sand", "Waves"]);
  await expect(article.locator("pre")).toContainText("measure --the desert");
  await expect(article.getByRole("math")).toHaveCount(1);
  await expect(article.locator("svg text")).toHaveText(["Sea", "Desert"]);
});

test("the contents list the headings and jump to them", async ({ page }) => {
  await page.goto("/blog/everything");
  const contents = page.getByRole("navigation", { name: "On this page" });
  await expect(contents.getByRole("link")).toHaveText([
    "Words",
    "Smaller words",
    "Lists",
    "Table",
    "Quote",
    "Picture",
    "Code",
    "Maths",
    "Diagram",
    "The end",
  ]);

  for (const [name, url] of [
    ["The end", "/blog/everything#the-end"],
    ["Smaller words", "/blog/everything#smaller-words"],
    ["Maths", "/blog/everything#maths"],
  ] as const) {
    const heading = page.getByRole("heading", { name });
    await expect(heading).not.toBeInViewport();

    await contents.getByRole("link", { name }).click();

    await expect(page).toHaveURL(url);
    await expect(heading).toBeInViewport();
  }
});

test("the markdown can be copied, downloaded or viewed", async ({
  page,
  context,
}) => {
  const markdown =
    "# Hello from Acme\n\n> Who we are and why we build rockets.\n\nWe build them in a shed.\n";
  const clipboard = () => page.evaluate(() => navigator.clipboard.readText());
  const pick = async (name: string) => {
    await page.getByRole("button", { name: "More copy options" }).click();
    await page.getByRole("menuitem", { name }).click();
  };
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/blog/oldest");

  await page.getByRole("button", { name: "Copy page" }).click();
  await expect(page.getByRole("button", { name: "Copied" })).toBeVisible();
  expect(await clipboard()).toBe(markdown);

  await page.evaluate(() => navigator.clipboard.writeText("something else"));
  await pick("Copy as Markdown");
  await expect.poll(clipboard).toBe(markdown);

  const downloading = page.waitForEvent("download");
  await pick("Download .md");
  const download = await downloading;
  expect(download.suggestedFilename()).toBe("oldest.md");
  expect(await readFile(await download.path(), "utf8")).toBe(markdown);

  const opening = page.waitForEvent("popup");
  await pick("View as Markdown");
  const tab = await opening;
  await expect(tab).toHaveURL("/blog/oldest.md");
  await expect(tab.getByText("We build them in a shed.")).toBeVisible();
});

test("More to read shows the author's picks from any collection, without drafts", async ({
  page,
}) => {
  await page.goto("/blog/newest");
  const links = page
    .getByRole("region", { name: "More to read" })
    .getByRole("link");
  await expect(links).toHaveText([
    /^Blog.*Hello from Acme/,
    /^Rocket docs.*Start the engines/,
  ]);

  await links.last().click();

  await expect(page).toHaveURL("/products/rocket/docs/start");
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
