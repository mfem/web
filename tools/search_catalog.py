"""Read the talk metadata maintained in the website's Markdown pages."""

import html
import re
import unicodedata
from datetime import datetime
from pathlib import Path

SRC = Path(__file__).resolve().parents[1] / "src"
COLLECTIONS = {"seminar": "FEM@LLNL seminars"}
YOUTUBE = re.compile(r"(?:youtu\.be/|youtube\.com/watch\?v=)([\w-]{11})(?![\w-])")
PDF = re.compile(r"\]\(pdf/([^/]+)/([^/()]+\.pdf)\)")
DATE = re.compile(r"\b[A-Za-z]+ \d{1,2}, \d{4}\b")


def text(markup):
    """Keep the visible label of a Markdown link, including numbered references."""
    markup = re.sub(r"\[([^\n]*?)\]\(https?://[^\s)]*\)", r"\1", markup)
    markup = re.sub(r"</?[a-zA-Z][^>]*>", " ", markup)
    return " ".join(html.unescape(markup).replace("**", "").strip("* \n").split())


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


def video_links(page):
    """Report broken thumbnails and reused links with source line numbers."""
    seen = {}
    for number, line in enumerate(page.splitlines(), 1):
        video = YOUTUBE.search(line)
        if not video:
            continue
        key = video[1]
        thumb = re.search(r"img\.youtube\.com/vi/([^/]+)/", line)
        if thumb and thumb[1] != key:
            raise ValueError(f"videos.md:{number} links to {key} but shows {thumb[1]}")
        if key in seen:
            raise ValueError(f"videos.md:{number} repeats {key} from line {seen[key]}")
        seen[key] = number
    return seen


def catalog():
    page = (SRC / "seminar.md").read_text(encoding="utf-8")
    talks = list(seminar_talks(page))
    if not talks:
        raise ValueError("No speaker headings in seminar.md")
    return {"seminar": talks}
