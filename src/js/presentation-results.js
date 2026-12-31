// Build result cards with DOM nodes. All query, title and caption text stays plain text.
import {highlight} from "./seminar-query.js";

const root = new URL("../", import.meta.url);
const dateFormat = new Intl.DateTimeFormat(undefined, {timeZone: "UTC"});

function element(tag, ...children) {
  const node = document.createElement(tag);
  node.append(...children);
  return node;
}

function mediaLink(text, href, title, label = text) {
  const link = element("a", text);
  link.href = href;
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
  const symbol = element("span", kind === "slides" ? "📄 " : "📺 ");
  symbol.setAttribute("aria-hidden", "true");
  return symbol;
}

export function hitList(query, talk, kind, hits) {
  const list = element("ul");
  for (const hit of hits) {
    let link;
    if (kind === "slides") {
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
    item.append(element("p", highlight(query, hit.snippet)));
    list.append(item);
  }
  return list;
}

function cardHeader(talk, {query, nameQuery}) {
  const heading = element("h4");
  const title = talk.title ? highlight(query, talk.title) : highlight(nameQuery, talk.speaker, true);
  if (talk.url) {
    const link = element("a", title);
    const url = new URL(talk.url, root);
    link.href = url.hash && url.pathname === location.pathname ? url.hash : url.href;
    heading.append(link);
  } else {
    heading.append(title);
  }
  const header = element("header", heading);
  if (talk.title && talk.speaker) header.append(element("strong", highlight(nameQuery, talk.speaker, true)));
  const badges = element("div");
  badges.className = "presentation-badges";
  header.append(badges);
  return header;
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

function sourcePanel(kind, group, query, expand) {
  if (kind === "abstract") return element("div", element("p", highlight(query, group.abstract)));
  const {talk} = group;
  const {count, first} = group[kind];
  const panel = element("div", hitList(query, talk, kind, [first]));
  if (count > 1) {
    const label = "Show more (" + (count - 1) + ")";
    const summary = element("summary", label);
    const more = element("details", summary);
    more.addEventListener("toggle", () => {
      summary.textContent = more.open ? "Show less" : label;
    });
    more.addEventListener("toggle", () => expand(talk, kind, more), {once: true});
    panel.append(more);
  }
  return panel;
}

function sourceTabs(card, talk, panels, preferred) {
  const names = {slides: talk.poster ? "Poster" : "Slides", video: "Video", abstract: "Abstract"};
  const tabs = element("div");
  tabs.setAttribute("role", "tablist");
  tabs.setAttribute("aria-label", "Matches in " + (talk.title || talk.speaker));
  const buttons = panels.map(panel => {
    const kind = panel.dataset.kind;
    const tab = card.querySelector("#tab-" + panel.id) || element("button", names[kind]);
    if (!tab.id) {
      if (kind !== "abstract") tab.prepend(icon(kind));
      tab.addEventListener("focus", () => { card.dataset.selected = kind; });
    }
    tab.type = "button";
    tab.id = "tab-" + panel.id;
    tab.setAttribute("role", "tab");
    tab.setAttribute("aria-controls", panel.id);
    panel.setAttribute("role", "tabpanel");
    panel.setAttribute("aria-labelledby", tab.id);
    if (kind === "abstract") panel.tabIndex = 0;
    tabs.append(tab);
    return tab;
  });

  function select(index, focus) {
    buttons.forEach((tab, i) => {
      tab.setAttribute("aria-selected", String(i === index));
      tab.tabIndex = i === index ? 0 : -1;
      panels[i].hidden = i !== index;
    });
    if (focus) buttons[index].focus();
  }
  tabs.addEventListener("click", event => {
    const button = event.target.closest("button");
    if (button) select(buttons.indexOf(button), true);
  });
  tabs.addEventListener("keydown", event => {
    const index = buttons.indexOf(event.target);
    const last = buttons.length - 1;
    const keys = {
      Home: 0, End: last,
      ArrowLeft: index ? index - 1 : last,
      ArrowRight: index === last ? 0 : index + 1
    };
    if (!Object.hasOwn(keys, event.key)) return;
    event.preventDefault();
    select(keys[event.key], true);
  });
  const selected = card.dataset.selected || preferred;
  select(panels.findIndex(panel => panel.dataset.kind === selected), false);
  return tabs;
}

export function resultCard(group, search, expand, previous) {
  const {talk, slides, video} = group;
  const card = previous || element("article", cardHeader(talk, search));
  card.querySelector(".presentation-badges").replaceChildren(...badgesFor(group, search));

  // A later download can add a source. Keep the open list, loaded hits and keyboard focus.
  const kinds = ["slides", "video", "abstract"].filter(kind => group[kind]);
  if (!kinds.length) return card;
  const panels = kinds.map(kind => {
    const id = "hits-" + talk.key + "-" + kind;
    const existing = card.querySelector("#" + id);
    if (existing) return existing;
    const panel = sourcePanel(kind, group, search.query, expand);
    panel.id = id;
    panel.dataset.kind = kind;
    panel.addEventListener("focusin", () => { card.dataset.selected = kind; });
    return panel;
  });
  const body = card.querySelector(".presentation-matches") || element("div");
  body.className = "presentation-matches";
  if (kinds.length > 1) {
    const preferVideo = video && (!slides ||
      (slides.related !== video.related ? slides.related : video.score > slides.score));
    const tabs = sourceTabs(card, talk, panels, preferVideo ? "video" : "slides");
    body.replaceChildren(tabs, ...panels);
  } else {
    body.append(...panels);
  }
  card.append(body);
  return card;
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
