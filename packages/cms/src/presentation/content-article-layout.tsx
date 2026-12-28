import type { Author, ContentDocument } from "../data/content-document";
import { AvatarGroup } from "@joshadamsaus/ui/components/avatar-group";
import { Spacer } from "@joshadamsaus/ui/components/spacer";
import { SubTitleText, TitleText } from "@joshadamsaus/ui/components/text";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@joshadamsaus/ui/components/ui/breadcrumb";
import { Globe } from "lucide-react";
import { FaGithub, FaLinkedin, FaXTwitter } from "react-icons/fa6";
import {
  formatDate,
  readingMinutes,
  tableOfContents,
  toPlainMarkdown,
} from "../domain/content-views";
import { href, kindIndexes, pages } from "../domain/site-routes";
import { CopyMenu } from "./copy-menu";
import { authorOf } from "../domain/authors";
import {
  Fragment,
  type ComponentPropsWithoutRef,
  type ElementType,
  type ReactNode,
} from "react";

const linkIcons = {
  x: FaXTwitter,
  linkedin: FaLinkedin,
  github: FaGithub,
  website: Globe,
} as const satisfies Record<Author["links"][number]["kind"], unknown>;

function eyebrowOf(document: ContentDocument): string | undefined {
  switch (document.kind) {
    case "changelog":
      return `Version ${document.meta.version}`;
    case "use-cases":
      return "Use case";
    case "coming-soon":
      return "Coming soon";
    default:
      return undefined;
  }
}

function AuthorLinks({ author }: { author: Author }) {
  return (
    <span className="inline-flex items-center gap-1.5 pl-2 align-middle">
      {author.links.map(({ kind, url }) => {
        const Icon = linkIcons[kind];
        return (
          <a
            key={url}
            href={url}
            target="_blank"
            rel="noreferrer"
            aria-label={`${author.name} on ${kind}`}
            className="text-muted-foreground transition-colors hover:text-foreground"
          >
            <Icon className="size-3.5" />
          </a>
        );
      })}
    </span>
  );
}

type LinkComponent = ElementType<
  ComponentPropsWithoutRef<"a"> & { href: string }
>;

// Every entry page: breadcrumb, title, authors, the body, and a sticky sidebar
// with dates, reading time, the copy menu and the table of contents.
export function ContentArticleLayout({
  document,
  body,
  displayHeader = true,
  breadcrumbs,
  actions,
  linkComponent: Link = "a",
}: {
  document: ContentDocument;
  body: ReactNode;
  displayHeader?: boolean;
  // Links before the page's title. Defaults to Home, then the index page of the document's kind.
  breadcrumbs?: { label: string; href: string }[];
  // Extra buttons above the copy menu, e.g. a PDF download.
  actions?: ReactNode;
  linkComponent?: LinkComponent;
}) {
  const { meta } = document;
  const crumbs = breadcrumbs ?? [
    { label: "Home", href: pages.home },
    {
      label: kindIndexes[document.kind].label,
      href: href.index(document.entity, document.kind),
    },
    { label: meta.title, href: "" },
  ];
  const authors = meta.authors.map(authorOf);
  const toc = tableOfContents(document);
  const eyebrow = eyebrowOf(document);

  return (
    <div className="mx-auto w-full max-w-6xl px-8 py-12">
      {crumbs && crumbs.length !== 0 && (
        <Breadcrumb>
          <BreadcrumbList>
            {crumbs.map((parent, idx) => {
              if (idx === crumbs.length - 1) {
                return (
                  <BreadcrumbItem>
                    <BreadcrumbPage>{meta.title}</BreadcrumbPage>
                  </BreadcrumbItem>
                );
              }
              return (
                <Fragment key={parent.href}>
                  <BreadcrumbItem>
                    <BreadcrumbLink asChild>
                      <Link href={parent.href}>{parent.label}</Link>
                    </BreadcrumbLink>
                  </BreadcrumbItem>
                  <BreadcrumbSeparator />
                </Fragment>
              );
            })}
          </BreadcrumbList>
        </Breadcrumb>
      )}

      {displayHeader && (
        <header className="max-w-3xl pt-6">
          {eyebrow && <p className="pb-2 text-sm text-[#00a3ff]">{eyebrow}</p>}
          <TitleText>{meta.title}</TitleText>
          <Spacer size={12} />
          <SubTitleText>{meta.description}</SubTitleText>
          <div className="flex items-center gap-3 py-6 text-sm">
            <AvatarGroup
              people={authors}
              className="*:data-[slot=avatar]:size-8"
            />
            <div className="flex flex-col">
              {authors.map((author) => (
                <span key={author.name}>
                  <span className="font-medium">{author.name}</span>
                  <AuthorLinks author={author} />
                </span>
              ))}
            </div>
          </div>
        </header>
      )}

      <div className="flex flex-col gap-6 lg:flex-row">
        <article className="min-w-0 max-w-3xl lg:flex-1">{body}</article>
        <aside className="order-first lg:order-none lg:ml-auto lg:w-60 lg:shrink-0">
          <div className="flex flex-col gap-6 text-sm lg:sticky lg:top-12">
            <dl className="flex flex-row gap-6 lg:gap-3 lg:flex-col">
              <div>
                <dt className="text-muted-foreground">
                  {document.kind === "changelog" ? "Released" : "Published"}
                </dt>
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
                markdownUrl={href.markdown(document)}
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
      </div>
    </div>
  );
}
