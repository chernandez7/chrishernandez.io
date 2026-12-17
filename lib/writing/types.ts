export interface ArticleMeta {
  readonly slug: string;
  readonly title: string;
  readonly description: string;
  readonly date: string;
  readonly updated?: string;
  readonly category: string;
  readonly tags: readonly string[];
  readonly minutes: number;
}

export interface OutlineEntry {
  readonly id: string;
  readonly title: string;
  readonly children: OutlineEntry[];
}

export interface SearchEntry {
  readonly meta: ArticleMeta;
  readonly terms: readonly string[];
}
