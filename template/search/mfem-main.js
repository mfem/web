// Search page. Each column renders independently and keeps its own sort order.
import "./mfem-worker.js";
const {topicFor, searchQueries, foldName, highlight, matchText, createEngine, createWebsiteEngine, inflate}
  = globalThis.mfemSearch;

// Search form and browser history

function startSearch() {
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

  // Start the worker while the user types, before the debounce.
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
}

// Result lists and cards

// Build result cards with DOM nodes. All query, title and caption text stays plain text.

// The original array is in relevance order. Sort a copy so ties keep that order.
const titleOrder = new Intl.Collator("en", {numeric: true, sensitivity: "base"});
export function orderResults(ranked, mode) {
  if (mode === "az") return ranked.slice().sort((a, b) => titleOrder.compare(a.title, b.title));
  if (mode !== "oldest" && mode !== "recent") return ranked;
  return ranked.slice().sort((a, b) => {
    if (!a.year || !b.year) return Boolean(b.year) - Boolean(a.year);
    return mode === "oldest" ? a.year - b.year : b.year - a.year;
  });
}

// Each column keeps its own order, expanded cards and keyboard navigation.
export function resultList(results, pageSize = 10, order = orderResults) {
  const status = results.parentElement.querySelector('[role="status"]');
  const more = results.parentElement.querySelector("button");
  const controls = results.parentElement.querySelector(".search-sort");
  let cards = new WeakMap();
  let limit = pageSize;
  let ranked = [];
  let matches = [];
  let render;

  function appendBatch() {
    for (const hit of matches.slice(results.children.length, limit)) {
      if (!cards.has(hit)) cards.set(hit, render(hit));
      results.append(cards.get(hit));
    }
    more.hidden = results.children.length >= matches.length;
  }

  function reorder() {
    matches = order(ranked, controls.querySelector(":checked").value);
    results.replaceChildren();
    appendBatch();
  }

  more.addEventListener("click", () => {
    const next = results.children.length;
    limit += pageSize;
    appendBatch();
    results.children[next]?.querySelector("a, button, summary")?.focus();
  });

  return {
    reorder,
    reset(active) {
      cards = new WeakMap();
      render = null;
      limit = pageSize;
      ranked = matches = [];
      results.replaceChildren();
      controls.hidden = more.hidden = true;
      status.textContent = active ? "Searching…" : "";
      results.setAttribute("aria-busy", String(active));
    },
    show(hits, renderHit, message, pending = false) {
      ranked = hits;
      render = renderHit;
      const count = hits.length;
      controls.hidden = !count;
      status.textContent = message || (count ? count + (count === 1 ? " result." : " results.") : "No matches.");
      reorder();
      results.setAttribute("aria-busy", String(pending));
    }
  };
}

const root = new URL("../", import.meta.url);
const dateFormat = new Intl.DateTimeFormat(undefined, {timeZone: "UTC"});

function element(tag, ...children) {
  const node = document.createElement(tag);
  node.append(...children);
  return node;
}

function linkTo(href, title) {
  const link = element("a", title);
  link.href = new URL(href, root).href;
  return link;
}

function resultCard({title, byline, summary, heading = "h3"}) {
  const header = element("header", element(heading, title));
  if (byline) header.append(element("strong", byline));
  const badges = element("div");
  badges.className = "result-badges";
  header.append(badges);
  const article = element("article", header);
  if (summary) {
    const body = element("div", element("p", summary));
    body.className = "result-body";
    article.append(body);
  }
  return {article, badges};
}

function mediaLink(text, href, title, label = text) {
  const link = linkTo(href, text);
  link.setAttribute("aria-label", label + " of " + title);
  link.target = "_blank";
  link.rel = "noopener";
  return link;
}

function pdfUrl(talk) {
  return new URL("pdf/" + talk.collection + "/" + encodeURIComponent(talk.pdf), root).href;
}

function videoUrl(talk) {
  return talk.recording || "https://www.youtube.com/watch?v=" + encodeURIComponent(talk.video);
}

function timestamp(seconds) {
  const hours = Math.floor(seconds / 3600);
  const minutes = String(Math.floor(seconds / 60) % 60);
  return (hours ? hours + ":" + minutes.padStart(2, "0") : minutes) +
    ":" + String(seconds % 60).padStart(2, "0");
}

function icon(kind) {
  const symbol = element("span", kind === "video" ? "📺 " : "📄 ");
  symbol.setAttribute("aria-hidden", "true");
  return symbol;
}

function hitList(query, talk, kind, hits) {
  const list = element("ul");
  for (const hit of hits) {
    let link;
    if (kind === "paper") {
      const page = hit.at + 1;
      link = mediaLink("p." + page, talk.pdf + "#page=" + page, talk.title, "PDF page " + page);
    } else if (kind === "slides") {
      const page = hit.at + 1;
      link = mediaLink(talk.poster ? "Poster" : "p." + page, pdfUrl(talk) + "#page=" + page,
                       talk.title, talk.poster ? "Poster" : "Slide " + page);
    } else if (talk.untimed || talk.recording) {
      // An external player might not support YouTube's timestamp parameter.
      link = mediaLink("Recording", videoUrl(talk), talk.title);
    } else {
      link = mediaLink(timestamp(hit.at), videoUrl(talk) + "&t=" + hit.at + "s", talk.title);
    }
    link.prepend(icon(kind));
    const item = element("li", link);
    if (kind === "video" && talk.recording && !talk.untimed) {
      item.append(element("span", "Seek to " + timestamp(hit.at)));
    }
    if (hit.count > 1) item.append(element("span", "+" + (hit.count - 1)));
    if (hit.section) item.append(element("span", hit.section));
    const snippet = hit.snippet;
    const marked = highlight(query, snippet);
    item.append(element("p", kind === "paper" && snippet.endsWith(");") ? element("code", marked) : marked));
    list.append(item);
  }
  return list;
}

function countBadge(kind, count, label) {
  const description = element("span", " " + label + (count === 1 ? " match" : " matches"));
  description.className = "sr-only";
  const badge = element("span", icon(kind), count, description);
  badge.title = count + description.textContent;
  return badge;
}

// A resource without a matching passage still gets a direct link.
function badgesFor({talk, slides, video, related}, {videosOnly, collections}) {
  const badges = [];
  if (slides) badges.push(countBadge("slides", slides.count, talk.poster ? "poster" : "slide"));
  else if (talk.pdf && !videosOnly) badges.push(mediaLink(talk.poster ? "Poster" : "Slides", pdfUrl(talk), talk.title));
  if (video) badges.push(countBadge("video", video.count, "video"));
  else if (talk.video) badges.push(mediaLink("Recording", videoUrl(talk), talk.title));
  if (talk.date) {
    const date = element("time", dateFormat.format(new Date(talk.date)));
    date.dateTime = talk.date;
    badges.push(date);
  }
  if (collections.length > 1) badges.push(element("span", talk.label));
  if (related) badges.push(element("span", "Related term"));
  if (talk.notes) badges.push(element("span", "page notes"));
  if (talk.automatic) badges.push(element("span", "automatic transcript"));
  return badges;
}

function matchesPanel(query, source, kind, {count, first}, expand) {
  const panel = element("div", hitList(query, source, kind, [first]));
  if (count > 1) {
    const label = kind === "paper" ? "Show " + (count - 1) + " more matching " + (count === 2 ? "page" : "pages")
                                   : "Show more (" + (count - 1) + ")";
    const summary = element("summary", label);
    const more = element("details", summary);
    more.addEventListener("toggle", () => {
      summary.textContent = more.open ? "Show less" : label;
    });
    more.addEventListener("toggle", () => expand(source, kind, more), {once: true});
    panel.append(more);
  }
  return panel;
}

function sourceButtons(talk, panels, preferred) {
  const names = {slides: talk.poster ? "Poster" : "Slides", video: "Video", abstract: "Abstract"};
  const buttons = element("div");
  buttons.setAttribute("role", "group");
  buttons.setAttribute("aria-label", "Matches in " + (talk.title || talk.speaker));

  function select(kind) {
    panels.forEach((panel, i) => {
      panel.hidden = panel.dataset.kind !== kind;
      buttons.children[i].setAttribute("aria-pressed", String(!panel.hidden));
    });
  }

  for (const panel of panels) {
    const kind = panel.dataset.kind;
    const button = element("button", names[kind]);
    if (kind !== "abstract") button.prepend(icon(kind));
    button.type = "button";
    button.setAttribute("aria-controls", panel.id);
    button.addEventListener("click", () => select(kind));
    buttons.append(button);
  }
  select(preferred);
  return buttons;
}

function presentationCard(group, search, expand) {
  const {talk, slides, video} = group;
  const mark = text => highlight(search.nameQuery, text, true);
  const title = mark(talk.title || talk.speaker);
  const {article, badges} = resultCard({
    heading: "h4",
    title: talk.url ? linkTo(talk.url, title) : title,
    byline: talk.title && talk.speaker && mark(talk.speaker)
  });
  badges.append(...badgesFor(group, search));
  const kinds = ["slides", "video", "abstract"].filter(kind => group[kind]);
  if (!kinds.length) return article;

  const panels = kinds.map(kind => {
    const panel = kind === "abstract" ? element("div", element("p", mark(group.abstract)))
                                     : matchesPanel(search.query, talk, kind, group[kind], expand);
    panel.id = "hits-" + talk.key + "-" + kind;
    panel.dataset.kind = kind;
    return panel;
  });
  const body = element("div", ...panels);
  body.className = "result-body presentation-matches";
  if (panels.length > 1) {
    const preferVideo = video && (!slides ||
      (slides.related !== video.related ? slides.related : video.score > slides.score));
    body.prepend(sourceButtons(talk, panels, preferVideo ? "video" : "slides"));
  }
  article.append(body);
  return article;
}

export function compareResults(mode) {
  return (a, b) => {
    if (mode === "relevance") {
      if (a.related !== b.related) return a.related ? 1 : -1;
      if (a.priority !== b.priority) return b.priority - a.priority;
      if (a.score !== b.score) return b.score - a.score;
    } else {
      if (Boolean(a.talk.date) !== Boolean(b.talk.date)) return a.talk.date ? -1 : 1;
      const order = (a.talk.date || "").localeCompare(b.talk.date || "");
      if (order) return mode === "oldest" ? order : -order;
    }
    return (a.talk.title || a.talk.speaker).localeCompare(b.talk.title || b.talk.speaker) ||
      (b.talk.date || "").localeCompare(a.talk.date || "") || a.talk.key.localeCompare(b.talk.key);
  };
}

// Read the static indexes

// Read the ZIP directory once, then request just the compressed JSON entries
// needed for this search. Servers without byte ranges send one reusable Blob.
export function createIndexReader(request = fetch) {
  const url = "../data/search.zip";
  let directory;

  async function loadDirectory(length = 4096) {
    // A browser can serve a range from a cached ZIP even when the server
    // ignores ranges. Ask the server directly so we reuse a full reply once.
    const response = await request(url, {headers: {Range: "bytes=-" + length}, cache: "no-store"});
    if (!response.ok) throw new Error("Search archive unavailable");
    const tail = await response.blob();

    // tools/build_search.py writes a standard ZIP without comments or extra
    // fields. Its last 22 bytes give the central directory's length and offset.
    const footer = new DataView(await tail.slice(-22).arrayBuffer());
    if (footer.getUint32(0, true) !== 0x06054b50) throw new Error("Missing ZIP directory");
    const bytes = footer.getUint32(12, true);
    const size = footer.getUint32(16, true) + bytes + 22;
    if (response.status === 206) {
      const expected = "bytes " + Math.max(0, size - length) + "-" + (size - 1) + "/" + size;
      if (response.headers.get("Content-Range") !== expected || tail.size !== Math.min(length, size)) {
        throw new Error("Incomplete ZIP directory");
      }
      if (bytes + 22 > length) return loadDirectory(bytes + 22);
    } else if (tail.size !== size) {
      throw new Error("Incomplete search archive");
    }

    const view = new DataView(await tail.slice(-bytes - 22, -22).arrayBuffer());
    const files = new Map();
    const decoder = new TextDecoder();
    // Each record has a 46-byte header and filename. The corresponding local
    // file has a 30-byte header and the same filename before its deflate data.
    for (let pos = 0; pos < bytes;) {
      if (view.getUint32(pos, true) !== 0x02014b50) throw new Error("Invalid ZIP entry");
      const nameSize = view.getUint16(pos + 28, true);
      const name = decoder.decode(new Uint8Array(view.buffer, pos + 46, nameSize));
      const start = view.getUint32(pos + 42, true) + 30 + nameSize;
      const end = start + view.getUint32(pos + 20, true);
      const crc = view.getUint32(pos + 16, true);
      files.set(name, {start, end, crc});
      pos += 46 + nameSize;
    }
    return {files, tail, size};
  }

  return async (name, cache = "default") => {
    try {
      const index = await (directory ||= loadDirectory());
      const {files, tail, size} = index;
      const {start, end, crc} = files.get(name);
      const offset = size - tail.size;
      if (start >= offset) return tail.slice(start - offset, end - offset);

      // Give each entry its own cache key so a failed request cannot mask
      // the results from a different file.
      const source = url + "?v=" + size + "-" + crc + "&file=" + name;
      const range = start + "-" + (end - 1);
      const response = await request(source, {headers: {Range: "bytes=" + range}, cache});
      // A proxy may honor the directory range but return the whole ZIP here.
      // Keep just one copy if several entries were requested in parallel.
      if (response.status === 200) {
        if (index.download) await response.body?.cancel();
        const full = await (index.download ||= response.blob());
        if (full.size !== size) throw new Error("Incomplete search archive");
        index.tail = full;
        return full.slice(start, end);
      }
      if (response.status !== 206 || response.headers.get("Content-Range") !== "bytes " + range + "/" + size) {
        throw new Error("Missing search data: " + name);
      }
      const part = await response.blob();
      if (part.size !== end - start) throw new Error("Incomplete search data: " + name);
      return part;
    } catch (error) {
      directory = null;
      throw error;
    }
  };
}

const readPart = createIndexReader();
const readIndex = (file, cache) => readPart(file, cache).then(inflate);

// Website and presentation searches run in parallel. If workers are blocked
// or fail to start, run the same engine on the page.
function startWorker(name, engine, receive) {
  let dispatch;
  let latest;
  try {
    const worker = new Worker(new URL("./mfem-worker.js", import.meta.url), {name});
    worker.onmessage = async ({data}) => {
      if (!data.file) return receive(data);
      const part = await readPart(data.file, data.cache).catch(() => null);
      worker.postMessage({file: data.file, part});
    };
    worker.onerror = event => {
      event.preventDefault();
      worker.terminate();
      dispatch = engine(receive, readIndex);
      if (latest) dispatch(latest);
    };
    dispatch = message => worker.postMessage(message);
  } catch {
    dispatch = engine(receive, readIndex);
  }
  return message => {
    if (!message.key) latest = message;
    dispatch(message);
  };
}

// Website results

// Leave the MkDocs worker idle until a query includes website pages.
function createWebsiteSearch(pages) {
  let sequence = 0;
  let latest;
  let dispatch;
  let query;

  // The link table normally fits in the first request for the ZIP directory.
  let codeLinks;
  async function appendSources(sources, hit) {
    if (!/^(examples|miniapps)\/#/.test(hit.location)) return;
    codeLinks ||= readIndex("code-links.json").catch(() => {
      codeLinks = null;
      return null;
    });
    const links = await codeLinks;
    const files = links?.[hit.title];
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

  return function search(parsed, scope, partial) {
    query = parsed;
    latest = query ? {id: ++sequence, term: query.term, scope, partial} : null;
    pages.reset(!!query);
    if (!query) return;
    dispatch ||= startWorker("website", createWebsiteEngine, receive);
    dispatch(latest);
  };
}

// Publication results

// MkDocs indexes an entire year as one section. Read the published list instead
// so every term, including a negated term, applies to a single citation.
const publicationPage = new URL("../publications/", import.meta.url);
let catalog;
let pageIndex;

export function citation(text, heading, [paper, preprint]) {
  // Each entry starts with the authors, then the linked title and venue.
  const start = text.indexOf(paper.title);
  const authors = text.slice(0, start).trim().replace(/[,.]$/, "");
  let details = text.slice(start + paper.title.length).replace(/^[,.\s]+/, "");
  if (preprint) {
    details = details.replace(preprint.title, "").replace(/\s+(?:Also available as\s*)?\./, "").trim();
  }
  // Preprints can rely on the heading. Under “2015 and earlier” use the citation itself.
  const year = /^\d{4}$/.test(heading) ? heading : details.match(/\b(?:19|20)\d{2}\b/g)?.at(-1);
  if (year && !details.includes(year)) details += " " + year + ".";
  const content = [authors, paper.title, details, preprint?.title].join(" ");
  return {...paper, authors, details, year: year ? Number(year) : null, preprint, text: foldName(content)};
}

async function readPage() {
  const response = await fetch(publicationPage);
  if (!response.ok) throw new Error("Publications page unavailable");
  const doc = new DOMParser().parseFromString(await response.text(), "text/html");
  const entries = [];
  const text = node => node.textContent.replace(/\s+/g, " ").trim();
  for (const item of doc.querySelectorAll("#selected-publications ~ ol > li")) {
    const links = Array.from(item.querySelectorAll("a[href]"), a => ({title: text(a), href: a.href}));
    if (!links.length || links.some(link => !/^https?:\/\//.test(link.href))) continue;
    const heading = item.closest("ol").previousElementSibling;
    entries.push(citation(text(item), text(heading), links));
  }
  if (!entries.length) throw new Error("Missing publication list");
  return entries;
}

function loadPublications() {
  // Share pending requests across keystrokes and let the next query retry a failure.
  catalog ||= readPage().catch(error => {
    catalog = null;
    throw error;
  });
  return catalog;
}

export function preparePaperPages(records) {
  if (!records.length) throw new Error("Empty PDF index");
  return new Map(records.map(({source, pdf, pages}) => {
    if (!pdf.startsWith("https://")) throw new Error("Invalid PDF link");
    // Newlines separate independent expressions. Never turn them into spaces,
    // which could make a quoted phrase match unrelated parts of a page.
    return [source, {pdf, pages: pages.map(text => ({text, lower: text.toLowerCase()}))}];
  }));
}

function loadPaperPages() {
  pageIndex ||= readIndex("publication-pages.json")
    .then(preparePaperPages)
    .catch(error => {
      pageIndex = null;
      throw error;
    });
  return pageIndex;
}

// Prefer different matching words and readable context over repeated plot labels.
function paperExcerpt(text, ranges, query) {
  const passages = [];
  for (let i = 0; i < ranges.length;) {
    const offset = ranges[i][0];
    const start = text.lastIndexOf("\n", offset - 1) + 1;
    const next = text.indexOf("\n", offset);
    const end = next === -1 ? text.length : next;
    const matches = new Set();
    do {
      const [left, right] = ranges[i++];
      matches.add(text.slice(left, right).toLowerCase());
    } while (i < ranges.length && ranges[i][0] < end);
    const phrase = text.slice(start, end);
    const words = new Set(phrase.toLowerCase().match(/\p{L}{3,}/gu)).size;
    passages.push({phrase, matches: matches.size, words});
  }
  passages.sort((a, b) => b.matches - a.matches || b.words - a.words);
  const best = passages[0].phrase;
  // Show both parts of an AND query even when they occur in different passages.
  if (query.positive.length > 1 && !matchText(query, best)) {
    const other = passages.find(p => matchText(query, best + " … " + p.phrase));
    if (other) return "…" + best + " … " + other.phrase + "…";
  }
  return best.endsWith(");") ? best : "…" + best + "…";
}

function byRelevance(a, b) {
  if (Boolean(a.related) !== Boolean(b.related)) return a.related ? 1 : -1;
  return b.score - a.score;
}

function matchingPages(record, query) {
  const hits = [];
  for (const [at, page] of record.pages.entries()) {
    const match = matchText(query, page, paperExcerpt);
    if (!match) continue;
    // A broad partial query can match millions of positions. Keep only the
    // page and its rank, then find the excerpt when that page is shown.
    hits.push({at, score: match.score, related: match.related,
               get snippet() { return matchText(query, page, paperExcerpt).snippet; }});
  }
  return hits.sort(byRelevance);
}

export function findPublications(entries, {query, nameQuery}, index) {
  const matches = [];
  // Two-letter aliases such as PA and DG are also place names, units and
  // variables. For an alias alone require a title hit or supporting context
  // on that page (e.g. "assembly" for PA). This leaves explicit PA searches alone.
  const shortAlias = query.related?.atoms.length === 1 && query.related.atoms[0].value.length === 2;
  const context = shortAlias && query.atoms.at(-1).value;
  for (const paper of entries) {
    let citation = matchText(nameQuery, paper.text);
    if (context && citation?.related && !matchText(nameQuery, paper.title)) citation = null;
    const record = index?.get(paper.preprint?.href) || index?.get(paper.href);
    const hits = record && matchingPages(record, query);
    const first = hits?.[0];
    if (citation?.related && first && !first.related) citation = null;
    const best = citation || first;
    if (!best) continue;
    if (context && best.related && !citation &&
        !hits.some(hit => record.pages[hit.at].lower.includes(context))) continue;
    const result = hits?.length ? {...paper, pdf: record.pdf, hits} : paper;
    matches.push({paper: result, citation: !!citation, related: !!best.related, score: best.score});
  }
  // Direct matches precede aliases. Prefer citation hits within each group.
  matches.sort((a, b) => a.related - b.related || b.citation - a.citation || b.score - a.score);
  return matches.map(match => match.paper);
}

function publicationResult(paper, {query, nameQuery}) {
  const mark = text => highlight(nameQuery, text, true);
  const {article, badges} = resultCard({
    title: linkTo(paper.href, mark(paper.title)),
    byline: mark(paper.authors),
    summary: mark(paper.details)
  });
  if (paper.preprint) badges.append(linkTo(paper.preprint.href, mark(paper.preprint.title)));
  if (paper.hits) {
    // Prefer context over a lone token such as a link to mfem.org.
    const [top, next] = paper.hits;
    const first = next && top.related === next.related && !/\s/.test(top.snippet) && /\s/.test(next.snippet)
      ? next : top;
    const preview = {first, count: paper.hits.length};
    const panel = matchesPanel(query, paper, "paper", preview, (source, kind, more) => {
      const rest = source.hits.filter(hit => hit !== first).sort((a, b) => a.at - b.at);
      more.append(hitList(query, source, kind, rest));
    });
    panel.className = "result-body presentation-matches";
    article.append(panel);
  }
  return article;
}

function createPublicationSearch(papers) {
  let sequence = 0;
  let index;
  return async function search(queries, includePapers) {
    const id = ++sequence;
    papers.reset(!!queries);
    if (!queries) return;
    try {
      const loading = includePapers && !index && loadPaperPages().catch(() => null);
      const entries = await loadPublications();
      if (id !== sequence) return;
      const render = paper => publicationResult(paper, queries);
      if (loading) {
        // Keep citations usable on a slow connection or if the PDF index fails.
        const citations = findPublications(entries, queries);
        papers.show(citations, render, "Searching PDFs…", true);
        const loaded = await loading;
        if (id !== sequence) return;
        index = loaded;
        if (!index) {
          papers.show(citations, render, "PDF search unavailable. Showing citation matches only.");
          return;
        }
        document.getElementById("paper-count").textContent = index.size + " ";
      }
      papers.show(findPublications(entries, queries, includePapers ? index : null), render);
    } catch {
      if (id === sequence) papers.show([], null, "Publication search unavailable. Search again to retry.");
    }
  };
}

// Presentation results

function createPresentationSearch(talks) {
  let current;
  let dispatch;
  let sequence = 0;

  function start() {
    dispatch ||= startWorker("presentations", createEngine, receive);
  }

  function cancel() {
    if (!current) return;
    current = null;
    // A pending catalog should not start media downloads after a scope change.
    dispatch({term: ""});
  }

  function search(queries, scope, collections, partial) {
    talks.reset(!!queries);
    if (!queries) return cancel();
    start();
    const videosOnly = scope === "videos";
    document.getElementById("seminar-more").textContent = videosOnly ? "Show more recordings" : "Show more talks";
    const request = {id: ++sequence, term: queries.query.term, partial, collections, videosOnly};
    current = {...request, ...queries, scope, reports: new Map(), expansions: new Map()};
    dispatch(request);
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
      render(current);
    } else if (!current.frame) {
      current.frame = requestAnimationFrame(() => {
        if (message.id === current?.id) render(current);
      });
    }
  }

  function isPending() {
    return current.reports.size < current.collections.length ||
      Array.from(current.reports.values()).some(report => report.pending);
  }

  function render(search) {
    search.frame = null;
    const reports = Array.from(search.reports.values());
    const pending = isPending();
    const matches = reports.flatMap(r => r.results);
    const count = matches.length;
    const messages = [];
    const noun = search.videosOnly ? "recording" : search.scope === "seminar" ? "talk" : "presentation";
    const label = search.scope === "all" ? "result" : "matching " + noun;
    if (count) messages.push(count + " " + label + (count === 1 ? "." : "s."));
    if (pending) messages.push("Searching…");
    const errors = new Set(reports.flatMap(r => r.errors));
    if (errors.has("catalog")) messages.push("Talk catalog unavailable.");
    if (errors.has("slides")) messages.push("Slide index unavailable.");
    if (errors.has("transcripts")) messages.push("Transcript index unavailable.");
    if (errors.size) messages.push("Search again to retry.");
    talks.show(matches, group => presentationCard(group, search, expand), messages.join(" "), pending);
  }

  return {start, search, cancel};
}

if (typeof document !== "undefined") startSearch();
