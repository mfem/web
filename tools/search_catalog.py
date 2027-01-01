"""Read the talk metadata maintained in the website's Markdown pages."""

import html
import re
import unicodedata
from datetime import datetime
from pathlib import Path
from urllib.parse import urlsplit

SRC = Path(__file__).resolve().parents[1] / "src"
YOUTUBE = re.compile(r"(?:youtu\.be/|youtube\.com/watch\?v=)([\w-]{11})(?![\w-])")
PDF = re.compile(r"\]\(pdf/([^/]+)/([^/()]+\.pdf)\)")
DATE = re.compile(r"\b[A-Za-z]+ \d{1,2}, \d{4}\b")


def workshop_pages():
    """Use the date heading on both the current and archived workshop pages."""
    pages = {}
    for path in SRC.glob("workshop*.md"):
        if not re.fullmatch(r"workshop(?:[0-9]{2})?", path.stem):
            continue
        page = path.read_text(encoding="utf-8")
        date = re.search(r"^(?:#### |<h4>)[^\n<]*,\s*20(\d\d)\b", page, re.M)
        if not date:
            raise ValueError(f"Expected a date heading in {path.name}")
        name = "workshop" + date[1]
        if path.stem not in ("workshop", name):
            raise ValueError(f"The year in {path.name} does not match its date heading")
        if name in pages:
            raise ValueError(f"Two workshop pages use {name}")
        pages[name] = path.stem
    return dict(sorted(pages.items(), reverse=True))


def collection_label(name):
    if name == "seminar":
        return "FEM@LLNL seminars"
    if name == "other":
        return "Conferences and other videos"
    return "MFEM Workshop 20" + name[-2:]


def text(markup):
    """Keep the visible label of a Markdown link, including numbered references."""
    markup = re.sub(r"\[([^\]\n]+)\]\([^\n)]*\)", r"\1", markup)
    markup = re.sub(r"</?[a-zA-Z][^>]*>", " ", markup)
    return " ".join(html.unescape(markup).replace("**", "").strip("* \n").split())


def code_links():
    """Collect the source paths already linked from example and miniapp sections."""
    result = {}
    link = re.compile(r"\[([^\]\n]+)\]\(https://github\.com/mfem/mfem/blob/master/([\w./-]+\.cpp)\)")
    for name in ("examples", "miniapps"):
        page = (SRC / (name + ".md")).read_text(encoding="utf-8")
        for block in re.split(r"^##(?!#)", page, flags=re.MULTILINE)[1:]:
            title = text(block.splitlines()[0])
            files = []
            for label, path in link.findall(block):
                if label.endswith(".cpp") and not path.endswith("/" + label):
                    raise ValueError(f"{name}.md: {label} links to {path}")
                if path not in files:
                    files.append(path)
            if files:
                if title in result:
                    raise ValueError(f"Duplicate example or miniapp title: {title}")
                result[title] = files
    return result


def anchor(heading, used):
    """Match Python-Markdown's heading ids, including repeated speakers."""
    ascii_text = unicodedata.normalize("NFKD", heading).encode("ascii", "ignore").decode()
    base = re.sub(r"[-\s]+", "-", re.sub(r"[^\w\s-]", "", ascii_text.lower()).strip())
    name = base
    number = 0
    while name in used:
        number += 1
        name = f"{base}_{number}"
    used.add(name)
    return name


def seminar_talks(page):
    # Each speaker starts a block. Future talks may have only a speaker and date.
    used = set()
    for block in re.split(r"^#### ", page, flags=re.MULTILINE)[1:]:
        block = re.split(r"</div>|^---\s*$", block, maxsplit=1, flags=re.MULTILINE)[0]
        speaker = text(block.splitlines()[0])
        headings = re.findall(r"^##### (.*)", block, re.MULTILINE)
        date = DATE.search(headings[-1]) if headings else None
        if not date or not speaker:
            raise ValueError(f"Missing seminar speaker or date near {block[:70]!r}")
        title = text(headings[0]) if len(headings) > 1 else ""
        abstract = text(block.partition("**Abstract:**")[2])
        pdf = PDF.search(block)
        video = YOUTUBE.search(block)
        if not title and (pdf or video or abstract):
            raise ValueError(f"Missing title for {speaker}")
        talk = dict(speaker=speaker, title=title, abstract=abstract,
                    date=datetime.strptime(date[0], "%B %d, %Y").date().isoformat(),
                    url="seminar/#" + anchor(speaker, used))
        if pdf:
            if pdf[1] != "seminar":
                raise ValueError(f"Unexpected slide directory for {speaker}")
            talk["pdf"] = pdf[2]
        if video:
            talk["video"] = video[1]
        yield talk


def recording_id(url):
    """Use the YouTube ID or the basename of an external recording page."""
    youtube = YOUTUBE.search(url)
    if youtube:
        return youtube[1]
    link = urlsplit(url)
    name = Path(link.path).stem
    if "youtu" in link.netloc or not re.fullmatch(r"[\w-]+", name):
        raise ValueError(f"Cannot identify recording {url}")
    return name


def video_links(page):
    """Report broken thumbnails and reused links with source line numbers."""
    seen = {}
    for number, line in enumerate(page.splitlines(), 1):
        link = re.search(r'<a class="youtube" href="([^"]+)"', line)
        if not link:
            continue
        key = recording_id(link[1])
        thumb = re.search(r"(?:img\.youtube\.com|i\d*\.ytimg\.com)/vi/([^/]+)/", line)
        if thumb and thumb[1] != key:
            raise ValueError(f"videos.md:{number} links to {key} but shows {thumb[1]}")
        local = re.search(r'src="../img/videos/([^/"]+)"', line)
        if local and not (SRC / "img/videos" / local[1]).is_file():
            raise ValueError(f"videos.md:{number} has a missing thumbnail {local[1]}")
        if key in seen:
            raise ValueError(f"videos.md:{number} repeats {key} from line {seen[key]}")
        seen[key] = number
    return seen


def recordings(page):
    """Read each Videos entry, including talks with no speaker heading."""
    used = set()
    headings = list(re.finditer(r"^(?:#### .+\n){1,2}##### .+", page, re.M))
    if len(headings) != page.count('class="youtube"'):
        raise ValueError("Expected a heading and date for each recording in videos.md")
    for i, heading in enumerate(headings):
        stop = headings[i + 1].start() if i + 1 < len(headings) else len(page)
        block = page[heading.start():stop]
        block = re.split(r"^---\s*$|</div>", block, maxsplit=1, flags=re.M)[0]
        labels = [text(h) for h in re.findall(r"^#### (.*)", block, re.M)]
        title = labels[-1]
        speaker = labels[0] if len(labels) > 1 else ""
        date_line = re.search(r"^##### (.*)", block, re.M)[1]
        date = DATE.search(re.sub(r"(\d+)[–-]\d+,", r"\1,", date_line))
        link = re.search(r'<a class="youtube" href="(https?://[^"]+)">.*?</a>', block)
        if not date or not link or not title:
            raise ValueError(f"Incomplete videos.md entry for {title}")
        talk = dict(speaker=speaker, title=title,
                    date=datetime.strptime(date[0], "%B %d, %Y").date().isoformat(),
                    url="videos/#" + anchor(title, used), abstract=text(block[link.end():]))
        talk["video"] = recording_id(link[1])
        if not YOUTUBE.search(link[1]):
            talk["recording"] = link[1]
        yield talk


def agenda_title(markup):
    return text(re.split(r"\s*\(\[(?:PDF|video|Instructions)\]", markup)[0])


def workshop_talks(name, slug, page, videos):
    """Each agenda row has one or more talks, or a poster. Student sessions
    can have individual slides but a single recording for the whole session.
    """
    day = None
    poster_day = None
    for line in page.splitlines():
        heading = re.match(r"^#{3,4} (\w+day, (\w+ \d+))$", line)
        if heading:
            day = datetime.strptime(heading[2] + " 20" + name[-2:], "%B %d %Y").date().isoformat()
            section = anchor(heading[1], set())
        if "(#poster-session)" in line:
            poster_day = day
        if line == "### Poster Session":
            day, section = poster_day, "poster-session"
        if not line.startswith("|") or not ("<details>" in line or PDF.search(line) or YOUTUBE.search(line)):
            continue
        if not day:
            raise ValueError(f"Missing workshop date near {line[:70]!r}")
        context = dict(date=day, url=slug + "/#" + section)

        # A title, speaker and optional abstract in a collapsible agenda item.
        for item in re.finditer(r"<details><summary>(.*?)</summary>(.*?)</details>", line):
            labels = re.split(r"\||<br>|</details>", line[:item.start()])
            speaker = next((text(part) for part in reversed(labels) if text(part)), "")
            talk = dict(context, speaker=speaker, title=agenda_title(item[1]), abstract=text(item[2]))
            pdf = PDF.search(item[1])
            video = YOUTUBE.search(item[1])
            if pdf:
                talk["pdf"] = pdf[2]
            if video:
                talk["video"] = video[1]
                if not talk["abstract"] and video[1] in videos:
                    talk["abstract"] = videos[video[1]]["abstract"]
            if not talk["title"] or not speaker:
                raise ValueError(f"Incomplete {name} agenda item: {item[1]}")
            yield talk

        # Opening talks, shared recordings and older agendas use plain links.
        plain = re.sub(r"<details>.*?</details>", "", line)
        start = 0
        for video in YOUTUBE.finditer(plain):
            if video[1] not in videos:
                raise ValueError(f"Missing {name} recording in videos.md: {video[1]}")
            talk = dict(videos[video[1]], **context)
            pdf = PDF.search(plain[start:video.start()])
            if pdf:
                talk["pdf"] = pdf[2]
            start = video.end()
            yield talk
        if not YOUTUBE.search(plain) and PDF.search(plain):
            speaker, poster = plain.strip("|").split("|", 1)
            yield dict(context, speaker=text(speaker), title=agenda_title(poster),
                       pdf=PDF.search(poster)[2], poster=True)


def catalog():
    def read(page):
        return (SRC / (page + ".md")).read_text(encoding="utf-8")

    result = {"seminar": list(seminar_talks(read("seminar")))}
    if not result["seminar"]:
        raise ValueError("No speaker headings in seminar.md")
    items = list(recordings(read("videos")))
    videos = {t["video"]: t for t in items if t.get("video")}
    workshops = workshop_pages()
    menu = (SRC.parent / "template/search.html").read_text(encoding="utf-8")
    options = re.findall(r'<option value="(workshop\d\d)">([^<]+)</option>', menu)
    if options != [(name, collection_label(name)) for name in workshops]:
        raise ValueError("Update the individual workshop options in template/search.html to match the agendas.")
    for name, page in workshops.items():
        agenda = read(page)
        talks = list(workshop_talks(name, page, agenda, videos))
        linked_pdfs = {(folder, pdf) for folder, pdf in PDF.findall(agenda)}
        if linked_pdfs != {(name, t["pdf"]) for t in talks if t.get("pdf")}:
            raise ValueError(f"Unrecognized PDF links in {page}.md, expected pdf/{name}/")
        if set(YOUTUBE.findall(agenda)) != {t["video"] for t in talks if t.get("video")}:
            raise ValueError(f"Unrecognized recording links in {page}.md")
        result[name] = talks
    linked = [t["video"] for talks in result.values() for t in talks if t.get("video")]
    if len(set(linked)) != len(linked):
        raise ValueError("A recording is assigned to more than one presentation")
    # Videos can have a different title or description. Keep only differences
    # and the exact Videos anchor, so one recording still produces one result.
    for group in result.values():
        for talk in group:
            listing = videos.get(talk.get("video"))
            if not listing:
                continue
            talk["videoPage"] = listing["url"]
            alternate = {field: listing[field] for field in ("speaker", "title", "abstract")
                         if listing[field] and listing[field] != talk.get(field)}
            if alternate:
                talk["listing"] = alternate
    result["other"] = [t for t in items if t["video"] not in linked]
    return result
