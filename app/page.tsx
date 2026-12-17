import FieldHome from "../components/FieldHome";
import LegacyFragments from "../components/LegacyFragments";
import { PageInfo } from "../components/PageInfo";
import { pageMetadata, sectionPage } from "../lib/site";
import { getPublishedArticles } from "../lib/writing";

const page = sectionPage("home");
export const metadata = pageMetadata(page);

export default async function HomePage() {
  const articles = await getPublishedArticles();
  const latest = articles[0];
  if (!latest)
    throw new Error(
      "The home page needs a published article for Latest writing.",
    );
  return (
    <>
      <PageInfo page={page} />
      <FieldHome
        latest={{ title: latest.title, href: `/writing/${latest.slug}/` }}
      />
      <LegacyFragments articles={articles.map((a) => a.slug)} />
    </>
  );
}
