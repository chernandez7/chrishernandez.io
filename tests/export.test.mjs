import assert from "node:assert/strict";
import { readFile, readdir, stat } from "node:fs/promises";
import { join } from "node:path";
import { test } from "node:test";
import { parse } from "parse5";
import sharp from "sharp";

const origin = process.env.SITE_ORIGIN
  ? new URL(process.env.SITE_ORIGIN).origin
  : "https://skate.dev";
const slugs = (await readdir("content/writing"))
  .map((name) => name.replace(/\.mdx?$/, ""))
  .sort();
const pages = [
  "/",
  "/about/",
  "/work/",
  "/writing/",
  "/lodge/",
  "/contact/",
  ...slugs.map((slug) => `/writing/${slug}/`),
];
const elements = (node) => [node, ...(node.childNodes ?? []).flatMap(elements)];
const attr = (node, key) => node.attrs?.find((a) => a.name === key)?.value;
const titles = new Set(),
  descriptions = new Set(),
  cards = new Set();
const docs = new Map();
test("the browser, Apple and installable marks have usable bitmaps and the default share URL is current", async () => {
  const manifest = JSON.parse(
    await readFile("out/manifest.webmanifest", "utf8"),
  );
  assert.equal(manifest.start_url, "/");
  assert.ok(manifest.icons.some((icon) => icon.purpose.includes("maskable")));
  const icons = new Map(manifest.icons.map((icon) => [icon.src, icon.sizes]));
  icons.set("/icons/apple-touch-icon.png", "180x180");
  for (const [src, sizes] of icons) {
    const image = await sharp(join("out", src)).metadata();
    assert.equal(image.format, "png");
    assert.equal(`${image.width}x${image.height}`, sizes);
  }
  const ico = await readFile("out/favicon.ico");
  assert.equal(ico.readUInt16LE(2), 1);
  const sizes = [];
  for (let i = 0; i < ico.readUInt16LE(4); i++) {
    const entry = 6 + 16 * i;
    const offset = ico.readUInt32LE(entry + 12);
    const image = await sharp(
      ico.subarray(offset, offset + ico.readUInt32LE(entry + 8)),
    ).metadata();
    assert.equal(ico[entry], image.width);
    assert.equal(ico[entry + 1], image.height);
    sizes.push(image.width);
  }
  assert.deepEqual(sizes, [16, 32, 48]);
  assert.deepEqual(
    await readFile("out/og-image.png"),
    await readFile("out/share/home.png"),
  );
});
for (const path of pages) {
  const raw = await readFile(join("out", path, "index.html"), "utf8");
  docs.set(path, { raw, nodes: elements(parse(raw)) });
}

for (const path of pages) {
  test(`static document, share card, links and graph: ${path}`, async () => {
    const url = origin + path,
      { raw, nodes } = docs.get(path);
    const tags = (name) => nodes.filter((n) => n.tagName === name);
    for (const [rel, target] of [
      ["icon", "/favicon.ico"],
      ["icon", "/favicon.svg"],
      ["apple-touch-icon", "/icons/apple-touch-icon.png"],
      ["manifest", "/manifest.webmanifest"],
    ])
      assert.ok(
        tags("link").some(
          (n) =>
            attr(n, "rel") === rel &&
            new URL(attr(n, "href"), url).pathname === target,
        ),
        `Missing ${rel}: ${target}`,
      );
    const meta = (key) =>
      attr(
        tags("meta").find(
          (n) => attr(n, "name") === key || attr(n, "property") === key,
        ) ?? {},
        "content",
      );
    const one = (key, set) => {
      assert.ok(key);
      assert.ok(!set.has(key), `Repeated ${key}`);
      set.add(key);
    };
    assert.equal(tags("h1").length, 1);
    assert.ok(
      Buffer.byteLength(raw) < 650 * 1024,
      "Unexpectedly large HTML; do not bundle the entire edition in one route",
    );
    assert.equal(
      attr(
        tags("link").find((n) => attr(n, "rel") === "canonical"),
        "href",
      ),
      url,
    );
    assert.equal(meta("og:url"), url);
    assert.ok(tags("link").some((n) =>
      attr(n, "rel") === "alternate" && attr(n, "type") === "application/rss+xml" &&
      attr(n, "href") === `${origin}/feed.xml`), "Missing RSS autodiscovery link");
    const title = tags("title")[0].childNodes[0].value;
    one(title, titles);
    one(meta("description"), descriptions);
    assert.equal(meta("og:title"), title);
    assert.equal(meta("twitter:card"), "summary_large_image");
    const image = new URL(meta("og:image"));
    one(image.href, cards);
    assert.equal(image.origin, origin);
    assert.equal(meta("twitter:image"), image.href);
    const card = await sharp(join("out", image.pathname)).metadata();
    assert.deepEqual(
      [card.width, card.height, card.format],
      [1200, 630, "png"],
    );
    const graph = JSON.parse(
      tags("script").find((n) => attr(n, "type") === "application/ld+json")
        .childNodes[0].value,
    )["@graph"];
    const article = path.startsWith("/writing/") && path !== "/writing/";
    const web = graph.find((n) => n.url === url && n["@id"] === url + "#page");
    assert.ok(web);
    const trail = graph.find((n) => n["@type"] === "BreadcrumbList");
    if (path === "/") {
      assert.equal(trail, undefined);
      assert.equal(web.breadcrumb, undefined);
    } else {
      assert.ok(trail);
      assert.equal(web.breadcrumb["@id"], trail["@id"]);
      assert.deepEqual(trail.itemListElement.map((item) => item.item),
        [`${origin}/`, ...(article ? [`${origin}/writing/`] : []), url]);
    }
    const posting = graph.find((n) => n["@type"] === "BlogPosting");
    assert.equal(Boolean(posting), article);
    if (article) {
      assert.equal(posting.mainEntityOfPage["@id"], url + "#page");
      assert.equal(
        posting.headline,
        meta("og:title").split(" — Christopher Hernandez")[0],
      );
      assert.equal(meta("og:type"), "article");
      assert.equal(meta("article:published_time"), posting.datePublished);
      assert.equal(meta("article:modified_time"), posting.dateModified);
    }
    const ids = nodes.map((n) => attr(n, "id")).filter(Boolean);
    assert.equal(ids.length, new Set(ids).size, "Duplicate document ID");
    for (const n of [...tags("a"), ...tags("img"), ...tags("source")]) {
      const target = attr(n, "href") ?? attr(n, "src") ?? attr(n, "srcset");
      if (!target) continue;
      const dest = new URL(target, url);
      if (dest.origin !== origin) continue;
      const doc = docs.get(dest.pathname);
      if (doc) {
        if (dest.hash)
          assert.ok(
            doc.nodes.some(
              (el) => attr(el, "id") === decodeURIComponent(dest.hash.slice(1)),
            ),
            `Missing anchor ${dest.href}`,
          );
      } else
        assert.ok(
          (await stat(join("out", dest.pathname))).isFile(),
          `Missing ${dest.href}`,
        );
    }
  });
}

test("Other engineering roles is a closed, text-only disclosure in the Work export", () => {
  const summary = docs.get("/work/").nodes.find((n) =>
    n.tagName === "summary" &&
    elements(n).map((child) => child.value ?? "").join("").trim() === "Other engineering roles"
  );
  assert.ok(summary, "Missing Other engineering roles summary");
  const group = summary.parentNode;
  assert.equal(group.tagName, "details");
  assert.equal(attr(group, "open"), undefined);
  const media = elements(group).filter((n) =>
    ["img", "picture", "svg", "canvas", "video", "figure", "iframe", "object", "embed"].includes(n.tagName) ||
    attr(n, "role") === "img" || attr(n, "href")?.startsWith("/media/")
  );
  assert.deepEqual(media.map((n) => attr(n, "src") ?? attr(n, "href") ?? n.tagName), []);
});

test("sitemap, robots, feed and exported articles agree on the public edition", async () => {
  const [sitemap, robots, feed, files] = await Promise.all([
    readFile("out/sitemap.xml", "utf8"),
    readFile("out/robots.txt", "utf8"),
    readFile("out/feed.xml", "utf8"),
    readdir("out/writing", { withFileTypes: true }),
  ]);
  assert.deepEqual(
    files
      .filter((f) => f.isDirectory() && !f.name.startsWith("__next"))
      .map((f) => f.name)
      .sort(),
    slugs,
  );
  assert.deepEqual(
    [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]).sort(),
    pages.map((p) => origin + p).sort(),
  );
  assert.deepEqual(
    [...feed.matchAll(/<guid>(.*?)<\/guid>/g)].map((m) => m[1]).sort(),
    slugs.map((s) => `${origin}/writing/${s}/`).sort(),
  );
  assert.ok(robots.includes(`Sitemap: ${origin}/sitemap.xml`));
  const home = docs
    .get("/")
    .nodes.find(
      (n) =>
        n.tagName === "a" &&
        n.childNodes.some((c) => c.value?.includes("Latest writing")),
    );
  assert.equal(
    origin + attr(home, "href"),
    feed.match(/<guid>(.*?)<\/guid>/)[1],
  );
  assert.ok((await readFile("out/404.html", "utf8")).includes("noindex"));
});
