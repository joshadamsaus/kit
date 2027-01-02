import type { ReactNode } from "react";
import type { ContentDocument } from "../data/content-document";
import {
  formatDate,
  readingMinutes,
  tableOfContents,
  toPlainMarkdown,
} from "../domain/content-views";
import { CopyMenu } from "./copy-menu";

// The dates, reading time, copy menu and table of contents beside an article.
export function ContentArticleSidebar({
  document,
  markdownUrl,
  publishedLabel = "Published",
  actions,
}: {
  document: ContentDocument;
  // The page's plain markdown copy, for the copy menu.
  markdownUrl: string;
  // The name of the first date, e.g. "Released" for a changelog.
  publishedLabel?: string;
  // Extra buttons above the copy menu, e.g. a PDF download.
  actions?: ReactNode;
}) {
  const { meta } = document;
  const toc = tableOfContents(document);

  return (
    <aside className="order-first lg:order-0 lg:ml-auto lg:w-60 lg:shrink-0">
      <div className="flex flex-col gap-6 text-sm lg:sticky lg:top-12">
        <dl className="flex flex-row gap-6 lg:gap-3 lg:flex-col">
          <div>
            <dt className="text-muted-foreground">{publishedLabel}</dt>
            <dd>
              <time dateTime={meta.createdAt}>
                {formatDate(meta.createdAt)}
              </time>
            </dd>
          </div>
          {meta.updatedAt !== meta.createdAt && (
            <div>
              <dt className="text-muted-foreground">Updated</dt>
              <dd>
                <time dateTime={meta.updatedAt}>
                  {formatDate(meta.updatedAt)}
                </time>
              </dd>
            </div>
          )}
          <div>
            <dt className="text-muted-foreground">Reading time</dt>
            <dd>{readingMinutes(document)} min read</dd>
          </div>
        </dl>
        <div className="flex flex-wrap lg:flex-col items-start gap-6 lg:gap-3">
          {actions}
          <CopyMenu
            markdown={toPlainMarkdown(document)}
            markdownUrl={markdownUrl}
            fileName={`${document.slug}.md`}
          />
        </div>
        {toc.length > 0 && (
          <nav aria-label="On this page" className="hidden lg:block">
            <p className="pb-2 font-medium">On this page</p>
            <ul className="flex max-h-[60vh] flex-col gap-1.5 overflow-y-auto border-l">
              {toc.map((item) => (
                <li
                  key={item.id}
                  className={item.depth === 3 ? "pl-6" : "pl-3"}
                >
                  <a
                    href={`#${item.id}`}
                    className="text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {item.text}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </div>
    </aside>
  );
}
