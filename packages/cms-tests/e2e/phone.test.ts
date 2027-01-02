import { devices } from "@playwright/test";
import { expect, test } from "./fixtures";

// Safari's engine at iPhone size.
test.use(devices["iPhone 15"]);

for (const path of ["/blog", "/blog/everything"]) {
  test(`${path} doesn't scroll sideways`, async ({ page }) => {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    const [content, screen] = await page.evaluate(() => [
      document.documentElement.scrollWidth,
      window.screen.width,
    ]);
    expect(content).toBeLessThanOrEqual(screen);
  });
}

test("a long line of code can be read to its end", async ({ page }) => {
  await page.goto("/blog/everything");
  await page.locator("pre").scrollIntoViewIfNeeded();
  await expect(page.locator("pre").getByText("--with-snacks")).toBeInViewport({
    ratio: 1,
  });
});

test("the sidebar's details and copy button show, without the contents", async ({
  page,
}) => {
  await page.goto("/blog/everything");
  await expect(page.locator("dl")).toHaveText(
    "Published1 Feb 2026Reading time1 min read",
  );
  await expect(page.locator("dl")).toBeVisible();
  await expect(page.getByRole("button", { name: "Copy page" })).toBeVisible();
  await expect(
    page.getByRole("button", { name: "More copy options" }),
  ).toBeVisible();
  await expect(page.getByText("On this page")).toBeHidden();
});

test("a visitor can search and open a post", async ({ page }) => {
  await page.goto("/blog");
  await page.getByRole("searchbox", { name: "Search posts" }).fill("tea");
  await page.getByRole("link", { name: "Tea on the launch pad" }).tap();
  await expect(page.getByText("Earl Grey.")).toBeVisible();
});
