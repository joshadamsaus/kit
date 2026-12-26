import { memo, useMemo } from "react";
import ReactMarkdown, { Components, Options } from "react-markdown";
import rehypeKatex from "rehype-katex";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import { splitMarkdownIntoBlocks } from "./markdown-blocks";
import {
  createMarkdownComponents,
  type MarkdownComponentsOptions,
} from "./markdown-components";

// Module scope keeps the plugin references stable across renders.
// The website's MDX pipeline sets the same plugins in apps/web-qyrotec/next.config.ts.
const remarkPlugins: Options["remarkPlugins"] = [
  // support for github flavoured markdown ...
  // footnotes, strikethrough, tables, tasklists and URLs
  remarkGfm,
  // singleDollarTextMath is off so prices like "$5 and $10" are not parsed as math.
  [remarkMath, { singleDollarTextMath: false }],
];
// throwOnError: false renders invalid or half-streamed LaTeX as an error span instead of throwing.
const rehypePlugins: Options["rehypePlugins"] = [
  [rehypeKatex, { throwOnError: false, strict: "ignore" }],
];

interface MarkdownBlockProps extends MarkdownComponentsOptions {
  content: string;
}

// Renders one block from splitMarkdownIntoBlocks. Not exported: raw markdown must go
// through the split first, which converts \( \) and \[ \] into the $$ remark-math reads.
function MarkdownBlock({
  content,
  variant,
  styles,
  codeBlockTheme,
  onClickLink,
}: MarkdownBlockProps) {
  // react-markdown uses these functions as the React element type, so a new object each
  // render remounts every node instead of updating it, discarding CodeBlock's throttle
  // and the per-line memo below it on every streamed token.
  const components = useMemo<Components>(
    () =>
      createMarkdownComponents({
        variant,
        styles,
        codeBlockTheme,
        onClickLink,
      }),
    [variant, styles, codeBlockTheme, onClickLink],
  );

  return (
    <ReactMarkdown
      remarkPlugins={remarkPlugins}
      rehypePlugins={rehypePlugins}
      components={components}
    >
      {content}
    </ReactMarkdown>
  );
}

const MemoizedMarkdownBlock = memo(MarkdownBlock, (prev, next) => {
  if (prev.content !== next.content) return false;
  if (prev.variant !== next.variant) return false;
  if (prev.styles !== next.styles) return false;
  if (prev.codeBlockTheme !== next.codeBlockTheme) return false;
  if (prev.onClickLink !== next.onClickLink) return false;
  return true;
});

export interface MarkdownProps extends MarkdownBlockProps {
  // Prefix for the block keys, unique per message on the page.
  id: string;
}

// The one markdown renderer: streamed chat in the browser, and static pages on the server.
// Memoising each block is what keeps streaming cheap, and costs nothing for static content.
// onClickLink is a function, so server components can't pass it.
export const Markdown = memo(
  ({
    content,
    id,
    variant,
    styles,
    codeBlockTheme,
    onClickLink,
  }: MarkdownProps) => {
    const blocks = useMemo(() => splitMarkdownIntoBlocks(content), [content]);

    return blocks.map((block, index) => (
      <MemoizedMarkdownBlock
        content={block}
        key={`${id}-block_${index}`}
        variant={variant}
        styles={styles}
        codeBlockTheme={codeBlockTheme}
        onClickLink={onClickLink}
      />
    ));
  },
);
