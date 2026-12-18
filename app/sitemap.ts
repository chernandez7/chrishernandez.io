import type { MetadataRoute } from "next";
import {
  articlePage,
  origin,
  sectionPage,
  sections,
  type Section,
} from "../lib/site";
import { getPublishedArticles } from "../lib/writing";

export const dynamic = "force-static";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = [
    ...(Object.keys(sections) as Section[]).map(sectionPage),
    ...(await getPublishedArticles()).map(articlePage),
  ];
  return pages.map((page) => ({
    url: origin + page.path,
    lastModified: page.article?.updated ?? page.article?.date,
    images: [`${origin}/share/${page.card}.png`],
  }));
}
