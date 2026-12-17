import type { ArticleMeta } from "./types";

interface EditionEntry {
  readonly slug: string;
  readonly format?: "md" | "mdx";
  readonly cover?: { label: string; description: string };
}

// Only these files may be read. List order breaks ties in first publication date.
export const edition: readonly EditionEntry[] = [
  {
    slug: "nerv",
    cover: {
      label: "NERV console dial",
      description: "Signals from build, network, storage, and media traces meet a gently breathing Tree of Life dial.",
    },
  },
  {
    slug: "hermes",
    cover: {
      label: "Hermes mercurial dial",
      description: "A brass dial unites a celestial globe above with copper circuitry below. Signals on the traces marked “retrieval” stop short of the still sign of Mercury at the center, marked “Gnosis.”",
    },
  },
  {
    slug: "hello-world",
    cover: {
      label: "dot-matrix printer",
      description: "A dot-matrix print head lays down HELLO, WORLD! one column at a time on fanfold paper.",
    },
  },
  {
    slug: "map-clustering",
    cover: {
      label: "skate map",
      description: "Three numbered clusters expand into individual skate spots and regroup. Two isolated spots keep their own pins.",
    },
  },
  {
    slug: "map-clustering-revisited",
    cover: {
      label: "longitude chart",
      description: "A point moves continuously across the 180-degree meridian on a globe while its longitude wraps between the ends of a flat scale.",
    },
  },
];

const slugs = edition.map(({ slug }) => slug);
if (new Set(slugs).size !== slugs.length || slugs.some((slug) => !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug))) {
  throw new Error("Publication manifest contains a duplicate or invalid slug");
}

export function createCatalog<T extends { meta: ArticleMeta }>(read: (entry: EditionEntry) => Promise<T>) {
  return {
    async find(slug: string) {
      const entry = edition.find((item) => item.slug === slug);
      return entry ? read(entry) : undefined;
    },
    async list() {
      const records = await Promise.all(edition.map((entry) => read(entry)));
      return records.map(({ meta }) => meta).sort((a, b) => b.date.localeCompare(a.date));
    },
  };
}
