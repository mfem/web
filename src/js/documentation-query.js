// MkDocs supplies both complete pages and individual sections.
import {matchText, presentationQuery} from "./seminar-query.js";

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
  if (scope === "guides") return page === "howto" || page === "tutorial";
  return page === scope;
}

function clean(text) {
  return text.replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").trim();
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
  const query = presentationQuery(input, partial);
  if (!query) return [];
  const {term} = query;
  const expression = /["|&]|(?:^|\s)(?:and\b|or\b|not\b|-\w|\()/i.test(term);
  const include = doc => inScope(doc.location, scope);
  // Keep Lunr's ranking and field syntax for ordinary queries. It can miss
  // short acronyms and identifiers next to punctuation such as a->SetAssemblyLevel().
  const native = partial || expression || query.related || term.length < 3 ? [] : search(term).filter(include);
  const candidates = native.length ? native : Object.values(documents).filter(include);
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
    if (!match && !native.length) continue;
    const titleMatch = matchText(query, title);
    const heading = !!titleMatch && !titleMatch.related;
    const summary = excerpt(text, title, match, heading);
    results.push({title, location, summary, heading, related: !!match?.related, score: match?.score || 0});
  }
  if (!native.length) {
    results.sort((a, b) => a.related - b.related || b.heading - a.heading || b.score - a.score);
  }
  // The opening section is often indexed twice with exactly the page title.
  const matches = new Map(results.map(result => [result.location, result.title]));
  return results.filter(({location, title}) => {
    const [page, section] = location.split("#");
    return !section || sections.get(page)?.location !== location || matches.get(page) !== title;
  });
}
