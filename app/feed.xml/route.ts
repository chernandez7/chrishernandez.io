import { origin, author, articlePage, sections } from "../../lib/site";
import { getPublishedArticles } from "../../lib/writing";
import { escapeXml } from "../../lib/xml";

export const dynamic = "force-static";

export async function GET() {
  const articles = await getPublishedArticles();
  const items = articles.map((meta) => {
    const url = escapeXml(origin + articlePage(meta).path);
    return `<item><title>${escapeXml(meta.title)}</title><link>${url}</link><guid>${url}</guid><description>${escapeXml(meta.description)}</description><pubDate>${new Date(meta.date).toUTCString()}</pubDate><category>${escapeXml(meta.category)}</category></item>`;
  });
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel>
<title>${author} — Writing</title><link>${origin}/writing/</link><description>${escapeXml(sections.writing[1])}</description><atom:link href="${origin}/feed.xml" rel="self" type="application/rss+xml"/>${items.join("")}</channel></rss>`,
    { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } },
  );
}
