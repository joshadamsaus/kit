import type { ReactNode } from "react";
import type { ContentDocument } from "../data/content-document";
import { ContentArticleSidebar } from "./content-article-sidebar";

// An article with a sticky sidebar. Used by every entry page, and by pages with their own
// header, e.g. a resume.
export function ContentArticleLayout({
  document,
  header,
  body,
  markdownUrl,
  publishedLabel,
  actions,
}: {
  document: ContentDocument;
  // Above the article, e.g. ContentArticleHeader.
  header?: ReactNode;
  body: ReactNode;
  // The page's plain markdown copy, for the copy menu.
  markdownUrl: string;
  // The name of the first date, e.g. "Released" for a changelog.
  publishedLabel?: string;
  // Extra buttons above the copy menu, e.g. a PDF download.
  actions?: ReactNode;
}) {
  return (
    <div className="mx-auto w-full max-w-6xl px-8 py-12">
      {header}
      <div className="flex flex-col gap-6 lg:flex-row">
        <article className="min-w-0 max-w-3xl lg:flex-1">{body}</article>
        <ContentArticleSidebar
          document={document}
          markdownUrl={markdownUrl}
          publishedLabel={publishedLabel}
          actions={actions}
        />
      </div>
    </div>
  );
}
