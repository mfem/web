import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {test} from "node:test";
import {createEngine} from "../template/search/presentations.js";
import {compareResults} from "../template/search/results.js";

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
