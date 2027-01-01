// Match talk descriptions first, then add slide and video hits as each file arrives.
import {abstractSnippet, foldName, matchText, metadataBoost, searchQueries, prepareIndex} from "./query.js";
import {hitList, presentationCard} from "./results.js";

const nearbySeconds = 10;
const topHits = 3;

// Auto-captions often repeat the end of the preceding caption.
function joinCaptions(left, right) {
  const words = right.split(" ");
  for (let count = words.length; count > 0; count--) {
    const overlap = words.slice(0, count).join(" ");
    if (left === overlap || left.endsWith(" " + overlap)) {
      return [left, ...words.slice(count)].join(" ");
    }
  }
  return left + " " + right;
}

// Extend only a cue that contains the beginning of a phrase. Never borrow a
// match wholly inside a later cue or join speech across a long pause.
function continuePhrase(entries, index, phrases) {
  const first = entries[index];
  for (const {phrase, prefix} of phrases) {
    const start = first.lower.lastIndexOf(prefix);
    if (start < 0 || !phrase.startsWith(first.lower.slice(start) + " ")) continue;
    let text = first.text;
    for (let i = index + 1; i < entries.length; i++) {
      if (entries[i].at - entries[i - 1].at > nearbySeconds) break;
      text = joinCaptions(text, entries[i].text);
      const lower = text.toLowerCase();
      if (lower.startsWith(phrase, start)) return {text, lower};
      if (!phrase.startsWith(lower.slice(start) + " ")) break;
    }
  }
  return first;
}

function rankHits(a, b) {
  if (a.match.related !== b.match.related) return a.match.related ? 1 : -1;
  return (b.count || 1) - (a.count || 1) || b.score - a.score || a.at - b.at;
}

function clusterCues(hits) {
  // Link to the first mention in each run, ranked by count, relevance, then time.
  const clusters = [];
  let lastTime = -Infinity;
  for (const hit of hits) {
    if (hit.at - lastTime > nearbySeconds) {
      clusters.push({...hit, count: 1});
    } else {
      const cluster = clusters[clusters.length - 1];
      // Link to the first direct mention if the run begins with an alias.
      if (cluster.match.related && !hit.match.related) Object.assign(cluster, hit);
      cluster.count++;
      if (!hit.match.related || cluster.match.related) cluster.score = Math.max(cluster.score, hit.score);
    }
    lastTime = hit.at;
  }
  return clusters.sort(rankHits);
}

function findHits(query, entries, video) {
  const hits = [];
  for (let index = 0; index < entries.length; index++) {
    const entry = entries[index];
    if (query.prefixes.length === 1 && !entry.lower.includes(query.prefixes[0])) continue;
    const candidate = video && query.phrases.length ? continuePhrase(entries, index, query.phrases) : entry;
    const match = matchText(query, candidate);
    if (!match) continue;
    // A very short caption often cuts a sentence in two. Add the following
    // line for context without changing which words match or when to start.
    const next = video && candidate === entry && entry.text.length < 40 && entries[index + 1];
    const context = next && next.at - entry.at <= nearbySeconds ? next.text : "";
    hits.push({match, score: match.score, at: entry.at, section: entry.section, context});
  }
  return hits;
}

function metadata(talk, nameQuery) {
  const speaker = foldName(talk.speaker || "");
  const title = foldName(talk.title || "");
  const abstract = talk.abstract || "";
  // Fold names consistently across all fields, including negated terms.
  const combined = matchText(nameQuery, [speaker, title, talk.date, foldName(abstract)].join(" "));
  if (!combined) return null;
  const name = matchText(nameQuery, speaker);
  const subject = matchText(nameQuery, title);
  // A talk by the person being searched for comes before passing mentions.
  const priority = name && !name.related ? 2 : subject && !subject.related ? 1 : 0;
  return {priority, score: combined.score, related: combined.related, snippet: abstractSnippet(nameQuery, abstract)};
}

function groupResults(entry, nameQuery, videosOnly) {
  const {videoPage, listing, ...talk} = entry;
  if (videosOnly && videoPage) talk.url = videoPage;
  let info = metadata(talk, nameQuery);
  if (listing) {
    // Prefer whichever description matches. For ties use the current page.
    const alternate = metadata({...talk, ...listing}, nameQuery);
    const rank = match => !match ? 0 : match.related ? 1 : 2;
    if (rank(alternate) > rank(info) || (videosOnly && rank(alternate) === rank(info))) {
      Object.assign(talk, listing);
      info = alternate;
    }
  }
  const {abstract, ...display} = talk;
  return {talk: display, info, exact: info && !info.related, slides: [], video: [], scores: [], boost: metadataBoost(nameQuery, talk)};
}

// Only the first hit is sent initially. The rest are requested on expansion.
function displayHit({match, at, section, count, context}) {
  const snippet = context ? joinCaptions(match.snippet, context) : match.snippet;
  return {at, section, count, snippet};
}

function preview(hits) {
  if (!hits.length) return null;
  const first = hits[0];
  return {count: hits.length, first: displayHit(first), score: first.score, related: !!first.match.related};
}

function summary(group) {
  const {talk, info, slides, video, boost, scores} = group;
  const score = scores.reduce((sum, value) => sum + value, boost + (info?.score || 0));
  return {talk, score, priority: info?.priority || 0, related: !group.exact,
          abstract: info?.snippet, slides: preview(slides), video: preview(video)};
}

function addHits(group, query, record) {
  const hits = findHits(query, record.entries, Boolean(record.video));
  if (!hits.length && record.transcript) {
    const match = matchText(query, record.transcript);
    if (match) {
      group.talk.untimed = true;
      hits.push({match, score: match.score, at: 0, section: "Transcript"});
    }
  }
  if (!hits.length) return;
  for (const hit of hits) {
    const scores = group.scores;
    if (scores.length < topHits || hit.score > scores[topHits - 1]) {
      scores.push(hit.score);
      scores.sort((a, b) => b - a);
      if (scores.length > topHits) scores.pop();
    }
    if (!hit.match.related) group.exact = true;
  }
  if (record.video) {
    group.talk.automatic = record.source === "Whisper" && !group.talk.untimed;
    group.video = clusterCues(hits);
  } else {
    group.talk.notes = record.source === "page notes";
    group.slides = hits.sort(rankHits);
  }
}

export function createEngine(send, requestFile = fetch) {
  const cache = new Map();
  let active;

  function load(name, version) {
    const file = name + ".json" + (version ? "?v=" + version : "");
    if (!cache.get(file)) {
      const url = new URL("../data/" + file, import.meta.url);
      // The small catalog supplies content versions for the larger files.
      // Bypass even a cached error response on retry.
      const policy = cache.has(file) ? "reload" : version ? "force-cache" : "no-cache";
      const entry = {};
      entry.promise = requestFile(url, {cache: policy})
        .then(response => {
          if (!response.ok) throw new Error(response.statusText);
          return response.json();
        })
        .then(data => {
          if (!version && !Array.isArray(data.talks)) throw new Error("Invalid talk catalog");
          entry.data = version ? prepareIndex(data) : data;
          return entry.data;
        })
        .catch(error => {
          cache.set(file, null);
          throw error;
        });
      cache.set(file, entry);
    }
    return cache.get(file);
  }

  async function searchCollection(search, collection) {
    const {id, query, nameQuery, videosOnly} = search;
    let catalog;
    try {
      catalog = await load(collection).promise;
    } catch {
      send({id, collection, results: [], errors: ["catalog"], pending: 0});
      return;
    }
    if (active !== search) return;
    const groups = [];
    const byPdf = new Map();
    const byVideo = new Map();
    for (const [index, source] of catalog.talks.entries()) {
      if (videosOnly && !source.video) continue;
      const key = collection + "-" + index;
      const talk = {...source, key, collection, label: catalog.label};
      const group = groupResults(talk, nameQuery, videosOnly);
      groups.push(group);
      search.groups.set(key, group);
      if (talk.pdf) byPdf.set(talk.pdf, group);
      if (talk.video) byVideo.set(talk.video, group);
    }

    // Cached sources can contribute to a single report. Send intermediate
    // results only when another file is actually still downloading.
    function include(records) {
      for (const record of records) {
        const group = record.pdf ? byPdf.get(record.pdf) : byVideo.get(record.video);
        if (group) addHits(group, query, record);
      }
    }
    const downloads = [];
    for (const kind of videosOnly ? ["transcripts"] : ["slides", "transcripts"]) {
      if (!catalog[kind]) continue;
      const asset = load(collection + "-" + kind, catalog[kind]);
      if (asset.data) include(asset.data);
      else downloads.push({kind, promise: asset.promise});
    }

    const errors = [];
    let pending = downloads.length;
    function report() {
      const matches = groups.filter(g => g.info || g.slides.length || g.video.length);
      send({id, collection, results: matches.map(summary), errors: [...errors], pending});
    }
    report();
    for (const {kind, promise} of downloads) {
      promise.then(records => {
        if (active === search) include(records);
      }).catch(() => errors.push(kind)).finally(() => {
        pending--;
        if (active === search) report();
      });
    }
  }

  return message => {
    const {id, key, kind, term, collections, videosOnly} = message;
    if (key) {
      if (active?.id !== id) return;
      const hits = active.groups.get(key)?.[kind];
      if (!hits) return;
      send({id, key, kind, hits: hits.slice(1).map(displayHit)});
      return;
    }
    active = null;
    if (!term) return;
    active = {id, ...searchQueries(term, message.partial), videosOnly, groups: new Map()};
    for (const collection of collections) searchCollection(active, collection);
  };
}

// The same entry point serves the module worker and the in-page fallback.
if (typeof WorkerGlobalScope !== "undefined") {
  const search = createEngine(result => self.postMessage(result));
  self.onmessage = event => search(event.data);
}

// Run the same search on the page when module workers are unavailable.
export function createPresentationSearch(talks) {
  let current;
  let dispatch;
  let sequence = 0;

  function start() {
    if (dispatch) return;
    try {
      const worker = new Worker(new URL("./presentations.js", import.meta.url), {type: "module"});
      worker.onmessage = event => receive(event.data);
      worker.onerror = event => {
        event.preventDefault();
        worker.terminate();
        dispatch = createEngine(receive);
        if (current) dispatch(current);
      };
      dispatch = message => worker.postMessage(message);
    } catch {
      dispatch = createEngine(receive);
    }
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
