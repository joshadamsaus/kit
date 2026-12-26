import { Marked, type Token } from "marked";

// Stock marked splits $$ blocks on blank lines, setext underlines and list-like lines, which would break one equation across memoised blocks.
const mathMarked = new Marked({
  extensions: [
    {
      // Name given to each equation this finds. toBlock checks for this name.
      name: "blockMath",
      // "block" means it looks for whole chunks (like paragraphs or lists), not words inside a sentence.
      // marked tries it before its own rules, so an equation is never split up as normal text.
      level: "block",
      // Tells marked where the next token starts
      start(src) {
        // Finds where the next equation starts: a line beginning with $$ or \[.
        // A few leading spaces are fine, but 4 or more makes markdown treat the line as code, not math.
        //   (?:^|\n)        the very start of the text, or just after a line break
        //    {0,3}          then 0 to 3 spaces
        //   (?:\$\$|\\\[)   then $$ or \[ (the $, [ and \ are escaped because they are regex symbols)
        // Returns the position of the first match, or -1 if there is none.
        const index = src.search(/(?:^|\n) {0,3}(?:\$\$|\\\[)/);
        // marked wants undefined (not -1) to mean "no equation found".
        return index < 0 ? undefined : index;
      },
      // Tries to read one whole equation from the start of the remaining text.
      tokenizer(src) {
        // Matches a complete equation written as $$ ... $$ or \[ ... \].
        //   ^                    must be at the very start of the remaining text
        //    {0,3}               then 0 to 3 spaces
        //   \$\$([\s\S]+?)\$\$   then $$, the equation, and the closing $$
        //   |                    or
        //   \\\[([\s\S]+?)\\\]   \[, the equation, and the closing \]
        //    *                   then any spaces at the end of the line
        //   (?:\n+|$)            then one or more line breaks, or the end of the text
        // [\s\S]+? means "any characters, including line breaks, up to the first closing $$ or \]".
        // The brackets around it save the equation, so it can be read back as match[1] or match[2].
        const match =
          /^ {0,3}(?:\$\$([\s\S]+?)\$\$|\\\[([\s\S]+?)\\\]) *(?:\n+|$)/.exec(
            src,
          );
        // No match means the closing $$ or \] hasn't streamed in yet.
        // Returning nothing lets marked treat it as normal text until it does.
        if (!match) return undefined;
        return {
          type: "blockMath",
          // All the text this equation used up, so marked knows where to carry on reading.
          raw: match[0],
          // Just the equation, without the $$ or \[ \]. match[1] is set for $$, match[2] for \[.
          text: (match[1] ?? match[2] ?? "").trim(),
        };
      },
    },
  ],
});

// $, $$, \( and \[ are TeX delimiters, not KaTeX syntax. They only mark where the math starts
// and ends, and whether it sits in the line of text or gets its own centred line. KaTeX never
// sees them; it only receives the equation between them.
//   Delimiter   From               In TeX it means
//   $ … $       Plain TeX (1978)   Inline math
//   $$ … $$     Plain TeX          Display math: its own centred line, full size
//   \( … \)     LaTeX              Inline math (LaTeX's preferred replacement for $)
//   \[ … \]     LaTeX              Display math (LaTeX's preferred replacement for $$)
// Models tend to write \( \) and \[ \], but remark-math only reads dollar signs, and uses them
// the markdown way: $$ on its own lines is a display block, $$x$$ inside a sentence is inline,
// and single $ is turned off (singleDollarTextMath: false) so prices like $5 aren't math.
//
// remark (and so react-markdown) follows CommonMark, where a backslash before punctuation means
// "show this character literally". So remark reads \( as ( and \[ as [, dropping the backslash
// before remark-math runs, and the math shows up as plain text in brackets.
// So every \( \) and \[ \] is rewritten to the $$ that remark-math reads, in two steps:
//   1. outsideInlineCode  hides inline code like `\(x\)` while step 2 runs, then puts it back
//   2. toInlineMath       every \( \) and \[ \] becomes $$…$$, right where it was written
// The example comments follow one input through every step:
//   raw = "Solve \(x^2\), not `\(x\)`, or \[ z \] here"
//   result = "Solve $$x^2$$, not `\(x\)`, or $$z$$ here"
function toRemarkMath(raw: string): string {
  return outsideInlineCode(raw, toInlineMath);
}

// A code span, as CommonMark defines it: a run of backticks, then anything up to the next
// run of the same length.
//   (`+)            the opening run of backticks, saved so the closing run can match its length
//   [\s\S]*?        the code, which can cross a line break
//   (?<!`)\1(?!`)   a closing run of exactly the same length, with no backtick on either side
// Matches `x`, ``a `b` c`` and `a\nb`; an unmatched backtick, like in it`s, isn't code.
const CODE_SPAN = /(`+)[\s\S]*?(?<!`)\1(?!`)/g;
// A placeholder left where a code span was hidden: \uE000, its index in `spans`, then \uE001.
// Private-use characters never appear in model output, so a placeholder can't clash with real text.
const HIDDEN_CODE_SPAN = /\uE000(\d+)\uE001/g;

// Applies `rewrite` to the text around inline code like `this`, so math shown inside code is never changed.
// The code is hidden rather than cut out, so it goes back in exactly the same place.
function outsideInlineCode(
  raw: string,
  rewrite: (text: string) => string,
): string {
  const spans: string[] = [];
  // Swaps each code span for a placeholder holding its index.
  // "Solve \(x^2\), not `\(x\)`, …"  becomes  "Solve \(x^2\), not \uE0000\uE001, …", with spans = ["`\(x\)`"]
  const hidden = raw.replace(CODE_SPAN, function (span: string) {
    return `\uE000${spans.push(span) - 1}\uE001`;
  });
  // Rewrites the math, then puts each code span back where its placeholder is.
  return rewrite(hidden).replace(
    HIDDEN_CODE_SPAN,
    function (_placeholder: string, index: string) {
      return spans[Number(index)]!;
    },
  );
}

// \( equation \) and \[ equation \] become $$equation$$, right where they were written:
// mid-sentence, in a list item or in a quote.
//   "Solve \(x^2\), not "  becomes  "Solve $$x^2$$, not "
//   ", or \[ z \] here"    becomes  ", or $$z$$ here"
//
// The pattern, /(?<!\\)\\\(([\s\S]*?)\\\)|(?<!\\)\\\[([\s\S]*?)\\\]/g, read piece by piece:
//   (?<!\\)      a "lookbehind": only match if the character before is NOT a backslash.
//                (?<! … ) means "not preceded by", and \\ is one literal backslash.
//                So an escaped \\( the author wrote, meaning a literal \(, is skipped.
//   \\\(         a literal \ then a literal (. In a regex \ and ( are special symbols,
//                so each one needs a \ in front of it to mean the actual character.
//   (            starts a "capture group": whatever matches inside is saved and passed
//                to the callback as `paren`.
//     [\s\S]     any single character. \s is any whitespace (including line breaks), \S is
//                anything that isn't whitespace, and [ ] means "one of these", so together
//                they cover every character. (A plain . would skip line breaks.)
//     *          repeat the thing before it zero or more times, so the equation can be empty.
//     ?          after * this makes it "lazy": take as few characters as possible, so it stops
//                at the FIRST \) instead of running on to the last one in the text.
//   )            ends the capture group.
//   \\\)         a literal \ then a literal ), closing the equation.
//   |            "or": match either the pattern on the left or the one on the right.
//   (?<!\\)\\\[([\s\S]*?)\\\]   the same again for \[ … \], saved as `bracket`.
//   g            a flag after the closing /: replace every match, not just the first.
// Only one side of the | matches each time, so the other group is undefined.
//
// The equation is then put on one line. A $$ that starts a line without closing on it opens
// a $$ block in remark-math, which swallows the rest of the text.
//   /\n[ \t>]*/g   a line break (\n), then any spaces, tabs or > after it (the indent or
//                  quote markers of the next line). [ \t>] is "one of: space, tab, >",
//                  and * means "any number of them". Each match becomes one space,
//                  which is what TeX reads a line break as anyway.
//   "> \[ a =\n> b \]"  becomes  "> $$a = b$$"
function toInlineMath(text: string): string {
  return text.replace(
    /(?<!\\)\\\(([\s\S]*?)\\\)|(?<!\\)\\\[([\s\S]*?)\\\]/g,
    function (match: string, paren?: string, bracket?: string) {
      const math = (paren ?? bracket ?? "").replace(/\n[ \t>]*/g, " ").trim();
      return math ? `$$${math}$$` : keepAsText(match);
    },
  );
}

// Empty delimiters like \( \) or \[ \] are not math, but turning them into $$$$ shows that
// literally. Doubling each backslash makes CommonMark show one, so the reader sees \( \)
// exactly as written.
// keepAsText("\( \)") returns "\\( \\)", which displays as \( \)
function keepAsText(match: string): string {
  return match.replace(/\\/g, "\\\\");
}

function toBlock(token: Token): string {
  // code: a fenced code block is returned unchanged.
  if (token.type === "code") return token.raw;
  // blockMath: extension has already matched a whole display equation, written with either $$…$$ or \[…\]
  if (token.type === "blockMath") {
    // An empty equation like \[ \] on its own line is shown as written, not as an empty block.
    if (!token.text) return keepAsText(token.raw);
    return `$$\n${token.text}\n$$\n`;
  }
  // Everything else: paragraphs, lists, quotes and headings go through toRemarkMath
  return toRemarkMath(token.raw);
}

export function splitMarkdownIntoBlocks(markdown: string): string[] {
  // 1. marked splits the message into top-level tokens (paragraph, list, code, blockMath...).
  //    The tokens are only used to find where each block starts and ends.
  // 2. toBlock turns each token back into markdown text, rewriting math to remark-math's $$.
  // 3. Markdown renders each string as its own block, where react-markdown parses it
  //    again (remark-math, then rehype-katex). Blocks whose text hasn't changed skip re-rendering.
  return mathMarked.lexer(markdown).map(toBlock);
}
