import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {test} from "node:test";
import {runInNewContext} from "node:vm";

// MkDocs loads the adapter as a classic script. Supply just the page elements
// it looks up on startup so we can test the ordering without a browser.
const script = new URL("../template/search/mfem-main.js", import.meta.url);
const control = {addEventListener() {}};
const panel = {querySelector: () => control};
const document = {
  currentScript: {src: script.href},
  addEventListener() {},
  getElementById: () => ({parentElement: panel})
};
const context = {document, URL};
runInNewContext(await readFile(script, "utf8"), context, {filename: script.pathname});
const {orderResults} = context;

test("website titles use natural ordering and can return to the original relevance order", () => {
  const ranked = Object.freeze(["Example 10", "Zeta", "example 2", "Alpha"].map(title => ({title})));
  assert.deepEqual(orderResults(ranked, "az").map(hit => hit.title),
                   ["Alpha", "example 2", "Example 10", "Zeta"]);
  assert.equal(orderResults(ranked, "relevance"), ranked);
});

test("each date direction preserves relevance within a year and leaves undated papers last", () => {
  const ranked = Object.freeze([null, 2014, 2026, 2014].map((year, index) => ({year, index})));
  const positions = mode => orderResults(ranked, mode).map(hit => hit.index);
  assert.deepEqual(positions("oldest"), [1, 3, 2, 0]);
  assert.deepEqual(positions("recent"), [2, 1, 3, 0]);
  assert.deepEqual(positions("relevance"), [0, 1, 2, 3]);
});
