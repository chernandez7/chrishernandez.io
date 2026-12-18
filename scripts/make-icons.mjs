import { mkdir, readFile, writeFile } from "node:fs/promises";
import sharp from "sharp";

const master = await readFile(
  new URL("../public/favicon.svg", import.meta.url),
);
const target = new URL("../public/icons/", import.meta.url);
await mkdir(target, { recursive: true });

async function png(size) {
  return sharp(master, { density: 576 }).resize(size, size).png().toBuffer();
}

for (const [file, size] of [
  ["apple-touch-icon.png", 180],
  ["icon-192.png", 192],
  ["icon-512.png", 512],
])
  await writeFile(new URL(file, target), await png(size));

// Standard ICO directory followed by one PNG payload per browser/Windows size.
const sizes = [16, 32, 48];
const frames = await Promise.all(sizes.map(png));
const directory = Buffer.alloc(6 + 16 * frames.length);
directory.writeUInt16LE(1, 2);
directory.writeUInt16LE(frames.length, 4);
let offset = directory.length;
for (const [i, frame] of frames.entries()) {
  const entry = 6 + 16 * i;
  directory[entry] = directory[entry + 1] = sizes[i];
  directory.writeUInt16LE(1, entry + 4);
  directory.writeUInt16LE(32, entry + 6);
  directory.writeUInt32LE(frame.length, entry + 8);
  directory.writeUInt32LE(offset, entry + 12);
  offset += frame.length;
}
await writeFile(
  new URL("../public/favicon.ico", import.meta.url),
  Buffer.concat([directory, ...frames]),
);
