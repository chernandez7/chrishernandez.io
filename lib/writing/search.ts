import type { SearchEntry } from "./types";

const marks = new RegExp("\\p{M}", "gu");
const words = new RegExp("[\\p{L}\\p{N}]+", "gu");

export function searchTerms(value: string): string[] {
  return Array.from(new Set(value.toLowerCase().normalize("NFKD").replace(marks, "").match(words)));
}

function oneEdit(a: string, b: string): boolean {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  if (a.length < b.length) return a.slice(i) === b.slice(i + 1);
  if (b.length < a.length) return a.slice(i + 1) === b.slice(i);
  return a.slice(i + 1) === b.slice(i + 1) ||
    (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
}

function match(term: string, field: readonly string[]): number {
  if (field.includes(term)) return 4;
  if (term.length >= 2 && field.some((word) => word.startsWith(term))) return 2;
  return term.length >= 4 && field.some((word) => oneEdit(term, word)) ? 1 : 0;
}

export function searchArticles(index: readonly SearchEntry[], terms: readonly string[]) {
  if (!terms.length) return [];
  return index.flatMap(({ meta, terms: body }) => {
    const title = searchTerms(meta.title);
    const topics = searchTerms([meta.category, ...meta.tags].join(" "));
    const scores = terms.map((term) => Math.max(6 * match(term, title), 3 * match(term, topics), body.includes(term) ? 1 : 0));
    return scores.every(Boolean) ? [{ meta, score: scores.reduce((a, b) => a + b, 0) }] : [];
  }).sort((a, b) => b.score - a.score).map(({ meta }) => meta);
}
