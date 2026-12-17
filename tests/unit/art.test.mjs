import assert from "node:assert/strict";
import test from "node:test";
import { keys, plateMarkup } from "../../lib/art/server.mjs";
import { lifeStep } from "../../public/art/field/living-field.mjs";

test("repeated prints keep every SVG reference inside its own engraving", () => {
  const allIds = new Set();
  for (const kind of keys) {
    for (const copy of ["cover", "detail"]) {
      const markup = plateMarkup(kind, `${copy}-${kind}`);
      const ids = new Set();
      for (const [, id] of markup.matchAll(/\bid="([^"]+)"/g)) {
        assert.ok(!allIds.has(id), `Repeated ID ${id}`);
        allIds.add(id);
        ids.add(id);
      }
      for (const [, id] of markup.matchAll(/(?:href="#|url\(#)([\w-]+)/g)) {
        assert.ok(ids.has(id), `Unresolved fragment ${id}`);
      }
    }
  }
});

test("the field's Life oscillator crosses the boundary of its sheet", () => {
  const width = 8, height = 6;
  const start = new Uint8Array(width * height), next = new Uint8Array(start.length);
  for (const x of [width - 1, 0, 1]) start[2 * width + x] = 1;
  const before = start.slice();
  lifeStep(start, next, width, height);
  assert.deepEqual(Array.from(next.keys()).filter(i => next[i]), [width, 2 * width, 3 * width]);
  lifeStep(next, start, width, height);
  assert.deepEqual(start, before);
});
