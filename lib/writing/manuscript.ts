import type { BlockContent, Nodes, Root } from "mdast";
import remarkGfm from "remark-gfm";
import remarkMdx from "remark-mdx";
import remarkParse from "remark-parse";
import { unified } from "unified";
import { parse } from "yaml";
import type { ArticleMeta } from "./types";

const markdown = unified().use(remarkParse).use(remarkGfm);
const mdx = markdown().use(remarkMdx);
const hasWord = new RegExp("[\\p{L}\\p{N}]", "u");

function prose(node: Nodes): string {
  switch (node.type) {
    case "text":
    case "inlineCode":
      return node.value;
    case "break":
      return " ";
    case "html":
    case "code":
    case "image":
    case "imageReference":
    case "footnoteDefinition":
    case "footnoteReference":
      return "";
    default:
      if (!("children" in node)) return "";
      return node.children.map(prose).join(
        ["root", "list", "listItem", "blockquote", "table", "tableRow"].includes(node.type) ? "\n" : "",
      );
  }
}

function isoDate(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

// MDX is parsed, never compiled to JavaScript. Lower the one supported component
// to the same static figure the Markdown renderer already checks and renders.
function staticMdx(root: Root, fail: (message: string) => never) {
  function lower(node: Nodes): Nodes {
    if (node.type === "mdxJsxFlowElement" && node.name === "Plate") {
      const props = new Map<string, string>();
      for (const attr of node.attributes) {
        if (attr.type !== "mdxJsxAttribute" || !["kind", "description", "label"].includes(attr.name) ||
            typeof attr.value !== "string" || !attr.value.trim() || props.has(attr.name)) {
          return fail("Plate accepts only static kind, description and label strings");
        }
        props.set(attr.name, attr.value);
      }
      if (props.size !== 3 || !node.children.length) return fail("Plate needs a kind, description, label and caption");
      const children = node.children.map(lower) as BlockContent[];
      return {
        type: "blockquote", data: { hName: "figure", hProperties: {
          dataPlate: props.get("kind"), ariaLabel: props.get("description"), dataMotionLabel: props.get("label"),
        } },
        children: [{ type: "blockquote", data: { hName: "figcaption" }, children }],
      };
    }
    if (node.type.startsWith("mdx")) return fail("Only static block <Plate> components are allowed in MDX; no expressions, imports or exports");
    if ("children" in node) node.children = node.children.map(lower) as typeof node.children;
    return node;
  }
  lower(root);
}

export function parseManuscript(slug: string, source: string, format: "md" | "mdx" = "md") {
  const fail = (message: string): never => { throw new Error(`${slug}: ${message}`); };
  const parts = /^---\n([\s\S]*?)\n---(?:\n|$)([\s\S]*)$/.exec(source.replace(/\r\n/g, "\n"));
  if (!parts) throw new Error(`${slug}: Expected YAML frontmatter`);
  const fields: unknown = parse(parts[1]);
  if (!fields || typeof fields !== "object" || Array.isArray(fields)) throw new Error(`${slug}: Invalid frontmatter`);
  const data = fields as Record<string, unknown>;
  if (data.status !== "published") fail("Manifest entries must explicitly set status: published");
  function text(key: string) {
    const value = data[key];
    return typeof value === "string" && value.trim() ? value.trim() : fail(`Expected a non-empty ${key}`);
  }
  const date = isoDate(data.date) ? data.date : fail("Expected a valid ISO publication date (YYYY-MM-DD)");
  const updated = data.updated === undefined ? undefined
    : isoDate(data.updated) && data.updated >= date ? data.updated : fail("Expected a valid update date on or after publication");
  if (!Array.isArray(data.tags) || !data.tags.length) throw new Error(`${slug}: Expected a non-empty list of tags`);
  const tags = data.tags.map((tag: unknown) =>
    typeof tag === "string" && tag.trim() && !tag.trim().startsWith("#")
      ? tag.trim().replace(/\s+/g, " ") : fail("Expected a topic label without a # prefix"));
  if (new Set(tags.map((tag) => tag.toLowerCase())).size !== tags.length) fail("Duplicate topic label");

  const tree = (format === "mdx" ? mdx : markdown).parse(parts[2]);
  if (format === "mdx") staticMdx(tree, fail);
  const textContent = prose(tree);
  const count = textContent.split(/\s+/).filter((word) => hasWord.test(word)).length;
  if (!count) fail("Article has no prose");
  const meta: ArticleMeta = {
    slug, title: text("title"), description: text("description"), category: text("category"),
    date, ...(updated ? { updated } : {}), tags, minutes: Math.max(1, Math.ceil(count / 225)),
  };
  return { meta, tree, textContent };
}
