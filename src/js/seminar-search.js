import {topicFor} from "./mfem-topics.js";
import {highlight, presentationQueries} from "./seminar-query.js";
import {compareResults, hitList, resultCard} from "./presentation-results.js";

const widget = document.getElementById("seminar-search-widget");
const selector = document.getElementById("search-source");
const partialMatch = document.getElementById("partial-match");
const documents = document.getElementById("search-documents");
const publications = document.getElementById("search-publications");
const jumps = document.getElementById("search-jumps");
const localForm = `
  <form id="seminar-search" role="search" aria-label="Search presentations">
    <input id="seminar-query" class="form-control" type="search" name="q"
           placeholder="Speaker, topic or phrase" aria-describedby="seminar-search-help">
    <button type="submit" aria-label="Search"><i class="fa fa-search" aria-hidden="true"></i></button>
  </form>
  <div id="search-resources"></div>`;
const localIntro = `
  <div class="presentation-intro">
    <label for="seminar-query">Search FEM@LLNL talks, slides and recordings as you type.</label>
    <details>
      <summary>Search tips</summary>
      <p id="seminar-search-help">Use quotes for an exact phrase, or combine terms with AND, OR, NOT and parentheses.</p>
    </details>
  </div>`;
widget.innerHTML = `
${selector ? "<h2>Presentations</h2>" : localIntro}
<div class="search-panel">
  ${selector ? "" : localForm}
  <div class="search-status">
    <div id="seminar-sort-controls" class="search-sort" role="radiogroup" aria-label="Sort presentations" hidden>
      <span>Sort by</span>
      <label><input type="radio" name="sort" form="seminar-search" value="relevance" checked> Relevance</label>
      <label><input type="radio" name="sort" form="seminar-search" value="recent"> ${selector ? "Newest" : "Most Recent"}</label>
      <label><input type="radio" name="sort" form="seminar-search" value="oldest"> Oldest</label>
    </div>
    <span id="seminar-status" role="status"></span>
  </div>
  <div id="seminar-results"></div>
  <button id="seminar-more" type="button" class="btn btn-default" hidden>Show more talks</button>
</div>`;

const form = document.getElementById("seminar-search");
const input = document.getElementById(selector ? "mkdocs-search-query" : "seminar-query");
const defaultPlaceholder = input.placeholder;
const resources = document.getElementById("search-resources");
const sort = form.elements.namedItem("sort");
const sortControls = document.getElementById("seminar-sort-controls");
const status = document.getElementById("seminar-status");
const syntaxError = document.getElementById("search-error") || status;
const results = document.getElementById("seminar-results");
const more = document.getElementById("seminar-more");
const pageSize = 12;
const source = widget.dataset.source;
if (source === "videos") {
  input.labels[0].textContent = "Search recordings by speaker, topic or phrase.";
  more.textContent = "Show more recordings";
} else if (source.startsWith("workshop")) {
  input.labels[0].textContent = "Search this workshop’s talks, slides and recordings.";
}

function showResources(term) {
  resources.replaceChildren();
  if (!term) return;
  const topic = topicFor(term);
  const links = topic ? [...topic.links] : [];
  if (!selector) {
    const params = new URLSearchParams({q: term});
    links.push(["Search all MFEM", "search/?" + params]);
  }
  if (links.length) {
    const paragraph = document.createElement("p");
    for (const [name, path] of links) {
      if (paragraph.childNodes.length) paragraph.append(" · ");
      const link = document.createElement("a");
      link.href = new URL(path, new URL("../", import.meta.url));
      link.textContent = name;
      paragraph.append(link);
    }
    resources.append(paragraph);
  }
  if (topic?.aliases.length) {
    const help = document.createElement("p");
    help.className = "help-block";
    help.textContent = "Also searching for " + topic.aliases.join(", ") + ". Use quotes for exact spelling.";
    resources.append(help);
  }
}

let directory;
async function collectionsFor(scope) {
  if (!["videos", "all", "workshops", "talks"].includes(scope)) return [scope];
  if (!directory) {
    const response = await fetch(new URL("../data/presentations.json", import.meta.url), {cache: "no-cache"});
    if (!response.ok) throw new Error("Presentation catalog unavailable. Search again to retry.");
    directory = Object.keys(await response.json());
  }
  return scope === "workshops" ? directory.filter(name => name.startsWith("workshop")) : directory;
}

let current;
let revision = 0;
let timer;
let dispatch;

// Some browsers and content policies disable module workers. Use exactly the
// same engine in the page in that case, including when startup fails asynchronously.
function startEngine() {
  function fallback() {
    let engine;
    dispatch = async message => {
      try {
        engine ||= import("./presentation-engine.js").then(module => module.createSearch(receive));
        (await engine)(message);
      } catch {
        if (current?.id !== message.id) return;
        dispatch = null;
        results.setAttribute("aria-busy", "false");
        status.textContent = "Search unavailable. Search again to retry.";
      }
    };
  }
  try {
    const worker = new Worker(new URL("./presentation-worker.js", import.meta.url), {type: "module"});
    worker.onmessage = event => receive(event.data);
    worker.onerror = event => {
      event.preventDefault();
      worker.terminate();
      fallback();
      if (current) search(false, true);
    };
    dispatch = message => worker.postMessage(message);
  } catch {
    fallback();
  }
}

function expand(talk, kind, target) {
  if (!current) return;
  current.expansions.set(talk.key + kind, {talk, target});
  dispatch({id: current.id, key: talk.key, kind});
}

function receive(message) {
  if (message.id !== current?.id) return;
  if (message.key) {
    const {key, kind, hits} = message;
    const expansion = current.expansions.get(key + kind);
    if (!expansion) return;
    current.expansions.delete(key + kind);
    expansion.target.append(hitList(current.query, expansion.talk, kind, hits));
    return;
  }
  current.reports.set(message.collection, message);
  // Coalesce intermediate reports, but don't add a frame of latency to a
  // complete result when all the data is already cached.
  if (!message.pending && !isPending()) {
    cancelAnimationFrame(current.frame);
    render();
  } else if (!current.frame) {
    current.frame = requestAnimationFrame(() => {
      if (message.id === current?.id) render();
    });
  }
}

function isPending() {
  return current.reports.size < current.collections.length ||
    Array.from(current.reports.values()).some(report => report.pending);
}

function render() {
  current.frame = null;
  const reports = Array.from(current.reports.values());
  const pending = isPending();
  const matches = reports.flatMap(r => r.results).sort(compareResults(sort.value));
  const count = matches.length;
  const messages = [];
  const noun = current.videosOnly ? "recording" : current.scope === "seminar" ? "talk" : "presentation";
  const label = current.scope === "all" ? "result" : "matching " + noun;
  if (count) messages.push(count + " " + label + (count === 1 ? "." : "s."));
  if (pending) messages.push("Searching…");
  const errors = new Set(reports.flatMap(r => r.errors));
  if (errors.has("catalog")) messages.push("Talk catalog unavailable.");
  if (errors.has("slides")) messages.push("Slide index unavailable.");
  if (errors.has("transcripts")) messages.push("Transcript index unavailable.");
  if (errors.size) messages.push("Search again to retry.");
  status.textContent = messages.join(" ") || "No matches.";
  sortControls.hidden = !count;
  more.hidden = count <= current.limit;
  const focus = document.activeElement;
  const cards = [];
  for (const group of matches.slice(0, current.limit)) {
    const {key} = group.talk;
    // Keep the selected tabs and expanded hits as other collections arrive.
    const previous = current.cards.get(key);
    if (!previous || previous.slides !== !!group.slides || previous.video !== !!group.video) {
      const card = resultCard(group, current, expand, previous?.card);
      current.cards.set(key, {card, slides: !!group.slides, video: !!group.video});
    }
    cards.push(current.cards.get(key).card);
  }
  results.replaceChildren(...cards);
  if (results.contains(focus)) focus.focus({preventScroll: true});
  results.setAttribute("aria-busy", String(pending));
}

// Keep the existing "sort" links for presentations. Only the active column
// needs to redraw when its order changes.
const sortActions = {sort: () => { if (current) render(); }};
if (selector) {
  sortActions["website-sort"] = websiteSearch.reorder;
  sortActions["publication-sort"] = publicationSearch.reorder;
}

let editing = false;
let lastSearch;
function updateUrl(live) {
  const url = new URL(location.href);
  const term = input.value.trim();
  if (term) url.searchParams.set("q", term);
  else url.searchParams.delete("q");
  for (const name of Object.keys(sortActions)) {
    const {value} = form.elements.namedItem(name);
    if (term && value !== "relevance") url.searchParams.set(name, value);
    else url.searchParams.delete(name);
  }
  if (selector) {
    if (selector.value === "all") url.searchParams.delete("source");
    else url.searchParams.set("source", selector.value);
    if (partialMatch.checked) url.searchParams.set("partial", "1");
    else url.searchParams.delete("partial");
  }
  if (url.href !== location.href) {
    if (live && editing) history.replaceState(null, "", url);
    else history.pushState(null, "", url);
  }
  lastSearch = location.search;
  editing = Boolean(live && term);
}

// A scoped search uses the full row. All MFEM shows the three groups together.
function searchSite(term, scope, queries) {
  const all = scope === "all";
  const selected = includesTalks(scope) ? widget : scope === "publications" ? publications : documents;
  for (const section of [documents, publications, widget]) {
    section.hidden = !term || (!all && section !== selected);
    section.className = all ? "col-md-4" : "col-md-12";
  }
  jumps.hidden = !term || !all;
  input.placeholder = scope === "publications" ? "Title, author, journal or year" : defaultPlaceholder;
  websiteSearch.search(documents.hidden ? "" : term, scope, partialMatch.checked, text => highlight(queries.query, text));
  publicationSearch.search(publications.hidden ? null : queries.nameQuery);
}

async function search(live = false, fromHistory = false) {
  clearTimeout(timer);
  const id = ++revision;
  current = null;
  sortControls.hidden = more.hidden = true;
  results.replaceChildren();
  results.setAttribute("aria-busy", "false");
  syntaxError.textContent = status.textContent = "";
  input.removeAttribute("aria-invalid");
  input.removeAttribute("aria-errormessage");
  const term = input.value.trim();
  if (fromHistory) editing = false;
  else updateUrl(live);
  const scope = selector?.value || source;
  const partial = partialMatch?.checked;
  let queries;
  try {
    if (term) queries = presentationQueries(term, partial);
  } catch (error) {
    if (selector) searchSite("", scope);
    resources.replaceChildren();
    input.setAttribute("aria-invalid", "true");
    input.setAttribute("aria-errormessage", syntaxError.id);
    syntaxError.textContent = error.message;
    return;
  }
  if (selector) searchSite(term, scope, queries);
  showResources(term);
  if (!term || !includesTalks(scope)) return;

  const videosOnly = scope === "videos";
  results.setAttribute("aria-busy", "true");
  status.textContent = "Searching…";
  if (!dispatch) startEngine();
  try {
    const collections = await collectionsFor(scope);
    if (id !== revision) return;
    current = {id, scope, collections, videosOnly, ...queries, limit: pageSize,
               reports: new Map(), cards: new Map(), expansions: new Map()};
    dispatch({id, term, partial, collections, videosOnly});
  } catch (error) {
    if (id !== revision) return;
    status.textContent = error.message;
    results.setAttribute("aria-busy", "false");
  }
}

function includesTalks(scope) {
  return ["all", "talks", "seminar", "videos"].includes(scope) || scope.startsWith("workshop");
}

function restore() {
  // Following a same-page anchor must not reset expanded matches.
  if (lastSearch === location.search) return;
  const params = new URLSearchParams(location.search);
  const term = params.get("q") || "";
  const scope = params.get("source") || "all";
  const partial = params.get("partial") === "1";
  const newQuery = lastSearch === undefined || term.trim() !== input.value.trim() ||
    (selector && (selector.value !== scope || partialMatch.checked !== partial));
  lastSearch = location.search;
  editing = false;
  input.value = term;
  if (selector) {
    partialMatch.checked = partial;
    selector.value = scope;
    if (!selector.value) selector.value = "all";
  }
  for (const [name, reorder] of Object.entries(sortActions)) {
    const radios = form.elements.namedItem(name);
    const mode = params.get(name);
    const selected = Array.from(radios).find(radio => radio.value === mode) || radios[0];
    if (!selected.checked) {
      selected.checked = true;
      if (!newQuery) reorder();
    }
  }
  if (newQuery) search(false, true);
}

// Fetch the small worker modules as the user starts typing, before the debounce.
// Only a valid query can start an index request.
input.addEventListener("focus", () => {
  if (!dispatch && includesTalks(selector?.value || source)) startEngine();
});
input.addEventListener("input", () => {
  clearTimeout(timer);
  current = null;
  const id = ++revision;
  if (dispatch) dispatch({id, term: ""});
  if (input.value.trim()) timer = setTimeout(() => search(true), 250);
  else search();
});
selector?.addEventListener("change", () => search());
partialMatch?.addEventListener("change", () => search());
// Try an example without resetting the current category or either checkbox.
document.getElementById("search-help")?.addEventListener("click", event => {
  const link = event.target.closest("a");
  if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  input.value = new URL(link.href).searchParams.get("q");
  input.focus();
  search();
});
form.addEventListener("submit", event => { event.preventDefault(); search(); });
for (const [name, reorder] of Object.entries(sortActions)) {
  for (const radio of form.elements.namedItem(name)) {
    radio.addEventListener("change", () => {
      updateUrl(false);
      reorder();
    });
  }
}
more.addEventListener("click", () => {
  if (!current) return;
  const next = current.limit;
  current.limit += pageSize;
  render();
  results.children[next]?.querySelector("a, button[aria-selected=true], summary")?.focus();
});
window.addEventListener("popstate", restore);
widget.hidden = false;
restore();
