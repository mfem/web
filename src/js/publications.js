import {foldName, highlight, matchText} from "./seminar-query.js";

// MkDocs indexes an entire year as one section. Read the published list instead
// so every term, including a negated term, applies to a single citation.
const page = new URL("../publications/", import.meta.url);
let catalog;

export function citation(text, year, [paper, preprint]) {
  // Each entry starts with the authors, then the linked title and venue.
  const start = text.indexOf(paper.title);
  const authors = text.slice(0, start).trim().replace(/[,.]$/, "");
  let details = text.slice(start + paper.title.length).replace(/^[,.\s]+/, "");
  if (preprint) {
    details = details.replace(preprint.title, "").replace(/\s+(?:Also available as\s*)?\./, "").trim();
  }
  // Some preprints only have a year in the list heading.
  if (/^\d{4}$/.test(year) && !details.includes(year)) details += " " + year + ".";
  const content = [authors, paper.title, details, preprint?.title].join(" ");
  return {...paper, authors, details, preprint, text: foldName(content)};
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

export function loadPublications() {
  // Share pending requests across keystrokes and let the next query retry a failure.
  catalog ||= readPage().catch(error => {
    catalog = null;
    throw error;
  });
  return catalog;
}

export function findPublications(entries, query) {
  const matches = [];
  for (const paper of entries) {
    const match = matchText(query, paper.text);
    if (match) matches.push({paper, related: !!match.related, score: match.score});
  }
  // Preserve the page's newest-first order for equally relevant papers.
  matches.sort((a, b) => a.related - b.related || b.score - a.score);
  return matches.map(match => match.paper);
}

export function publicationResult(paper, query) {
  function link({title, href}) {
    const anchor = document.createElement("a");
    anchor.href = href;
    anchor.append(highlight(query, title, true));
    return anchor;
  }
  const article = document.createElement("article");
  const heading = document.createElement("h3");
  heading.append(link(paper));
  const citation = document.createElement("p");
  citation.append(highlight(query, paper.authors, true), document.createElement("br"),
                  highlight(query, paper.details, true));
  if (paper.preprint) citation.append(" ", link(paper.preprint));
  article.append(heading, citation);
  return article;
}
