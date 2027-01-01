import assert from "node:assert/strict";
import {test} from "node:test";
import {findDocuments} from "../template/search/website.js";
import {orderResults} from "../template/search/results.js";

const documents = Object.fromEntries([
  ["performance/", "Performance", "Performance and partial assembly on GPUs"],
  ["howto/assembly_levels/", "Partial assembly", "Partial assembly with a->SetAssemblyLevel(level);"],
  ["howto/assembly_levels/#opening", "Partial assembly", "First words of this how-to"],
  ["examples/#ex3", "Example 3", "Maxwell in H(curl). Set PA with a flag."],
  ["miniapps/#tesla", "Tesla", "Maxwell on a mesh"],
  ["tutorial/fem/", "Fem", "Finite Element Basics and solvers"],
  ["tutorial/fem/#first", "&nbsp; Finite Element Basics", "How to use MFEM"],
  ["serial-tutorial/", "Serial Tutorial", "Serial example codes"],
  ["parallel-tutorial/", "_Parallel Tutorial", "Parallel example codes"],
  ["parallel-tutorial/#parallel-tutorial", "Parallel Tutorial", "Parallel example codes"],
  ["seminar/#sign-up", "Sign-Up", "Seminar registration"],
  ["workshop/#venue", "Venue", "Workshop registration"],
  ["seminar/#speaker", "Partial assembly", "Partial assembly in a seminar"],
  ["videos/", "Videos", "Partial assembly in recordings"],
  ["workshop25/", "Workshop", "Partial assembly in a workshop"],
  ["publications/#2026", "2026", "Maxwell and GPU algorithms"]
].map(([location, title, text]) => [location, {location, title, text}]));

const search = (term, scope = "all", native = () => []) => findDocuments(term, scope, documents, native);

test("shortcuts include related terms but keep direct matches first and display headings once", () => {
  const results = search("partial assembly");
  assert.deepEqual(results.map(r => r.location), ["howto/assembly_levels/", "performance/", "examples/#ex3"]);
  assert.equal(results[0].summary, "with a->SetAssemblyLevel(level);");
  assert.equal(results[2].related, true);
  assert.equal(search('"partial assembly"').length, 2);
  assert.equal(search("PA")[0].location, "examples/#ex3");
  assert.deepEqual(search("partial assembly AND"), search("partial assembly"));
  assert.equal(search("partial assembly", "docs").length, 6);
  assert.equal(search("registration", "all").length, 2);
});

test("native order and field searches survive while punctuation can fall back to literal matching", () => {
  const ordered = [documents["miniapps/#tesla"], documents["examples/#ex3"]];
  const native = query => {
    assert.equal(query, "title:Maxwell");
    return ordered;
  };
  for (const term of ["title:Maxwell", "title:Maxwell AND"]) {
    assert.deepEqual(search(term, "docs", native).map(r => r.location), ordered.map(r => r.location));
  }
  const misleading = {"a/": {location: "a/", title: "A title", text: "BilinearForm"}};
  assert.deepEqual(findDocuments("title:BilinearForm", "all", misleading, () => []), []);
  assert.deepEqual(findDocuments("title:BilinearForm", "all", misleading, () => [documents["videos/"]]), []);
  assert.equal(search("SetAssemblyLevel", "guides")[0].location, "howto/assembly_levels/");
  assert.equal(search("Finite Element Basics", "guides")[0].title, "Finite Element Basics");
  assert.deepEqual(search('"example codes"', "guides").map(doc => doc.title), ["Serial Tutorial", "Parallel Tutorial"]);
});

test("partial website searches include matches outside the native word index", () => {
  const native = () => [documents["examples/#ex3"]];
  const results = findDocuments("well", "docs", documents, native, true);
  assert.deepEqual(results.map(r => r.location), ["examples/#ex3", "miniapps/#tesla"]);
  assert.deepEqual(findDocuments('"well"', "docs", documents, native, true), []);
});

test("keep Lunr's order and find additional code references beside punctuation", () => {
  const docs = {
    "api/": {location: "api/", title: "Mesh", text: "mesh->GetNE(); a.SetAssemblyLevel(AssemblyLevel::PARTIAL);"},
    "manual/": {location: "manual/", title: "Guide", text: "GetNE() and AssemblyLevel::PARTIAL"}
  };
  for (const term of ["GetNE", "GetNE()", "AssemblyLevel::PARTIAL"]) {
    const results = findDocuments(term, "docs", docs, () => [docs["manual/"]]);
    assert.deepEqual(results.map(doc => doc.location), ["manual/", "api/"]);
  }
  const calls = findDocuments("mesh->GetNE()", "docs", docs, () => assert.fail("Lunr splits the arrow"));
  assert.deepEqual(calls.map(doc => doc.location), ["api/"]);
  assert.deepEqual(search("H(curl)-conforming", "docs", () => assert.fail("Lunr splits at the hyphen")), []);
});

test("website results exclude yearly citation lists, even from a cached MkDocs index", () => {
  const years = Object.values(documents).filter(doc => doc.location.startsWith("publications/"));
  for (const scope of ["all", "docs"]) {
    assert.deepEqual(search("Maxwell AND GPU", scope), []);
    assert.deepEqual(search("Maxwell", scope, () => years).map(r => r.title), ["Example 3", "Tesla"]);
  }
});

test("Boolean filters are applied to pages and sections within each requested scope", () => {
  for (const scope of ["examples", "miniapps"]) {
    const results = search("Maxwell OR GPU", scope);
    assert.equal(results.length, 1);
    assert.ok(results[0].location.startsWith(scope + "/"));
  }
  assert.equal(search('Maxwell AND (H(curl) OR mesh) -GPU').length, 2);
  assert.deepEqual(search("Maxwell -(mesh)", "docs", () => assert.fail("expected Boolean search")),
                   search("Maxwell NOT(mesh)", "docs"));
  assert.throws(() => search("Maxwell OR"), /Expected/);
  assert.deepEqual(search(""), []);
});

test("website titles use natural ordering and can return to the original relevance order", () => {
  const ranked = Object.freeze(["Example 10", "Zeta", "example 2", "Alpha"].map(title => ({title})));
  assert.deepEqual(orderResults(ranked, "az").map(hit => hit.title),
                   ["Alpha", "example 2", "Example 10", "Zeta"]);
  assert.equal(orderResults(ranked, "relevance"), ranked);
});
