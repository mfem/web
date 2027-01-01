import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {describe, test} from "node:test";

import {matchText, metadataBoost, parseQuery, prepareIndex, searchQueries, searchQuery} from "../template/search/query.js";
import {compareResults, orderResults, resultList} from "../template/search/results.js";
import {findDocuments} from "../template/search/website.js";
import {citation, findPublications, preparePaperPages} from "../template/search/publications.js";
import {createEngine} from "../template/search/presentations.js";

describe("Queries", () => {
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
});

describe("Website", () => {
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
});

describe("Publications", () => {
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
});

describe("Presentations", () => {
  async function readLocal(url) {
    const path = new URL("../src/data/" + url.pathname.split("/").pop(), import.meta.url);
    return {ok: true, json: async () => JSON.parse(await readFile(path, "utf8"))};
  }

  // Use the worker's public message protocol, including progressive and lazy results.
  function setup(request = readLocal) {
    const calls = [];
    const messages = [];
    let resolve;
    let id = 0;
    const search = createEngine(message => {
      messages.push(message);
      if (message.id === id && message.pending === 0) resolve(message);
    }, async (url, options) => {
      calls.push({url, options});
      return request(url, options);
    });
    function run(term, collection = "seminar", videosOnly = false, partial = false) {
      return new Promise(done => {
        resolve = done;
        search({id: ++id, term, collections: [collection], videosOnly, partial});
      });
    }
    function hits(group, kind) {
      if (!group[kind]) return [];
      search({id, key: group.talk.key, kind});
      const all = [group[kind].first, ...messages.at(-1).hits];
      assert.equal(all.length, group[kind].count);
      return all;
    }
    return {run, hits, messages, calls};
  }

  test("names, titles and abstracts work before either media index loads", async () => {
    const {run, messages, calls} = setup();
    const {results} = await run("Harshitha Menon");
    assert.match(results[0].talk.url, /^seminar\/#harshitha-menon/);
    assert.equal(messages[0].pending, 2);
    assert.equal(messages[0].results[0].talk.url, results[0].talk.url);
    assert.equal((await run("Tobin Isaac")).results[0].talk.speaker, "Tobin Isaac (Georgia Tech)");
    for (const term of ["Schoberl", "Schöberl", '"The Netgen/NGSolve Finite Element Software"']) {
      const {results} = await run(term);
      assert.match(results.sort(compareResults("relevance"))[0].talk.speaker, /Schöberl/);
    }
    const abstracts = (await run('"long-context reasoning"')).results;
    assert.match(abstracts.find(g => g.talk.speaker.includes("Menon")).abstract, /long-context reasoning/);
    assert.equal(messages.filter(message => message.id === 2).length, 1);
    assert.equal(calls.length, 3);
    for (const {url} of calls.slice(1)) assert.match(url.search, /^\?v=[0-9a-f]{16}$/);
  });

  test("a phrase split between real captions links to the start of the phrase", async () => {
    const {run, hits} = setup();
    const {results} = await run('"partial assembly"');
    const wells = results.find(result => result.talk.video === "D-YcVd4-_2E");
    const match = hits(wells, "video").find(hit => hit.at === 3812);
    assert.match(match.snippet, /partial assembly\?/);
    const llvm = (await run("llvm")).results;
    const dates = mode => llvm.sort(compareResults(mode)).map(g => g.talk.date);
    assert.deepEqual(dates("recent"), dates("oldest").reverse());
    assert.deepEqual(hits(llvm.find(g => g.talk.video === "D-YcVd4-_2E"), "video")
      .map(h => h.at).sort(), [3365, 3383]);
  });

  function fixture() {
    return {
      "seminar.json": {
        talks: [{title: "An example", video: "one", pdf: "a.pdf"}, {title: "Two", video: "two"}],
        slides: "a", transcripts: "b"
      },
      "seminar-slides.json": [{pdf: "a.pdf", pages: ["First", "GPU solver", "GPU result"]}],
      "seminar-transcripts.json": [
        {video: "one", cues: [[5, "partial"], [7, "assembly"], [15, "partial"], [17, "assembly"],
                              [50, "partial"], [80, "assembly"], [100, "A mixed"], [101, "mixed finite"],
                              [103, "finite element"], [105, "solver"], [200, "partial"]]},
        {video: "two", cues: [[0, "assembly"], [10, "GPU"]], transcript: "Original edited caption"}
      ]
    };
  }

  function mock(url) {
    return {ok: true, json: () => fixture()[url.pathname.split("/").pop()]};
  }

  test("partial matching reaches titles, slides and timed captions without reloading them", async () => {
    const {run, calls} = setup(mock);
    assert.equal((await run("xamp OR solv OR ssem")).results.length, 0);
    const {results} = await run("xamp OR solv OR ssem", "seminar", false, true);
    const hit = results.find(group => group.talk.title === "An example");
    assert.equal(hit.priority, 1);
    assert.equal(hit.slides.first.at, 1);
    assert.equal(hit.video.first.at, 7);
    assert.equal((await run('"ssem"', "seminar", false, true)).results.length, 0);
    assert.equal(calls.length, 3);
  });

  test("phrases handle overlaps and stay within a talk and nearby cues", async () => {
    const {run, hits} = setup(mock);
    const {results} = await run('"partial assembly"');
    assert.equal(results.length, 1);
    assert.deepEqual(hits(results[0], "video").map(h => [h.at, h.count]), [[5, 2]]);
    const short = (await run("partial")).results;
    assert.equal(short[0].video.first.at, 5);
    assert.equal(short[0].video.first.snippet, "partial assembly");
    assert.equal(hits(short[0], "video").find(hit => hit.at === 50).snippet, "partial");
    const mixed = (await run('"mixed finite element solver"')).results;
    assert.equal(mixed[0].video.first.at, 100);
    assert.equal(mixed[0].video.first.snippet, "A mixed finite element solver");
    assert.equal((await run('"edited caption"')).results[0].talk.untimed, true);
    const gpu = (await run("GPU", "seminar", true)).results;
    assert.equal(gpu.length, 1);
    assert.equal(gpu[0].slides, null);
    assert.equal(gpu[0].video.first.at, 10);
  });

  test("only timed speech matches use the automatic transcript label", async () => {
    const files = fixture();
    files["seminar-transcripts.json"] = [
      {video: "one", source: "Whisper", cueDeltas: [[30, "Background"], [7, "Whitney forms"]],
       transcript: "Earlier untimed text"}
    ];
    const {run} = setup(url => ({ok: true, json: () => files[url.pathname.split("/").pop()]}));
    const [timed] = (await run('"Whitney forms"')).results;
    assert.equal(timed.talk.automatic, true);
    assert.equal(timed.video.first.at, 37);
    const [fallback] = (await run("earlier")).results;
    assert.equal(fallback.talk.untimed, true);
    assert.equal(fallback.talk.automatic, false);
    assert.equal((await run("Whitney")).results[0].talk.automatic, true);
  });

  test("ignore stale searches, reuse successful requests and reload a failed source", async () => {
    let fail = true;
    const {run, hits, calls, messages} = setup(url => {
      if (fail && url.pathname.endsWith("transcripts.json")) return {ok: false};
      return mock(url);
    });
    run("old query");
    const partial = await run("gpu");
    assert.deepEqual(partial.errors, ["transcripts"]);
    assert.ok(messages.every(m => m.id === 2));
    assert.deepEqual(hits(partial.results[0], "slides").map(h => h.at), [1, 2]);
    fail = false;
    const complete = await run("gpu");
    assert.deepEqual(complete.errors, []);
    assert.equal(complete.results.length, 2);
    assert.equal(calls.length, 4);
    assert.equal(calls.at(-1).options.cache, "reload");
  });

  test("direct matches precede related results even when an alternate term occurs often", async () => {
    const {run} = setup(async url => {
      if (url.pathname.endsWith("seminar.json")) {
        return {ok: true, json: () => ({talks: [
          {title: "A method", abstract: "AMG"},
          {title: "Algebraic multigrid", abstract: "algebraic multigrid ".repeat(10)}
        ]})};
      }
      throw new Error("unexpected file");
    });
    const {results} = await run("AMG");
    assert.deepEqual(results.sort(compareResults("relevance")).map(g => g.talk.title),
                     ["A method", "Algebraic multigrid"]);
    assert.equal((await run('"AMG"')).results.length, 1);
  });

  test("speaker, then title, then other mentions, regardless of repeated slide text", async () => {
    const talks = [{title: "Other", pdf: "mentions.pdf"}, {title: "Talk by Smith"}, {title: "Research", speaker: "A. Smith"}];
    const {run} = setup(url => ({ok: true, json: () => url.pathname.endsWith("seminar.json")
      ? {talks, slides: "v1"} : [{pdf: "mentions.pdf", pages: ["Smith ".repeat(100)]}]}));
    const {results} = await run("Smith");
    assert.deepEqual(results.sort(compareResults("relevance")).map(g => g.talk.title),
                     ["Research", "Talk by Smith", "Other"]);
  });

  test("folding speaker names does not erase accents from a quoted title", async () => {
    const talks = [{speaker: "Åsa Hansen", title: "Schrödinger operators", date: "2025-01-01",
                    abstract: "Efficient GPU support"}];
    const {run} = setup(() => ({ok: true, json: () => ({talks})}));
    for (const term of ['"Schrödinger operators"', "Asa Hansen", "Åsa Hansen", "Åsa AND Schrödinger"]) {
      assert.equal((await run(term)).results.length, 1);
    }
    for (const term of ["operators NOT Åsa", "operators NOT Asa", "Åsa NOT Schrödinger"]) {
      assert.deepEqual((await run(term)).results, [], term);
    }
    assert.match((await run("GPU AND 2025")).results[0].abstract, /GPU/);
  });

  test("different agenda and Videos descriptions stay searchable as a single recording", async () => {
    const talks = [{title: "Guided tutorial", video: "one", url: "workshop/#day",
                    videoPage: "videos/#tutorial", listing: {title: "LLNL HPC Software Tutorials"}}];
    const {run} = setup(() => ({ok: true, json: () => ({talks})}));
    assert.equal((await run("HPC")).results[0].talk.title, "LLNL HPC Software Tutorials");
    const agenda = (await run("tutorial")).results;
    assert.equal(agenda.length, 1);
    assert.equal(agenda[0].talk.url, "workshop/#day");
    assert.equal(agenda[0].talk.title, "Guided tutorial");
    const videos = (await run("tutorial", "seminar", true)).results;
    assert.equal(videos.length, 1);
    assert.equal(videos[0].talk.title, "LLNL HPC Software Tutorials");
    assert.equal(videos[0].talk.url, "videos/#tutorial");
    assert.equal((await run("guided", "seminar", true)).results.length, 1);
  });

  test("a direct hit is the preview even with many related hits in the same talk", async () => {
    const files = fixture();
    files["seminar-slides.json"][0].pages = ["algebraic multigrid ".repeat(5), "AMG"];
    files["seminar-transcripts.json"][0].cues = [
      [2, "algebraic multigrid"], [5, "AMG"], [21, "algebraic multigrid"], [23, "algebraic multigrid"]
    ];
    const {run} = setup(url => ({ok: true, json: () => files[url.pathname.split("/").pop()]}));
    const {results} = await run("AMG");
    assert.equal(results[0].slides.first.at, 1);
    assert.equal(results[0].video.first.at, 5);
    assert.equal(results[0].video.first.count, 2);
  });

  test("page notes make scanned talks searchable at the correct PDF page", async () => {
    const {run, hits} = setup();
    for (const [collection, pdf, term, page] of [
      ["workshop25", "13_Fadness_Darcy_Problem.pdf", '"Schur complement"', 11],
      ["seminar", "sevilla.pdf", '"AI predicted meshes"', 25],
      ["workshop26", "18a_JielinYang.pdf", '"Zhang-Shu positivity-preserving limiter"', 18]
    ]) {
      const {results} = await run(term, collection);
      const group = results.find(result => result.talk.pdf === pdf);
      assert.ok(group.talk.notes);
      assert.ok(hits(group, "slides").some(hit => hit.at === page - 1));
    }
  });
});
