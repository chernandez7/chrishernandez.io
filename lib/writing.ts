import "server-only";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { cache } from "react";
import { compileBody } from "./writing/body";
import { createCatalog } from "./writing/edition";
import { parseManuscript } from "./writing/manuscript";
import { searchTerms } from "./writing/search";
import type { ArticleMeta, SearchEntry } from "./writing/types";

export type { ArticleMeta } from "./writing/types";

const catalog = createCatalog(cache(async ({ slug, format = "md" }) => {
  const file = join(process.cwd(), "content", "writing", `${slug}.${format}`);
  return parseManuscript(slug, await readFile(file, "utf8"), format);
}));

export const getPublishedArticles: () => Promise<readonly ArticleMeta[]> = cache(catalog.list);

export const getArticle = cache(async (slug: string) => {
  const manuscript = await catalog.find(slug);
  if (!manuscript) return undefined;
  const { meta, tree } = manuscript;
  return { meta, ...compileBody(tree, slug, meta.minutes) };
});

// Only the writing index needs this unordered vocabulary, never Markdown or an article tree.
export const getWritingSearchIndex = cache(async (): Promise<readonly SearchEntry[]> =>
  Promise.all((await getPublishedArticles()).map(async (meta) => ({
    meta,
    terms: searchTerms((await catalog.find(meta.slug))!.textContent).sort(),
  }))),
);
