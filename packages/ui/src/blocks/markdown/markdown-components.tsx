// Styles the math rehype-katex renders; every renderer using this map has math enabled.
import "katex/dist/katex.min.css";
import { isValidElement } from "react";
import type { Components } from "react-markdown";
import { CodeBlockWithHeader } from "../../components/code-block";

// prose: the website and legal pages. chat: the desktop chat, compact to fit a message.
export type MarkdownVariant = "prose" | "chat";

type MarkdownElement =
  | "a"
  | "h1"
  | "h2"
  | "h3"
  | "p"
  | "strong"
  | "ul"
  | "ol"
  | "li"
  | "blockquote"
  | "hr"
  | "codeBlock"
  | "inlineCode"
  | "tableWrapper"
  | "thead"
  | "tbody"
  | "th"
  | "tr"
  | "td";

// Tailwind classes for each element.
export type MarkdownStyles = Record<MarkdownElement, string>;

// The only thing the variants change is styling; behaviour lives once, in createMarkdownComponents.
const markdownStyles = {
  chat: {
    a: "text-blue-500 hover:underline",
    h1: "font-bold my-2",
    h2: "font-semibold my-2",
    h3: "font-semibold my-2",
    p: "mt-2 mb-2 last:mb-0",
    strong: "font-semibold",
    ul: "list-disc pl-5 my-3",
    ol: "list-decimal pl-5 my-3",
    li: "my-3",
    blockquote: "my-3 border-l-4 border-gray-200 pl-4 dark:border-gray-700",
    hr: "my-4 border-gray-200 dark:border-gray-700",
    codeBlock: "",
    inlineCode:
      "bg-gray-200 dark:bg-[#343f4c] rounded-sm px-1 whitespace-pre-wrap wrap-break-word",
    tableWrapper:
      "my-4 overflow-hidden rounded-sm border border-gray-200 dark:border-gray-700",
    thead: "border-b",
    tbody: "divide-y divide-gray-200 dark:divide-gray-700",
    th: "px-4 py-3 font-medium bg-gray-100 dark:bg-[#343f4c]",
    tr: "even:bg-gray-50 dark:even:bg-[#343f4c]/50",
    td: "px-4 py-3",
  },
  prose: {
    a: "text-blue-500 hover:underline",
    h1: "text-3xl leading-[1.3] font-bold first:mt-0",
    h2: "mt-8 text-[1.25em] font-bold leading-[1.4]",
    h3: "mt-6 text-[1.125em] font-bold leading-[1.45]",
    p: "mt-6 leading-[1.75] first:mt-0",
    strong: "font-bold",
    ul: "mt-6 list-disc ps-6",
    ol: "mt-6 list-decimal ps-6",
    li: "mt-2 ps-1.5 leading-[1.75] [&>ol]:mt-2 [&>ul]:mt-2",
    blockquote: "mt-6 border-l-4 border-gray-200 ps-4 dark:border-gray-700",
    hr: "mt-8 border-0 border-t border-gray-200 dark:border-gray-700",
    codeBlock: "mt-6",
    inlineCode: "rounded-sm bg-muted px-1 wrap-break-word",
    tableWrapper: "mt-6 overflow-x-auto",
    thead: "border-b",
    tbody: "[&_tr:last-child]:border-0",
    th: "px-2 py-3 text-center align-middle font-bold",
    tr: "border-b hover:bg-muted/50 transition-colors",
    td: "px-2 py-3 align-middle",
  },
} satisfies Record<MarkdownVariant, MarkdownStyles>;

export interface MarkdownComponentsOptions {
  // Styling only; defaults to "prose".
  variant?: MarkdownVariant;
  // Replaces the variant's classes for the elements given, for an app's own look.
  // Define it outside the component, or every render remounts the markdown.
  styles?: Partial<MarkdownStyles>;
  // "dark" or "light"; each app passes its own resolved theme.
  codeBlockTheme?: string;
  // Replaces the browser's link navigation, e.g. the desktop app opens links in the system browser.
  onClickLink?: (url: string) => void;
}

// A fence compiles to <pre><code className="language-ts">…</code></pre>, in both react-markdown
// and MDX; this reads the code and language back out for the highlighted block.
function codeOfPre(children: React.ReactNode): {
  code: string;
  language?: string;
} {
  if (!isValidElement<{ className?: string; children?: unknown }>(children)) {
    return { code: "" };
  }
  const { className, children: code } = children.props;
  return {
    // `children` is undefined while a fence (```bash...```) is still streaming.
    // String(undefined) is the string literal "undefined" — never coerce that.
    code: String(code ?? "").replace(/\n$/, ""),
    language: /language-(\S+)/.exec(className ?? "")?.[1],
  };
}

function BreakWords({ children }: { children: React.ReactNode }) {
  return (
    <span className="whitespace-pre-wrap wrap-break-word">{children}</span>
  );
}

// The element map shared by every markdown renderer: the Markdown block (chat, legal pages)
// and the website's MDX content (spread into mdx-components.tsx).
export function createMarkdownComponents({
  variant = "prose",
  styles: customStyles,
  codeBlockTheme,
  onClickLink,
}: MarkdownComponentsOptions = {}): Components {
  const styles: MarkdownStyles = {
    ...markdownStyles[variant],
    ...customStyles,
  };

  return {
    h1: ({ node: _node, children, ...props }) => {
      return (
        <h1 className={styles.h1} {...props}>
          <BreakWords>{children}</BreakWords>
        </h1>
      );
    },
    h2: ({ node, children, ...props }) => {
      // The automatic 'footnotes' header added by the remark gfm plugin
      // causes the socket chat layout to break and duplicate scrollbars
      // in the y-axis to appear
      // Check if the h2's text is "Footnotes"
      const isFootnotesHeading = children?.toString() === "Footnotes";

      // Check if the node was generated by a plugin.
      // User-written markdown nodes have a `position` object,
      // whereas plugin-generated ones do not.
      // MDX passes no `node`, so its headings are never hidden.
      const isGeneratedNode = node !== undefined && !node.position;

      // Only hide the heading if it's named "Footnotes" AND it was
      // generated by the plugin.
      if (isFootnotesHeading && isGeneratedNode) {
        return null;
      }

      return (
        <h2 className={styles.h2} {...props}>
          <BreakWords>{children}</BreakWords>
        </h2>
      );
    },
    h3: ({ node: _node, children, ...props }) => {
      return (
        <h3 className={styles.h3} {...props}>
          <BreakWords>{children}</BreakWords>
        </h3>
      );
    },
    p: ({ node: _node, children, ...props }) => {
      return (
        <p className={styles.p} {...props}>
          <BreakWords>{children}</BreakWords>
        </p>
      );
    },
    strong: ({ node: _node, children, ...props }) => {
      return (
        <strong className={styles.strong} {...props}>
          <BreakWords>{children}</BreakWords>
        </strong>
      );
    },
    em: ({ node: _node, children, ...props }) => {
      return <em {...props}>{children}</em>;
    },
    ul: ({ node: _node, children, ...props }) => {
      return (
        <ul className={styles.ul} {...props}>
          {children}
        </ul>
      );
    },
    ol: ({ node: _node, children, ...props }) => {
      return (
        <ol className={styles.ol} {...props}>
          {children}
        </ol>
      );
    },
    li: ({ node: _node, children, ...props }) => {
      return (
        <li className={styles.li} {...props}>
          {children}
        </li>
      );
    },
    a: ({ node: _node, children, href, ...props }) => {
      const isExternal =
        href?.startsWith("http:") || href?.startsWith("https:");

      return (
        <a
          className={styles.a}
          {...(isExternal
            ? { target: "_blank", rel: "noopener noreferrer" }
            : {})}
          href={href}
          onClick={
            onClickLink
              ? (event) => {
                  event.preventDefault();
                  onClickLink(href ?? "");
                }
              : undefined
          }
          {...props}
        >
          <BreakWords>{children}</BreakWords>
        </a>
      );
    },
    blockquote: ({ node: _node, children, ...props }) => {
      return (
        <blockquote className={styles.blockquote} {...props}>
          {children}
        </blockquote>
      );
    },
    hr: ({ node: _node, ...props }) => {
      return <hr className={styles.hr} {...props} />;
    },
    // CodeBlockWithHeader takes code and language props, so the fence's <pre><code> is read back out.
    pre: ({ node: _node, children }) => {
      const { code, language } = codeOfPre(children);
      return (
        <CodeBlockWithHeader
          className={styles.codeBlock}
          code={code}
          language={language ?? "text"}
          theme={codeBlockTheme}
        />
      );
    },
    // Only inline code reaches here; fenced code is rendered by `pre` above.
    code: ({ node: _node, children, ...props }) => {
      return (
        <code className={styles.inlineCode} {...props}>
          {children}
        </code>
      );
    },
    table: ({ node: _node, children, ...props }) => {
      return (
        <div className={styles.tableWrapper}>
          <table className="w-full text-left" {...props}>
            {children}
          </table>
        </div>
      );
    },
    thead: ({ node: _node, children, ...props }) => {
      return (
        <thead className={styles.thead} {...props}>
          {children}
        </thead>
      );
    },
    tbody: ({ node: _node, children, ...props }) => {
      return (
        <tbody className={styles.tbody} {...props}>
          {children}
        </tbody>
      );
    },
    th: ({ node: _node, children, ...props }) => {
      return (
        <th className={styles.th} {...props}>
          {children}
        </th>
      );
    },
    tr: ({ node: _node, children, ...props }) => {
      return (
        <tr className={styles.tr} {...props}>
          {children}
        </tr>
      );
    },
    td: ({ node: _node, children, ...props }) => {
      return (
        <td className={styles.td} {...props}>
          <BreakWords>{children}</BreakWords>
        </td>
      );
    },
    // img: ({ node, src, alt, ...props }) => {
    //   // The 'src' and 'alt' props are automatically passed by react-markdown
    //   const [hasError, setHasError] = useState(false)

    //   if (!src || hasError) {
    //     // Render a placeholder if the image fails to load or src is missing
    //     return (
    //       <span className="my-2 flex items-center justify-center p-4 bg-gray-100 dark:bg-gray-800 rounded-md border border-dashed">
    //         <span className="text-sm text-gray-500">
    //           Could not load image: {alt || 'Untitled'}
    //         </span>
    //       </span>
    //     )
    //   }

    //   return (
    //     <img
    //       src={src}
    //       alt={alt}
    //       className="my-2 max-w-full h-auto rounded-md border"
    //       onError={(e) => {
    //         console.log(e)
    //         setHasError(true)
    //       }}
    //     />
    //   )
    // }
  };
}
