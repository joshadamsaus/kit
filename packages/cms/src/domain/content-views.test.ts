import { expect, test } from "vitest";
import { tableOfContents } from "./content-views";

test("report preview headings are left out of the contents but still take their slug", () => {
  const body = [
    "## Worked example",
    "<ReportPreview>",
    "",
    "## Result",
    "",
    "</ReportPreview>",
    "### Result",
  ].join("\n");

  // rehype-slug gives the preview's heading "result", so the page's own heading is "result-1".
  expect(tableOfContents({ body })).toEqual([
    { id: "worked-example", text: "Worked example", depth: 2 },
    { id: "result-1", text: "Result", depth: 3 },
  ]);
});

test("a heading after nested components is listed", () => {
  const body = [
    "<Faqs>",
    '  <Faq question="Is it certified?">',
    "  ## Not listed",
    "  </Faq>",
    "</Faqs>",
    "## After",
  ].join("\n");

  expect(tableOfContents({ body })).toEqual([
    { id: "after", text: "After", depth: 2 },
  ]);
});

test("underscores stay inside words but not around emphasis", () => {
  expect(
    tableOfContents({ body: "## The `use_cache` directive\n## _Really_ new" }),
  ).toEqual([
    {
      id: "the-use_cache-directive",
      text: "The use_cache directive",
      depth: 2,
    },
    { id: "really-new", text: "Really new", depth: 2 },
  ]);
});

test("self-closing and one-line components don't hide the headings after them", () => {
  const body = [
    "<DownloadCta />",
    "## First",
    "<Faq>x</Faq>",
    "## Second",
  ].join("\n");

  expect(tableOfContents({ body })).toEqual([
    { id: "first", text: "First", depth: 2 },
    { id: "second", text: "Second", depth: 2 },
  ]);
});
