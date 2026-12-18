import { createReadStream, existsSync } from "node:fs";
import { stat } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, resolve, sep } from "node:path";

const root = resolve("out");
if (!existsSync(`${root}/index.html`) || !existsSync(`${root}/404.html`)) {
  throw new Error("No static edition to serve. Run npm run build first.");
}
const port = Number(process.argv[2] ?? 43971);
const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css",
  ".js": "text/javascript",
  ".mjs": "text/javascript",
  ".woff2": "font/woff2",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".ico": "image/x-icon",
  ".xml": "application/xml",
  ".webmanifest": "application/manifest+json",
  ".txt": "text/plain; charset=utf-8",
  ".json": "application/json",
};

const server = createServer(async (req, res) => {
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.writeHead(405, { Allow: "GET, HEAD" }).end();
    return;
  }
  let pathname;
  try {
    pathname = decodeURIComponent(
      new URL(req.url, "http://localhost").pathname,
    );
  } catch {
    res.writeHead(400).end();
    return;
  }
  let file = resolve(root, "." + pathname);
  if (
    (file !== root && !file.startsWith(root + sep)) ||
    pathname.includes("\0")
  ) {
    res.writeHead(400).end();
    return;
  }
  try {
    if ((await stat(file)).isDirectory()) {
      if (!pathname.endsWith("/")) {
        res
          .writeHead(308, {
            Location:
              new URL(req.url, "http://localhost").pathname +
              "/" +
              new URL(req.url, "http://localhost").search,
          })
          .end();
        return;
      }
      file += "/index.html";
    }
    if (!(await stat(file)).isFile()) throw new Error("Expected a file");
  } catch (error) {
    if (error.code !== "ENOENT" && error.code !== "ENOTDIR") {
      console.error(error);
      res.writeHead(500).end();
      return;
    }
    res.statusCode = 404;
    file = `${root}/404.html`;
  }
  res.setHeader(
    "Content-Type",
    types[extname(file)] ?? "application/octet-stream",
  );
  if (req.method === "HEAD") res.end();
  else
    createReadStream(file)
      .on("error", (err) => res.destroy(err))
      .pipe(res);
});
server.listen(port, "127.0.0.1", () =>
  console.log(`Serving static export at http://127.0.0.1:${server.address().port}`),
);
