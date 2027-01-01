import {topicFor} from "./mfem-topics.js";

// Each search uses the same matching rules for PDF pages and video captions.
function normalize(text) {
  return text.normalize("NFKC").replace(/\s+/g, " ").trim();
}

// Normalize names separately so "Schoberl" and "Schöberl" find the same speaker.
export function foldName(text) {
  return text.normalize("NFD").replace(/\p{M}/gu, "").replace(/Ł/g, "L").replace(/ł/g, "l");
}

function prepareText(raw) {
  const text = normalize(raw);
  return {text, lower: text.toLowerCase()};
}

// Section changes refer to entry indices. A hit links to a PDF page or video second.
export function prepareIndex(records) {
  return records.map(({pdf, pages, video, title, cues, cueDeltas, transcript, source, sections = []}) => {
    let section = "General";
    const changes = new Map(sections);
    const entries = [];
    let at = 0;
    for (const [position, raw] of pages ? pages.entries() : cueDeltas || cues) {
      at = cueDeltas ? at + position : position;
      section = changes.get(entries.length) || section;
      // The builder already normalized compact captions. Keep the original
      // input path for PDF pages and older indexes with absolute timestamps.
      const text = cueDeltas ? raw : normalize(raw);
      entries.push({at, section, text, lower: text.toLowerCase()});
    }
    return pdf ? {pdf, entries, source} : {video, title, entries, source, transcript: transcript && prepareText(transcript)};
  });
}

// Keep the seminar index's English word endings. Scientific terms such as C++
// and p-refinement are literals; their individual words are searchable too.
function stem(word) {
  if (word.length <= 3 || /[^a-z0-9]/.test(word)) return word;
  // Kokkos is a software library. Kokko is a surname in the slide citations.
  if (word === "kokkos") return word;
  // Short hardware acronyms take a plural s, unlike most four-letter words.
  if (word === "gpus" || word === "cpus") return word.slice(0, -1);
  if (word.endsWith("sses")) word = word.slice(0, -2);
  else if (word.endsWith("ies") && word.length > 4) word = word.slice(0, -3) + "y";
  else if (word.endsWith("s") && !word.endsWith("ss") && word.length > 4) word = word.slice(0, -1);
  for (const suffix of ["ingly", "edly", "ing", "ed", "ly"]) {
    if (word.endsWith(suffix) && word.length > suffix.length + 2) {
      word = word.slice(0, -suffix.length);
      break;
    }
  }
  if (word.endsWith("tion") && word.length > 6) word = word.slice(0, -3);
  if (word.endsWith("ment") && word.length > 7) word = word.slice(0, -4);
  if (word.endsWith("ness") && word.length > 7) word = word.slice(0, -4);
  return word;
}

function makeAtom(value, phrase, partial) {
  const singleWord = /^[\p{L}\p{N}]+$/u.test(value);
  const stemmed = singleWord && !phrase && !partial;
  const root = stemmed ? stem(value) : value;
  // 'study' and 'studies' share a stem. Skip whole captions without its prefix.
  const prefix = stemmed && root.length > 2 ? root.replace(/y$/, "") : root;
  const literal = prefix.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  // PDF extraction can join Latin words to math symbols or Greek letters (e.g. Ωh).
  const letters = /^[\x00-\x7F]+$/.test(value) ? "a-z0-9" : "\\p{L}\\p{N}";
  const spelling = stemmed ? literal + "[" + letters + "]*" : literal;
  // A technical term ending in punctuation also matches a version, e.g. C++14.
  const boundary = /[\p{L}\p{N}]$/u.test(value) ? "(?![" + letters + "])" : "";
  // Partial matching only affects unquoted terms. "PA" still skips "parallel".
  const qualified = /^\w+(?:::\w+)+$/.test(value);
  const substring = phrase ? !singleWord && !qualified : partial;
  const pattern = substring ? "(" + literal + ")"
    : "(?:^|[^" + letters + "])(" + spelling + ")" + boundary;
  return {value, phrase, root, stemmed, prefix, pattern: new RegExp(pattern, "giu")};
}

// Recognize mathematical notation and C++ calls before Boolean grouping.
const tokensPattern = new RegExp([
  /"[^"]*(?:"|$)/,                        // A quoted phrase, possibly unfinished
  /[a-z]\([a-z]+\)(?:-\w+)*/,             // H(curl), H(div)-conforming
  /(?!(?:and|or|not)\()\w[\w:.>-]*\(\)/,  // GetNE(), mesh->GetNE(), form.Assemble()
  /[-()&|]/,                              // Operators, including leading minus
  /[^\s()&|"]+/                           // A word or a hyphenated term
].map(pattern => pattern.source).join("|"), "gu");

export function parseQuery(input, partial = false) {
  let term = normalize(input);
  const tokens = term.toLowerCase().match(tokensPattern) || [];
  if (!tokens.length) return null;
  // While the next term is being typed, "GPU AND" should search exactly like "GPU".
  if (tokens.length > 1 && tokens.at(-1) === "and") {
    tokens.pop();
    term = term.slice(0, -3).trimEnd();
  }
  let cursor = 0;
  const atoms = [];
  const positive = [];
  function take(...values) {
    if (!values.includes(tokens[cursor])) return false;
    cursor++;
    return true;
  }

  // Precedence is NOT, then AND (including adjacent terms), then OR.
  function unary(negated) {
    if (take("not", "-")) {
      const child = unary(!negated);
      return hits => !child(hits);
    }
    if (take("(")) {
      const group = disjunction(negated);
      if (!take(")")) throw new Error("Missing closing parenthesis.");
      return group;
    }
    const token = tokens[cursor++];
    if (!token || [")", "and", "or", "&", "|"].includes(token)) throw new Error("Expected a search term or phrase.");
    const phrase = token.startsWith('"');
    if (phrase && (token.length === 1 || !token.endsWith('"'))) throw new Error("Unterminated quoted phrase.");
    const value = phrase ? token.slice(1, -1).trim() : token;
    if (!value) throw new Error("Empty quoted phrase.");
    // Punctuation can separate words in an unquoted atom, e.g. solver/grid.
    // Extracted H(curl) is often split into 'H' and 'curl'; quotes request exact spelling.
    const words = /[\p{L}\p{N}\p{S}_]+(?:(?:-|::)[\p{L}\p{N}\p{S}_]+)*/gu;
    const terms = phrase || value.endsWith("()") ? [value] : (value.match(words) || [value]);
    const indices = terms.map(term => {
      const index = atoms.push(makeAtom(term, phrase, partial)) - 1;
      if (!negated) positive.push(index);
      return index;
    });
    return hits => indices.every(i => hits[i].length > 0);
  }
  function conjunction(negated) {
    const parts = [unary(negated)];
    while (cursor < tokens.length && ![")", "or", "|"].includes(tokens[cursor])) {
      take("and", "&");
      parts.push(unary(negated));
    }
    return hits => parts.every(test => test(hits));
  }
  function disjunction(negated) {
    const parts = [conjunction(negated)];
    while (take("or", "|")) parts.push(conjunction(negated));
    return hits => parts.some(test => test(hits));
  }
  const test = disjunction(false);
  if (cursor < tokens.length) throw new Error("Unexpected closing parenthesis.");
  if (!positive.length) throw new Error("Include a positive term when using NOT.");
  // Only test adjacent captions for actual phrases or an implicit multiword query.
  const phrases = atoms.filter(a => a.phrase && a.value.includes(" ")).map(a => a.value);
  const plain = term.toLowerCase();
  const adjacent = atoms.length > 1 && atoms.map(a => a.value).join(" ") === plain ? plain : "";
  if (adjacent) phrases.push(adjacent);
  const expression = tokens.some(token => token.startsWith('"') || ["(", "and", "or", "not", "-", "&", "|"].includes(token));
  return {term, atoms, positive, test, adjacent, expression,
          phrases: phrases.map(phrase => ({phrase, prefix: phrase.split(" ", 1)[0]}))};
}

export function searchQuery(input, partial) {
  const query = parseQuery(input, partial);
  if (!query) return null;
  const alternatives = topicFor(query.term)?.aliases;
  if (alternatives?.length) {
    const terms = alternatives.map(term => term.includes(" ") || /^[A-Z]+$/.test(term) ? '"' + term + '"' : term);
    // Keep generated aliases whole so "partial assembly" never expands to every "pa".
    query.related = parseQuery(terms.join(" OR "));
    query.phrases.push(...query.related.phrases);
  }
  // A match needs at least one positive term, possibly just the beginning
  // of a phrase when it spans two consecutive captions.
  const parts = query.related ? [query, query.related] : [query];
  query.prefixes = parts.flatMap(q => q.positive.map(i => q.atoms[i].prefix.split(" ", 1)[0]));
  return query;
}

export function searchQueries(term, partial) {
  const query = searchQuery(term, partial);
  const folded = foldName(term);
  const nameQuery = folded && folded !== term ? searchQuery(folded, partial) : query;
  return {query, nameQuery};
}

function occurrences(atom, text, lower) {
  const ranges = [];
  if (!lower.includes(atom.prefix)) return ranges;
  let match;
  while ((match = atom.pattern.exec(text))) {
    const spelling = match[1];
    if (atom.stemmed && spelling !== atom.value && stem(spelling.toLowerCase()) !== atom.root) continue;
    const end = match.index + match[0].length;
    ranges.push([end - spelling.length, end]);
  }
  return ranges;
}

// Center the snippet on the greatest concentration of matches in a 220-character window.
function bestSnippet(text, ranges) {
  let left = 0;
  let bestCount = 0;
  let center = 0;
  for (let right = 0; right < ranges.length; right++) {
    while (ranges[right][0] - ranges[left][0] > 220) left++;
    const count = right - left + 1;
    if (count > bestCount) {
      bestCount = count;
      center = Math.floor((ranges[left][0] + ranges[right][0]) / 2);
    }
  }
  // Extend a little to avoid cutting through words or C++ identifiers.
  let start = Math.max(0, center - 170);
  let end = Math.min(text.length, center + 170);
  const spaceBefore = text.lastIndexOf(" ", start);
  const spaceAfter = text.indexOf(" ", end);
  if (start - spaceBefore < 40) start = spaceBefore + 1;
  if (spaceAfter !== -1 && spaceAfter - end < 40) end = spaceAfter;
  if (text.length - end < 40) end = text.length;
  return (start ? "…" : "") + text.slice(start, end).trim() + (end < text.length ? "…" : "");
}

export function matchText(query, entry, excerpt = bestSnippet) {
  const match = matchLiteral(query, entry, excerpt);
  if (match || !query.related) return match;
  const related = matchLiteral(query.related, entry, excerpt);
  if (related) {
    related.related = true;
    related.score *= 0.5;
  }
  return related;
}

function matchLiteral(query, entry, excerpt) {
  const {text, lower} = typeof entry === "string" ? prepareText(entry) : entry;
  if (query.atoms.length === 1) {
    const atom = query.atoms[0];
    const ranges = occurrences(atom, text, lower);
    if (!ranges.length) return null;
    const score = ranges.length * (atom.phrase ? 70 : 10) + 6;
    return {score, get snippet() { return excerpt(text, ranges, query); }};
  }
  // Ordinary terms must all occur. In particular, skip pages without "curl"
  // before looking for standalone H's in a search for H(curl).
  const possible = i => lower.includes(query.atoms[i].prefix);
  if (query.expression ? !query.positive.some(possible) : !query.positive.every(possible)) return null;
  const hits = query.atoms.map(atom => occurrences(atom, text, lower));
  const ranges = query.positive.flatMap(i => hits[i]).sort((a, b) => a[0] - b[0]);
  // Even a disjunction such as 'gpu OR NOT cuda' requires a positive match.
  if (!ranges.length || !query.test(hits)) return null;
  const first = query.positive.filter(i => hits[i].length).map(i => hits[i][0][0]);
  const proximity = 6 / (1 + (Math.max(...first) - Math.min(...first)) / 80);
  const phraseHits = query.positive.reduce((n, i) => n + (query.atoms[i].phrase ? hits[i].length : 0), 0);
  // The result list initially needs just the best snippet from each source.
  const contiguous = query.adjacent && lower.includes(query.adjacent) ? 60 : 0;
  const score = ranges.length * 10 + phraseHits * 60 + proximity + contiguous;
  return {score, get snippet() { return excerpt(text, ranges, query); }};
}

export function metadataBoost(query, talk) {
  const fields = [[talk.title, 50], [talk.speaker, 35], [talk.date, 25]];
  let score = 0;
  for (const [field, weight] of fields) {
    const text = foldName(field || "");
    const lower = text.toLowerCase();
    for (const i of query.positive) if (occurrences(query.atoms[i], text, lower).length) score += weight;
  }
  return score;
}

function positiveRanges(query, text) {
  const lower = text.toLowerCase();
  const terms = query.related ? [query, query.related] : [query];
  const ranges = terms.flatMap(q => q.positive.flatMap(i => occurrences(q.atoms[i], text, lower)));
  return ranges.sort((a, b) => a[0] - b[0] || b[1] - a[1]);
}

// A date or speaker can supply the other terms of a matching expression.
export function abstractSnippet(query, text) {
  const ranges = positiveRanges(query, foldName(text));
  return ranges.length ? bestSnippet(text, ranges) : "";
}

export function highlight(query, snippet, names = false) {
  const fragment = document.createDocumentFragment();
  const ranges = positiveRanges(query, names ? foldName(snippet) : snippet);
  let offset = 0;
  for (const [start, end] of ranges) {
    if (end <= offset) continue;
    fragment.append(snippet.slice(offset, start));
    const mark = document.createElement("mark");
    mark.textContent = snippet.slice(Math.max(offset, start), end);
    fragment.append(mark);
    offset = end;
  }
  fragment.append(snippet.slice(offset));
  return fragment;
}
