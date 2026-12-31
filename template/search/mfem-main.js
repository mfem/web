// The same input drives the native MkDocs index and the presentation search.
// Leave the documentation worker idle until a query includes documentation.
const searchDocumentation = (() => {
  const root = new URL(".", document.currentScript.src);
  const status = document.getElementById("documentation-status");
  const results = document.getElementById("mkdocs-search-results");
  const more = document.getElementById("documentation-more");
  const batch = 10;
  let sequence = 0;
  let latest;
  let started = false;
  let ready = false;
  let worker;
  let matches = [];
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

  function appendPages() {
    const start = results.children.length;
    for (const hit of matches.slice(start, start + batch)) {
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
      results.append(article);
    }
    more.hidden = results.children.length >= matches.length;
  }

  more.addEventListener("click", () => {
    const next = results.children.length;
    appendPages();
    results.children[next]?.querySelector("a")?.focus();
  });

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
      matches = message.results;
      const count = matches.length;
      status.textContent = message.error || (count ? count + (count === 1 ? " result." : " results.") : "No matches.");
      appendPages();
      results.setAttribute("aria-busy", "false");
    }
  }

  function unavailable() {
    worker?.terminate();
    worker = null;
    started = ready = false;
    if (!latest) return;
    results.setAttribute("aria-busy", "false");
    status.textContent = "Documentation search unavailable. Search again to retry.";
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
  return (term, scope, format) => {
    highlight = format;
    matches = [];
    results.replaceChildren();
    more.hidden = true;
    status.textContent = "";
    latest = term ? {id: ++sequence, term, scope} : null;
    results.setAttribute("aria-busy", String(!!term));
    if (!term) return;
    status.textContent = "Searching…";
    if (!started) start();
    run();
  };
})();
