import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {test} from "node:test";
import {citation, findPublications, preparePaperPages} from "../template/search/publications.js";
import {searchQueries} from "../template/search/query.js";
import {orderResults, resultList} from "../template/search/results.js";

const preprint = {title: "arXiv:2505.18576", href: "https://arxiv.org/abs/2505.18576"};
const paper = citation(
  "S. Petrides, Tz. Kolev, Algebraic Multigrid with Filtering, SIAM Journal, 2026. Also available as arXiv:2505.18576.",
  "2026", [{title: "Algebraic Multigrid with Filtering", href: "https://doi.org/10.1137/25M1763159"}, preprint]);
const other = citation("W. Pazner, The de Rham complex, in review.", "2026", [{title: "The de Rham complex"}]);
const older = citation("M. Kuchařík. Multigrid on GPUs, Computing, 2013.", "2015 and earlier",
                       [{title: "Multigrid on GPUs"}]);
const search = term => findPublications([paper, other, older], searchQueries(term));

test("all terms must apply to the same citation, even within a single year", () => {
  assert.deepEqual(search("multigrid"), [paper, older]);
  assert.deepEqual(search("Pazner AND multigrid"), []);
  assert.deepEqual(search("Kolev AND multigrid"), [paper]);
  assert.deepEqual(search("multigrid NOT Pazner"), [paper, older]);
  assert.deepEqual(search('"SIAM Journal" 2026'), [paper]);
  assert.deepEqual(search("Kucharik OR Pazner").map(p => p.authors).sort(), ["M. Kuchařík", "W. Pazner"]);
  assert.deepEqual(search("Kuchařík AND GPU"), [older]);
});

test("partial names and title fragments match the same paper", () => {
  const query = searchQueries("chař AND ltigr", true);
  assert.deepEqual(findPublications([paper, other, older], query), [older]);
  assert.deepEqual(search("chař AND ltigr"), []);
});

test("preserve the title, authors, venue, preprint and individual year", () => {
  assert.equal(paper.authors, "S. Petrides, Tz. Kolev");
  assert.equal(paper.details, "SIAM Journal, 2026.");
  assert.equal(paper.preprint, preprint);
  assert.deepEqual(search("2505.18576"), [paper]);
  assert.deepEqual(search("2026"), [paper, other]);
  assert.deepEqual(search("2013"), [older]);
  assert.deepEqual(search("2015"), []);
});

test("publication years come from the year heading or the individual older citation", () => {
  assert.equal(paper.year, 2026);
  assert.equal(other.year, 2026); // No year in the preprint text.
  assert.equal(older.year, 2013);
  const proceedings = citation("A. Author, Methods, Proceedings of Example 2012, pp. 2005-2010, May 2014.",
                               "2015 and earlier", [{title: "Methods"}]);
  assert.equal(proceedings.year, 2014);
  assert.equal(citation("A. Author, Methods, in review.", "Other", [{title: "Methods"}]).year, null);
});

test("preserve awards following a preprint link and prefer direct acronym matches", () => {
  const direct = citation("A. Author, AMG methods, Computing, 2026. arXiv:2505.18576. Best Paper Award.",
                          "2026", [{title: "AMG methods"}, preprint]);
  assert.equal(direct.details, "Computing, 2026. Best Paper Award.");
  assert.deepEqual(findPublications([paper, direct], searchQueries("AMG")), [direct, paper]);
  assert.deepEqual(findPublications([paper, direct], searchQueries('"AMG"')), [direct]);
});

const pdf = "https://arxiv.org/pdf/2505.18576v2";
const pages = preparePaperPages([{source: preprint.href, pdf,
  pages: ["", "Device\nGPU acceleration\nmultigrid on GPUs", "CUDA\nGPU", "A geometric multigrid solver", "Nédélec\nSchrödinger"]}]);
const inside = (term, partial = false) =>
  findPublications([paper, other, older], searchQueries(term, partial), pages);

test("citations rank before PDF hits, which link to physical pages and the indexed version", () => {
  const [first, second] = inside("GPU");
  assert.equal(first, older);
  assert.equal(second.title, paper.title);
  assert.equal(second.pdf, pdf);
  assert.deepEqual(second.hits.map(hit => hit.at + 1), [2, 3]);
  assert.match(second.hits[0].snippet, /GPU/);
  assert.equal(inside("multigrid").length, 2);
  assert.equal(inside("multigrid")[0].hits.length, 2);
  assert.equal(paper.hits, undefined);
  assert.deepEqual(search("GPU"), [older]);
});

test("page queries respect Boolean operators, partial match, quoted phrases and independent contexts", () => {
  assert.deepEqual(inside("GPU AND CUDA")[0].hits.map(h => h.at), [2]);
  const excerpt = inside("GPU AND CUDA")[0].hits[0].snippet;
  assert.match(excerpt, /GPU/);
  assert.match(excerpt, /CUDA/);
  assert.deepEqual(inside("GPU NOT CUDA")[1].hits.map(h => h.at), [1]);
  assert.deepEqual(inside("CUDA AND geometric"), []);
  for (const term of ['"Nédélec"', "Schrödinger"]) {
    assert.equal(inside(term)[0].hits[0].at, 4);
  }
  assert.deepEqual(inside('"Device GPU"'), []);
  assert.deepEqual(inside('"GPU acceleration"')[0].hits.map(h => h.at), [1]);
  assert.deepEqual(inside("cceler"), []);
  assert.equal(inside("cceler", true)[0].hits[0].at, 1);
  assert.deepEqual(inside("GPU AND")[1].hits.map(h => h.at), [1, 2]);
});

test("short aliases need context and direct PDF matches outrank alias-only citations", () => {
  const entries = ["Example", "DG solvers", "Another method", "A third method"].map((title, i) =>
    citation("A. Author, " + title + ", Philadelphia, PA, 2025.", "2025", [{title, href: "https://example.org/" + i}]));
  const pages = ["pressure (Pa)\nDG = C", "a solver", "discontinuous Galerkin", "DG-type discretizations\nGalerkin"];
  const index = preparePaperPages(entries.map(({href}, i) => ({source: href, pdf: href, pages: [pages[i]]})));
  const results = term => findPublications(entries, searchQueries(term), index).map(p => p.title);
  assert.deepEqual(results("partial assembly"), []);
  assert.equal(results("PA").length, 4);
  assert.deepEqual(results("discontinuous Galerkin"), ["Another method", "DG solvers", "A third method"]);
});

test("match direct PDFs and prefer literal terms to aliases on other pages", () => {
  const book = {...older, href: "https://example.org/book.pdf"};
  const data = preparePaperPages([{source: book.href, pdf: book.href, pages: ["Algebraic Multigrid", "AMG"]}]);
  const [result] = findPublications([book], searchQueries("AMG"), data);
  assert.deepEqual(result.hits.map(hit => hit.at), [1, 0]);
  assert.equal(result.hits[1].related, true);
  assert.throws(() => preparePaperPages([]), /Empty PDF/);
  assert.throws(() => preparePaperPages([{pdf: "javascript:alert(1)", pages: ["AMG"]}]), /Invalid PDF/);
});

test("the committed index resolves real MFEM identifiers to their original paper pages", async () => {
  const data = JSON.parse(await readFile(new URL("../src/data/publication-pages.json", import.meta.url), "utf8"));
  const index = preparePaperPages(data);
  assert.equal(index.size, data.length);
  const article = {...other, href: "https://arxiv.org/abs/2210.12253"};
  for (const [term, page] of [["ElementRestriction", 10], ["HypreBoomerAMG", 20]]) {
    const [result] = findPublications([article], searchQueries(term), index);
    assert.match(result.pdf, /\/pdf\/2210\.12253v\d+$/);
    assert.equal(result.hits[0].at + 1, page);
    assert.ok(result.hits[0].snippet.includes(term));
  }
  const all = data.map(({source}) => ({href: source, text: ""}));
  const results = findPublications(all, searchQueries('"sum factorization"'), index);
  assert.ok(results.length >= 3);
  assert.ok(results.every(p => p.hits.every(hit => hit.snippet.toLowerCase().includes("sum factorization"))));
});

test("each date direction preserves relevance within a year and leaves undated papers last", () => {
  const ranked = Object.freeze([null, 2014, 2026, 2014].map((year, index) => ({year, index})));
  const positions = mode => orderResults(ranked, mode).map(hit => hit.index);
  assert.deepEqual(positions("oldest"), [1, 3, 2, 0]);
  assert.deepEqual(positions("recent"), [2, 1, 3, 0]);
  assert.deepEqual(positions("relevance"), [0, 1, 2, 3]);
});

test("a short preview does not shrink the first page and sorting reuses expanded cards", () => {
  const control = {addEventListener() {}, querySelector: () => ({value: "relevance"})};
  const list = {parentElement: {querySelector: () => control}, children: [], setAttribute() {},
                append(card) { this.children.push(card); }, replaceChildren() { this.children = []; }};
  const results = resultList(list);
  const hits = Array.from({length: 12}, (_, id) => ({id}));
  const render = hit => ({id: hit.id, open: false});
  results.show(hits.slice(0, 1), render, "Searching PDFs…", true);
  results.show(hits, render);
  assert.equal(list.children.length, 10);
  list.children[0].open = true;
  results.reorder();
  assert.ok(list.children[0].open);
});
