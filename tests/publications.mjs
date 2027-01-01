import assert from "node:assert/strict";
import {test} from "node:test";
import {citation, findPublications} from "../src/js/publications.js";
import {presentationQueries} from "../src/js/seminar-query.js";

const preprint = {title: "arXiv:2505.18576", href: "https://arxiv.org/abs/2505.18576"};
const paper = citation(
  "S. Petrides, Tz. Kolev, Algebraic Multigrid with Filtering, SIAM Journal, 2026. Also available as arXiv:2505.18576.",
  "2026", [{title: "Algebraic Multigrid with Filtering", href: "https://doi.org/10.1137/25M1763159"}, preprint]);
const other = citation("W. Pazner, The de Rham complex, in review.", "2026", [{title: "The de Rham complex"}]);
const older = citation("M. Kuchařík. Multigrid on GPUs, Computing, 2013.", "2015 and earlier",
                       [{title: "Multigrid on GPUs"}]);
const search = term => findPublications([paper, other, older], presentationQueries(term).nameQuery);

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
  const query = presentationQueries("chař AND ltigr", true).nameQuery;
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
  assert.deepEqual(findPublications([paper, direct], presentationQueries("AMG").query), [direct, paper]);
  assert.deepEqual(findPublications([paper, direct], presentationQueries('"AMG"').query), [direct]);
});
