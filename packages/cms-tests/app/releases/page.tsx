import { cms } from "@/cms";
import { ChangelogList } from "@joshadamsaus/cms/presentation/changelog-list";
import { ContentListPage } from "@joshadamsaus/cms/presentation/content-list-page";

// The blog's posts as a changelog.
export default async function ReleasesPage() {
  "use cache";
  return (
    <main>
      <ContentListPage
        label="Releases"
        intro="What's new at Acme."
        width="narrow"
      >
        <ChangelogList documents={await cms.listByCollection("blog")} />
      </ContentListPage>
    </main>
  );
}
