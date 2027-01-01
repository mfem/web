// MkDocs supplies both complete pages and individual sections.
import {highlight, matchText, searchQuery} from "./query.js";
import {resultCard, linkTo} from "./results.js";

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

export function findDocuments(input, scope, documents, search, partial = false) {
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
  const script = new URL("lunr.js", import.meta.url);
  if (typeof importScripts === "function") importScripts(script.href);
  else await $.getScript(script.href);
  const response = await fetch(new URL("search_index.json", import.meta.url));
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

export function createWebsiteEngine(send) {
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

// Leave the MkDocs worker idle until a query includes website pages.
export function createWebsiteSearch(pages) {
  const root = new URL(".", import.meta.url);
  let sequence = 0;
  let latest;
  let dispatch;
  let query;

  // Load the small list of existing GitHub links only for visible code results.
  let codeLinks;
  async function appendSources(sources, hit) {
    if (!/^(examples|miniapps)\/#/.test(hit.location)) return;
    codeLinks ||= fetch(new URL("../data/code-links.json", root))
      .then(response => response.ok ? response.json() : null).catch(() => null);
    const links = await codeLinks;
    if (!links) {
      codeLinks = null;
      return;
    }
    const files = links[hit.title];
    if (!Array.isArray(files)) return;
    sources.classList.add("code-links");
    sources.append("Source ");
    for (const path of files) {
      const href = "https://github.com/mfem/mfem/blob/master/" + path;
      sources.append(linkTo(href, path.replace(/^(examples|miniapps)\//, "")), " ");
    }
  }

  function pageResult(hit) {
    const {article, badges} = resultCard({
      title: linkTo("./" + hit.location, highlight(query, hit.title)),
      summary: hit.summary && highlight(query, hit.summary)
    });
    appendSources(badges, hit);
    return article;
  }

  function receive(message) {
    if (message.id === latest?.id) pages.show(message.results, pageResult, message.error);
  }

  function start() {
    try {
      const worker = new Worker(new URL("mfem-worker.js", root));
      function fallback() {
        worker.terminate();
        dispatch = createWebsiteEngine(receive);
        if (latest) dispatch(latest);
      }
      worker.onmessage = ({data}) => data.fallback ? fallback() : receive(data);
      worker.onerror = event => { event.preventDefault(); fallback(); };
      dispatch = message => worker.postMessage(message);
    } catch {
      dispatch = createWebsiteEngine(receive);
    }
  }

  return function search(parsed, scope, partial) {
    query = parsed;
    latest = query ? {id: ++sequence, term: query.term, scope, partial} : null;
    pages.reset(!!query);
    if (!query) return;
    if (!dispatch) start();
    dispatch(latest);
  };
}
