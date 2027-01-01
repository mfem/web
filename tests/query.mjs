import assert from "node:assert/strict";
import test from "node:test";
import {readFile} from "node:fs/promises";
import {matchText, metadataBoost, parseQuery, searchQuery, prepareIndex} from "../template/search/query.js";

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
  assert.ok(matches("GPU AND CPU", "CPUs and GPUs"));
  assert.ok(matches("GPUs", "GPU acceleration"));
  assert.ok(!matches('"GPU"', "GPUs"));
  assert.ok(!matches("GPU", "GPUsim"));
  assert.ok(!matches("net", "internet"));
  assert.ok(matches('"PA"', "AssemblyLevel::PA, GPU"));
  assert.ok(!matches('"PA"', "parallel and partial assembly"));
  assert.ok(!matches('"DG"', "A mesh edge"));
  assert.ok(!matches('"mesh"', "meshes"));
  assert.ok(matches('"Chebyshev smoother"', "Chebyshev smoothers"));
  assert.ok(matches("H(curl) & C++", "C++ solvers for H(curl)"));
  assert.ok(matches("H(curl)", "H (curl)"));
  assert.ok(matches("H(curl)-conforming", "H(curl)-conforming discretization"));
  assert.ok(matches("H(div)-conforming", "H(div)-conforming finite elements"));
  assert.ok(!matches("H(div)-conforming", "H(div)"));
  assert.ok(matches("H(div) -conforming", "H(div)"));
  assert.ok(matches("H(curl)", "Ωh and curl F"));
  assert.ok(!matches('"H(curl)"', "H (curl)"));
  assert.ok(!matches("H(curl)", "H1 and curl"));
  assert.ok(matches("C++", "C++14 / Python bindings"));
  assert.ok(matches("mfem::Mesh", "mfem::Mesh mesh(file);"));
  assert.ok(!matches("mfem::Mesh", "MFEM supports mesh refinement."));
  assert.ok(!matches('"AssemblyLevel::PA"', "AssemblyLevel::PARTIAL"));
  assert.ok(matches("GetNE() AND Assemble()", "mesh->GetNE(); form.Assemble();"));
  assert.ok(matches("mesh->GetNE() AND form.Assemble()", "mesh->GetNE(); form.Assemble();"));
  assert.ok(!matches("GetNE()", "mesh.GetNElements()"));
  assert.throws(() => parseQuery("mesh NOT()"));
  assert.ok(matches("refinement", "p-refinement"));
  assert.ok(matches("p-refinement", "p-refinement"));
  assert.ok(!matches("p-refinement", "refinement"));
  assert.ok(matches("solver/grid", "a grid and a solver"));
  assert.ok(matches("∂FEM", "∂FEM documentation"));
});

test("Kokkos and the surname Kokko are distinct in whole-word searches", () => {
  assert.ok(matches("kokkos", "Kokkos::View"));
  assert.ok(matches("Kokko", "E. Kokko, R. Settgast"));
  assert.ok(!matches("Kokkos", "E. Kokko, R. Settgast"));
  assert.ok(!matches("Kokko", "Kokkos::View"));
  assert.ok(matchText(searchQuery("Kokko", true), "Kokkos::View"));
});

test("partial matching finds substrings while quotes and aliases keep their boundaries", () => {
  const partial = (term, text) => Boolean(matchText(searchQuery(term, true), text));
  assert.ok(!matches("linear", "BilinearForm"));
  assert.ok(partial("linear", "BilinearForm"));
  assert.ok(partial("GRID", "Multigrid"));
  assert.ok(partial("C++", "libc++"));
  assert.ok(!partial('"linear"', "BilinearForm"));
  assert.ok(!partial('"PA"', "parallel assembly"));
  assert.ok(partial('linear AND (Grid OR "PA")', "BilinearForm GridFunction"));
  assert.ok(!partial('linear NOT grid', "BilinearForm GridFunction"));
  assert.ok(partial("partial assembly", "use PA here"));
  assert.ok(!partial("partial assembly", "parallel"));
});

test("a trailing AND keeps the completed query while the next term is being typed", () => {
  assert.ok(matches("GPU AND", "GPU support"));
  assert.ok(matches("(GPU OR CPU) and  ", "CPU support"));
  assert.ok(!matches("GPU AND assembly", "GPU support"));
  assert.ok(matches("GPU AND assembly", "GPU assembly"));
  assert.ok(matchText(searchQuery("AMG AND"), "algebraic multigrid").related);
  assert.equal(parseQuery("mesh refinement AnD").adjacent, "mesh refinement");
  assert.ok(!matches('"GPU AND"', "GPU support"));
  assert.ok(matches("command", "command"));
  assert.throws(() => parseQuery("GPU AND AND"), /Expected/);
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
  assert.match(hit.snippet, /^…filler /);
  const context = "before ".repeat(60) + "GPU " + "after ".repeat(60);
  assert.match(matchText(parseQuery("gpu"), context).snippet, /^…(before )+GPU( after)+…$/);
  assert.ok(hit.score > matchText(q, "refine mesh").score);
  assert.ok(matches('"refine mesh"', "refine mesh"));
  assert.ok(matchText(parseQuery('"refine mesh"'), "refine mesh").score > matchText(q, "refine mesh").score);
  assert.ok(matchText(q, "mesh refine").score > matchText(q, "mesh " + "slow ".repeat(40) + "refine").score);
  assert.ok(metadataBoost(q, {title: "Mesh refinement", speaker: "Smith"}) > metadataBoost(q, {title: "Elements"}));
  assert.ok(metadataBoost(parseQuery("2024"), {date: "March 12, 2024"}) > 0);
  const accidental = {speaker: "Pazner", title: "Parallel sparse systems"};
  assert.equal(metadataBoost(parseQuery("PA"), accidental), 0);
  assert.ok(metadataBoost(parseQuery("PA", true), accidental) > 0);
});

test("prepared entries preserve positions and carry sections only within a talk", () => {
  const caption = "ＧＰＵ   mesh refinement";
  const [first, second] = prepareIndex([
    {video: "a", sections: [[0, "Methods"]], cues: [[0, "Methods"], [83, caption]]},
    {video: "b", cues: [[12, "A different talk"]]}
  ]);
  const entry = first.entries[1];
  assert.equal(entry.at, 83);
  assert.equal(entry.section, "Methods");
  assert.equal(second.entries[0].section, "General");
  for (const input of ['"gpu mesh"', "refinement -cpu", "gpu AND cpu"]) {
    const query = parseQuery(input);
    assert.deepEqual(matchText(query, entry), matchText(query, caption));
  }
});

test("the same search finds Fischer's slide and Kronbichler's recording time", async () => {
  async function index(source) {
    const url = new URL(`../src/data/seminar-${source}.json`, import.meta.url);
    return prepareIndex(JSON.parse(await readFile(url, "utf8")));
  }
  const query = parseQuery('"Chebyshev smoother"');
  const slides = (await index("slides")).find(deck => deck.pdf === "fischer.pdf");
  const video = (await index("transcripts")).find(recording => recording.video === "46xUzWbU2GI");
  assert.ok(slides.entries.some(page => page.at === 60 - 1 && matchText(query, page)));
  assert.ok(video.entries.some(cue => cue.at === 2138 && matchText(query, cue)));
  const math = (await index("slides")).find(deck => deck.pdf === "williams.pdf").entries[15];
  assert.ok(matchText(parseQuery('"\\nabla \\times"'), math));
  assert.doesNotMatch(math.text, /sha1_base64|<latexit/);
});

test("MFEM aliases broaden plain searches without changing quotes, exclusions or groups", () => {
  assert.ok(!matchText(searchQuery("low-order refined"), "Loring"));
  const pairs = [
    ["PA", "partial assembly"], ["AMG", "algebraic multigrid"],
    ["DG", "discontinuous Galerkin"], ["AMR", "adaptive mesh refinement"],
    ["dfem", "∂FEM"], ["Hcurl", "Nédélec"], ["Hdiv", "Raviart-Thomas"],
    ["FEEC", "finite element exterior calculus"], ["TMOP", "mesh optimization"],
    ["SBM", "shifted boundary method"], ["LOR", "low-order refined"]
  ];
  for (const [term, alternate] of pairs) {
    assert.ok(matchText(searchQuery(term), alternate)?.related, term);
    assert.ok(matchText(searchQuery(alternate), term)?.related, alternate);
    assert.ok(!matchText(searchQuery(term), term).related);
    assert.ok(!searchQuery('"' + term + '"').related);
    assert.ok(!searchQuery(term + " -mesh").related);
    assert.ok(!searchQuery("(" + term + " OR grid)").related);
  }
});
