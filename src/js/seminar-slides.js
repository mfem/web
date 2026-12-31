// Search PDF page text on demand. The seminar page and its slide links also work without JS.
(() => {
  const form = document.getElementById("seminar-slide-search");
  const input = document.getElementById("slide-query");
  const status = document.getElementById("slide-search-status");
  const results = document.getElementById("slide-search-results");
  let indexRequest;
  let revision = 0;

  function loadSlides() {
    if (!indexRequest) {
      indexRequest = fetch("../data/seminar-slides.json")
        .then(response => {
          if (!response.ok) throw new Error(response.statusText);
          return response.json();
        })
        .catch(error => {
          indexRequest = null; // A later search can retry after a network error.
          throw error;
        });
    }
    return indexRequest;
  }

  function normalize(text) {
    return text.normalize("NFKC").replace(/\s+/g, " ").trim();
  }

  function findSlides(talks, query) {
    const groups = [];
    for (const talk of talks) {
      const hits = [];
      talk.pages.forEach((page, i) => {
        const text = normalize(page);
        const position = text.toLowerCase().indexOf(query);
        if (position < 0) return;
        const start = Math.max(0, position - 50);
        const end = Math.min(text.length, position + query.length + 70);
        const snippet = (start ? "…" : "") + text.slice(start, end) + (end < text.length ? "…" : "");
        hits.push({page: i + 1, snippet});
      });
      if (hits.length) groups.push({talk, hits});
    }
    return groups;
  }

  function addSlideLinks(group, talk, hits) {
    const list = document.createElement("ul");
    for (const hit of hits) {
      const link = document.createElement("a");
      link.href = "../pdf/seminar/" + encodeURIComponent(talk.pdf) + "#page=" + hit.page;
      link.textContent = "Slide " + hit.page;
      link.setAttribute("aria-label", link.textContent + " of " + talk.title);
      const item = document.createElement("li");
      item.append(link, " — " + hit.snippet);
      list.append(item);
    }
    group.append(list);
  }

  function showResults(groups) {
    const total = groups.reduce((count, group) => count + group.hits.length, 0);
    if (!total) {
      status.textContent = "No matching slides.";
      return;
    }
    const expandTalks = total <= 20;
    status.textContent = total + (total === 1 ? " matching slide." : " matching slides.");
    if (!expandTalks) status.textContent += " Select a talk to see its slides.";
    for (const {talk, hits} of groups) {
      const group = document.createElement("details");
      const heading = document.createElement("summary");
      heading.textContent = talk.speaker + " — " + talk.title + " (" + hits.length + ")";
      group.append(heading);
      // Broad searches can match thousands of pages. Expand those talks individually.
      if (expandTalks) {
        group.open = true;
        addSlideLinks(group, talk, hits);
      } else {
        group.addEventListener("toggle", () => addSlideLinks(group, talk, hits), {once: true});
      }
      results.append(group);
    }
  }

  function clearResults() {
    revision++;
    results.replaceChildren();
    status.textContent = "";
  }

  input.addEventListener("input", clearResults);
  form.addEventListener("submit", async event => {
    event.preventDefault();
    clearResults();
    const query = normalize(input.value).toLowerCase();
    if (!query) return;
    const submitted = revision;
    status.textContent = "Searching slides…";
    try {
      const talks = await loadSlides();
      if (submitted === revision) showResults(findSlides(talks, query));
    } catch {
      if (submitted === revision) status.textContent = "Could not load the slides index. Try searching again.";
    }
  });
  form.hidden = false;
})();
