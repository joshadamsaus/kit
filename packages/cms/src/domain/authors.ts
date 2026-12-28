import type { Author } from "../data/content-document";

// Ids referenced by the `authors` frontmatter field. Bylines show initials, so no
// photos are needed.
export const authors = {
  josh: {
    name: "Josh Adams",
    links: [
      { kind: "linkedin", url: "https://www.linkedin.com/in/joshadamsaus/" },
      { kind: "x", url: "https://x.com/joshadamsaus" },
    ],
  },
  other: { name: "My team member", links: [] },
} satisfies Record<string, Author>;

export function authorOf(id: string): Author {
  return authors[id as keyof typeof authors] ?? { name: id, links: [] };
}
