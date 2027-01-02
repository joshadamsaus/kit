import { authors, cms, collections } from "@/cms";
import { ContentListPage } from "@joshadamsaus/cms/presentation/content-list-page";
import Link from "next/link";

// Every collection on one page, with filters.
export default async function AllPage() {
  "use cache";
  return (
    <main>
      <ContentListPage
        label="Everything"
        intro="All of Acme's posts and docs."
        documents={await cms.list()}
        collections={collections}
        authors={authors}
        filters={[
          {
            param: "type",
            label: "Type",
            options: Object.entries(collections).map(([value, { label }]) => ({
              value,
              label,
            })),
            getValue: ({ collection }) => collection,
          },
          {
            param: "format",
            label: "Format",
            options: [
              { value: "md", label: "Markdown" },
              { value: "mdx", label: "MDX" },
            ],
            getValue: ({ extension }) => extension,
          },
        ]}
        linkComponent={Link}
      />
    </main>
  );
}
