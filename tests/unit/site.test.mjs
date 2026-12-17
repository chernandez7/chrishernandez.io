import assert from "node:assert/strict";
import { test } from "node:test";
import { canonicalOrigin, pageGraph, sectionPage } from "../../lib/site.ts";

test("the canonical must be an HTTPS origin, never a path or a credentialed URL", () => {
  assert.equal(
    canonicalOrigin("https://site.example/"),
    "https://site.example",
  );
  for (const url of [
    "http://site.example",
    "https://user@site.example",
    "https://site.example/preview",
    "https://site.example/?preview",
    "/",
  ]) {
    assert.throws(() => canonicalOrigin(url));
  }
});

test("the Home and About graphs identify the same person, not two competing profile identities", () => {
  const profiles = ["home", "about"].map(
    (section) => pageGraph(sectionPage(section))["@graph"],
  );
  const ids = profiles.map(
    (graph) =>
      graph.find((n) => n["@type"] === "ProfilePage").mainEntity["@id"],
  );
  assert.equal(ids[0], ids[1]);
  assert.ok(
    profiles.every(
      (graph) => graph.find((n) => n["@id"] === ids[0])["@type"] === "Person",
    ),
  );
});
