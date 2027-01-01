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

function cardHeader(group, search) {
  const {talk} = group;
  const {query, nameQuery} = search;
  const heading = element("h4");
  const title = talk.title ? highlight(query, talk.title) : highlight(nameQuery, talk.speaker, true);
  if (talk.url) {
    const link = element("a", title);
    link.href = new URL(talk.url, root).href;
    heading.append(link);
  } else {
    heading.append(title);
  }
  const header = element("header", heading);
  if (talk.title && talk.speaker) header.append(element("strong", highlight(nameQuery, talk.speaker, true)));
  const badges = element("div", ...badgesFor(group, search));
  badges.className = "result-badges";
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

export function resultCard(group, search, expand) {
  const {talk, slides, video} = group;
  const card = element("article", cardHeader(group, search));
  const kinds = ["slides", "video", "abstract"].filter(kind => group[kind]);
  if (!kinds.length) return card;

  const panels = kinds.map(kind => {
    const panel = sourcePanel(kind, group, search.query, expand);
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
