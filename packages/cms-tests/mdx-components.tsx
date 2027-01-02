import { createMarkdownComponents } from "@joshadamsaus/ui/blocks/markdown/markdown-components";
import { Mermaid } from "@joshadamsaus/ui/components/mermaid";
import type { MDXComponents } from "mdx/types";
import type { ReactNode } from "react";

// A site's own component, for .mdx entries to embed.
function Callout({ children }: { children: ReactNode }) {
  return <div role="note">{children}</div>;
}

const components = {
  ...(createMarkdownComponents({
    codeBlockTheme: "dark",
    codeBlocks: { mermaid: Mermaid },
  }) as MDXComponents),
  Callout,
} satisfies MDXComponents;

// Required by @next/mdx
export function useMDXComponents(): MDXComponents {
  return components;
}
