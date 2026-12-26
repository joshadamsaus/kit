import { describe, expect, test } from "vitest";
import { splitMarkdownIntoBlocks } from "./markdown-blocks";

const quadratic = [
  "The quadratic formula solves equations of the form \\(ax^2 + bx + c = 0\\), where \\(a \\ne 0\\):",
  "",
  "\\[",
  "\\boxed{x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}}",
  "\\]",
  "",
  "The \\(\\pm\\) means you calculate one solution using (+) and another using (-).",
].join("\n");

describe("splitMarkdownIntoBlocks", () => {
  test("converts the client's quadratic formula example", () => {
    const blocks = splitMarkdownIntoBlocks(quadratic).filter((block) => block.trim());
    expect(blocks).toEqual([
      "The quadratic formula solves equations of the form $$ax^2 + bx + c = 0$$, where $$a \\ne 0$$:",
      "$$\n\\boxed{x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}}\n$$\n",
      "The $$\\pm$$ means you calculate one solution using (+) and another using (-).",
    ]);
  });

  test.each([
    ["blank line and list-like line", "$$\n\\begin{aligned}\na &= b\n\n- c &= d\n\\end{aligned}\n$$"],
    ["setext underline", "$$\nx\n=\ny\n$$"],
    ["\\[ \\] delimiters", "\\[\nx\n\n# y\n\\]"],
  ])("keeps display math with a %s in one block", (_, markdown) => {
    const blocks = splitMarkdownIntoBlocks(markdown);
    expect(blocks).toHaveLength(1);
    expect(blocks[0]).toMatch(/^\$\$\n[\s\S]+\n\$\$\n$/);
  });

  // Math shown inside code is example text, not math to render.
  describe("leaves code untouched", () => {
    test.each([
      ["a backtick fence", "```tex\n\\[ x \\] and \\(y\\)\n```"],
      ["a ~~~ fence", "~~~\n\\(x\\)\n~~~"],
      ["a fence still streaming (no closing fence yet)", "```\n\\(x\\)"],
      ["indented code (4 spaces)", "    \\(x\\) code"],
      ["inline code", "Use `\\(x\\)` for inline math"],
      ["double-backtick inline code", "Use ``\\(x\\)`` here"],
      ["inline code across a line break", "Use `a\n\\(x\\)` here"],
      ["a \\[ \\] indented 4 spaces, which is code", "    \\[ x \\]"],
    ])("%s", (_, markdown) => {
      expect(splitMarkdownIntoBlocks(markdown).join("")).toBe(markdown);
    });

    test("only the code is skipped when math sits around it", () => {
      expect(
        splitMarkdownIntoBlocks("\\(a\\) and `\\(b\\)` and \\(c\\)").join(""),
      ).toBe("$$a$$ and `\\(b\\)` and $$c$$");
    });
  });

  describe("leaves text that isn't math untouched", () => {
    test.each([
      // singleDollarTextMath is off, and the splitter never rewrites single $.
      ["currency", "It costs $5 and $10 today"],
      // \\( is an escaped backslash then (, i.e. the writer wanted a literal \(.
      ["an escaped \\\\(", "Write \\\\(x\\\\) literally"],
    ])("%s", (_, markdown) => {
      expect(splitMarkdownIntoBlocks(markdown).join("")).toBe(markdown);
    });
  });

  // While a response streams, the closing delimiter may not have arrived yet.
  describe("leaves unclosed delimiters as written while streaming", () => {
    test.each([
      ["\\( without \\)", "Solve \\(x^2"],
      ["\\[ without \\]", "\\[\nx = 1"],
      ["$$ without a closing $$", "$$\nx = 1"],
    ])("%s", (_, markdown) => {
      expect(splitMarkdownIntoBlocks(markdown).join("")).toBe(markdown);
    });
  });

  // Doubled backslashes make react-markdown show \( \) as written instead of $$$$.
  describe("keeps empty delimiters as literal text", () => {
    test.each([
      ["mid-sentence", "Wrap math in \\( \\) or \\[ \\]", "Wrap math in \\\\( \\\\) or \\\\[ \\\\]"],
      ["without spaces", "Wrap math in \\(\\) or \\[\\]", "Wrap math in \\\\(\\\\) or \\\\[\\\\]"],
      ["with only whitespace", "a \\(   \\) b", "a \\\\(   \\\\) b"],
      ["on its own line", "\\[ \\]", "\\\\[ \\\\]"],
    ])("%s", (_, markdown, expected) => {
      expect(splitMarkdownIntoBlocks(markdown).join("")).toBe(expected);
    });
  });

  // One row per case; each row's input and output documents that rule.
  describe("rewrites inline math to $$…$$", () => {
    test.each([
      ["\\( \\)", "Solve \\(x^2\\) now", "Solve $$x^2$$ now"],
      ["a mid-sentence \\[ \\]", "or \\[ z \\] here", "or $$z$$ here"],
      ["adjacent equations", "\\(a\\)\\(b\\)", "$$a$$$$b$$"],
      // A $$ starting a line that doesn't close on it would open a $$ block, so it's joined.
      ["an equation across a line break", "\\(a +\nb\\)", "$$a + b$$"],
      ["math in a heading", "## Area \\(A\\)", "## Area $$A$$"],
      ["math in a table cell", "| a | b |\n|---|---|\n| \\(x\\) | y |", "| a | b |\n|---|---|\n| $$x$$ | y |"],
      ["math in a list item", "- item \\(x\\)", "- item $$x$$"],
      ["math in a quote", "> says \\(x\\)", "> says $$x$$"],
      ["math in link text", "[see \\(x\\)](https://e.com)", "[see $$x$$](https://e.com)"],
      // Text after the \] means it isn't a blockMath token, so it stays in the sentence.
      ["a \\[ \\] with text after it on the line", "\\[ x \\] and more", "$$x$$ and more"],
      ["a \\[ \\] followed by \\( \\) on the line", "\\[ a \\] then \\(b\\)", "$$a$$ then $$b$$"],
      // Each \[ ends at its own first \], even when a later \] ends the line.
      ["a \\[ \\] with text after it, then another \\[ \\]", "> \\[ a \\] text\n> \\[ c \\]", "> $$a$$ text\n> $$c$$"],
      ["a \\[ \\] after inline code", "Run `x` \\[ a \\] here", "Run `x` $$a$$ here"],
      // An unmatched backtick isn't code, so the math after it is still rewritten.
      ["math after an unmatched backtick", "it`s \\(x\\) ok", "it`s $$x$$ ok"],
    ])("%s", (_, markdown, expected) => {
      expect(splitMarkdownIntoBlocks(markdown).join("")).toBe(expected);
    });
  });

  describe("rewrites display math to a $$ block", () => {
    test.each([
      // A top-level \[ or $$ on its own line is a blockMath token, so toBlock writes the fence.
      ["a top-level \\[ \\] at a line start", "Text:\n\\[ y = 1 \\]", "Text:\n$$\ny = 1\n$$\n"],
      ["a one-line $$ $$", "$$x$$", "$$\nx\n$$\n"],
    ])("%s", (_, markdown, expected) => {
      expect(splitMarkdownIntoBlocks(markdown).join("")).toBe(expected);
    });
  });

  // Inside a quote or list the whole container is one token, so the \[ \] is rewritten where it
  // sits as $$…$$. A multi-line equation is joined onto its first line.
  describe("keeps display math in place inside a quote or list", () => {
    test.each([
      ["\\[ \\] in a quote", "> \\[ a =\n> b \\]", "> $$a = b$$"],
      ["\\[ \\] in a nested quote", "> > \\[ a \\]", "> > $$a$$"],
      ["\\[ \\] in an indented list item", "- x\n\n  \\[ a \\]", "- x\n\n  $$a$$"],
      ["\\[ \\] in a nested list item", "- a\n  - b\n\n    \\[ c \\]", "- a\n  - b\n\n    $$c$$"],
      ["\\[ \\] in a tab-indented list item", "- a\n\n\t\\[ c \\]", "- a\n\n\t$$c$$"],
      ["\\[ \\] in a quote with a lazy continuation line", "> \\[ a\nb \\]", "> $$a b$$"],
      ["a multi-line \\[ \\] in a nested quote", "> > \\[ a =\n> > b \\]", "> > $$a = b$$"],
      ["a multi-line \\[ \\] in a list item", "- x\n\n  \\[ a =\n  b \\]", "- x\n\n  $$a = b$$"],
    ])("%s", (_, markdown, expected) => {
      expect(splitMarkdownIntoBlocks(markdown).join("")).toBe(expected);
    });
  });

  // Memoisation only works if a finished block's text never changes as more text arrives.
  // This fakes a streaming response one character at a time and checks exactly that.
  test("earlier blocks stay identical while a response streams", () => {
    // The blocks from the previous step, to compare against. Empty before the first step.
    let previous: string[] = [];
    // quadratic is one string (its lines are joined with "\n"), so this loops over characters,
    // growing the response by one character per step until it is the full message.
    for (let end = 1; end <= quadratic.length; end++) {
      // Splits what has "streamed in" so far, e.g. "T", then "Th", then "The"...
      const blocks = splitMarkdownIntoBlocks(quadratic.slice(0, end));
      // Only the tail can change as tokens arrive, or a closing \] regroups the last two.
      // So every block except the last two must already be final.
      // Math.max stops this going negative while there are fewer than two blocks.
      const stable = Math.max(0, previous.length - 2);
      // Those earlier blocks must be exactly the same text as in the previous step.
      expect(blocks.slice(0, stable)).toEqual(previous.slice(0, stable));
      // This step's blocks become the ones the next step is compared against.
      previous = blocks;
    }
  });
});
