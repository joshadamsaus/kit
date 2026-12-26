"use client";

import { cn } from "@joshadamsaus/ui/lib/utils";
import {
  Highlight,
  LineInputProps,
  LineOutputProps,
  themes,
  Token,
  TokenInputProps,
  TokenOutputProps,
} from "prism-react-renderer";
import { memo } from "react";
import { useThrottled } from "../hooks/use-throttled";
import { CopyButton } from "./copy-button";

interface CodeLayoutProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

export function CodeLayout({ children, className, ...props }: CodeLayoutProps) {
  return (
    <div
      className={cn(
        "rounded-sm border overflow-hidden border-gray-300 dark:border-gray-700",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

interface CodeHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
  code: string;
  language?: string;
}

export function CodeHeader({
  code,
  language,
  className,
  ...props
}: CodeHeaderProps) {
  return (
    <div
      className={cn(
        "border-b px-2 py-0.5 flex justify-between items-center text-sm border-gray-300 dark:border-gray-700 bg-gray-200 dark:bg-[#343f4c]",
        className,
      )}
      {...props}
    >
      <span className="px-1 font-sans font-medium text-gray-700 dark:text-gray-300">
        {language}
      </span>
      <CopyButton str={code} />
    </div>
  );
}

interface CodeLineProps {
  line: Token[];
  getLineProps: (input: LineInputProps) => LineOutputProps;
  getTokenProps: (input: TokenInputProps) => TokenOutputProps;
  index: number;
  isLast: boolean;
  theme?: string;
}

function CodeLine({ line, getLineProps, getTokenProps, index }: CodeLineProps) {
  const { key, ...lineProps } = getLineProps({ line, key: index });

  return (
    <div key={index} {...lineProps}>
      {line.map((token, key) => {
        const { key: tokenKey, ...tokenProps } = getTokenProps({ token, key });
        return <span key={key} {...tokenProps} />;
      })}
    </div>
  );
}

// prism highlighting token comparision - not llm tokens
// plain text is usually one token per line
function tokensEqual(a: Token[], b: Token[]): boolean {
  // Same array reference → nothing changed, treat as equal.
  if (a === b) return true;
  // Different number of highlight spans → lines cannot be equal.
  if (a.length !== b.length) return false;
  // Compare each Prism token on this line, in order.
  for (let i = 0; i < a.length; i++) {
    const prevToken = a[i];
    const nextToken = b[i];
    // Type check guard to enable array access, e.g. prevToken.content.
    if (!prevToken || !nextToken) return false;
    // Highlight text differs (e.g. "undefined" vs the real git error).
    if (prevToken.content !== nextToken.content) return false;
    // Token role differs (keyword vs plain, etc.).
    // Prism token looks like:
    // { content: "return", types: ["keyword", "important"] }
    if (prevToken.types.length !== nextToken.types.length) return false;
    for (let j = 0; j < prevToken.types.length; j++) {
      // Same span, different syntax type → not equal.
      if (prevToken.types[j] !== nextToken.types[j]) return false;
    }
  }
  // Length, content, and types all matched.
  return true;
}

/**
 * Render cases
 * case 1 - streaming
 * case 2 - position change
 * case 3 - parameter changes
 * case 4 - data / content changes
 */
const MemoizedCodeLine = memo(CodeLine, (prev, next) => {
  // always re-render if theme changes
  if (prev.theme !== next.theme) {
    return false;
  }

  // only render last line or last line state change
  if (!next.isLast && !prev.isLast) return true;

  return tokensEqual(prev.line, next.line);
});

interface CodeBlockProps {
  code: string;
  language?: string;
  theme?: string;
}

function ExpensiveCodeBlock({ code, language, theme }: CodeBlockProps) {
  const prismLanguage = language || "text";
  const prismTheme = theme == "dark" ? themes.oneDark : themes.oneLight;
  const bg = theme == "dark" ? "0.15" : "0.025";
  const backgroundColor = `rgba(0, 0, 0, ${bg})`;

  return (
    <Highlight theme={prismTheme} code={code ?? ""} language={prismLanguage}>
      {({ className, style, tokens, getLineProps, getTokenProps }) => {
        return (
          <pre
            className={`${className} m-0 px-2 py-2 whitespace-pre-wrap wrap-anywhere text-sm font-sans`}
            style={{
              ...style,
              backgroundColor: backgroundColor,
            }}
          >
            {tokens.map((line, i) => (
              <MemoizedCodeLine
                key={`line-${i}`}
                index={i}
                line={line}
                isLast={i === tokens.length - 1}
                getLineProps={getLineProps}
                getTokenProps={getTokenProps}
                theme={theme}
              />
            ))}
          </pre>
        );
      }}
    </Highlight>
  );
}

const MemoizedExpensiveCodeBlock = memo(ExpensiveCodeBlock);

export function CodeBlock({ code, language, theme }: CodeBlockProps) {
  const throttled = useThrottled(code, 33);

  return (
    <MemoizedExpensiveCodeBlock
      code={throttled}
      language={language}
      theme={theme}
    />
  );
}

export interface CodeBlockWithHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
  code: string;
  language?: string;
  // "dark" or "light"; each app passes its own resolved theme.
  theme?: string;
}

// A highlighted code block with its language and a copy button, as shown in the
// desktop chat and in website content.
export function CodeBlockWithHeader({
  code,
  language,
  theme,
  ...props
}: CodeBlockWithHeaderProps) {
  return (
    <CodeLayout data-slot="code-block-with-header" {...props}>
      <CodeHeader code={code} language={language} />
      <CodeBlock code={code} language={language} theme={theme} />
    </CodeLayout>
  );
}
