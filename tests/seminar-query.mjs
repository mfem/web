import assert from "node:assert/strict";
import test from "node:test";
import {readFile} from "node:fs/promises";
import {matchText, metadataBoost, parseQuery} from "../src/js/seminar-query.js";

const matches = (query, text) => Boolean(matchText(parseQuery(query), text));

test("boolean precedence, grouping, adjacent terms and operator shorthand", () => {
  assert.ok(matches("gpu OR cpu AND cuda", "GPU"));
  assert.ok(!matches("(gpu | cpu) & cuda", "GPU"));
  assert.ok(matches("gpu (cpu Or cuda) -mesh", "CPU and GPU"));
  assert.ok(!matches("gpu (cpu Or cuda) -mesh", "CPU, GPU, and mesh"));
  assert.ok(!matches("gpu OR NOT cuda", "A discussion of finite elements"));
  assert.ok(matches("NOT NOT gpu", "the GPU"));
});

test("literal phrases, word endings and scientific notation", () => {
  assert.ok(matches("partial assembly", "Assembly is partial"));
  assert.ok(!matches('"partial assembly"', "Assembly is partial"));
  assert.ok(matches('"partial assembly"', "An example of PARTIAL   assembly"));
  assert.ok(matches("study elements", "Studies of an element"));
  assert.ok(!matches("net", "internet"));
  assert.ok(matches("H(curl) & C++", "C++ solvers for H(curl)"));
  assert.ok(matches("H(curl)", "H (curl)"));
  assert.ok(matches("H(curl)", "Ωh and curl F"));
  assert.ok(!matches('"H(curl)"', "H (curl)"));
  assert.ok(!matches("H(curl)", "H1 and curl"));
  assert.ok(matches("C++", "C++14 / Python bindings"));
  assert.ok(matches("refinement", "p-refinement"));
  assert.ok(matches("p-refinement", "p-refinement"));
  assert.ok(!matches("p-refinement", "refinement"));
  assert.ok(matches("solver/grid", "a grid and a solver"));
  assert.ok(matches("∂FEM", "∂FEM documentation"));
});

test("empty input, incomplete expressions and negative-only queries", () => {
  assert.equal(parseQuery("   "), null);
  for (const input of ['"missing', '"', '""', "gpu &", "(cpu OR gpu", "cpu)", "cpu OR ()", "NOT gpu", "-cuda"]) {
    assert.throws(() => parseQuery(input), Error, input);
  }
});

test("dense snippets and ranking by frequency, phrase, proximity and talk metadata", () => {
  const q = parseQuery("mesh refine");
  const text = "mesh " + "filler ".repeat(100) + "refine this mesh and refine the next mesh";
  const hit = matchText(q, text);
  assert.ok(hit.snippet.startsWith("…"));
  assert.match(hit.snippet, /refine this mesh/);
  assert.ok(hit.score > matchText(q, "refine mesh").score);
  assert.ok(matches('"refine mesh"', "refine mesh"));
  assert.ok(matchText(parseQuery('"refine mesh"'), "refine mesh").score > matchText(q, "refine mesh").score);
  assert.ok(matchText(q, "mesh refine").score > matchText(q, "mesh " + "slow ".repeat(40) + "refine").score);
  assert.ok(metadataBoost(q, {title: "Mesh refinement", speaker: "Smith"}) > metadataBoost(q, {title: "Elements"}));
  assert.ok(metadataBoost(parseQuery("2024"), {date: "March 12, 2024"}) > 0);
});

test("the same search finds Fischer's slide and Kronbichler's recording time", async () => {
  async function index(source) {
    const url = new URL(`../src/data/seminar-${source}.json`, import.meta.url);
    return JSON.parse(await readFile(url, "utf8"));
  }
  const query = parseQuery('"Chebyshev smoother"');
  const slides = (await index("slides")).find(deck => deck.pdf === "fischer.pdf");
  const video = (await index("transcripts")).find(recording => recording.video === "46xUzWbU2GI");
  assert.ok(matchText(query, slides.pages[60 - 1]));
  assert.ok(video.cues.some(([seconds, text]) => seconds === 2138 && matchText(query, text)));
});
