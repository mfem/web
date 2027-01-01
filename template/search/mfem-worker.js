// MFEM search engines. The page and workers use the same matching rules.

// Suggested links and related terms

// Related spellings and practical starting points for common MFEM searches.
// Only a complete, unquoted query is expanded. Boolean expressions stay literal.
function example(number, name) {
  const file = "ex" + number + ".cpp";
  return [
    ["Example " + number + " · " + name, "examples/#ex" + number],
    [file, "https://github.com/mfem/mfem/blob/master/examples/" + file]
  ];
}

const assembly = [
  ["Assembly levels and SetAssemblyLevel", "howto/assembly_levels/"],
  ["Performance and partial assembly", "performance/"]
];
const multigrid = [
  ...example(26, "Multigrid preconditioner"),
  ["Chebyshev smoothing", "performance/#preconditioning-with-partial-assembly"],
  ["Multigrid tutorial", "tutorial/solvers/#mfems-native-multigrid-solver"]
];

const topics = [
  {names: ["PA", "partial assembly"], links: assembly},
  {names: ["SetAssemblyLevel"], links: assembly},
  {names: ["AMG", "algebraic multigrid"], links: [
    ["Poisson and AMG tutorial", "tutorial/solvers/#example-1-poisson-problem-and-amg"],
    ["Example 1 · Parallel source", "https://github.com/mfem/mfem/blob/master/examples/ex1p.cpp"]
  ]},
  {names: ["DG", "discontinuous Galerkin"], links: [
    ...example(9, "DG advection"), ["Example 14 · DG diffusion", "examples/#ex14"],
    ["Partial assembly for DG", "performance/#partial-assembly-for-discontinuous-galerkin-methods"]
  ]},
  {names: ["AMR", "adaptive mesh refinement"], links: [
    ...example(6, "Adaptive refinement"), ["Nonconforming meshes", "howto/ncmesh/"]
  ]},
  {names: ["TMOP", "mesh optimization", "target-matrix optimization paradigm"], links: [
    ["Mesh optimizer miniapp", "miniapps/#mesh-optimizer"],
    ["Remapping with GSLIB", "howto/findpts/"]
  ]},
  {names: ["SBM", "shifted boundary method"], links: [
    ["Shifted diffusion", "miniapps/#shifted"], ["Distance functions", "miniapps/#distance"]
  ]},
  {names: ["FEEC", "finite element exterior calculus"], links: example(24, "Mixed finite element spaces")},
  {names: ["LOR", "low-order refined"], links: [
    ["Low-order refined transfer", "miniapps/#lor-transfer"],
    ["Preconditioning", "performance/#preconditioning-with-partial-assembly"]
  ]},
  {names: ["dfem", "∂FEM"], links: [
    ["∂FEM documentation", "dfem/"], ["Using ∂FEM", "howto/dfem/"]
  ]},
  {names: ["Hcurl", "H(curl)", "Nédélec", "Nedelec"], links: example(3, "Maxwell")},
  {names: ["Hdiv", "H(div)", "Raviart-Thomas"], links: example(4, "Grad-div")},
  {names: ["Chebyshev smoother", "OperatorChebyshevSmoother"], links: multigrid},
  {names: ["Chebyshev"], links: multigrid},
  {names: ["multigrid"], links: multigrid},
  {names: ["GPU"], links: [["GPU support", "gpu-support/"], ...assembly]}
];

function topicFor(input) {
  const key = input.toLowerCase().trim().replace(/\s+/g, " ");
  const literal = key.replace(/^"([^"]+)"$/, "$1");
  const topic = topics.find(t => t.names.some(name => name.toLowerCase() === literal));
  if (!topic) return null;
  const aliases = topic.names.filter(name => name.toLowerCase() !== literal);
  return {links: topic.links, aliases: key === literal ? aliases : []};
}

// Query syntax, matching and excerpts

// Each search uses the same matching rules for PDF pages and video captions.
function normalize(text) {
  return text.normalize("NFKC").replace(/\s+/g, " ").trim();
}

// Normalize names separately so "Schoberl" and "Schöberl" find the same speaker.
function foldName(text) {
  return text.normalize("NFD").replace(/\p{M}/gu, "").replace(/Ł/g, "L").replace(/ł/g, "l");
}

function prepareText(raw) {
  const text = normalize(raw);
  return {text, lower: text.toLowerCase()};
}

// Section changes refer to entry indices. A hit links to a PDF page or video second.
function prepareIndex(records) {
  return records.map(({pdf, pages, video, title, cues, cueDeltas, transcript, source, sections = []}) => {
    let section = "General";
    const changes = new Map(sections);
    const entries = [];
    let at = 0;
    for (const [position, raw] of pages ? pages.entries() : cueDeltas || cues) {
      at = cueDeltas ? at + position : position;
      section = changes.get(entries.length) || section;
      // The builder already normalized compact captions. Keep the original
      // input path for PDF pages and older indexes with absolute timestamps.
      const text = cueDeltas ? raw : normalize(raw);
      entries.push({at, section, text, lower: text.toLowerCase()});
    }
    return pdf ? {pdf, entries, source} : {video, title, entries, source, transcript: transcript && prepareText(transcript)};
  });
}

// Keep the seminar index's English word endings. Scientific terms such as C++
// and p-refinement are literals; their individual words are searchable too.
function stem(word) {
  if (word.length <= 3 || /[^a-z0-9]/.test(word)) return word;
  // Kokkos is a software library. Kokko is a surname in the slide citations.
  if (word === "kokkos") return word;
  // Short hardware acronyms take a plural s, unlike most four-letter words.
  if (word === "gpus" || word === "cpus") return word.slice(0, -1);
  if (word.endsWith("sses")) word = word.slice(0, -2);
  else if (word.endsWith("ies") && word.length > 4) word = word.slice(0, -3) + "y";
  else if (word.endsWith("s") && !word.endsWith("ss") && word.length > 4) word = word.slice(0, -1);
  for (const suffix of ["ingly", "edly", "ing", "ed", "ly"]) {
    if (word.endsWith(suffix) && word.length > suffix.length + 2) {
      word = word.slice(0, -suffix.length);
      break;
    }
  }
  if (word.endsWith("tion") && word.length > 6) word = word.slice(0, -3);
  if (word.endsWith("ment") && word.length > 7) word = word.slice(0, -4);
  if (word.endsWith("ness") && word.length > 7) word = word.slice(0, -4);
  return word;
}

function makeAtom(value, phrase, partial) {
  const singleWord = /^[\p{L}\p{N}]+$/u.test(value);
  const stemmed = singleWord && !phrase && !partial;
  const root = stemmed ? stem(value) : value;
  // 'study' and 'studies' share a stem. Skip whole captions without its prefix.
  const prefix = stemmed && root.length > 2 ? root.replace(/y$/, "") : root;
  const literal = prefix.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  // PDF extraction can join Latin words to math symbols or Greek letters (e.g. Ωh).
  const letters = /^[\x00-\x7F]+$/.test(value) ? "a-z0-9" : "\\p{L}\\p{N}";
  const spelling = stemmed ? literal + "[" + letters + "]*" : literal;
  // A technical term ending in punctuation also matches a version, e.g. C++14.
  const boundary = /[\p{L}\p{N}]$/u.test(value) ? "(?![" + letters + "])" : "";
  // Partial matching only affects unquoted terms. "PA" still skips "parallel".
  const qualified = /^\w+(?:::\w+)+$/.test(value);
  const substring = phrase ? !singleWord && !qualified : partial;
  const pattern = substring ? "(" + literal + ")"
    : "(?:^|[^" + letters + "])(" + spelling + ")" + boundary;
  return {value, phrase, root, stemmed, prefix, pattern: new RegExp(pattern, "giu")};
}

// Recognize mathematical notation and C++ calls before Boolean grouping.
const tokensPattern = new RegExp([
  /"[^"]*(?:"|$)/,                        // A quoted phrase, possibly unfinished
  /[a-z]\([a-z]+\)(?:-\w+)*/,             // H(curl), H(div)-conforming
  /(?!(?:and|or|not)\()\w[\w:.>-]*\(\)/,  // GetNE(), mesh->GetNE(), form.Assemble()
  /[-()&|]/,                              // Operators, including leading minus
  /[^\s()&|"]+/                           // A word or a hyphenated term
].map(pattern => pattern.source).join("|"), "gu");

function parseQuery(input, partial = false) {
  let term = normalize(input);
  const tokens = term.toLowerCase().match(tokensPattern) || [];
  if (!tokens.length) return null;
  // While the next term is being typed, "GPU AND" should search exactly like "GPU".
  if (tokens.length > 1 && tokens.at(-1) === "and") {
    tokens.pop();
    term = term.slice(0, -3).trimEnd();
  }
  let cursor = 0;
  const atoms = [];
  const positive = [];
  function take(...values) {
    if (!values.includes(tokens[cursor])) return false;
    cursor++;
    return true;
  }

  // Precedence is NOT, then AND (including adjacent terms), then OR.
  function unary(negated) {
    if (take("not", "-")) {
      const child = unary(!negated);
      return hits => !child(hits);
    }
    if (take("(")) {
      const group = disjunction(negated);
      if (!take(")")) throw new Error("Missing closing parenthesis.");
      return group;
    }
    const token = tokens[cursor++];
    if (!token || [")", "and", "or", "&", "|"].includes(token)) throw new Error("Expected a search term or phrase.");
    const phrase = token.startsWith('"');
    if (phrase && (token.length === 1 || !token.endsWith('"'))) throw new Error("Unterminated quoted phrase.");
    const value = phrase ? token.slice(1, -1).trim() : token;
    if (!value) throw new Error("Empty quoted phrase.");
    // Punctuation can separate words in an unquoted atom, e.g. solver/grid.
    // Extracted H(curl) is often split into 'H' and 'curl'; quotes request exact spelling.
    const words = /[\p{L}\p{N}\p{S}_]+(?:(?:-|::)[\p{L}\p{N}\p{S}_]+)*/gu;
    const terms = phrase || value.endsWith("()") ? [value] : (value.match(words) || [value]);
    const indices = terms.map(term => {
      const index = atoms.push(makeAtom(term, phrase, partial)) - 1;
      if (!negated) positive.push(index);
      return index;
    });
    return hits => indices.every(i => hits[i].length > 0);
  }
  function conjunction(negated) {
    const parts = [unary(negated)];
    while (cursor < tokens.length && ![")", "or", "|"].includes(tokens[cursor])) {
      take("and", "&");
      parts.push(unary(negated));
    }
    return hits => parts.every(test => test(hits));
  }
  function disjunction(negated) {
    const parts = [conjunction(negated)];
    while (take("or", "|")) parts.push(conjunction(negated));
    return hits => parts.some(test => test(hits));
  }
  const test = disjunction(false);
  if (cursor < tokens.length) throw new Error("Unexpected closing parenthesis.");
  if (!positive.length) throw new Error("Include a positive term when using NOT.");
  // Only test adjacent captions for actual phrases or an implicit multiword query.
  const phrases = atoms.filter(a => a.phrase && a.value.includes(" ")).map(a => a.value);
  const plain = term.toLowerCase();
  const adjacent = atoms.length > 1 && atoms.map(a => a.value).join(" ") === plain ? plain : "";
  if (adjacent) phrases.push(adjacent);
  const expression = tokens.some(token => token.startsWith('"') || ["(", "and", "or", "not", "-", "&", "|"].includes(token));
  return {term, atoms, positive, test, adjacent, expression,
          phrases: phrases.map(phrase => ({phrase, prefix: phrase.split(" ", 1)[0]}))};
}

function searchQuery(input, partial) {
  const query = parseQuery(input, partial);
  if (!query) return null;
  const alternatives = topicFor(query.term)?.aliases;
  if (alternatives?.length) {
    const terms = alternatives.map(term => term.includes(" ") || /^[A-Z]+$/.test(term) ? '"' + term + '"' : term);
    // Keep generated aliases whole so "partial assembly" never expands to every "pa".
    query.related = parseQuery(terms.join(" OR "));
    query.phrases.push(...query.related.phrases);
  }
  // A match needs at least one positive term, possibly just the beginning
  // of a phrase when it spans two consecutive captions.
  const parts = query.related ? [query, query.related] : [query];
  query.prefixes = parts.flatMap(q => q.positive.map(i => q.atoms[i].prefix.split(" ", 1)[0]));
  return query;
}

function searchQueries(term, partial) {
  const query = searchQuery(term, partial);
  const folded = foldName(term);
  const nameQuery = folded && folded !== term ? searchQuery(folded, partial) : query;
  return {query, nameQuery};
}

function occurrences(atom, text, lower) {
  const ranges = [];
  if (!lower.includes(atom.prefix)) return ranges;
  let match;
  while ((match = atom.pattern.exec(text))) {
    const spelling = match[1];
    if (atom.stemmed && spelling !== atom.value && stem(spelling.toLowerCase()) !== atom.root) continue;
    const end = match.index + match[0].length;
    ranges.push([end - spelling.length, end]);
  }
  return ranges;
}

// Center the snippet on the greatest concentration of matches in a 220-character window.
function bestSnippet(text, ranges) {
  let left = 0;
  let bestCount = 0;
  let center = 0;
  for (let right = 0; right < ranges.length; right++) {
    while (ranges[right][0] - ranges[left][0] > 220) left++;
    const count = right - left + 1;
    if (count > bestCount) {
      bestCount = count;
      center = Math.floor((ranges[left][0] + ranges[right][0]) / 2);
    }
  }
  // Extend a little to avoid cutting through words or C++ identifiers.
  let start = Math.max(0, center - 170);
  let end = Math.min(text.length, center + 170);
  const spaceBefore = text.lastIndexOf(" ", start);
  const spaceAfter = text.indexOf(" ", end);
  if (start - spaceBefore < 40) start = spaceBefore + 1;
  if (spaceAfter !== -1 && spaceAfter - end < 40) end = spaceAfter;
  if (text.length - end < 40) end = text.length;
  return (start ? "…" : "") + text.slice(start, end).trim() + (end < text.length ? "…" : "");
}

function matchText(query, entry, excerpt = bestSnippet) {
  const match = matchLiteral(query, entry, excerpt);
  if (match || !query.related) return match;
  const related = matchLiteral(query.related, entry, excerpt);
  if (related) {
    related.related = true;
    related.score *= 0.5;
  }
  return related;
}

function matchLiteral(query, entry, excerpt) {
  const {text, lower} = typeof entry === "string" ? prepareText(entry) : entry;
  if (query.atoms.length === 1) {
    const atom = query.atoms[0];
    const ranges = occurrences(atom, text, lower);
    if (!ranges.length) return null;
    const score = ranges.length * (atom.phrase ? 70 : 10) + 6;
    return {score, get snippet() { return excerpt(text, ranges, query); }};
  }
  // Ordinary terms must all occur. In particular, skip pages without "curl"
  // before looking for standalone H's in a search for H(curl).
  const possible = i => lower.includes(query.atoms[i].prefix);
  if (query.expression ? !query.positive.some(possible) : !query.positive.every(possible)) return null;
  const hits = query.atoms.map(atom => occurrences(atom, text, lower));
  const ranges = query.positive.flatMap(i => hits[i]).sort((a, b) => a[0] - b[0]);
  // Even a disjunction such as 'gpu OR NOT cuda' requires a positive match.
  if (!ranges.length || !query.test(hits)) return null;
  const first = query.positive.filter(i => hits[i].length).map(i => hits[i][0][0]);
  const proximity = 6 / (1 + (Math.max(...first) - Math.min(...first)) / 80);
  const phraseHits = query.positive.reduce((n, i) => n + (query.atoms[i].phrase ? hits[i].length : 0), 0);
  // The result list initially needs just the best snippet from each source.
  const contiguous = query.adjacent && lower.includes(query.adjacent) ? 60 : 0;
  const score = ranges.length * 10 + phraseHits * 60 + proximity + contiguous;
  return {score, get snippet() { return excerpt(text, ranges, query); }};
}

function metadataBoost(query, talk) {
  const fields = [[talk.title, 50], [talk.speaker, 35], [talk.date, 25]];
  let score = 0;
  for (const [field, weight] of fields) {
    const text = foldName(field || "");
    const lower = text.toLowerCase();
    for (const i of query.positive) if (occurrences(query.atoms[i], text, lower).length) score += weight;
  }
  return score;
}

function positiveRanges(query, text) {
  const lower = text.toLowerCase();
  const terms = query.related ? [query, query.related] : [query];
  const ranges = terms.flatMap(q => q.positive.flatMap(i => occurrences(q.atoms[i], text, lower)));
  return ranges.sort((a, b) => a[0] - b[0] || b[1] - a[1]);
}

// A date or speaker can supply the other terms of a matching expression.
function abstractSnippet(query, text) {
  const ranges = positiveRanges(query, foldName(text));
  return ranges.length ? bestSnippet(text, ranges) : "";
}

function highlight(query, snippet, names = false) {
  const fragment = document.createDocumentFragment();
  const ranges = positiveRanges(query, names ? foldName(snippet) : snippet);
  let offset = 0;
  for (const [start, end] of ranges) {
    if (end <= offset) continue;
    fragment.append(snippet.slice(offset, start));
    const mark = document.createElement("mark");
    mark.textContent = snippet.slice(Math.max(offset, start), end);
    fragment.append(mark);
    offset = end;
  }
  fragment.append(snippet.slice(offset));
  return fragment;
}

// Website search

// MkDocs supplies both complete pages and individual sections.

function inScope(location, scope) {
  const [path, section] = location.split("#");
  const page = path.split("/")[0];
  // Older cached site indexes can still contain year-long citation lists.
  if (page === "publications") return false;
  if (scope === "docs") return true;
  if (scope === "all") {
    // Talks have their own results. Keep workshop logistics and seminar sign-up
    // searchable without repeating hundreds of speaker and abstract entries.
    if (page === "seminar") return section === "sign-up" || section === "femllnl-seminar-series";
    if (page === "videos") return section === "mfem-videos";
    if (/^workshop\d*$/.test(page)) return !!section;
    return true;
  }
  if (scope === "guides") return ["howto", "tutorial", "serial-tutorial", "parallel-tutorial"].includes(page);
  return page === scope;
}

function clean(text) {
  // In mkdocs.yml a leading underscore hides a page from the navigation.
  return text.replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").trim().replace(/^_/, "");
}

function firstSections(documents) {
  const sections = new Map();
  for (const doc of Object.values(documents)) {
    const [page, section] = doc.location.split("#");
    if (section && !sections.has(page)) sections.set(page, doc);
  }
  return sections;
}

function excerpt(text, title, match, heading) {
  let snippet = heading || !match ? text : match.snippet;
  if (snippet.startsWith(title + " ")) snippet = snippet.slice(title.length + 1);
  if (snippet === title) return "";
  if (snippet.length <= 340) return snippet;
  const end = snippet.lastIndexOf(" ", 320);
  return snippet.slice(0, end > 240 ? end : 320) + "…";
}

function findDocuments(input, scope, documents, search, partial = false) {
  const query = searchQuery(input, partial);
  if (!query) return [];
  const {term} = query;
  const include = doc => inScope(doc.location, scope);
  // Keep Lunr's ranking and field syntax for ordinary queries. It can miss
  // short acronyms and identifiers next to punctuation such as a->SetAssemblyLevel().
  const field = !query.expression && /(?:^|\s)(?:title|text):(?!:)/i.test(term);
  // Lunr splits mesh->GetNE() and H(div)-conforming at the hyphen.
  const ordinary = !partial && !query.expression && !query.related && term.length >= 3 && !/->|\)-/.test(term);
  const native = field || ordinary ? search(term).filter(include) : [];
  if (field && !native.length) return [];
  // Lunr may know one mention of GetNE but miss mesh->GetNE() on another page.
  // Keep its results in order and append literal identifier matches it missed.
  const ranked = new Set(native.map(doc => doc.location));
  const candidates = native.slice();
  if (!native.length || (!field && query.atoms.length === 1)) {
    const word = term.toLowerCase();
    for (const doc of Object.values(documents)) {
      if (ranked.has(doc.location) || !include(doc)) continue;
      if (!native.length || doc.text.toLowerCase().includes(word) || doc.title.toLowerCase().includes(word)) {
        candidates.push(doc);
      }
    }
  }
  const sections = firstSections(documents);
  const results = [];
  for (const doc of candidates) {
    const {location} = doc;
    const text = doc.text.replace(/^MathJax\.Hub\.Config\([^;]*\);\s*/, "");
    // Some tutorial titles are filenames like "Fem" or "Ex3".
    const first = clean(sections.get(location)?.title || "");
    const title = first && /^(tutorial|annotated)\//.test(location) && text.startsWith(first)
      ? first : clean(doc.title);
    const content = text.startsWith(title) ? text : title + " " + text;
    const match = matchText(query, content);
    if (!match && !ranked.has(location)) continue;
    const titleMatch = matchText(query, title);
    const heading = !!titleMatch && !titleMatch.related;
    const summary = excerpt(text, title, match, heading);
    results.push({title, location, summary, heading, related: !!match?.related, score: match?.score || 0});
  }
  const extra = results.splice(native.length);
  extra.sort((a, b) => a.related - b.related || b.heading - a.heading || b.score - a.score);
  results.push(...extra);
  // The opening section is often indexed twice with exactly the page title.
  const matches = new Map(results.map(result => [result.location, result.title]));
  return results.filter(({location, title}) => {
    const [page, section] = location.split("#");
    return !section || sections.get(page)?.location !== location || matches.get(page) !== title;
  });
}

// Use the English index and tokenizer supplied by MkDocs. Lunr is a classic
// script, so it needs importScripts in a worker and a script tag on the page.
async function loadWebsite() {
  const script = new URL("lunr.js", self.location.href);
  if (typeof importScripts === "function") importScripts(script.href);
  else await $.getScript(script.href);
  const response = await fetch("search_index.json");
  if (!response.ok) throw new Error(response.statusText);
  const {docs, config, index} = await response.json();
  if (config?.separator) lunr.tokenizer.separator = new RegExp(config.separator);
  // Preserve cosine scoring from MkDocs 1.0.4 on newer builds.
  if (lunr.version === "2.3.9") {
    lunr.Vector.prototype.similarity = function (other) {
      return this.dot(other) / (this.magnitude() * other.magnitude()) || 0;
    };
  }
  const documents = Object.fromEntries(docs.map(doc => [doc.location, doc]));
  const alias = text => /∂FEM/i.test(text) ? text + " dfem" : text;
  const lookup = index ? lunr.Index.load(index) : lunr(function () {
    this.field("title");
    this.field("text");
    this.ref("location");
    for (const {location, title, text} of docs) {
      this.add({location, title: alias(title), text: alias(text)});
    }
  });
  function search(term) {
    // Escape C++ scope operators. A single colon still selects a Lunr field.
    const query = term.replace(/∂FEM/gi, "dfem").replace(/::/g, "\\:\\:");
    return lookup.search(query).map(hit => documents[hit.ref]);
  }
  return {documents, search};
}

function createWebsiteEngine(send) {
  let loading;
  let latest;
  return async request => {
    latest = request;
    const {id, term, scope, partial} = request;
    loading ||= loadWebsite().catch(() => null);
    const index = await loading;
    if (latest !== request) return;
    if (!index) {
      loading = null;
      send({id, results: [], error: "Website search unavailable. Search again to retry."});
      return;
    }
    try {
      send({id, results: findDocuments(term, scope, index.documents, index.search, partial)});
    } catch (error) {
      send({id, results: [], error: error.message});
    }
  };
}

// Presentation search

// Match talk descriptions first, then add slide and video hits as each file arrives.

const nearbySeconds = 10;
const topHits = 3;

// Auto-captions often repeat the end of the preceding caption.
function joinCaptions(left, right) {
  const words = right.split(" ");
  for (let count = words.length; count > 0; count--) {
    const overlap = words.slice(0, count).join(" ");
    if (left === overlap || left.endsWith(" " + overlap)) {
      return [left, ...words.slice(count)].join(" ");
    }
  }
  return left + " " + right;
}

// Extend only a cue that contains the beginning of a phrase. Never borrow a
// match wholly inside a later cue or join speech across a long pause.
function continuePhrase(entries, index, phrases) {
  const first = entries[index];
  for (const {phrase, prefix} of phrases) {
    const start = first.lower.lastIndexOf(prefix);
    if (start < 0 || !phrase.startsWith(first.lower.slice(start) + " ")) continue;
    let text = first.text;
    for (let i = index + 1; i < entries.length; i++) {
      if (entries[i].at - entries[i - 1].at > nearbySeconds) break;
      text = joinCaptions(text, entries[i].text);
      const lower = text.toLowerCase();
      if (lower.startsWith(phrase, start)) return {text, lower};
      if (!phrase.startsWith(lower.slice(start) + " ")) break;
    }
  }
  return first;
}

function rankHits(a, b) {
  if (a.match.related !== b.match.related) return a.match.related ? 1 : -1;
  return (b.count || 1) - (a.count || 1) || b.score - a.score || a.at - b.at;
}

function clusterCues(hits) {
  // Link to the first mention in each run, ranked by count, relevance, then time.
  const clusters = [];
  let lastTime = -Infinity;
  for (const hit of hits) {
    if (hit.at - lastTime > nearbySeconds) {
      clusters.push({...hit, count: 1});
    } else {
      const cluster = clusters[clusters.length - 1];
      // Link to the first direct mention if the run begins with an alias.
      if (cluster.match.related && !hit.match.related) Object.assign(cluster, hit);
      cluster.count++;
      if (!hit.match.related || cluster.match.related) cluster.score = Math.max(cluster.score, hit.score);
    }
    lastTime = hit.at;
  }
  return clusters.sort(rankHits);
}

function findHits(query, entries, video) {
  const hits = [];
  for (let index = 0; index < entries.length; index++) {
    const entry = entries[index];
    if (query.prefixes.length === 1 && !entry.lower.includes(query.prefixes[0])) continue;
    const candidate = video && query.phrases.length ? continuePhrase(entries, index, query.phrases) : entry;
    const match = matchText(query, candidate);
    if (!match) continue;
    // A very short caption often cuts a sentence in two. Add the following
    // line for context without changing which words match or when to start.
    const next = video && candidate === entry && entry.text.length < 40 && entries[index + 1];
    const context = next && next.at - entry.at <= nearbySeconds ? next.text : "";
    hits.push({match, score: match.score, at: entry.at, section: entry.section, context});
  }
  return hits;
}

function metadata(talk, nameQuery) {
  const speaker = foldName(talk.speaker || "");
  const title = foldName(talk.title || "");
  const abstract = talk.abstract || "";
  // Fold names consistently across all fields, including negated terms.
  const combined = matchText(nameQuery, [speaker, title, talk.date, foldName(abstract)].join(" "));
  if (!combined) return null;
  const name = matchText(nameQuery, speaker);
  const subject = matchText(nameQuery, title);
  // A talk by the person being searched for comes before passing mentions.
  const priority = name && !name.related ? 2 : subject && !subject.related ? 1 : 0;
  return {priority, score: combined.score, related: combined.related, snippet: abstractSnippet(nameQuery, abstract)};
}

function groupResults(entry, nameQuery, videosOnly) {
  const {videoPage, listing, ...talk} = entry;
  if (videosOnly && videoPage) talk.url = videoPage;
  let info = metadata(talk, nameQuery);
  if (listing) {
    // Prefer whichever description matches. For ties use the current page.
    const alternate = metadata({...talk, ...listing}, nameQuery);
    const rank = match => !match ? 0 : match.related ? 1 : 2;
    if (rank(alternate) > rank(info) || (videosOnly && rank(alternate) === rank(info))) {
      Object.assign(talk, listing);
      info = alternate;
    }
  }
  const {abstract, ...display} = talk;
  return {talk: display, info, exact: info && !info.related, slides: [], video: [], scores: [], boost: metadataBoost(nameQuery, talk)};
}

// Only the first hit is sent initially. The rest are requested on expansion.
function displayHit({match, at, section, count, context}) {
  const snippet = context ? joinCaptions(match.snippet, context) : match.snippet;
  return {at, section, count, snippet};
}

function preview(hits) {
  if (!hits.length) return null;
  const first = hits[0];
  return {count: hits.length, first: displayHit(first), score: first.score, related: !!first.match.related};
}

function summary(group) {
  const {talk, info, slides, video, boost, scores} = group;
  const score = scores.reduce((sum, value) => sum + value, boost + (info?.score || 0));
  return {talk, score, priority: info?.priority || 0, related: !group.exact,
          abstract: info?.snippet, slides: preview(slides), video: preview(video)};
}

function addHits(group, query, record) {
  const hits = findHits(query, record.entries, Boolean(record.video));
  if (!hits.length && record.transcript) {
    const match = matchText(query, record.transcript);
    if (match) {
      group.talk.untimed = true;
      hits.push({match, score: match.score, at: 0, section: "Transcript"});
    }
  }
  if (!hits.length) return;
  for (const hit of hits) {
    const scores = group.scores;
    if (scores.length < topHits || hit.score > scores[topHits - 1]) {
      scores.push(hit.score);
      scores.sort((a, b) => b - a);
      if (scores.length > topHits) scores.pop();
    }
    if (!hit.match.related) group.exact = true;
  }
  if (record.video) {
    group.talk.automatic = record.source === "Whisper" && !group.talk.untimed;
    group.video = clusterCues(hits);
  } else {
    group.talk.notes = record.source === "page notes";
    group.slides = hits.sort(rankHits);
  }
}

function createEngine(send, read) {
  const cache = new Map();
  let active;

  function load(name, version) {
    const file = name + ".json" + (version ? "?v=" + version : "");
    if (!cache.get(file)) {
      // The small catalog supplies content versions for the larger files.
      // Bypass even a cached error response on retry.
      const policy = cache.has(file) ? "reload" : version ? "force-cache" : "no-cache";
      const entry = {};
      entry.promise = read(name + ".json", policy)
        .then(data => {
          if (!version && !Array.isArray(data.talks)) throw new Error("Invalid talk catalog");
          entry.data = version ? prepareIndex(data) : data;
          return entry.data;
        })
        .catch(error => {
          cache.set(file, null);
          throw error;
        });
      cache.set(file, entry);
    }
    return cache.get(file);
  }

  async function searchCollection(search, collection) {
    const {id, query, nameQuery, videosOnly} = search;
    let catalog;
    try {
      catalog = await load(collection).promise;
    } catch {
      send({id, collection, results: [], errors: ["catalog"], pending: 0});
      return;
    }
    if (active !== search) return;
    const groups = [];
    const byPdf = new Map();
    const byVideo = new Map();
    for (const [index, source] of catalog.talks.entries()) {
      if (videosOnly && !source.video) continue;
      const key = collection + "-" + index;
      const talk = {...source, key, collection, label: catalog.label};
      const group = groupResults(talk, nameQuery, videosOnly);
      groups.push(group);
      search.groups.set(key, group);
      if (talk.pdf) byPdf.set(talk.pdf, group);
      if (talk.video) byVideo.set(talk.video, group);
    }

    // Cached sources can contribute to a single report. Send intermediate
    // results only when another file is actually still downloading.
    function include(records) {
      for (const record of records) {
        const group = record.pdf ? byPdf.get(record.pdf) : byVideo.get(record.video);
        if (group) addHits(group, query, record);
      }
    }
    const downloads = [];
    for (const kind of videosOnly ? ["transcripts"] : ["slides", "transcripts"]) {
      if (!catalog[kind]) continue;
      const asset = load(collection + "-" + kind, catalog[kind]);
      if (asset.data) include(asset.data);
      else downloads.push({kind, promise: asset.promise});
    }

    const errors = [];
    let pending = downloads.length;
    function report() {
      const matches = groups.filter(g => g.info || g.slides.length || g.video.length);
      send({id, collection, results: matches.map(summary), errors: [...errors], pending});
    }
    report();
    for (const {kind, promise} of downloads) {
      promise.then(records => {
        if (active === search) include(records);
      }).catch(() => errors.push(kind)).finally(() => {
        pending--;
        if (active === search) report();
      });
    }
  }

  return message => {
    const {id, key, kind, term, collections, videosOnly} = message;
    if (key) {
      if (active?.id !== id) return;
      const hits = active.groups.get(key)?.[kind];
      if (!hits) return;
      send({id, key, kind, hits: hits.slice(1).map(displayHit)});
      return;
    }
    active = null;
    if (!term) return;
    active = {id, ...searchQueries(term, message.partial), videosOnly, groups: new Map()};
    for (const collection of collections) searchCollection(active, collection);
  };
}

// Only the selected files are decompressed and parsed. For large presentation
// indexes this happens in the worker, keeping the page responsive.
function inflate(part) {
  const stream = part.stream().pipeThrough(new DecompressionStream("deflate-raw"));
  return new Response(stream).json();
}

// MkDocs supplies Lunr as a classic script, which needs importScripts in a
// worker. The page imports this file once to reuse the parser and fallback.
if (typeof WorkerGlobalScope !== "undefined") {
  const pending = new Map();
  function read(file, cache) {
    return new Promise(resolve => {
      pending.set(file, resolve);
      self.postMessage({file, cache});
    }).then(inflate);
  }

  const create = self.name === "website" ? createWebsiteEngine : createEngine;
  const search = create(message => self.postMessage(message), read);
  self.onmessage = ({data}) => {
    if (!data.file) return search(data);
    pending.get(data.file)(data.part);
    pending.delete(data.file);
  };
} else {
  globalThis.mfemSearch = {
    topicFor, searchQueries, foldName, highlight, matchText, createEngine, createWebsiteEngine, inflate,
    parseQuery, searchQuery, metadataBoost, prepareIndex, findDocuments
  };
}
