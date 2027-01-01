// Build result cards with DOM nodes. All query, title and caption text stays plain text.
import {highlight} from "./query.js";

// The original array is in relevance order. Sort a copy so ties keep that order.
const titleOrder = new Intl.Collator("en", {numeric: true, sensitivity: "base"});
export function orderResults(ranked, mode) {
  if (mode === "az") return ranked.slice().sort((a, b) => titleOrder.compare(a.title, b.title));
  if (mode !== "oldest" && mode !== "recent") return ranked;
  return ranked.slice().sort((a, b) => {
    if (!a.year || !b.year) return Boolean(b.year) - Boolean(a.year);
    return mode === "oldest" ? a.year - b.year : b.year - a.year;
  });
}

// Each column keeps its own order, expanded cards and keyboard navigation.
export function resultList(results, pageSize = 10, order = orderResults) {
  const status = results.parentElement.querySelector('[role="status"]');
  const more = results.parentElement.querySelector("button");
  const controls = results.parentElement.querySelector(".search-sort");
  let cards = new WeakMap();
  let limit = pageSize;
  let ranked = [];
  let matches = [];
  let render;

  function appendBatch() {
    for (const hit of matches.slice(results.children.length, limit)) {
      if (!cards.has(hit)) cards.set(hit, render(hit));
      results.append(cards.get(hit));
    }
    more.hidden = results.children.length >= matches.length;
  }

  function reorder() {
    matches = order(ranked, controls.querySelector(":checked").value);
    results.replaceChildren();
    appendBatch();
  }

  more.addEventListener("click", () => {
    const next = results.children.length;
    limit += pageSize;
    appendBatch();
    results.children[next]?.querySelector("a, button, summary")?.focus();
  });

  return {
    reorder,
    reset(active) {
      cards = new WeakMap();
      render = null;
      limit = pageSize;
      ranked = matches = [];
      results.replaceChildren();
      controls.hidden = more.hidden = true;
      status.textContent = active ? "Searching…" : "";
      results.setAttribute("aria-busy", String(active));
    },
    show(hits, renderHit, message, pending = false) {
      ranked = hits;
      render = renderHit;
      const count = hits.length;
      controls.hidden = !count;
      status.textContent = message || (count ? count + (count === 1 ? " result." : " results.") : "No matches.");
      reorder();
      results.setAttribute("aria-busy", String(pending));
    }
  };
}

const root = new URL("../", import.meta.url);
const dateFormat = new Intl.DateTimeFormat(undefined, {timeZone: "UTC"});

function element(tag, ...children) {
  const node = document.createElement(tag);
  node.append(...children);
  return node;
}

export function linkTo(href, title) {
  const link = element("a", title);
  link.href = new URL(href, root).href;
  return link;
}

export function resultCard({title, byline, summary, heading = "h3"}) {
  const header = element("header", element(heading, title));
  if (byline) header.append(element("strong", byline));
  const badges = element("div");
  badges.className = "result-badges";
  header.append(badges);
  const article = element("article", header);
  if (summary) {
    const body = element("div", element("p", summary));
    body.className = "result-body";
    article.append(body);
  }
  return {article, badges};
}

function mediaLink(text, href, title, label = text) {
  const link = linkTo(href, text);
  link.setAttribute("aria-label", label + " of " + title);
  link.target = "_blank";
  link.rel = "noopener";
  return link;
}

function pdfUrl(talk) {
  return new URL("pdf/" + talk.collection + "/" + encodeURIComponent(talk.pdf), root).href;
}

function videoUrl(talk) {
  return talk.recording || "https://www.youtube.com/watch?v=" + encodeURIComponent(talk.video);
}

function timestamp(seconds) {
  const hours = Math.floor(seconds / 3600);
  const minutes = String(Math.floor(seconds / 60) % 60);
  return (hours ? hours + ":" + minutes.padStart(2, "0") : minutes) +
    ":" + String(seconds % 60).padStart(2, "0");
}

function icon(kind) {
  const symbol = element("span", kind === "video" ? "📺 " : "📄 ");
  symbol.setAttribute("aria-hidden", "true");
  return symbol;
}

export function hitList(query, talk, kind, hits) {
  const list = element("ul");
  for (const hit of hits) {
    let link;
    if (kind === "paper") {
      const page = hit.at + 1;
      link = mediaLink("p." + page, talk.pdf + "#page=" + page, talk.title, "PDF page " + page);
    } else if (kind === "slides") {
      const page = hit.at + 1;
      link = mediaLink(talk.poster ? "Poster" : "p." + page, pdfUrl(talk) + "#page=" + page,
                       talk.title, talk.poster ? "Poster" : "Slide " + page);
    } else if (talk.untimed || talk.recording) {
      // An external player might not support YouTube's timestamp parameter.
      link = mediaLink("Recording", videoUrl(talk), talk.title);
    } else {
      link = mediaLink(timestamp(hit.at), videoUrl(talk) + "&t=" + hit.at + "s", talk.title);
    }
    link.prepend(icon(kind));
    const item = element("li", link);
    if (kind === "video" && talk.recording && !talk.untimed) {
      item.append(element("span", "Seek to " + timestamp(hit.at)));
    }
    if (hit.count > 1) item.append(element("span", "+" + (hit.count - 1)));
    if (hit.section) item.append(element("span", hit.section));
    const snippet = hit.snippet;
    const marked = highlight(query, snippet);
    item.append(element("p", kind === "paper" && snippet.endsWith(");") ? element("code", marked) : marked));
    list.append(item);
  }
  return list;
}

function countBadge(kind, count, label) {
  const description = element("span", " " + label + (count === 1 ? " match" : " matches"));
  description.className = "sr-only";
  const badge = element("span", icon(kind), count, description);
  badge.title = count + description.textContent;
  return badge;
}

// A resource without a matching passage still gets a direct link.
function badgesFor({talk, slides, video, related}, {videosOnly, collections}) {
  const badges = [];
  if (slides) badges.push(countBadge("slides", slides.count, talk.poster ? "poster" : "slide"));
  else if (talk.pdf && !videosOnly) badges.push(mediaLink(talk.poster ? "Poster" : "Slides", pdfUrl(talk), talk.title));
  if (video) badges.push(countBadge("video", video.count, "video"));
  else if (talk.video) badges.push(mediaLink("Recording", videoUrl(talk), talk.title));
  if (talk.date) {
    const date = element("time", dateFormat.format(new Date(talk.date)));
    date.dateTime = talk.date;
    badges.push(date);
  }
  if (collections.length > 1) badges.push(element("span", talk.label));
  if (related) badges.push(element("span", "Related term"));
  if (talk.notes) badges.push(element("span", "page notes"));
  if (talk.automatic) badges.push(element("span", "automatic transcript"));
  return badges;
}

export function matchesPanel(query, source, kind, {count, first}, expand) {
  const panel = element("div", hitList(query, source, kind, [first]));
  if (count > 1) {
    const label = kind === "paper" ? "Show " + (count - 1) + " more matching " + (count === 2 ? "page" : "pages")
                                   : "Show more (" + (count - 1) + ")";
    const summary = element("summary", label);
    const more = element("details", summary);
    more.addEventListener("toggle", () => {
      summary.textContent = more.open ? "Show less" : label;
    });
    more.addEventListener("toggle", () => expand(source, kind, more), {once: true});
    panel.append(more);
  }
  return panel;
}

function sourceButtons(talk, panels, preferred) {
  const names = {slides: talk.poster ? "Poster" : "Slides", video: "Video", abstract: "Abstract"};
  const buttons = element("div");
  buttons.setAttribute("role", "group");
  buttons.setAttribute("aria-label", "Matches in " + (talk.title || talk.speaker));

  function select(kind) {
    panels.forEach((panel, i) => {
      panel.hidden = panel.dataset.kind !== kind;
      buttons.children[i].setAttribute("aria-pressed", String(!panel.hidden));
    });
  }

  for (const panel of panels) {
    const kind = panel.dataset.kind;
    const button = element("button", names[kind]);
    if (kind !== "abstract") button.prepend(icon(kind));
    button.type = "button";
    button.setAttribute("aria-controls", panel.id);
    button.addEventListener("click", () => select(kind));
    buttons.append(button);
  }
  select(preferred);
  return buttons;
}

export function presentationCard(group, search, expand) {
  const {talk, slides, video} = group;
  const mark = text => highlight(search.nameQuery, text, true);
  const title = mark(talk.title || talk.speaker);
  const {article, badges} = resultCard({
    heading: "h4",
    title: talk.url ? linkTo(talk.url, title) : title,
    byline: talk.title && talk.speaker && mark(talk.speaker)
  });
  badges.append(...badgesFor(group, search));
  const kinds = ["slides", "video", "abstract"].filter(kind => group[kind]);
  if (!kinds.length) return article;

  const panels = kinds.map(kind => {
    const panel = kind === "abstract" ? element("div", element("p", mark(group.abstract)))
                                     : matchesPanel(search.query, talk, kind, group[kind], expand);
    panel.id = "hits-" + talk.key + "-" + kind;
    panel.dataset.kind = kind;
    return panel;
  });
  const body = element("div", ...panels);
  body.className = "result-body presentation-matches";
  if (panels.length > 1) {
    const preferVideo = video && (!slides ||
      (slides.related !== video.related ? slides.related : video.score > slides.score));
    body.prepend(sourceButtons(talk, panels, preferVideo ? "video" : "slides"));
  }
  article.append(body);
  return article;
}

export function compareResults(mode) {
  return (a, b) => {
    if (mode === "relevance") {
      if (a.related !== b.related) return a.related ? 1 : -1;
      if (a.priority !== b.priority) return b.priority - a.priority;
      if (a.score !== b.score) return b.score - a.score;
    } else {
      if (Boolean(a.talk.date) !== Boolean(b.talk.date)) return a.talk.date ? -1 : 1;
      const order = (a.talk.date || "").localeCompare(b.talk.date || "");
      if (order) return mode === "oldest" ? order : -order;
    }
    return (a.talk.title || a.talk.speaker).localeCompare(b.talk.title || b.talk.speaker) ||
      (b.talk.date || "").localeCompare(a.talk.date || "") || a.talk.key.localeCompare(b.talk.key);
  };
}
