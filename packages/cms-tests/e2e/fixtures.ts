import { expect, test as base } from "@playwright/test";

// Every test also fails if the browser reports an error, even when the page looks fine.
export const test = base.extend<{ browserErrors: void }>({
  browserErrors: [
    async ({ page }, use) => {
      await use();
      const errors = await page.pageErrors({ filter: "all" });
      const messages = await page.consoleMessages({ filter: "all" });
      expect([
        ...errors.map(String),
        ...messages
          // The browser logs an error when the page itself is a 404, which some tests expect.
          .filter(
            (m) => m.type() === "error" && m.location().url !== page.url(),
          )
          .map((m) => m.text()),
      ]).toEqual([]);
    },
    { auto: true },
  ],
});

export { expect };
