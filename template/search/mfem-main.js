// Website pages and individual citations share pagination and keyboard navigation.
function resultList(id) {
  const results = document.getElementById(id);
  const status = results.parentElement.querySelector('[role="status"]');
  const more = results.parentElement.querySelector("button");
  let matches = [];
  let render;

  function appendBatch() {
    const start = results.children.length;
    for (const hit of matches.slice(start, start + 10)) results.append(render(hit));
    more.hidden = results.children.length >= matches.length;
  }

  more.addEventListener("click", () => {
    const next = results.children.length;
    appendBatch();
    results.children[next]?.querySelector("a")?.focus();
  });

  return {
    reset(active) {
      matches = [];
      results.replaceChildren();
      more.hidden = true;
      status.textContent = active ? "Searching…" : "";
      results.setAttribute("aria-busy", String(active));
    },
    show(hits, renderHit, error) {
      matches = hits;
      render = renderHit;
      const count = hits.length;
      status.textContent = error || (count ? count + (count === 1 ? " result." : " results.") : "No matches.");
      appendBatch();
      results.setAttribute("aria-busy", "false");
    }
  };
}

// Leave the MkDocs worker idle until a query includes website pages.
const searchWebsite = (() => {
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
  async function appendSources(article, hit) {
    if (!/^(examples|miniapps)\/#/.test(hit.location)) return;
    codeLinks ||= fetch(new URL("../data/code-links.json", root))
      .then(response => response.ok ? response.json() : {}).catch(() => ({}));
    const files = (await codeLinks)[hit.title];
    if (!Array.isArray(files)) return;
    const sources = document.createElement("p");
    sources.className = "code-links";
    sources.append("Source ");
    for (const path of files) {
      const link = document.createElement("a");
      link.href = "https://github.com/mfem/mfem/blob/master/" + path;
      link.textContent = path.replace(/^(examples|miniapps)\//, "");
      sources.append(link, " ");
    }
    article.append(sources);
  }

  function pageResult(hit) {
    const article = document.createElement("article");
    const heading = document.createElement("h3");
    const link = document.createElement("a");
    link.href = new URL("../" + hit.location, root);
    link.append(highlight(hit.title));
    const text = document.createElement("p");
    text.append(highlight(hit.summary));
    heading.append(link);
    article.append(heading, text);
    appendSources(article, hit);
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
  return (term, scope, partial, format) => {
    highlight = format;
    latest = term ? {id: ++sequence, term, scope, partial} : null;
    pages.reset(!!term);
    if (!term) return;
    if (!started) start();
    run();
  };
})();

// A publications-only search needs neither the MkDocs index nor the talk data.
const searchPublications = (() => {
  const papers = resultList("publication-results");
  let latest;
  return async query => {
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
  };
})();
