import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { compileBody } from "../../lib/writing/body.ts";
import { createCatalog } from "../../lib/writing/edition.ts";
import { parseManuscript } from "../../lib/writing/manuscript.ts";
import { searchArticles, searchTerms } from "../../lib/writing/search.ts";

const source = (body, header = "") => `---
title: An article
description: A test manuscript.
category: Engineering
date: "2020-02-29"
tags: [engineering]
status: published
${header}---

${body}`;

function nodes(node) {
  return [node, ...(node.children || []).flatMap(nodes)];
}

test("only manifest entries can reach the filesystem; first publication controls latest and archive", async () => {
  const reads = [];
  const catalog = createCatalog(async ({ slug, format = "md" }) => {
    reads.push(slug);
    const url = new URL(`../../content/writing/${slug}.${format}`, import.meta.url);
    const manuscript = parseManuscript(slug, await readFile(url, "utf8"), format);
    return slug === "map-clustering" ? { ...manuscript, meta: { ...manuscript.meta, updated: "2027-01-01" } } : manuscript;
  });
  assert.equal(await catalog.find("../unlisted"), undefined);
  assert.equal(await catalog.find("private-draft"), undefined);
  assert.deepEqual(reads, []);
  const articles = await catalog.list();
  assert.deepEqual(articles.map(({ slug, minutes }) => [slug, minutes]), [
    ["nerv", 6], ["hermes", 14], ["hello-world", 2], ["map-clustering-revisited", 1], ["map-clustering", 1],
  ]);
  assert.ok(articles.every((article) => !("tree" in article) && !("textContent" in article)));
});

test("reading time counts linked prose and inline code, not source notes, code blocks, raw blocks or images", () => {
  const extras = `[^n]\n\n[^n]: ${"extra ".repeat(250)}\n\n\`\`\`bash\n${"extra ".repeat(250)}\n\`\`\`\n\n<div>${"extra ".repeat(250)}</div>\n\n![${"extra ".repeat(250)}](/media/example.webp)`;
  for (const [words, minutes] of [[225, 1], [226, 2]]) {
    const body = "word ".repeat(words - 2) + "[link](https://example.org) `code`" + extras;
    assert.equal(parseManuscript("example", source(body)).meta.minutes, minutes);
  }
});

test("invalid dates, an unreviewed status, and malformed, duplicate or unsearchable topics fail publication", () => {
  const template = source("Readable text.");
  for (const [from, to, reason] of [
    ["2020-02-29", "2021-02-29", /valid ISO/],
    ["status: published", "status: draft", /status: published/],
    ["status: published", "", /status: published/],
    ["[engineering]", "engineering", /non-empty list/],
    ["[engineering]", '["#engineering"]', /topic label/],
    ["[engineering]", "[Engineering, engineering]", /Duplicate topic/],
    ["[engineering]", "[]", /non-empty list/],
  ]) assert.throws(() => parseManuscript("example", template.replace(from, to)), reason);
  assert.throws(() => parseManuscript("example", source("Text.", 'updated: "2019-01-01"\n')), /update date/);
});

test("anchors are stable, duplicate and nested headings disambiguate, and every repeated note has a backlink", () => {
  const body = `## Opening\n\n### Notes\n\n### Notes\n\n[Jump](#notes-1). A note[^source] and again[^source]. ${"word ".repeat(460)}\n\n## Sources and notes\n\n[^source]: [Original](https://example.org).`;
  const { tree, meta } = parseManuscript("sample", source(body));
  const rendered = compileBody(tree, "sample", meta.minutes);
  assert.deepEqual(rendered.outline[0].children.map((item) => item.id), ["sample-section-notes", "sample-section-notes-1"]);
  const all = nodes(rendered.body);
  const links = all.filter((node) => node.tagName === "a");
  assert.deepEqual(links.filter((a) => a.properties.role === "doc-noteref").map((a) => [a.properties.id, a.properties.href]), [
    ["sample-fnref1", "#sample-fn1"], ["sample-fnref1-2", "#sample-fn1"],
  ]);
  assert.deepEqual(links.filter((a) => a.properties.role === "doc-backlink").map((a) => a.properties.href), ["#sample-fnref1", "#sample-fnref1-2"]);
  assert.ok(links.some((a) => a.properties.href === "#sample-section-notes-1"));
  assert.deepEqual(compileBody(tree, "sample", 2).outline, []);
});

test("a static MDX plate joins the ordinary figure pipeline without evaluating JavaScript", () => {
  const plate = '<Plate kind="hermes-inference" label="round trip" description="A signal returns.">\n\nAn *illustrated* caption.\n\n</Plate>';
  const { tree, meta } = parseManuscript("sample", source(plate), "mdx");
  const all = nodes(compileBody(tree, "sample", meta.minutes).body);
  assert.ok(all.some((node) => node.tagName === "figure" && node.properties.dataPlate === "hermes-inference"));
  assert.ok(all.some((node) => node.tagName === "figcaption"));
  assert.ok(all.some((node) => node.tagName === "em"));
  for (const invalid of ["{1 + 1}", 'import data from "./other.js"\n\nText.', "export const data = 1",
    "<Other />", plate.replace('label="round trip"', "label={dynamic}"), plate.replace("An *illustrated* caption.", "Nested {dynamic}")]) {
    assert.throws(() => parseManuscript("sample", source(invalid), "mdx"), /static|Plate/);
  }
});

test("fenced examples retain linkable lines and static syntax distinctions", () => {
  const example = "gh auth status\ngh repo list --limit 5";
  const { tree, meta } = parseManuscript("example", source(`A command:\n\n\`\`\`bash\n${example}\n\`\`\``));
  const all = nodes(compileBody(tree, "example", meta.minutes).body);
  const code = nodes(all.find((node) => node.tagName === "code"));
  assert.equal(code.filter((node) => node.type === "text").map((node) => node.value).join(""), example);
  assert.deepEqual(code.filter((node) => node.tagName === "a").map((node) => node.properties.id), ["example-cb1-1", "example-cb1-2"]);
  assert.ok(new Set(code.filter((node) => node.tagName === "span").map((node) => node.properties.className.join(" "))).size >= 2);
});

test("article HTML cannot embed executable markup, external images, or non-web link protocols", () => {
  for (const content of ['<script src="/other.js"></script>', '<img src="https://example.org/tracker" alt="chart">', '[link](file:///private.txt)']) {
    const { tree, meta } = parseManuscript("sample", source(`Intro.\n\n${content}`));
    assert.throws(() => compileBody(tree, "sample", meta.minutes), /unsupported|local/);
  }
});

test("search ranks exact titles and topics over prose, supports typos, and requires every term", () => {
  const meta = parseManuscript("sample", source("Text.")).meta;
  const index = [
    { meta: { ...meta, title: "Graph experiments", slug: "first" }, terms: ["hermes", "obsidian"] },
    { meta: { ...meta, title: "Hermès", slug: "second", tags: ["Obsidian"] }, terms: ["powershell"] },
  ];
  const find = (q) => searchArticles(index, searchTerms(q)).map((item) => item.slug);
  assert.deepEqual(find("herems obsidian"), ["second"]);
  assert.deepEqual(find("hermes"), ["second", "first"]);
  assert.deepEqual(find("powerShell"), ["second"]);
  assert.deepEqual(find("hermes nomatch"), []);
});
