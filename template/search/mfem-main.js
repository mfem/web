import {topicFor} from "./mfem-topics.js";
import {searchQueries} from "./query.js";
import {compareResults, resultList, linkTo} from "./results.js";
import {createPresentationSearch} from "./presentations.js";
import {createWebsiteSearch} from "./website.js";
import {createPublicationSearch} from "./publications.js";

const presentations = document.getElementById("seminar-search-widget");
const selector = document.getElementById("search-source");
const partialMatch = document.getElementById("partial-match");
const includePapers = document.getElementById("include-papers");
const documents = document.getElementById("search-documents");
const publications = document.getElementById("search-publications");
const jumps = document.getElementById("search-jumps");
const form = document.getElementById("seminar-search");
const input = document.getElementById("mkdocs-search-query");
const defaultPlaceholder = input.placeholder;
const resources = document.getElementById("search-resources");
const syntaxError = document.getElementById("search-error");

const pages = resultList(document.getElementById("mkdocs-search-results"));
const papers = resultList(document.getElementById("publication-results"));
const talks = resultList(document.getElementById("seminar-results"), 12,
                         (groups, mode) => groups.slice().sort(compareResults(mode)));
const searchWebsite = createWebsiteSearch(pages);
const searchPublications = createPublicationSearch(papers);
const talkSearch = createPresentationSearch(talks);

function showResources(term) {
  resources.replaceChildren();
  if (!term) return;
  const topic = topicFor(term);
  if (!topic) return;
  if (topic.links.length) {
    const paragraph = document.createElement("p");
    for (const [name, path] of topic.links) {
      if (paragraph.childNodes.length) paragraph.append(" · ");
      paragraph.append(linkTo(path, name));
    }
    paragraph.prepend("Suggested links: ");
    resources.append(paragraph);
  }
  if (topic.aliases.length) {
    const help = document.createElement("p");
    help.className = "help-block";
    help.textContent = "Also searching for " + topic.aliases.join(", ") + ". Use quotes for exact spelling.";
    resources.append(help);
  }
}

// The workshop options are the same collection names used by the builder.
const workshops = Array.from(selector.options, option => option.value).filter(name => /^workshop\d\d$/.test(name));
function collectionsFor(scope) {
  if (scope === "workshops") return workshops;
  if (["videos", "all", "talks"].includes(scope)) return ["seminar", ...workshops, "other"];
  if (scope === "seminar" || workshops.includes(scope)) return [scope];
  return [];
}

let timer;
let publicationQuery;

// Preserve the existing "sort" parameter for links to presentations.
const sortActions = {
  "website-sort": pages.reorder,
  "publication-sort": papers.reorder,
  sort: talks.reorder
};

let editing = false;
let lastSearch;
function updateUrl(live) {
  const url = new URL(location.href);
  function set(name, value) {
    if (value) url.searchParams.set(name, value);
    else url.searchParams.delete(name);
  }
  const term = input.value.trim();
  set("q", term);
  for (const name of Object.keys(sortActions)) {
    const {value} = form.elements.namedItem(name);
    set(name, term && value !== "relevance" && value);
  }
  set("source", selector.value !== "all" && selector.value);
  set("partial", partialMatch.checked && "1");
  set("citations", !includePapers.checked && "1");
  if (url.href !== location.href) {
    if (live && editing) history.replaceState(null, "", url);
    else history.pushState(null, "", url);
  }
  lastSearch = location.search;
  editing = Boolean(live && term);
}

// Toggling PDF search should leave expanded presentations and website results alone.
function searchPapers(scope) {
  const publicationsOnly = scope === "publications";
  const examples = publicationsOnly && includePapers.checked;
  document.getElementById("include-paper-label").hidden = scope !== "all" && !publicationsOnly;
  document.getElementById("general-examples").hidden = examples;
  document.getElementById("paper-examples").hidden = !examples;
  input.placeholder = !publicationsOnly ? defaultPlaceholder : includePapers.checked ?
    "Title, author, journal, year or text in a paper" : "Title, author, journal or year";
  searchPublications(publicationQuery, includePapers.checked);
}

function search(live = false, fromHistory = false) {
  clearTimeout(timer);
  timer = null;
  if (fromHistory) editing = false;
  else updateUrl(live);

  const scope = selector.value;
  const partial = partialMatch.checked;
  const collections = collectionsFor(scope);
  let queries;
  syntaxError.textContent = "";
  input.removeAttribute("aria-invalid");
  input.removeAttribute("aria-errormessage");
  try {
    queries = searchQueries(input.value, partial);
  } catch (error) {
    input.setAttribute("aria-invalid", "true");
    input.setAttribute("aria-errormessage", syntaxError.id);
    syntaxError.textContent = error.message;
  }

  // One scope takes the full row. All MFEM shows three independent columns.
  const term = queries?.query?.term || "";
  const all = scope === "all";
  const selected = collections.length ? presentations : scope === "publications" ? publications : documents;
  for (const section of [documents, publications, presentations]) {
    section.hidden = !term || (!all && section !== selected);
    section.className = all ? "col-md-4" : "col-md-12";
  }
  jumps.hidden = !term || !all;
  showResources(term);
  searchWebsite(documents.hidden ? null : queries.query, scope, partial);
  publicationQuery = publications.hidden ? null : queries;
  searchPapers(scope);
  talkSearch.search(presentations.hidden ? null : queries, scope, collections, partial);
}

function restore() {
  // Following a same-page anchor must not reset expanded matches.
  if (lastSearch === location.search) return;
  const params = new URLSearchParams(location.search);
  const term = params.get("q") || "";
  const scope = params.get("source") || "all";
  const partial = params.get("partial") === "1";
  const fullText = params.get("citations") !== "1";
  const papersChanged = includePapers.checked !== fullText;
  const newQuery = lastSearch === undefined || term.trim() !== input.value.trim() ||
    selector.value !== scope || partialMatch.checked !== partial;
  lastSearch = location.search;
  editing = false;
  input.value = term;
  partialMatch.checked = partial;
  includePapers.checked = fullText;
  selector.value = scope;
  if (!selector.value) selector.value = "all";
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
  else if (papersChanged) searchPapers(scope);
}

// Fetch the small worker modules as the user starts typing, before the debounce.
// Only a valid query can start an index request.
input.addEventListener("focus", () => {
  if (collectionsFor(selector.value).length) talkSearch.start();
});
input.addEventListener("input", () => {
  clearTimeout(timer);
  talkSearch.cancel();
  if (input.value.trim()) timer = setTimeout(() => search(true), 250);
  else search();
});
selector.addEventListener("change", () => search());
partialMatch.addEventListener("change", () => search());
includePapers.addEventListener("change", () => {
  if (timer) return search();
  updateUrl(false);
  searchPapers(selector.value);
});
// Try an example without resetting the current category or checkboxes.
document.getElementById("search-help").addEventListener("click", event => {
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
      if (timer) return search();
      updateUrl(false);
      reorder();
    });
  }
}
window.addEventListener("popstate", restore);
restore();
