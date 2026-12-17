import { pageGraph, type Page } from "../lib/site";

export function PageInfo({ page }: { page: Page }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(pageGraph(page)).replace(/</g, "\\u003c"),
      }}
    />
  );
}
