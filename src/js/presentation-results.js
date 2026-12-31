// Build result cards with DOM nodes. All query, title and caption text stays plain text.
import {highlight} from "./seminar-query.js";

const root = new URL("../", import.meta.url);
const dateFormat = new Intl.DateTimeFormat("en-US", {dateStyle: "long", timeZone: "UTC"});

function element(tag, ...children) {
  const node = document.createElement(tag);
  node.append(...children);
  return node;
}

function mediaLink(text, href, title) {
  const link = element("a", text);
  link.href = href;
  link.setAttribute("aria-label", text + " of " + title);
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

export function hitList(query, talk, kind, hits) {
  const list = element("ul");
  for (const hit of hits) {
    let link;
    if (kind === "slides") {
      const page = hit.at + 1;
      link = mediaLink(talk.poster ? "Poster" : "Slide " + page, pdfUrl(talk) + "#page=" + page, talk.title);
    } else if (talk.untimed || talk.recording) {
      // An external player might not support YouTube's timestamp parameter.
      link = mediaLink("Recording", videoUrl(talk), talk.title);
    } else {
      link = mediaLink(timestamp(hit.at), videoUrl(talk) + "&t=" + hit.at + "s", talk.title);
    }
    const item = element("li", link);
    if (kind === "video" && talk.recording && !talk.untimed) item.append(" · Seek to " + timestamp(hit.at));
    if (hit.count > 1) item.append(" (+" + (hit.count - 1) + ")");
    item.append(" · " + hit.section + " — ", highlight(query, hit.snippet));
    list.append(item);
  }
  return list;
}

function sourceDetails(query, group, kind, open, expand) {
  const {talk} = group;
  const {count, first} = group[kind];
  const label = kind === "video" ? "Video" : talk.poster ? "Poster" : "Slides";
  const note = kind === "video" ? talk.automatic && "automatic transcript" : talk.notes && "page notes";
  const details = element("details", element("summary", label + " (" + count + ")" + (note ? " · " + note : "")));
  details.name = talk.key;
  details.dataset.kind = kind;
  details.open = open;
  details.addEventListener("click", () => { details.dataset.used = "true"; }, {once: true});
  details.append(hitList(query, talk, kind, [first]));
  if (count > 1) {
    const more = element("details", element("summary", "More matches (" + (count - 1) + ")"));
    more.addEventListener("toggle", () => expand(talk, kind, more), {once: true});
    details.append(more);
  }
  return details;
}

export function resultCard(group, search, expand, previous) {
  const {query, nameQuery, videosOnly, collections} = search;
  const {talk, slides, video, abstract} = group;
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

  const body = element("div", heading);
  body.className = "panel-body";
  const byline = element("p");
  if (talk.title && talk.speaker) byline.append(highlight(nameQuery, talk.speaker, true));
  if (talk.date) {
    if (byline.textContent) byline.append(" · ");
    byline.append(dateFormat.format(new Date(talk.date)));
  }
  if (collections.length > 1) {
    if (byline.textContent) byline.append(" · ");
    byline.append(talk.label);
  }
  if (group.related) byline.append(byline.textContent ? " · Related term" : "Related term");
  if (byline.textContent) body.append(byline);
  if (abstract) body.append(element("p", highlight(query, abstract)));

  // A second source can arrive after the reader has opened the first one.
  // Keep their selection, keyboard focus and any additional hits already loaded.
  const used = previous?.querySelector("details[data-used], details:focus-within");
  const preferVideo = video && (!slides ||
    (slides.related !== video.related ? slides.related : video.score > slides.score));
  for (const kind of ["slides", "video"]) {
    if (!group[kind]) continue;
    const open = !used && (kind === "video" ? preferVideo : !preferVideo);
    body.append(used?.dataset.kind === kind ? used : sourceDetails(query, group, kind, open, expand));
  }
  // Keep the other resource one click away, even if only the speaker or one source matched.
  if (!slides && talk.pdf && !videosOnly) {
    body.append(mediaLink(talk.poster ? "Poster" : "Slides", pdfUrl(talk), talk.title), " ");
  }
  if (!video && talk.video) body.append(mediaLink("Recording", videoUrl(talk), talk.title));
  const article = element("article", body);
  article.className = "panel panel-default";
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
