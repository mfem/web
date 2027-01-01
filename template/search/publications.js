import {foldName, highlight, matchText} from "./query.js";
import {hitList, matchesPanel, resultCard, linkTo} from "./results.js";

// MkDocs indexes an entire year as one section. Read the published list instead
// so every term, including a negated term, applies to a single citation.
const page = new URL("../publications/", import.meta.url);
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
  const response = await fetch(page);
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
  pageIndex ||= fetch(new URL("../data/publication-pages.json", import.meta.url))
    .then(response => {
      if (!response.ok) throw new Error("PDF index unavailable");
      return response.json();
    })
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

export function createPublicationSearch(papers) {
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
