import {
  authors,
  cms,
  collectionMetadata,
  collections,
  contentMetadata,
  getEntry,
  isCollection,
} from "@/cms";
import { ContentEntryPage } from "@joshadamsaus/cms/presentation/content-entry-page";
import { ContentFeed } from "@joshadamsaus/cms/presentation/content-feed";
import { ContentListPage } from "@joshadamsaus/cms/presentation/content-list-page";
import { ContentRowList } from "@joshadamsaus/cms/presentation/content-row-list";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

// Everything on the page depends on the path, so there's no shared part to show before it loads.
export const instant = false;

export async function generateMetadata({
  params,
}: PageProps<"/[...path]">): Promise<Metadata> {
  const { path } = await params;
  const name = path.join("/");
  return isCollection(name)
    ? collectionMetadata(name)
    : contentMetadata(await getEntry(path));
}

// One route for every collection. A real site has a folder for each, e.g. app/blog.
export default async function ContentPage({ params }: PageProps<"/[...path]">) {
  const { path } = await params;
  const name = path.join("/");

  if (name === "products/rocket/docs") {
    return (
      <main>
        <ContentListPage {...collections[name]} width="narrow">
          <ContentRowList documents={await cms.listByCollection(name)} />
        </ContentListPage>
      </main>
    );
  }

  if (isCollection(name)) {
    return (
      <main>
        <ContentListPage {...collections[name]}>
          <ContentFeed
            documents={await cms.listByCollection(name)}
            collections={collections}
            authors={authors}
          />
        </ContentListPage>
      </main>
    );
  }

  const document = await getEntry(path);
  if (!document || !isCollection(document.collection)) notFound();

  const { collection, slug, extension } = document;
  const { default: Body } =
    extension === "mdx"
      ? await import(`../../content/${collection}/${slug}.mdx`)
      : await import(`../../content/${collection}/${slug}.md`);

  return (
    <main>
      <ContentEntryPage
        document={document}
        body={<Body />}
        documents={await cms.list()}
        collections={collections}
        authors={authors}
      />
    </main>
  );
}
