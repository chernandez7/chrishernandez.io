import type { Metadata } from "next";
import type { ArticleMeta } from "./writing";

export const author = "Christopher Hernandez";

export function canonicalOrigin(value = "https://skate.dev"): string {
  const url = new URL(value);
  if (
    url.protocol !== "https:" ||
    url.username ||
    url.password ||
    url.search ||
    url.hash ||
    url.pathname !== "/"
  ) {
    throw new Error(
      "SITE_ORIGIN must be an HTTPS origin without credentials, path, query, or fragment.",
    );
  }
  return url.origin;
}

export const origin = canonicalOrigin(process.env.SITE_ORIGIN);
export const sections = {
  home: [
    "The returning field",
    "Christopher Hernandez is a software engineer in West Michigan. Explore his engineering work, writing, generative art, and lodge projects.",
  ],
  about: [
    "About me",
    "Christopher Hernandez on engineering in West Michigan, recording metal, photography, and a growing interest in Grand Haven’s history.",
  ],
  work: [
    "Work and education",
    "Engineering work at Tempus AI, Liquid Studios, Alluxo, and Own It, followed by studies at Loyola University Chicago.",
  ],
  writing: [
    "Writing & talks",
    "Essays, engineering field notes, and talks by Christopher Hernandez, from personal software and homelabs to history and philosophy.",
  ],
  lodge: [
    "Lodge work",
    "Christopher Hernandez on degree work at Grand Haven Lodge No. 139, building MILodges.com and GHMasons.com, and the Masonic presentations he can bring to a lodge.",
  ],
  contact: [
    "Elsewhere",
    "Reach Christopher Hernandez for an engineering conversation or a speaking invitation, and find his public code and videos.",
  ],
} as const;
export type Section = keyof typeof sections;
export type Page = {
  path: string;
  title: string;
  description: string;
  card: string;
  type: "ProfilePage" | "ContactPage" | "CollectionPage" | "BlogPosting";
  article?: ArticleMeta;
};

export function sectionPage(key: Section): Page {
  const [title, description] = sections[key];
  return {
    path: key === "home" ? "/" : `/${key}/`,
    title,
    description,
    card: key,
    type:
      key === "home" || key === "about"
        ? "ProfilePage"
        : key === "contact"
          ? "ContactPage"
          : "CollectionPage",
  };
}

export function articlePage(article: ArticleMeta): Page {
  return {
    path: `/writing/${article.slug}/`,
    title: article.title,
    description: article.description,
    card: `article-${article.slug}`,
    type: "BlogPosting",
    article,
  };
}

export function pageMetadata(page: Page): Metadata {
  const url = origin + page.path;
  const image = {
    url: `${origin}/share/${page.card}.png`,
    width: 1200,
    height: 630,
    alt: `${page.title} — ${author}`,
  };
  const title = `${page.title} — ${author}`;
  return {
    title: { absolute: title },
    description: page.description,
    authors: [{ name: author, url: `${origin}/about/` }],
    alternates: {
      canonical: url,
      types: { "application/rss+xml": `${origin}/feed.xml` },
    },
    openGraph: {
      ...(page.article
        ? {
            type: "article",
            publishedTime: page.article.date,
            modifiedTime: page.article.updated ?? page.article.date,
            authors: [`${origin}/about/`],
            section: page.article.category,
            tags: [...page.article.tags],
          }
        : { type: "website" }),
      title,
      description: page.description,
      url,
      siteName: author,
      locale: "en_US",
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: page.description,
      images: [image],
    },
  };
}

export function pageGraph(page: Page) {
  const url = origin + page.path;
  const person = { "@id": `${origin}/#person` },
    site = { "@id": `${origin}/#website` };
  const image = `${origin}/share/${page.card}.png`;
  const crumbs = [
    { name: "Home", item: `${origin}/` },
    ...(page.article
      ? [{ name: sections.writing[0], item: `${origin}/writing/` }]
      : []),
    ...(page.path !== "/" ? [{ name: page.title, item: url }] : []),
  ];
  const breadcrumb = crumbs.length > 1 ? {
    "@type": "BreadcrumbList",
    "@id": url + "#breadcrumb",
    itemListElement: crumbs.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      ...c,
    })),
  } : undefined;
  const web = {
    "@type": page.article ? "WebPage" : page.type,
    "@id": url + "#page",
    url,
    name: page.title,
    description: page.description,
    inLanguage: "en-US",
    isPartOf: site,
    primaryImageOfPage: { "@id": url + "#image" },
    ...(breadcrumb && { breadcrumb: { "@id": breadcrumb["@id"] } }),
    ...(page.article
      ? { mainEntity: { "@id": url + "#article" } }
      : page.type === "ProfilePage"
        ? { mainEntity: person }
        : { about: person }),
  };
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        ...person,
        "@type": "Person",
        name: author,
        url: `${origin}/about/`,
        jobTitle: "Senior Software Engineer II",
        worksFor: { "@type": "Organization", name: "Tempus AI" },
        sameAs: [
          "https://github.com/chernandez7",
          "https://www.linkedin.com/in/chernandez0/",
          "https://www.youtube.com/channel/UC_gqo1mdnGCVYuNlZ5xCKTw",
        ],
      },
      {
        ...site,
        "@type": "WebSite",
        url: `${origin}/`,
        name: author,
        publisher: person,
      },
      web,
      {
        "@type": "ImageObject",
        "@id": url + "#image",
        contentUrl: image,
        url: image,
        width: 1200,
        height: 630,
      },
      ...(breadcrumb ? [breadcrumb] : []),
      ...(page.article
        ? [
            {
              "@type": "BlogPosting",
              "@id": url + "#article",
              url,
              headline: page.title,
              description: page.description,
              image,
              author: person,
              publisher: person,
              mainEntityOfPage: { "@id": web["@id"] },
              datePublished: page.article.date,
              dateModified: page.article.updated ?? page.article.date,
              articleSection: page.article.category,
              keywords: [...page.article.tags],
              inLanguage: "en-US",
            },
          ]
        : []),
    ],
  };
}
