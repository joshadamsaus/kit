import { render } from "@testing-library/react";
import ReactMarkdown from "react-markdown";
import { expect, test, vi } from "vitest";
import { Markdown } from "./markdown";

// Typesetting: laying out text and symbols for display, e.g. stacking a fraction or raising an exponent.
// TeX: the underlying typesetting language, e.g. $x^2$ or $$x^2$$.
// LaTeX: macros built on TeX that LLMs write math in, e.g. \(\frac{a}{b}\) or \[\sqrt{x}\].
// KaTeX: a JS library that renders LaTeX math to HTML in the browser.
const answer =
  "Solves \\(ax^2 + bx + c = 0\\):\n\n\\[\n\\boxed{x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}}\n\\]\n\nThe \\(\\pm\\) gives two";

// Spies on react-markdown: vi.fn tracks every render while still calling the real component.
// https://vitest.dev/guide/mocking/modules#mocking-a-module
vi.mock(import("react-markdown"), async (importOriginal) => {
  // Loads the real module so rendering still works.
  const originalModule = await importOriginal();
  return {
    // Keeps every other export unchanged.
    ...originalModule,
    // Wraps the default export so each block render is recorded with its props.
    default: vi.fn(originalModule.default),
  };
});

test("only the streaming block re-renders as later tokens arrive", () => {
  // First render: every block renders once.
  const { rerender } = render(<Markdown id="m" content={answer} />);
  // Forget the initial renders so only the rerender is counted.
  vi.mocked(ReactMarkdown).mockClear();

  // Simulates the next streamed token being appended to the last block.
  rerender(<Markdown id="m" content={`${answer} solutions.`} />);

  // Only the changed last block re-rendered; the equation and earlier blocks were skipped by memo.
  expect(ReactMarkdown).toHaveBeenCalledTimes(1);
  expect(vi.mocked(ReactMarkdown).mock.lastCall?.[0].children).toContain(
    "solutions.",
  );
});

test("the variant picks the element styles: prose by default, chat for the desktop", () => {
  const prose = render(<Markdown id="p" content="# Hi" />);
  expect(prose.container.querySelector("h1")?.className).toContain("text-3xl");

  const chat = render(<Markdown id="c" variant="chat" content="# Hi" />);
  expect(chat.container.querySelector("h1")?.className).toBe("font-bold my-2");
});
