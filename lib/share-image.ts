import { readFile } from "node:fs/promises";
import sharp from "sharp";
import { keys, plateMarkup } from "./art/server.mjs";
import { author, type Page } from "./site";
import { escapeXml } from "./xml";

async function illustration(page: Page) {
  const sectionArt: Record<string, string> = {
    about: "arch",
    work: "studio",
    writing: "hello-world",
    lodge: "inscription",
  };
  const key = page.article?.slug ?? sectionArt[page.card];
  if (key && keys.includes(key))
    return `<svg x="370" y="12" width="790" height="380" viewBox="0 0 480 230">${plateMarkup(key, "share")}</svg>`;
  if (page.card === "contact")
    return `<g fill="none" stroke="#ba9869" stroke-width="2" transform="translate(440 10) scale(1.7)"><ellipse cx="200" cy="106" rx="150" ry="90"/><path d="M80 106 110 34 320 106 200 16 80 106 290 34 320 106"/><path transform="rotate(180 200 106)" stroke="#b899b6" d="M80 106 110 34 320 106 200 16 80 106 290 34 320 106"/></g>`;
  const png = await sharp(await readFile("public/art/field-still.webp"))
    .png()
    .toBuffer();
  return `<image x="110" y="4" width="1000" height="395" href="data:image/png;base64,${png.toString("base64")}"/>`;
}

export async function renderShareImage(page: Page) {
  const label =
    page.article?.category ??
    (page.card === "home" ? "Generative drawing" : "The returning field");
  const lines: string[] = [];
  for (const word of page.title.split(" ")) {
    if (lines.length && `${lines[lines.length - 1]} ${word}`.length <= 34)
      lines[lines.length - 1] += ` ${word}`;
    else lines.push(word);
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1200" height="630">
    <rect width="1200" height="630" fill="#0b0a0b"/>${await illustration(page)}
    <path d="M52 393h1096M52 583h1096" stroke="#665348"/>
    <g fill="#e4b46a" font-family="monospace" font-size="21"><text x="54" y="429">${escapeXml(label.toUpperCase())}</text></g>
    <g fill="#f2e7d4" font-family="Georgia,serif" font-size="60">${lines.map((l, i) => `<text x="50" y="${501 + i * 63}">${escapeXml(l)}</text>`).join("")}</g>
    <text x="54" y="615" fill="#bfb0ba" font-family="monospace" font-size="21">${author}</text></svg>`;
  const png = await sharp(Buffer.from(svg)).png().toBuffer();
  return new Response(new Uint8Array(png), {
    headers: { "Content-Type": "image/png" },
  });
}
