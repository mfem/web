// The original array is in relevance order. Sort a copy so ties keep that order.
const titleOrder = new Intl.Collator("en", {numeric: true, sensitivity: "base"});
function orderResults(ranked, mode) {
  if (mode === "az") return ranked.slice().sort((a, b) => titleOrder.compare(a.title, b.title));
  if (mode !== "oldest" && mode !== "recent") return ranked;
  return ranked.slice().sort((a, b) => {
    if (!a.year || !b.year) return Boolean(b.year) - Boolean(a.year);
    return mode === "oldest" ? a.year - b.year : b.year - a.year;
  });
}

// Website pages and individual citations share sorting, pagination and keyboard navigation.
function resultList(id) {
  const results = document.getElementById(id);
  const status = results.parentElement.querySelector('[role="status"]');
  const more = results.parentElement.querySelector("button");
  const controls = results.parentElement.querySelector(".search-sort");
  const pageSize = 10;
  let ranked = [];
  let matches = [];
  let render;

  function appendBatch(size = pageSize) {
    const start = results.children.length;
    for (const hit of matches.slice(start, start + size)) results.append(render(hit));
    more.hidden = results.children.length >= matches.length;
  }

  function reorder() {
    const visible = results.children.length;
    matches = orderResults(ranked, controls.querySelector(":checked").value);
    results.replaceChildren();
    appendBatch(visible || pageSize);
  }

  more.addEventListener("click", () => {
    const next = results.children.length;
    appendBatch();
    results.children[next]?.querySelector("a")?.focus();
  });

  return {
    reorder,
    reset(active) {
      ranked = matches = [];
      results.replaceChildren();
      controls.hidden = more.hidden = true;
      status.textContent = active ? "Searching…" : "";
      results.setAttribute("aria-busy", String(active));
    },
    show(hits, renderHit, error) {
      ranked = hits;
      render = renderHit;
      const count = hits.length;
      controls.hidden = !count;
      status.textContent = error || (count ? count + (count === 1 ? " result." : " results.") : "No matches.");
      reorder();
      results.setAttribute("aria-busy", "false");
    }
  };
}

// Leave the MkDocs worker idle until a query includes website pages.
const websiteSearch = (() => {
  const root = new URL(".", document.currentScript.src);
  const pages = resultList("mkdocs-search-results");
  let sequence = 0;
  let latest;
  let started = false;
  let ready = false;
  let worker;
  let highlight;

  // Load the small list of existing GitHub links only for visible code results.
  let codeLinks;
  async function appendSources(sources, hit) {
    if (!/^(examples|miniapps)\/#/.test(hit.location)) return;
    codeLinks ||= fetch(new URL("../data/code-links.json", root))
      .then(response => response.ok ? response.json() : {}).catch(() => ({}));
    const files = (await codeLinks)[hit.title];
    if (!Array.isArray(files)) return;
    sources.classList.add("code-links");
    sources.append("Source ");
    for (const path of files) {
      const link = document.createElement("a");
      link.href = "https://github.com/mfem/mfem/blob/master/" + path;
      link.textContent = path.replace(/^(examples|miniapps)\//, "");
      sources.append(link, " ");
    }
  }

  function pageResult(hit) {
    const article = document.getElementById("search-result-card").content.firstElementChild.cloneNode(true);
    const link = document.createElement("a");
    link.href = new URL("../" + hit.location, root);
    link.append(highlight(hit.title));
    article.querySelector("h3").append(link);
    appendSources(article.querySelector(".result-badges"), hit);
    if (hit.summary) article.querySelector("p").append(highlight(hit.summary));
    else article.querySelector(".result-body").remove();
    return article;
  }

  function run() {
    if (!latest || !ready) return;
    if (worker) worker.postMessage(latest);
    else queryDocuments(latest);
  }

  function receive(message) {
    if (message.unavailable) unavailable();
    else if (message.allowSearch) {
      ready = true;
      run();
    } else if (latest && message.id === latest.id) {
      pages.show(message.results, pageResult, message.error);
    }
  }

  function unavailable() {
    worker?.terminate();
    worker = null;
    started = ready = false;
    if (!latest) return;
    pages.show([], null, "Website search unavailable. Search again to retry.");
  }

  function fallback() {
    worker?.terminate();
    worker = null;
    ready = false;
    $.getScript(new URL("mfem-worker.js", root).href).done(() => {
      // The generated MkDocs loader also supports running in the page.
      window.base_path = root.pathname;
      window.init();
    }).fail(unavailable);
  }

  function start() {
    started = true;
    try {
      worker = new Worker(new URL("mfem-worker.js", root));
      worker.onmessage = event => receive(event.data);
      worker.onerror = event => { event.preventDefault(); fallback(); };
      worker.postMessage({init: true});
    } catch {
      fallback();
    }
  }

  document.addEventListener("mfem-document-results", event => receive(event.detail));
  function search(term, scope, partial, format) {
    highlight = format;
    latest = term ? {id: ++sequence, term, scope, partial} : null;
    pages.reset(!!term);
    if (!term) return;
    if (!started) start();
    run();
  }
  return {search, reorder: pages.reorder};
})();

// A publications-only search needs neither the MkDocs index nor the talk data.
const publicationSearch = (() => {
  const papers = resultList("publication-results");
  let latest;
  async function search(query) {
    latest = query;
    papers.reset(!!query);
    if (!query) return;
    try {
      const {loadPublications, findPublications, publicationResult} = await import("../js/publications.js");
      const entries = await loadPublications();
      if (latest !== query) return;
      papers.show(findPublications(entries, query), paper => publicationResult(paper, query));
    } catch {
      if (latest === query) papers.show([], null, "Publication search unavailable. Search again to retry.");
    }
  }
  return {search, reorder: papers.reorder};
})();
