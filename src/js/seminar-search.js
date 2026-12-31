// The seminar page supplies talk metadata. The two JSON files contain searchable text.
import {parseQuery, matchText, highlight, metadataBoost} from "./seminar-query.js";

const form = document.getElementById("seminar-search");
const input = document.getElementById("seminar-query");
const sort = document.getElementById("seminar-sort");
const sortControls = document.getElementById("seminar-sort-controls");
const status = document.getElementById("seminar-status");
const results = document.getElementById("seminar-results");

// A speaker heading starts a talk. Its title, date and links follow in seminar.md.
function talkDirectory() {
  const byPdf = new Map();
  const byVideo = new Map();
  const main = document.querySelector('[role="main"]');
  let talk;
  for (const node of main.querySelectorAll("h3, h4, h5, p a[href]")) {
    if (node.matches("h3")) {
      talk = null;
    } else if (node.matches("h4")) {
      const speaker = node.textContent.trim();
      talk = {speaker, title: speaker, anchor: node.id};
    } else if (talk && node.matches("h5")) {
      if (node.querySelector("em")) {
        talk.title = node.textContent.trim();
      } else {
        // The next talk heading can include a local time before the date.
        const date = node.textContent.match(/\b[A-Za-z]+ \d{1,2}, \d{4}\b/);
        if (date) {
          talk.date = date[0];
          talk.dateMs = Date.parse(talk.date);
        }
      }
    } else if (talk && node.matches("a")) {
      const pdf = node.pathname.match(/\/pdf\/seminar\/([^/]+\.pdf)$/i);
      const video = node.hostname === "youtu.be" ? node.pathname.slice(1) :
        /^(www\.)?youtube\.com$/.test(node.hostname) && new URL(node.href).searchParams.get("v");
      if (pdf) byPdf.set(decodeURIComponent(pdf[1]), talk);
      if (video) byVideo.set(video, talk);
    }
  }
  return {byPdf, byVideo};
}
const directory = talkDirectory();

const requests = new Map();
function loadIndex(name) {
  if (!requests.has(name)) {
    const request = fetch("../data/seminar-" + name + ".json").then(response => {
      if (!response.ok) throw new Error(response.statusText);
      return response.json();
    }).catch(error => {
      requests.delete(name); // Keep successful downloads, retry failed ones on the next search.
      throw error;
    });
    requests.set(name, request);
  }
  return requests.get(name);
}

// These are approximate section labels. Carry the last heading forward until the next one.
const sections = [
  ["Abstract", /\babstract\b/i], ["Introduction", /\bintroduction\b/i],
  ["Methods", /\b(methods?|methodology|approach)\b/i], ["Results", /\bresults?\b/i],
  ["Conclusion", /\bconclusions?\b/i], ["References", /\breferences?\b/i]
];

function findHits(query, entries, headingLength) {
  const hits = [];
  let section = "General";
  for (const [at, text] of entries) {
    const head = text.slice(0, headingLength);
    const heading = sections.find(([, pattern]) => pattern.test(head));
    if (heading) section = heading[0];
    const match = matchText(query, text);
    if (match) hits.push({...match, at, section});
  }
  return hits;
}

function clusterCues(hits) {
  // Cues arrive in time order. Link to the first mention in each run of nearby hits.
  const clusters = [];
  let lastTime = -Infinity;
  for (const hit of hits) {
    if (hit.at - lastTime > 10) {
      clusters.push({...hit, count: 1, bestScore: hit.score});
    } else {
      const cluster = clusters[clusters.length - 1];
      cluster.count++;
      cluster.bestScore = Math.max(cluster.bestScore, hit.score);
    }
    lastTime = hit.at;
  }
  return clusters.sort((a, b) => b.count - a.count || b.bestScore - a.bestScore || a.at - b.at);
}

function searchTalks(query, slides, recordings) {
  const groups = new Map();
  function groupFor(talk) {
    if (!groups.has(talk)) groups.set(talk, {talk, slides: [], video: []});
    return groups.get(talk);
  }
  for (const {pdf, pages} of slides) {
    const hits = findHits(query, pages.entries(), 300);
    if (!hits.length) continue;
    const group = groupFor(directory.byPdf.get(pdf) || {title: pdf});
    group.pdf = pdf;
    group.slides = hits.sort((a, b) => b.score - a.score || a.at - b.at);
  }
  for (const {video, title, cues} of recordings) {
    const hits = findHits(query, cues, 200);
    if (!hits.length) continue;
    const group = groupFor(directory.byVideo.get(video) || {title});
    group.videoId = video;
    group.video = hits;
  }
  for (const group of groups.values()) {
    const scores = group.slides.concat(group.video).map(hit => hit.score).sort((a, b) => b - a);
    group.score = scores.slice(0, 3).reduce((a, b) => a + b, metadataBoost(query, group.talk));
    group.video = clusterCues(group.video);
  }
  return Array.from(groups.values());
}

function element(tag, text) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  return node;
}

function timestamp(seconds) {
  const hours = Math.floor(seconds / 3600);
  const minutes = String(Math.floor(seconds / 60) % 60);
  return (hours ? hours + ":" + minutes.padStart(2, "0") : minutes) +
    ":" + String(seconds % 60).padStart(2, "0");
}

function hitList(query, group, kind, hits) {
  const list = element("ul");
  for (const hit of hits) {
    const link = element("a");
    if (kind === "slides") {
      const page = hit.at + 1;
      link.textContent = "Slide " + page;
      link.href = "../pdf/seminar/" + encodeURIComponent(group.pdf) + "#page=" + page;
    } else {
      const seconds = Math.floor(hit.at);
      link.textContent = timestamp(seconds);
      link.href = "https://www.youtube.com/watch?v=" + encodeURIComponent(group.videoId) + "&t=" + seconds + "s";
    }
    link.setAttribute("aria-label", link.textContent + " of " + group.talk.title);
    link.target = "_blank";
    link.rel = "noopener";
    const item = element("li");
    item.append(link);
    if (hit.count > 1) item.append(" (+" + (hit.count - 1) + ")");
    item.append(" · " + hit.section + " — ", highlight(query, hit.snippet));
    list.append(item);
  }
  return list;
}

function sourceDetails(query, group, kind, name, open) {
  const hits = group[kind];
  const details = element("details");
  details.name = name;
  details.open = open;
  const label = kind === "slides" ? "Slides" : "Video";
  details.append(element("summary", label + " (" + hits.length + ")"));
  details.append(hitList(query, group, kind, hits.slice(0, 1)));
  if (hits.length > 1) {
    const more = element("details");
    more.append(element("summary", "More matches (" + (hits.length - 1) + ")"));
    // Wait until requested before building long lists for common search terms.
    more.addEventListener("toggle", () => more.append(hitList(query, group, kind, hits.slice(1))), {once: true});
    details.append(more);
  }
  return details;
}

function render(query, groups) {
  results.replaceChildren();
  const mode = sort.value;
  function sortKey(group) {
    if (mode === "relevance") return -group.score;
    if (!Number.isFinite(group.talk.dateMs)) return Infinity;
    return mode === "oldest" ? group.talk.dateMs : -group.talk.dateMs;
  }
  groups.sort((a, b) => sortKey(a) - sortKey(b) || a.talk.title.localeCompare(b.talk.title));
  for (const [i, group] of groups.entries()) {
    const {talk, slides, video} = group;
    const article = element("article");
    article.className = "panel panel-default";
    const body = element("div");
    body.className = "panel-body";
    const heading = element("h4");
    if (talk.anchor) {
      const link = element("a", talk.title);
      link.href = "#" + talk.anchor;
      heading.append(link);
    } else {
      heading.textContent = talk.title;
    }
    body.append(heading);
    if (talk.speaker) body.append(element("p", [talk.speaker, talk.date].filter(Boolean).join(" · ")));
    const preferVideo = video.length > 0 && (!slides.length || video[0].score > slides[0].score);
    if (slides.length) body.append(sourceDetails(query, group, "slides", "talk-source-" + i, !preferVideo));
    if (video.length) body.append(sourceDetails(query, group, "video", "talk-source-" + i, preferVideo));
    article.append(body);
    results.append(article);
  }
}

let revision = 0;
let timer;
let current;
async function search() {
  clearTimeout(timer);
  const submitted = ++revision;
  current = null;
  sortControls.hidden = true;
  results.replaceChildren();
  status.textContent = "";
  try {
    const query = parseQuery(input.value);
    if (!query) return;
    status.textContent = "Searching…";
    const [slides, transcripts] = await Promise.allSettled([loadIndex("slides"), loadIndex("transcripts")]);
    if (submitted !== revision) return;
    const groups = searchTalks(query, slides.value || [], transcripts.value || []);
    current = {query, groups};
    sortControls.hidden = groups.length === 0;
    const messages = [];
    if (slides.value || transcripts.value) {
      messages.push(groups.length ? groups.length + (groups.length === 1 ? " matching talk." : " matching talks.") : "No matches.");
    }
    if (!slides.value) messages.push("Slide index unavailable.");
    if (!transcripts.value) messages.push("Transcript index unavailable.");
    if (!slides.value || !transcripts.value) messages.push("Search again to retry.");
    status.textContent = messages.join(" ");
    render(query, groups);
  } catch (error) {
    if (submitted === revision) status.textContent = error.message;
  }
}

input.addEventListener("input", () => {
  revision++;
  clearTimeout(timer);
  if (input.value.trim()) timer = setTimeout(search, 250);
  else search();
});
form.addEventListener("submit", event => { event.preventDefault(); search(); });
sort.addEventListener("change", () => { if (current) render(current.query, current.groups); });
document.getElementById("seminar-search-widget").hidden = false;
