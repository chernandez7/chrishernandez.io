import { notFound } from "next/navigation";
import { PageInfo } from "../../../components/PageInfo";
import Article from "../../../components/writing/Article";
import { articlePage, pageMetadata } from "../../../lib/site";
import { getPublishedArticles } from "../../../lib/writing";

export const dynamicParams = false;
type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await getPublishedArticles()).map(({ slug }) => ({ slug }));
}

async function findPage(params: Props["params"]) {
  const { slug } = await params;
  const article = (await getPublishedArticles()).find((a) => a.slug === slug);
  if (!article) notFound();
  return articlePage(article);
}

export async function generateMetadata({ params }: Props) {
  return pageMetadata(await findPage(params));
}

export default async function ArticlePage({ params }: Props) {
  return (
    <>
      <PageInfo page={await findPage(params)} />
      <Article slug={(await params).slug} />
    </>
  );
}
