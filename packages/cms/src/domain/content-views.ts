import {
  type ContentDocument,
  type ContentEntity,
  type ContentSummary,
  contentSummarySchema,
} from "../data/content-document";
import GithubSlugger from "github-slugger";
import { entityNames, href } from "./site-routes";

// Views (projections) of a content document: page metadata, display dates,
// reading time, table of contents and the plain markdown copy.

const WORDS_PER_MINUTE = 230;
const FENCE = /^\s*(```|~~~)/;
const HEADING = /^(#{1,6})\s+(.+?)\s*#*\s*$/;
// MDX import and export lines; not prose, and never rendered.
const MDX_ESM = /^(import|export)\s/;
// A line that opens an MDX component block: the tag sits alone on its line, and the
// lines below it, up to the matching close tag, are the component's content.
//   ^                 the start of the line
//   \s*               any spaces in front, e.g. a <Faq> indented inside <Faqs>
//   <                 the opening angle bracket
//   ([A-Z][\w.]*)     the tag name: a capital letter, then letters, digits, _ or .
//                     Components are capitalised; lowercase tags like <div> are plain HTML
//   (?:\s[^>]*)?      optionally a space and the attributes, anything up to the closing >
//   (?<!\/)           the character before > is not a /, so self-closing tags don't count
//   >                 the closing angle bracket
//   \s*$              nothing but spaces to the end of the line, so the tag is alone on it
// Matches:
//   <ReportPreview>
//   <Callout type="tip">
//     <Faq question="Is it certified?">
// Doesn't match:
//   <DownloadCta />      self-closing, so it has no content below it
//   <Faq>x</Faq>         opened and closed on one line, so there's text after the >
//   <Project Root>/      plain text in a .md file, with a / after the >
//   <div>                lowercase, so HTML rather than a component
// An attribute value holding a > (e.g. question="a > b") also stops the match, so that
// component's headings would be listed.
const COMPONENT_OPEN = /^\s*<([A-Z][\w.]*)(?:\s[^>]*)?(?<!\/)>\s*$/;
// A line that closes a component block, alone on its line.
//   ^\s*              the start of the line, then any spaces in front
//   <\/               < and the / that marks a close tag (escaped, as / ends a regex)
//   ([A-Z][\w.]*)     the capitalised tag name, as above
//   >\s*$             the closing >, then nothing but spaces to the end of the line
// Matches "</ReportPreview>" and "  </Faq>"; doesn't match "x</Faq>" (text before the tag).
const COMPONENT_CLOSE = /^\s*<\/([A-Z][\w.]*)>\s*$/;

export type TocItem = { id: string; text: string; depth: 2 | 3 };

// The body's lines outside code fences, so code is never read as headings or prose.
function proseLines(body: string): string[] {
  let inFence = false;
  return body.split("\n").filter((line) => {
    if (FENCE.test(line)) {
      inFence = !inFence;
      return false;
    }
    return !inFence;
  });
}

// For each line, whether it sits inside a component block (its tags included).
// Headings in a component, e.g. an example document in a preview box, aren't the page's own.
function inComponent(lines: string[]): boolean[] {
  let depth = 0;
  return lines.map((line) => {
    if (COMPONENT_OPEN.test(line)) depth++;
    const inside = depth > 0;
    // Math.max keeps a stray close tag from pushing the depth negative.
    if (COMPONENT_CLOSE.test(line)) depth = Math.max(0, depth - 1);
    return inside;
  });
}

// Heading text as it renders: inline markdown marks and links reduced to their text.
function plainText(markdown: string): string {
  return markdown
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/[`*_~]/g, "")
    .trim();
}

// Prose words only: code, JSX tags, imports and URLs don't count.
// Bodies stay on the server, out of client bundles.
export function toSummary(document: ContentDocument): ContentSummary {
  return contentSummarySchema.parse(document);
}

export function readingMinutes({
  body,
}: Pick<ContentDocument, "body">): number {
  const words = proseLines(body) // body lines outside code fences
    .filter((line) => !MDX_ESM.test(line)) // drop MDX import/export lines
    .join(" ") // one string of prose
    .replace(/<[^>]*>/g, " ") // strip JSX/HTML tags
    .replace(/\]\([^)]*\)/g, " ") // strip link URLs, keeping the link text
    .split(/\s+/) // split on whitespace into words
    .filter((word) => /[a-z0-9]/i.test(word)).length; // count only tokens with a letter or digit
  return Math.max(1, Math.round(words / WORDS_PER_MINUTE)); // minutes at 230 wpm, at least 1
}

// ## and ### headings, with the same ids rehype-slug gives them (both use github-slugger).
export function tableOfContents({
  body,
}: Pick<ContentDocument, "body">): TocItem[] {
  const slugger = new GithubSlugger();
  const lines = proseLines(body);
  const component = inComponent(lines);
  return lines.flatMap((line, index) => {
    const [, hashes, heading] = HEADING.exec(line) ?? [];
    if (!hashes || !heading) return [];
    const text = plainText(heading);
    // Slug every heading so ids stay in step with rehype-slug, but only list the page's own ## and ###,
    // not those inside a component, e.g. an example document in a preview box.
    const id = slugger.slug(text);
    const depth = hashes.length;
    if (component[index]) return [];
    return depth === 2 || depth === 3 ? [{ id, text, depth }] : [];
  });
}

// The .md copy served to agents and LLM crawlers, and the "Copy page" text:
// title, description, then the body exactly as written (.mdx included).
export function toPlainMarkdown(document: ContentDocument): string {
  const body = document.body.trim();
  // Imports and exports can sit above an .mdx file's own `# Title`.
  const first = body
    .split("\n")
    .find((line) => line.trim() !== "" && !MDX_ESM.test(line));
  if (first && /^#\s/.test(first)) return `${body}\n`;
  return `# ${document.meta.title}\n\n> ${document.meta.description}\n\n${body}\n`;
}

// "20 Nov 2026" from a frontmatter ISO date, the same on server and client.
export function formatDate(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-AU", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

function titleOf(title: string, entity: ContentEntity): string {
  return entity === "company"
    ? `${title} · Qyrotec`
    : `${title} · ${entityNames[entity]} · Qyrotec`;
}

// The subset of Next's Metadata that this file produces.
export type PageMetadata = {
  title?: string;
  description?: string;
  alternates?: {
    canonical: string;
    types?: Record<string, string>;
  };
  openGraph?: {
    siteName: string;
    url: string;
    title: string;
    description: string;
  } & (
    | { type: "website" }
    | { type: "article"; publishedTime: string; modifiedTime: string }
  );
};

// Title, description, canonical URL and Open Graph for any page. A page's
// openGraph replaces the root layout's, so it repeats the site-wide fields.
export function pageMetadata({
  title,
  description,
  path,
}: {
  title: string;
  description: string;
  path: string;
}): PageMetadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      siteName: "Qyrotec",
      url: path,
      title,
      description,
    },
  };
}

// Title, description, canonical URL and markdown alternate for a content entry page.
export function contentMetadata(
  document: ContentDocument | null,
): PageMetadata {
  if (!document) return {};

  const { meta } = document;
  const url = href.entry(document);

  return {
    title: titleOf(meta.title, document.entity),
    description: meta.description,
    alternates: {
      canonical: url,
      types: { "text/markdown": href.markdown(document) },
    },
    // Preview card when the URL is shared. `article` adds publish and update dates.
    openGraph: {
      type: "article",
      siteName: "Qyrotec",
      url,
      title: meta.title,
      description: meta.description,
      publishedTime: meta.createdAt,
      modifiedTime: meta.updatedAt,
    },
  };
}
