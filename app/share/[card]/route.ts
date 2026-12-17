import { renderShareImage } from "../../../lib/share-image";
import {
  articlePage,
  sectionPage,
  sections,
  type Section,
} from "../../../lib/site";
import { getPublishedArticles } from "../../../lib/writing";

export const dynamic = "force-static";
export const dynamicParams = false;

async function pages() {
  return [
    ...(Object.keys(sections) as Section[]).map(sectionPage),
    ...(await getPublishedArticles()).map(articlePage),
  ];
}

export async function generateStaticParams() {
  return (await pages()).map((page) => ({ card: `${page.card}.png` }));
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ card: string }> },
) {
  const { card } = await params;
  const page = (await pages()).find((p) => `${p.card}.png` === card);
  return page ? renderShareImage(page) : new Response(null, { status: 404 });
}
