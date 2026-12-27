import type { MDXContent } from "mdx/types";
import type { ContentDocument } from "@joshadamsaus/types";
import { dirOf } from "../domain/content.repository";

// The page header already renders the title as the page's only h1, so a body
// that opens with its own `# Title` doesn't show it twice.
// const bodyComponents = { h1: () => null };

// Renders an entry's .md/.mdx body. The import path must keep the literal
// relative `../../content/` prefix and file extension so the bundler can find
// and compile all content files at build time; a fully dynamic path can't be
// resolved. The `@/` alias can't be used: Turbopack's alias lookup rejects
// paths with more than one dynamic part.
export async function ContentBody({ document }: { document: ContentDocument }) {
  const base = `${dirOf(document)}/${document.slug}`;
  const { default: Body }: { default: MDXContent } =
    document.extension === "mdx"
      ? await import(`../../content/${base}.mdx`)
      : await import(`../../content/${base}.md`);
  // components={bodyComponents}
  return <Body />;
}
