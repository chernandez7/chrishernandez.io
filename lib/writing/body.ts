import type { Element, ElementContent, Nodes, Root } from "hast";
import { raw } from "hast-util-raw";
import hljs from "highlight.js/lib/core";
import bash from "highlight.js/lib/languages/bash";
import powershell from "highlight.js/lib/languages/powershell";
import yaml from "highlight.js/lib/languages/yaml";
import type { Code, Root as Markdown } from "mdast";
import { toHast } from "mdast-util-to-hast";
import type { OutlineEntry } from "./types";

hljs.registerLanguage("bash", (api) => {
  const grammar = bash(api);
  return {
    ...grammar,
    contains: [...(grammar.contains ?? []), { scope: "title", match: /^[ \t]*[a-zA-Z_][\w.-]*(?=[ \t])/ }],
  };
});
hljs.registerLanguage("powershell", powershell);
hljs.registerLanguage("yaml", yaml);

function elements(node: Root | Element): Element[] {
  return node.children.flatMap((child) => child.type === "element" ? [child, ...elements(child)] : []);
}

function text(node: Nodes): string {
  if (node.type === "text") return node.value;
  return "children" in node ? node.children.map(text).join("") : "";
}

function el(tagName: string, properties: Element["properties"], children: ElementContent[]): Element {
  return { type: "element", tagName, properties, children };
}

const tokens: Record<string, string> = {
  "hljs-function": "fu", "hljs-keyword": "kw", "hljs-built_in": "bu", "hljs-title": "fu",
  "hljs-string": "st", "hljs-attr": "at", "hljs-type": "dt", "hljs-number": "dv",
  "hljs-literal": "dv", "hljs-operator": "op", "hljs-comment": "co", "hljs-variable": "va",
};

// Reviewed Markdown may contain figures, not scripts, third-party embeds or tracking pixels.
const tags = new Set("a blockquote br cite code del div em figcaption figure h2 h3 h4 h5 h6 hr img li ol p pre section span strong sub sup table tbody td th thead tr ul".split(" "));
const attrs = new Set(("align alt ariaDescribedBy ariaHidden ariaLabel className dataFootnoteBackref dataFootnoteRef " +
  "dataFootnotes dataMotionLabel dataPhotoGallery dataPlate decoding height href id loading role src start tabIndex title width").split(" "));

function validateElement(node: Element, slug: string) {
  if (!tags.has(node.tagName) || Object.keys(node.properties).some((key) => !attrs.has(key))) {
    throw new Error(`${slug}: unsupported article markup on <${node.tagName}>`);
  }
  const { href, src, alt } = node.properties;
  if (href !== undefined && (node.tagName !== "a" || typeof href !== "string" ||
    !/^(?:#|\/(?!\/)|https:\/\/)/.test(href) || /[\\\s]/.test(href))) {
    throw new Error(`${slug}: unsupported article link`);
  }
  if ((node.tagName === "img" || src !== undefined) &&
      (node.tagName !== "img" || typeof src !== "string" || !/^\/media\/[\w-]+\.(?:webp|svg|png)$/.test(src) ||
       typeof alt !== "string" || !alt.trim())) {
    throw new Error(`${slug}: article images need a local /media/ file and descriptive alt text`);
  }
  if ("dataPlate" in node.properties && (node.tagName !== "figure" ||
    !node.properties.dataPlate || !node.properties.dataMotionLabel || !node.properties.ariaLabel ||
    !node.children.some((child) => child.type === "element" && child.tagName === "figcaption"))) {
    throw new Error(`${slug}: an inline plate needs a kind, motion label, description and caption`);
  }
}

function headingId(value: string) {
  return value.toLowerCase().replace(new RegExp("[^\\p{L}\\p{N}\\s_.-]", "gu"), "")
    .trim().replace(/\s+/g, "-").replace(new RegExp("^[^\\p{L}]+", "u"), "") || "section";
}

export function compileBody(tree: Markdown, slug: string, minutes: number) {
  let codeBlock = 0;
  const body = raw(toHast(tree, {
    allowDangerousHtml: true,
    clobberPrefix: `${slug}-`,
    footnoteLabelTagName: "span",
    handlers: {
      code(_, node: Code) {
        const id = `${slug}-cb${++codeBlock}`;
        const lang = node.lang || "";
        const classes = ["sourceCode", ...(/^[a-z0-9+-]+$/i.test(lang) ? [lang] : [])];
        const code = hljs.getLanguage(lang)
          ? hljs.highlight(node.value, { language: lang }).value
          : node.value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
        const lines = code.split("\n").map((line, i) => {
          const anchor = `${id}-${i + 1}`;
          return `<a id="${anchor}" href="#${anchor}" tabindex="-1" aria-hidden="true"></a>${line}`;
        });
        return el("div", { id, className: ["sourceCode"] }, [
          el("pre", { className: classes }, [el("code", { className: classes }, [
            { type: "raw", value: lines.join("\n") },
          ])]),
        ]);
      },
    },
  }));
  if (body.type !== "root") throw new Error(`${slug}: Expected a document`);
  const all = elements(body);
  const redirects = new Map<string, string>();
  const noteUses = new Map<string, number>();
  const ids = new Set<string>();
  const outline: OutlineEntry[] = [];
  const parents: { level: number; entry: OutlineEntry }[] = [];
  let sections = 0;

  for (const node of all) {
    validateElement(node, slug);
    const props = node.properties;
    if ("dataFootnoteRef" in props) {
      const old = String(props.href).slice(1);
      const n = text(node);
      const count = (noteUses.get(old) || 0) + 1;
      noteUses.set(old, count);
      redirects.set(old, `${slug}-fn${n}`);
      redirects.set(String(props.id), `${slug}-fnref${n}${count > 1 ? `-${count}` : ""}`);
      Object.assign(props, { className: ["footnote-ref"], role: "doc-noteref", ariaLabel: `Source note ${n}` });
      delete props.ariaDescribedBy;
    } else if ("dataFootnoteBackref" in props) {
      Object.assign(props, { className: ["footnote-back"], role: "doc-backlink" });
    } else if ("dataFootnotes" in props) {
      Object.assign(props, { id: `${slug}-footnotes`, role: "doc-endnotes", ariaLabel: "Source notes", className: ["footnotes", "footnotes-end-of-document"] });
      node.children = node.children.filter((child) => child.type !== "element" || child.properties.id !== "footnote-label");
    } else if (/^h[2-6]$/.test(node.tagName)) {
      const title = text(node);
      const base = props.id ? String(props.id) : headingId(title);
      let suffix = base;
      for (let i = 1; ids.has(suffix); i++) suffix = `${base}-${i}`;
      ids.add(suffix);
      const id = `${slug}-section-${suffix}`;
      redirects.set(suffix, id);
      Object.assign(props, { id, tabIndex: -1 });
      const entry: OutlineEntry = { title, id, children: [] };
      const level = Number(node.tagName.slice(1));
      while (parents.length && parents[parents.length - 1].level >= level) parents.pop();
      (parents.length ? parents[parents.length - 1].entry.children : outline).push(entry);
      parents.push({ level, entry });
      if (base !== "sources-and-notes") sections++;
    }
    if (node.tagName === "span" && Array.isArray(props.className)) {
      props.className = props.className.map((name) => tokens[String(name)] || name);
    }
  }

  for (const node of all) {
    const props = node.properties;
    if (typeof props.id === "string" && redirects.has(props.id)) props.id = redirects.get(props.id);
    if (typeof props.href === "string" && props.href.startsWith("#")) {
      const target = props.href.slice(1);
      if (redirects.has(target)) props.href = `#${redirects.get(target)}`;
    }
    if (node.tagName === "figure" && Array.isArray(props.className) && props.className.includes("article-photo")) {
      node.children = node.children.map((child) => child.type === "element" && child.tagName === "img"
        ? el("a", { className: ["photo-open"], href: child.properties.src, ariaLabel: `Enlarge: ${child.properties.alt}` }, [child])
        : child);
    }
  }
  return { body, outline: minutes >= 3 && sections >= 3 ? outline : [] };
}
