"""Build and check MFEM search data. See README.md for the update workflow."""

# Start at main() for the build steps. After build(), edit PUBLICATION_PDFS
# for alternate paper URLs or SLIDE_NOTES for scanned slides.
# The offline Python and JavaScript tests start at run_tests().

import argparse
import base64
import contextlib
import copy
import hashlib
import html
import io
import json
import os
import plistlib
import re
import shutil
import subprocess
import sys
import time
import unicodedata
import unittest
import zlib
from datetime import datetime
from functools import cache
from pathlib import Path
from tempfile import NamedTemporaryFile, TemporaryDirectory
from unittest.mock import patch
from urllib.parse import urldefrag, urlsplit
from zipfile import BadZipFile, ZIP_DEFLATED, ZipFile, ZipInfo

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "src"
DATA = SRC / "data"
PAPER_CACHE = ROOT / ".cache" / "publications"
REPORT = ROOT / ".cache" / "seminar" / "youtube-index.report.json"
DRAFTS = REPORT.parent / "whisper"


# Command line --------------------------------------------------------------

def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--collection", help="Limit the update to one collection, e.g. seminar or workshop26.")
    parser.add_argument("--force", action="store_true", help="Refresh previously indexed material too.")
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--publications", action="store_true", help="Index new linked publication PDFs.")
    mode.add_argument("--pdf-only", action="store_true", help="Rebuild PDFs without network access.")
    mode.add_argument("--youtube-only", action="store_true", help="Update recordings only.")
    mode.add_argument("--metadata-only", action="store_true", help="Use the committed pages and captions.")
    mode.add_argument("--retire", metavar="VIDEO_ID", action="append", default=[],
                      help="Remove a saved transcript after removing its recording from the website.")
    mode.add_argument("--test", action="store_true", help="Run the offline Python and JavaScript tests.")
    mode.add_argument("--check", action="store_true", help="Validate everything offline without writing files.")
    mode.add_argument("--recordings", type=Path, metavar="DIR",
                      help="Import local audio, video or WebVTT files named by recording ID, offline.")
    parser.add_argument("--model", type=Path, help="Local whisper.cpp model for --recordings.")
    parser.add_argument("--no-gpu", action="store_true", help="Run Whisper on the CPU.")
    parser.add_argument("--vocabulary", default="", help="Technical names and terms to supply throughout transcription.")
    args = parser.parse_args(argv)
    if args.test:
        return run_tests()
    if args.publications and args.collection:
        parser.error("--publications cannot be limited to a presentation collection")
    if args.recordings and not args.recordings.is_dir():
        parser.error("--recordings must name a directory")
    if not args.recordings and (args.model or args.no_gpu or args.vocabulary):
        parser.error("--model, --no-gpu and --vocabulary require --recordings")
    errors = []
    try:
        index = read_index()
        updates = {}
        if args.publications or (args.check and not args.collection):
            path = "publication-pages.json"
            papers, errors = update_publications(records(index, path, "source"), args.check, args.force)
            if args.publications and errors:
                sys.exit("\n".join(errors))
            updates[path] = encode(papers)
            if args.publications:
                store(index, updates, False, errors)
                return
        links = video_links((SRC / "videos.md").read_text(encoding="utf-8"))
        collections = catalog()
        if args.collection and args.collection not in collections:
            parser.error("Choose a collection from " + ", ".join(collections))
        selected = [args.collection] if args.collection else collections
        captions = saved_captions(index, collections, selected, args.retire)
        if args.retire:
            args.pdf_only = True  # Allow a replacement deck in the same offline update.
        files = None
        if args.recordings:
            talks = (talk for name in selected for talk in collections[name])
            files = recording_files(args.recordings, talks)
        # Validate all collections before writing either side of a move.
        if not args.collection:
            updates["code-links.json"] = (json.dumps(code_links(), ensure_ascii=False, indent=2) + "\n").encode()
            for name in slide_notes():
                if not (SRC / "pdf" / name).is_file():
                    raise ValueError(f"Missing PDF for SLIDE_NOTES entry {name}")
        for name in selected:
            print(collection_label(name))
            changed, failures = build(index, name, collections[name], captions[name], links, args, files)
            updates.update(changed)
            errors.extend(failures)
        store(index, updates, args.check, errors)
    except (BadZipFile, OSError, ValueError, KeyError, zlib.error, subprocess.CalledProcessError) as exc:
        sys.exit(f"Cannot update search: {exc}")
    if errors:
        sys.exit("\n".join(errors))


# Read seminar, workshop and video pages ------------------------------------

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


def markdown_text(markup):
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
            title = markdown_text(block.splitlines()[0])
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
        speaker = markdown_text(block.splitlines()[0])
        headings = re.findall(r"^##### (.*)", block, re.MULTILINE)
        date = DATE.search(headings[-1]) if headings else None
        if not date or not speaker:
            raise ValueError(f"Missing seminar speaker or date near {block[:70]!r}")
        title = markdown_text(headings[0]) if len(headings) > 1 else ""
        abstract = markdown_text(block.partition("**Abstract:**")[2])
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
        labels = [markdown_text(h) for h in re.findall(r"^#### (.*)", block, re.M)]
        title = labels[-1]
        speaker = labels[0] if len(labels) > 1 else ""
        date_line = re.search(r"^##### (.*)", block, re.M)[1]
        date = DATE.search(re.sub(r"(\d+)[–-]\d+,", r"\1,", date_line))
        link = re.search(r'<a class="youtube" href="(https?://[^"]+)">.*?</a>', block)
        if not date or not link or not title:
            raise ValueError(f"Incomplete videos.md entry for {title}")
        talk = dict(speaker=speaker, title=title,
                    date=datetime.strptime(date[0], "%B %d, %Y").date().isoformat(),
                    url="videos/#" + anchor(title, used), abstract=markdown_text(block[link.end():]))
        talk["video"] = recording_id(link[1])
        if not YOUTUBE.search(link[1]):
            talk["recording"] = link[1]
        yield talk


def agenda_title(markup):
    return markdown_text(re.split(r"\s*\(\[(?:PDF|video|Instructions)\]", markup)[0])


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
            speaker = next((markdown_text(part) for part in reversed(labels) if markdown_text(part)), "")
            talk = dict(context, speaker=speaker, title=agenda_title(item[1]), abstract=markdown_text(item[2]))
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
            yield dict(context, speaker=markdown_text(speaker), title=agenda_title(poster),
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


# Extract slide text and timed captions -------------------------------------

def run_pdf_tool(command):
    try:
        result = subprocess.run(command, capture_output=True, encoding="utf-8", errors="replace")
    except FileNotFoundError as exc:
        raise ValueError("Install Poppler (brew install poppler or apt install poppler-utils).") from exc
    if result.returncode:
        raise ValueError(f"{command[0]} failed: {result.stderr.strip()}")
    return result.stdout


@cache
def slide_notes():
    """Read each scanned PDF's path, checksum and one line per physical page."""
    notes = {}
    for block in re.split(r"^---\n", SLIDE_NOTES, flags=re.M):
        name, digest, *pages = block.splitlines()
        if name in notes:
            raise ValueError(f"Duplicate page notes for {name}")
        notes[name] = digest, pages
    return notes


def reviewed_pages(pdf, checksum):
    entry = slide_notes().get(f"{pdf.parent.name}/{pdf.name}")
    if not entry:
        return None
    digest, pages = entry
    if digest != checksum:
        raise ValueError(f"Review SLIDE_NOTES for the new version of {pdf.name}")
    return pages


# LaTeXiT exports sometimes appear in pdftotext as long strings of encoded
# metadata. Keep the actual formula as searchable plain text after the slide.
LATEXIT = re.compile(r'sha1_base64="[^"]+">([A-Za-z0-9+/=]+)</latexit>')


def normalize_text(raw):
    return " ".join(unicodedata.normalize("NFKC", raw).split())


def page_text(raw):
    text = normalize_text(raw)
    if "latexit" not in text:
        return text
    formulas = []
    for encoded in LATEXIT.findall(text):
        try:
            # A four-byte size precedes the compressed binary property list.
            packed = base64.b64decode(encoded, validate=True)
            data = zlib.decompressobj().decompress(packed[4:], 1024 * 1024)
            source = plistlib.loads(data, fmt=plistlib.FMT_BINARY)["source"]
        except (ValueError, TypeError, KeyError, zlib.error, plistlib.InvalidFileException):
            continue
        if isinstance(source, str):
            # Skip comments and macro definitions preceding the equation.
            if r"\newcommand" in source:
                source = source.rsplit(r"\newcommand", 1)[1].partition("\n")[2]
            formulas.append(re.sub(r"(?<!\\)%[^\n]*", "", source))
    visible = LATEXIT.sub(" ", text).replace("<latexit", " ")
    combined = " ".join([visible, *dict.fromkeys(formulas)])
    return " ".join(combined.split())


def pdf_pages(pdf, notes=None):
    info = run_pdf_tool(["pdfinfo", str(pdf)])
    count = re.search(r"^Pages:\s+(\d+)$", info, re.MULTILINE)
    if not count:
        raise ValueError(f"Could not determine the number of pages in {pdf}")
    page_count = int(count[1])
    if notes is not None:
        if len(notes) != page_count:
            raise ValueError(f"Expected {page_count} lines of page text for {pdf.name}")
        return notes

    def extract(*options):
        return run_pdf_tool(["pdftotext", "-enc", "UTF-8", *options, str(pdf), "-"])

    pages = extract().removesuffix("\f").split("\f")
    # Some PDFs also contain literal form feeds. Keep physical page numbers
    # so links to the following pages stay accurate.
    if len(pages) != page_count:
        pages = [extract("-f", str(i), "-l", str(i)) for i in range(1, page_count + 1)]
    return [page_text(page) for page in pages]


def deduplicate(cues):
    """Rolling subtitles repeat a shorter line at the very same timestamp."""
    result = []
    for at, text in cues:
        # Save normalized text once so browsers don't redo this for every cue.
        text = normalize_text(text)
        if result and result[-1][0] == at:
            previous = result[-1][1]
            if text == previous or text.startswith(previous + " "):
                result.pop()
        result.append([at, text])
    return result


def vtt_millis(stamp):
    match = re.fullmatch(r"(?:(\d+):)?([0-5]\d):([0-5]\d)\.(\d{3})", stamp)
    if not match:
        raise ValueError(f"Invalid WebVTT timestamp: {stamp}")
    hours, minutes, seconds, ms = (int(part or 0) for part in match.groups())
    return ((hours * 60 + minutes) * 60 + seconds) * 1000 + ms


def parse_vtt(source):
    """Return [start in whole seconds, caption text] for each WebVTT cue."""
    cues = []
    for block in re.split(r"\n\s*\n", source.replace("\r\n", "\n").strip()):
        lines = block.splitlines()
        if not lines or ("-->" not in block and re.match(r"^(?:WEBVTT|NOTE|STYLE|REGION)(?:\s|$)", lines[0])):
            continue
        if len(lines) > 1 and "-->" in lines[1]:
            lines.pop(0)  # Optional cue identifier.
        timing = lines[0].split()
        if len(timing) < 3 or timing[1] != "-->" or block.count("-->") != 1:
            raise ValueError(f"Invalid WebVTT cue: {lines[0]}")
        start = vtt_millis(timing[0])
        if start > vtt_millis(timing[2]):
            raise ValueError(f"WebVTT cue ends before it starts: {lines[0]}")
        caption = re.sub(r"<[^>]+>", "", " ".join(lines[1:]))
        caption = " ".join(html.unescape(caption).split())
        if caption:
            cues.append([start // 1000, caption])
    return deduplicate(cues)


def fetch_captions(downloader, video):
    url = f"https://www.youtube.com/watch?v={video}"
    with TemporaryDirectory() as directory:
        info = Path(directory) / "info.json"
        with info.open("wb") as out:
            subprocess.run([downloader, "--ignore-config", "--no-playlist", "--dump-single-json", url],
                           stdout=out, check=True)
        metadata = json.loads(info.read_text(encoding="utf-8"))
        last_error = None
        captions = {}
        for kind, mode in [("subtitles", "--write-sub"), ("automatic_captions", "--write-auto-sub")]:
            tracks = metadata.get(kind) or {}
            english = [lang for lang, formats in tracks.items()
                       if re.fullmatch(r"en(?:-[\w-]+)?", lang)
                       and any(fmt.get("ext") == "vtt" for fmt in formats)]
            if not english:
                continue
            # Download just one track, preferring plain English to regional or translated variants.
            lang = min(english, key=lambda name: (len(name), name))
            output = str(Path(directory) / (kind + ".%(ext)s"))
            result = subprocess.run([downloader, "--ignore-config", "--load-info-json", str(info),
                                     "--skip-download", mode, "--sub-lang", lang, "--sub-format", "vtt",
                                     "-o", output])
            if result.returncode:
                # A failed download can still leave a partial WebVTT file.
                last_error = result
                continue
            track = Path(directory) / f"{kind}.{lang}.vtt"
            if track.exists():
                cues = parse_vtt(track.read_text(encoding="utf-8-sig"))
                if len(cues) > 1:
                    captions["cues"] = cues
                    return captions
                # Some manually edited tracks contain one long paragraph. Keep it
                # searchable, then try automatic captions for actual timestamps.
                if cues:
                    captions.setdefault("transcript", cues[0][1])
        if last_error and not captions:
            last_error.check_returncode()
        return captions


def read_playlist(downloader, playlist_url):
    data = subprocess.check_output(
        [downloader, "--ignore-config", "--flat-playlist", "--dump-single-json", playlist_url])
    entries = json.loads(data)["entries"]
    return {entry["id"]: entry.get("title") or entry["id"] for entry in entries if entry.get("id")}


WHISPER_HEADER = "WEBVTT - Automatic transcript (whisper.cpp)"


def transcribe(path, model, prompt, cpu_only=False, vocabulary=""):
    """Transcribe a local recording without sending media to a service."""
    if not model or not model.is_file():
        raise ValueError("Pass --model with the path to a whisper.cpp model.")
    for tool in ("ffmpeg", "whisper-cli"):
        if not shutil.which(tool):
            raise ValueError(f"Missing {tool}. Install FFmpeg and whisper.cpp or supply WebVTT files.")
    with TemporaryDirectory() as directory:
        audio = Path(directory) / "audio.wav"
        output = Path(directory) / "speech"
        subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-i", str(path), "-vn",
                        "-ar", "16000", "-ac", "1", "-c:a", "pcm_s16le", str(audio)], check=True)
        command = ["whisper-cli", "-m", str(model), "-f", str(audio), "-l", "en",
                   "-ovtt", "-of", str(output), "-ml", "100", "-sow", "-sns", "-pp",
                   "--prompt", (prompt + " " + vocabulary).strip()]
        if vocabulary:
            command.append("--carry-initial-prompt")
        if cpu_only:
            command += ["--no-gpu", "--threads", str(min(os.cpu_count() or 4, 8))]
        subprocess.run(command, check=True, stdout=subprocess.DEVNULL)
        # Keep an editable draft outside the published site, including any clip offset.
        draft = DRAFTS / (path.stem + ".vtt")
        draft.parent.mkdir(parents=True, exist_ok=True)
        text = output.with_suffix(".vtt").read_text(encoding="utf-8-sig")
        # Keep the automatic transcript label when a corrected draft is reimported.
        draft.write_text(text.replace("WEBVTT", WHISPER_HEADER, 1), encoding="utf-8")
        print(f"  Review {draft}")
        # Whisper sometimes assigns a whole passage the same start and end time.
        empty = re.findall(r"^([\d:.]+) --> \1$", text, re.MULTILINE)
        if empty:
            print("  Check zero-duration cues at " + ", ".join(dict.fromkeys(empty)))
        return parse_vtt(text)


def clip_info(path):
    """A clip named VIDEO+30.m4a begins 30 seconds into the linked recording."""
    video, separator, offset = path.stem.partition("+")
    if not video or (separator and not offset.isdecimal()):
        raise ValueError(f"Expected a video ID and optional +seconds in {path.name}")
    return video, int(offset or 0)


def local_captions(path, talk, model, cpu_only, vocabulary=""):
    video, offset = clip_info(path)
    if video != talk["video"]:
        raise ValueError(f"{path.name} does not match {talk['video']}")
    if path.suffix.lower() == ".vtt":
        text = path.read_text(encoding="utf-8-sig")
        cues = parse_vtt(text)
        source = "Whisper" if text.startswith(WHISPER_HEADER) else "WebVTT"
    else:
        prompt = "MFEM. " + talk.get("speaker", "") + ". " + talk["title"] + "."
        cues = transcribe(path, model, prompt, cpu_only, vocabulary)
        source = "Whisper"
    if not cues:
        raise ValueError(f"No speech cues in {path.name}")
    return dict(cues=[[at + offset, text] for at, text in cues], source=source)


# Index publication pages ---------------------------------------------------

ARXIV = re.compile(r"https://arxiv\.org/(?:abs|pdf)/(\d{4}\.\d{4,5})(v\d+)?(?:\.pdf)?")
OSTI = re.compile(r"https://www\.osti\.gov/(?:pages/)?(?:biblio|servlets/purl)/(\d+)")
# "Ambassadors of Code" is one article in a magazine. Use physical PDF pages.
ISSUE = "https://str.llnl.gov/sites/str/files/2024-04/01.18.pdf"


def publication_sources(markdown, alternates=""):
    """Join on an existing citation link, independent of list order or wording."""
    extra = {}
    for row in alternates.splitlines():
        if not row.strip() or row.startswith("#"):
            continue
        citation, pdf = row.split()
        if citation in extra or not pdf.startswith("https://") or "#" in pdf:
            raise ValueError(f"Invalid or duplicate PDF source for {citation}")
        extra[citation] = pdf
    papers = {}
    for line in markdown.splitlines():
        if not re.match(r"\s*\d+\. ", line):
            continue
        links = re.findall(r"\]\((https://[^\s)]+)\)", line)
        for link in links:
            arxiv = ARXIV.fullmatch(link)
            if arxiv:
                papers[link] = "https://arxiv.org/pdf/" + arxiv[1] + (arxiv[2] or "")
                break
            osti = OSTI.fullmatch(link)
            if osti:
                papers[link] = link.replace("/biblio/", "/servlets/purl/")
                break
            if urlsplit(link).path.lower().endswith(".pdf"):
                papers[link] = urldefrag(link).url
                break
        else:
            if links and links[0] in extra:
                papers[links[0]] = extra.pop(links[0])
    if extra:
        raise ValueError(f"Unused entries in PUBLICATION_PDFS: {', '.join(extra)}")
    return papers


# Separate keyword groups at clause boundaries. Keep technical terms and
# connectors in phrases such as "degrees of freedom" and "H(curl)".
BOUNDARY = re.compile(
    r"[;:!?,.](?= |$)|(?<!\S)(a(?! (?:priori|posteriori))|an|the|this|these|that|those|we|which|"
    r"are|is|was|were|be|been|has|have|can|may|will|but|while|where|when|also|"
    r"using|used|given|since|from|such|by|or|and|as|with)(?= |$)", re.I)
IDENTIFIER = re.compile(r"\b[A-Z][a-z]+\w*[A-Z]\w+\b")
STATEMENT = re.compile(r"\b(\w+)\s*<\s*(\w+)\s*>\s*(\w+)\s*\(\s*([\w, ]+?)\s*\)\s*;")
# PDF margins sometimes contain the IP of the person who downloaded the
# paper. Do not include contact addresses or download stamps in search.
NOISE = re.compile(r"[^\s@]*@[^\s@]+|\b(?:\d{1,3}\.){3}\d{1,3}\b|[\x00-\x1f\x7f]")


def page_terms(text):
    """Index short, distinct expressions, without storing the paper in reading order."""
    text = NOISE.sub("; ", text)
    # Poppler inserts spaces in typeset C++ examples.
    terms = set()
    for cls, arg, name, args in STATEMENT.findall(text):
        arguments = re.sub(r"\s*,\s*", ", ", args)
        terms.add(f"{cls}<{arg}> {name}({arguments});")
    text = STATEMENT.sub("; ", text)
    for identifier in IDENTIFIER.finditer(text):
        # Include a little context for class names that occur just once.
        start = identifier.start()
        terms.add(" ".join(text[:start].split()[-4:] + text[start:].split()[:5]))
    for group in BOUNDARY.split(text):
        if not group:
            continue
        words = group.split()
        # Overlap only long groups so a technical phrase at the cut survives.
        for start in range(0, len(words), 5):
            term = " ".join(words[start:start + 8])
            if re.search(r"[^\W\d_]\w|\w[^\W\d_]|C\+\+", term):
                terms.add(term)
            if start + 8 >= len(words):
                break
    return "\n".join(sorted(terms))


def index_paper(url, path):
    pages = pdf_pages(path)
    if url == ISSUE:
        pages = [""] * 6 + pages[6:13]
    if url.startswith("https://arxiv.org/"):
        # Pin the PDF that was actually indexed, even when the abstract URL
        # points at the latest version. Page breaks change between versions.
        version = re.search(r"arXiv:\s*(\d{4}\.\d{4,5}v\d+)", pages[0], re.I)
        if not version or not valid_paper_target(url, "https://arxiv.org/pdf/" + version[1]):
            raise ValueError(f"Cannot verify the arXiv version of {url}")
        url = "https://arxiv.org/pdf/" + version[1]
    indexed = [page_terms(page) for page in pages]
    if not any(indexed):
        raise ValueError(f"No searchable text in {url}")
    return dict(pdf=url, pages=indexed)


def valid_paper_target(url, pdf):
    base = ARXIV.fullmatch(url)
    if base and not base[2]:
        return bool(re.fullmatch(re.escape(url) + r"v\d+", pdf))
    return url == pdf


def paper_cache_path(url):
    name = urlsplit(url).path.rsplit("/", 1)[-1].removesuffix(".pdf")
    return PAPER_CACHE / (hashlib.sha256(url.encode()).hexdigest()[:12] + "-" + name + ".pdf")


def fetch_publication(url):
    path = paper_cache_path(url)
    if path.is_file():
        return index_paper(url, path)
    path.parent.mkdir(parents=True, exist_ok=True)
    remote = url.replace("https://arxiv.org/", "https://export.arxiv.org/")
    with TemporaryDirectory(dir=path.parent) as tmp:
        draft = Path(tmp) / "paper.pdf"
        if remote != url:
            time.sleep(3)
        subprocess.run(["curl", "-fsSL", "--proto", "=https", "--max-time", "300",
                        "--max-filesize", "200000000", "-A", "MFEM-web search (https://github.com/mfem/web)",
                        "-o", str(draft), remote], check=True)
        record = index_paper(url, draft)
        draft.replace(path)
        return record


def update_publications(previous, check=False, force=False):
    papers = publication_sources((SRC / "publications.md").read_text(encoding="utf-8"), PUBLICATION_PDFS)
    results = []
    errors = []
    for source, url in sorted(papers.items()):
        item = previous.get(source)
        if not check and (force or not item or not valid_paper_target(url, item["pdf"])):
            print(f"  Indexing {url}", flush=True)
            try:
                item = dict(source=source, **fetch_publication(url))
            except (OSError, subprocess.CalledProcessError, ValueError) as exc:
                # Keep an earlier good index if a source is temporarily down.
                errors.append(f"{source}: {exc}")
                if not item or not valid_paper_target(url, item["pdf"]):
                    continue
        if not item:
            if check:
                errors.append(f"Missing PDF index for {source}. Run the builder with --publications.")
            continue
        pages = item["pages"]
        if (not valid_paper_target(url, item["pdf"]) or not isinstance(pages, list) or
                not all(isinstance(page, str) for page in pages) or not any(pages)):
            raise ValueError(f"Invalid indexed paper: {source}")
        results.append(item)
    count = sum(bool(page) for item in results for page in item["pages"])
    print(f"Publications: {len(results)} PDFs, {count} searchable pages")
    return results, errors


# Build and check the archive -----------------------------------------------

# A stray "reference element" or an outline mentioning conclusions should
# never label the rest of a presentation. Look for headings or transitions.
HEADING = re.compile(r"^(?:(?:\d+[.)]?|//)\s+)?(?:abstract|introduction|"
                     r"methods|methodology|approach|(?:numerical |experimental |preliminary )?"
                     r"results|conclusions?|references)\b", re.I)
TRANSITION = re.compile(r"\b(?:in conclusion|(?:here are|look at|show you|move on to) "
                        r"(?:some |our |the )?(?:numerical |experimental |preliminary )?results)\b", re.I)
TOPIC = re.compile(r"\b(?:methods?|(?:numerical|experimental|preliminary) results)\b", re.I)


def sections(texts, pattern):
    """Store just the entry number of each change of section."""
    result = []
    section = previous = "General"
    for i, text in enumerate(texts):
        match = pattern.search(text)
        if match:
            section = match[0].split()[-1].capitalize()
            if section in ("Approach", "Methodology"):
                section = "Methods"
            elif section == "Conclusions":
                section = "Conclusion"
        # A topic mentioned without a heading labels only that page or cue.
        name = section
        if section == "General" and (topic := TOPIC.search(text)):
            name = "Results" if topic[0].lower().endswith("results") else "Methods"
        if name != previous:
            result.append([i, name])
            previous = name
    return result


def write(path, data):
    """An interrupted update must leave the last complete file readable."""
    if path.exists() and path.read_bytes() == data:
        return
    path.parent.mkdir(parents=True, exist_ok=True)
    with NamedTemporaryFile(dir=path.parent, delete=False) as tmp:
        tmp.write(data)
    Path(tmp.name).chmod(0o644)
    Path(tmp.name).replace(path)


def read_index():
    path = DATA / "search.zip"
    if not path.exists():
        return {}
    files = {}
    with ZipFile(path) as archive:
        if archive.comment:
            raise ValueError("Unexpected ZIP comment in search.zip")
        for entry in archive.infolist():
            if (entry.compress_type != ZIP_DEFLATED or entry.extra or entry.comment or
                    not entry.filename.isascii() or entry.filename in files):
                raise ValueError(f"Unexpected entry in search.zip: {entry.filename}")
            files[entry.filename] = archive.read(entry)
    return files


def save_index(files):
    # The browser reads the standard ZIP directory at the end of the file.
    # Use plain headers, fixed timestamps and a stable order. Keep the small
    # C++ link table last so it usually arrives with the directory.
    output = io.BytesIO()
    with ZipFile(output, "w", allowZip64=False) as archive:
        for name in sorted(files, key=lambda name: (name == "code-links.json", name)):
            archive.writestr(ZipInfo(name), files[name], compress_type=ZIP_DEFLATED)
    write(DATA / "search.zip", output.getvalue())


def store(files, updates, check, errors):
    changed = [name for name, data in updates.items() if files.get(name) != data]
    if check:
        errors.extend(f"Missing or stale {name}" for name in changed)
        return
    for name in changed:
        if updates[name] is None:
            del files[name]
        else:
            files[name] = updates[name]
    if changed:
        save_index(files)


def records(files, name, key):
    saved = json.loads(files.get(name, b"[]"))
    for row in saved:
        if "cueDeltas" in row:
            row["cues"] = row.pop("cueDeltas")
            at = 0
            for cue in row["cues"]:
                at += cue[0]
                cue[0] = at
        elif "cues" in row and len(row["cues"]) == 1:
            # Old indexes used one timestamp for an entire transcript.
            row["transcript"] = row["cues"].pop()[1]
    result = {row[key]: row for row in saved}
    if len(result) != len(saved):
        raise ValueError(f"Duplicate {key} in {name}")
    return result


def compact(row):
    """Small, repeated time differences compress better than absolute times."""
    if "cues" not in row:
        return row
    item = row.copy()
    cues = item.pop("cues")
    previous = 0
    item["cueDeltas"] = []
    for at, text in cues:
        item["cueDeltas"].append([at - previous, text])
        previous = at
    return item


def encode(items):
    # One line per deck or recording keeps changes localized.
    rows = (json.dumps(compact(row), ensure_ascii=False, separators=(",", ":")) for row in items)
    return ("[\n" + ",\n".join(rows) + "\n]\n").encode()


def current_slide_text(deck, checksum, notes):
    if not deck or deck.get("sha256") != checksum:
        return False
    if notes is None:
        return "source" not in deck
    return deck.get("source") == "page notes" and deck["pages"] == notes


def sync_slides(collection, talks, slides, update=False, force=False):
    """Check each PDF once, optionally refreshing missing or changed pages."""
    directory = SRC / "pdf" / collection
    names = [talk["pdf"] for talk in talks if talk.get("pdf")]
    linked = set(names)
    if len(linked) != len(names):
        raise ValueError(f"A PDF is assigned to more than one talk in {collection}")
    files = {pdf.name for pdf in directory.glob("*.pdf")}
    errors = []
    for name in sorted(linked | slides.keys() | files):
        pdf = directory / name
        if not pdf.is_file():
            if update and name not in linked and name in slides:
                print(f"  Removed PDF from index: {name}")
                del slides[name]
            else:
                errors.append(f"Missing PDF {pdf}")
            continue
        checksum = hashlib.sha256(pdf.read_bytes()).hexdigest()
        notes = reviewed_pages(pdf, checksum)
        if (update and force) or not current_slide_text(slides.get(name), checksum, notes):
            if not update:
                errors.append(f"Slide index is missing or stale for {name}")
                continue
            slides[name] = dict(pdf=name, sha256=checksum, pages=pdf_pages(pdf, notes))
            if notes is not None:
                slides[name]["source"] = "page notes"
        if not any(slides[name]["pages"]):
            print(f"  No searchable text in {name}")
        if name not in linked:
            print(f"  Unlinked PDF: {name}")
    return errors


def saved_captions(files, collections, selected, retire=()):
    """Keep existing timings when a Videos entry joins an agenda or seminar."""
    owners = {t["video"]: name for name, talks in collections.items() for t in talks if t.get("video")}
    saved = {name: {} for name in selected}
    remaining = set(retire)
    for old in collections:
        for video, row in records(files, f"{old}-transcripts.json", "video").items():
            name = owners.get(video, old)
            if old not in saved and name not in saved:
                continue
            if old not in saved or name not in saved:
                raise ValueError(f"{video} moved from {old} to {name}. Run --metadata-only without --collection.")
            if video in remaining:
                if video in owners:
                    raise ValueError(f"Cannot retire {video} while it is still listed.")
                remaining.remove(video)
                continue
            if video in saved[name]:
                raise ValueError(f"Duplicate transcript for {video}")
            if video in owners:
                row.pop("playlist", None)
            saved[name][video] = row
    if remaining:
        raise ValueError("No saved transcript for " + ", ".join(sorted(remaining)))
    return saved


def update_captions(collection, talks, transcripts, force, links):
    downloader = shutil.which("yt-dlp") or shutil.which("youtube-dl")
    if not downloader:
        raise ValueError("Install yt-dlp to update recording captions.")
    videos = {t["video"]: t["title"] for t in talks if t.get("video") and not t.get("recording")}
    failed = False
    if collection == "seminar":
        page = (SRC / "seminar.md").read_text(encoding="utf-8")
        playlist = re.search(r"https://www.youtube.com/playlist\?list=[\w-]+", page)
        try:
            listed = read_playlist(downloader, playlist[0]) if playlist else {}
        except (subprocess.CalledProcessError, KeyError, ValueError):
            listed = {}
        if not listed:
            print("Could not read the seminar playlist. Using the links in seminar.md.", file=sys.stderr)
            failed = True
        # Other collections can already own a video in the seminar playlist.
        videos.update((key, title) for key, title in listed.items() if key not in links)

    skipped = []
    for video, title in videos.items():
        if video in transcripts and not force:
            continue
        try:
            download = fetch_captions(downloader, video)
            if download:
                row = transcripts.setdefault(video, dict(video=video, title=title, cues=[]))
                if "cues" in download:
                    row.pop("source", None)
                if collection == "seminar" and video not in links:
                    row["playlist"] = True
                row.update(download)
                continue
            reason = "no English captions"
        except (subprocess.CalledProcessError, ValueError, OSError) as exc:
            reason = f"download failed: {exc}"
            failed = True
        skipped.append(dict(id=video, title=title, reason=reason))
        print(f"{video}: {reason}", file=sys.stderr)

    report = dict(indexed_videos=len(transcripts), skipped_videos=skipped)
    if collection == "seminar":
        report.update(playlist_loaded=bool(listed), total_playlist_entries=len(listed))
    path = REPORT if collection == "seminar" else REPORT.with_name(collection + ".report.json")
    write(path, (json.dumps(report, ensure_ascii=False, indent=2) + "\n").encode())
    return failed


def recording_files(directory, talks):
    """Check filenames once, before starting any long transcriptions."""
    videos = {t["video"] for t in talks if t.get("video")}
    formats = {".vtt", ".mp3", ".m4a", ".mp4", ".wav", ".mov", ".mkv", ".webm",
               ".flac", ".ogg", ".opus", ".aac", ".m4v", ".avi", ".aiff"}
    files = {}
    for path in sorted(directory.iterdir()):
        if not path.is_file() or path.suffix.lower() not in formats:
            continue
        video, _ = clip_info(path)
        if video not in videos:
            print(f"  No matching recording for {path.name}", file=sys.stderr)
            continue
        if video in files:
            raise ValueError(f"Provide one file for {video} in {directory}")
        files[video] = path
    if not files:
        raise ValueError(f"No matching recordings in {directory}. Name files VIDEO_ID.ext or VIDEO_ID+seconds.ext.")
    return files


def import_recordings(talks, captions, files, args):
    for talk in talks:
        video = talk.get("video")
        if video not in files:
            continue
        path = files[video]
        if not args.force and captions.get(video, {}).get("cues"):
            print(f"  Keeping existing timing for {video} (use --force to replace)")
            continue
        print(f"  Reading {path.name}", flush=True)
        download = local_captions(path, talk, args.model, args.no_gpu, args.vocabulary)
        row = captions.setdefault(video, dict(video=video, title=talk["title"]))
        row.update(download)


def verify_captions(collection, talks, transcripts, links):
    errors = []
    videos = {t["video"] for t in talks if t.get("video")}
    for video in sorted(videos - links.keys()):
        errors.append(f"Missing from videos.md: {video}")
    for video in sorted(videos - transcripts.keys()):
        print(f"  No indexed captions: {video}")
    for video, row in transcripts.items():
        cues = row["cues"]
        if not (cues or row.get("transcript")) or any(not isinstance(t, int) or t < 0 or not s for t, s in cues):
            errors.append(f"Invalid captions for {video}")
        elif any(a[0] > b[0] for a, b in zip(cues, cues[1:])):
            errors.append(f"Out-of-order captions for {video}")
        elif not cues:
            print(f"  Untimed transcript: {video}")
        if video not in videos and not (collection == "seminar" and row.get("playlist") and video not in links):
            errors.append(f"Recording {video} is missing in {collection}. Restore the link or run --retire={video}.")
    return errors


def build(index, collection, talks, captions, links, args, files):
    slide_path = f"{collection}-slides.json"
    caption_path = f"{collection}-transcripts.json"
    slides = records(index, slide_path, "pdf")
    before = {name: row.copy() for name, row in {**slides, **captions}.items()}
    errors = []
    update = not (args.check or args.metadata_only or args.youtube_only or args.recordings)
    issues = sync_slides(collection, talks, slides, update, args.force)
    if issues:
        raise ValueError("\n".join(issues))
    if args.recordings:
        import_recordings(talks, captions, files, args)
    elif not (args.check or args.metadata_only or args.pdf_only):
        if update_captions(collection, talks, captions, args.force, links):
            errors.append("Incomplete transcript update. See the report in .cache/seminar/")

    for deck in slides.values():
        deck["sections"] = sections(deck["pages"], HEADING)
    for recording in captions.values():
        recording["cues"] = deduplicate(recording["cues"])
        recording["sections"] = sections((text for _, text in recording["cues"]), TRANSITION)

    issues = verify_captions(collection, talks, captions, links)
    if issues:
        raise ValueError("\n".join(issues))

    # A playlist may precede the web page. Keep such material accessible by title.
    linked = {t.get("video") for t in talks}
    for key in sorted(captions.keys() - linked):
        talks.append(dict(title=captions[key]["title"], video=key))
    linked = {t.get("pdf") for t in talks}
    for name in sorted(slides.keys() - linked):
        talks.append(dict(title=name, pdf=name))

    manifest = dict(label=collection_label(collection), talks=talks)
    updates = {}
    for kind, path, source in (("slides", slide_path, slides), ("transcripts", caption_path, captions)):
        if source:
            data = encode(source[name] for name in sorted(source))
            manifest[kind] = hashlib.sha256(data).hexdigest()[:16]
            updates[path] = data
        else:
            updates[path] = None
    updates[f"{collection}.json"] = (json.dumps(manifest, ensure_ascii=False, indent=2) + "\n").encode()
    summary = f"{collection}: {len(talks)} entries, {len(slides)} PDFs, {len(captions)} transcripts"
    if not args.check:
        after = {**slides, **captions}
        added = len(after.keys() - before.keys())
        updated = sum(after[key] != before[key] for key in after.keys() & before.keys())
        unchanged = len(after) - added - updated
        summary += f" ({added} new, {updated} updated, {unchanged} unchanged)"
    print(summary)
    return updates, errors


# Alternate PDF links for publications --------------------------------------

PUBLICATION_PDFS = r"""
# Additional public manuscripts for citations with no PDF or arXiv link.
# The first column is the title URL from src/publications.md, the second is its verified PDF.
https://dl.acm.org/doi/abs/10.5555/3545946.3598614  https://arxiv.org/pdf/2211.00801
https://doi.org/10.1002/fld.2366  https://computing.llnl.gov/sites/default/files/IJNMF-10.pdf
https://doi.org/10.1002/fld.4236  https://www.osti.gov/servlets/purl/1341976
https://doi.org/10.1002/fld.4707  https://arxiv.org/pdf/1812.00218
https://doi.org/10.1002/nla.2115  https://jadler.math.tufts.edu/publications/files/2017_FACSphere_NLAA.pdf
https://doi.org/10.1002/nla.2146  https://www.osti.gov/servlets/purl/1438783
https://doi.org/10.1002/nla.2301  https://arxiv.org/pdf/1906.06672
https://doi.org/10.1002/nla.2348  https://www.osti.gov/servlets/purl/1835018
https://doi.org/10.1002/nla.494  https://www.osti.gov/servlets/purl/898479
https://doi.org/10.1002/nla.534  https://www.osti.gov/servlets/purl/936707
https://doi.org/10.1002/nla.541  https://lukeo.cs.illinois.edu/files/2007_AlOl_pcgselect.pdf
https://doi.org/10.1002/nla.559  https://www.osti.gov/servlets/purl/940875
https://doi.org/10.1002/nla.70040  https://www.osti.gov/servlets/purl/3014007
https://doi.org/10.1007/978-3-030-13992-6_16  https://www.osti.gov/servlets/purl/1776662
https://doi.org/10.1007/978-3-031-76988-7_18  https://www.osti.gov/servlets/purl/2477890
https://doi.org/10.1007/978-3-032-22221-3_2  https://www.osti.gov/servlets/purl/2585170
https://doi.org/10.1007/978-3-319-93873-8_8  https://www.osti.gov/servlets/purl/1377770
https://doi.org/10.1007/978-3-540-75199-1_3  https://www.ricam.oeaw.ac.at/events/conferences/dd17/proceedings/pdf/lazarov_plenary.pdf
https://doi.org/10.1007/s00158-018-1962-y  https://www.osti.gov/servlets/purl/1479078
https://doi.org/10.1007/s00158-018-2098-9  https://www.osti.gov/servlets/purl/1557061
https://doi.org/10.1007/s00158-019-02297-5  https://www.osti.gov/servlets/purl/1648410
https://doi.org/10.1007/s00158-019-02393-6  https://www.osti.gov/servlets/purl/1727272
https://doi.org/10.1007/s00791-014-0224-9  https://www.osti.gov/servlets/purl/1062221
https://doi.org/10.1007/s10915-015-0083-7  https://www.osti.gov/servlets/purl/1440717
https://doi.org/10.1007/s10915-018-0760-4  https://arxiv.org/pdf/1801.04707
https://doi.org/10.1016/j.cageo.2018.01.004  https://hal.univ-lorraine.fr/hal-01711706v1/file/mazuyer_CG_2017.pdf
https://doi.org/10.1016/j.cam.2009.01.009  https://www.osti.gov/servlets/purl/957186
https://doi.org/10.1016/j.cam.2016.04.029  https://arxiv.org/pdf/1601.06351
https://doi.org/10.1016/j.cma.2015.11.009  https://www.osti.gov/servlets/purl/1762867
https://doi.org/10.1016/j.cma.2018.09.007  https://www.osti.gov/servlets/purl/1557076
https://doi.org/10.1016/j.cma.2019.112619  https://arxiv.org/pdf/1811.09194
https://doi.org/10.1016/j.cma.2019.112658  https://www.osti.gov/servlets/purl/1836210
https://doi.org/10.1016/j.cma.2024.117161  https://repository.tudelft.nl/file/File_041f712e-6456-4558-86b3-490d7f82ef80
https://doi.org/10.1016/j.compfluid.2012.06.004  https://www.osti.gov/servlets/purl/1226953
https://doi.org/10.1016/j.compfluid.2020.104451  https://www.osti.gov/servlets/purl/1769913
https://doi.org/10.1016/j.compfluid.2020.104541  https://www.osti.gov/servlets/purl/1735799
https://doi.org/10.1016/j.compfluid.2020.104577  https://www.osti.gov/servlets/purl/1650435
https://doi.org/10.1016/j.compfluid.2020.104602  https://www.osti.gov/servlets/purl/1773258
https://doi.org/10.1016/j.compfluid.2020.104742  https://arxiv.org/pdf/2005.08788
https://doi.org/10.1016/j.compfluid.2024.106286  https://repository.tudelft.nl/file/File_7f4446bb-57a6-492a-82c6-2e9601437593
https://doi.org/10.1016/j.jcp.2009.08.010  https://computing.llnl.gov/sites/default/files/JCP-09.pdf
https://doi.org/10.1016/j.jcp.2013.01.015  https://www.osti.gov/servlets/purl/1634893
https://doi.org/10.1016/j.jcp.2017.12.012  https://www.osti.gov/servlets/purl/1769120
https://doi.org/10.1016/j.jcp.2020.109577  https://arxiv.org/pdf/1910.08616
https://doi.org/10.1016/j.jcp.2022.111218  https://arxiv.org/pdf/2112.07305
https://doi.org/10.1016/j.jcp.2023.112153  https://arxiv.org/pdf/2212.14224
https://doi.org/10.1016/j.jcp.2024.112924  https://www.osti.gov/servlets/purl/2335990
https://doi.org/10.1016/j.jcp.2024.112959  https://www.osti.gov/servlets/purl/2375411
https://doi.org/10.1016/j.jcp.2024.113637  https://www.osti.gov/servlets/purl/2537979
https://doi.org/10.1016/j.jcp.2025.114367  https://www.osti.gov/servlets/purl/3010217
https://doi.org/10.1016/j.parco.2021.102841  https://www.osti.gov/servlets/purl/1845216
https://doi.org/10.1016/j.procs.2016.05.311  https://www.osti.gov/servlets/purl/1259760
https://doi.org/10.1051/epjconf/201715702011  https://www.osti.gov/servlets/purl/1544360
https://doi.org/10.1051/epjconf/201715703048  https://www.osti.gov/servlets/purl/1544361
https://doi.org/10.1080/00295639.2018.1562778  https://www.osti.gov/servlets/purl/1870071
https://doi.org/10.1080/00295639.2020.1799603  https://www.osti.gov/servlets/purl/1877317
https://doi.org/10.1098/rsos.230268  https://www.osti.gov/servlets/purl/2280483
https://doi.org/10.1109/ScalA51936.2020.00012  https://icl.utk.edu/files/publications/2020/icl-utk-1442-2020.pdf
https://doi.org/10.1115/1.4064493  https://www.osti.gov/servlets/purl/2349615
https://doi.org/10.1137/09075408X  https://people.tamu.edu/~guermond/PUBLICATIONS/dobrev_guermond_popov_ell1_j_sci_comput_2010.pdf
https://doi.org/10.1137/090772216  https://www.osti.gov/servlets/purl/985488
https://doi.org/10.1137/1.9781611976137.10  https://chaoyuvt.github.io/publication/Exhibition8.pdf
https://doi.org/10.1137/1.9781611978001.10  https://arxiv.org/pdf/2401.16369
https://doi.org/10.1137/1.9781611978001.9  https://www.internationalmeshingroundtable.com/assets/papers/2024/1003.pdf
https://doi.org/10.1137/100798806  https://www.osti.gov/servlets/purl/1117969
https://doi.org/10.1137/110859361  https://www.osti.gov/servlets/purl/1226960
https://doi.org/10.1137/120864672  https://www.osti.gov/servlets/purl/1226956
https://doi.org/10.1137/120882846  https://www.osti.gov/servlets/purl/1104992
https://doi.org/10.1137/120884109  https://www.osti.gov/servlets/purl/1122188
https://doi.org/10.1137/120895366  https://www.osti.gov/servlets/purl/1226208
https://doi.org/10.1137/130936610  https://www.osti.gov/servlets/purl/1212843
https://doi.org/10.1137/130943091  https://www.osti.gov/servlets/purl/1229825
https://doi.org/10.1137/140988991  https://www.osti.gov/servlets/purl/1461736
https://doi.org/10.1137/15M1036683  https://www.osti.gov/servlets/purl/1368024
https://doi.org/10.1137/16M1074096  https://www.osti.gov/servlets/purl/1764758
https://doi.org/10.1137/16M1077581  https://www.osti.gov/servlets/purl/1438732
https://doi.org/10.1137/16M1082330  https://www.osti.gov/servlets/purl/1808764
https://doi.org/10.1137/16M1082688  https://www.osti.gov/servlets/purl/1438756
https://doi.org/10.1137/16M1082706  https://arxiv.org/pdf/1610.03154
https://doi.org/10.1137/16M1104780  https://www.osti.gov/servlets/purl/1734606
https://doi.org/10.1137/16M110486X  https://www.osti.gov/servlets/purl/1438714
https://doi.org/10.1137/17M1115976  https://hal.inria.fr/hal-01634176/document
https://doi.org/10.1137/17M1116453  https://www.osti.gov/servlets/purl/1474269
https://doi.org/10.1137/17M1132562  https://www.osti.gov/servlets/purl/1515347
https://doi.org/10.1137/17M1153376  https://www.osti.gov/servlets/purl/1669220
https://doi.org/10.1137/18M1167206  https://www.osti.gov/servlets/purl/1729749
https://doi.org/10.1137/18M1170935  https://arxiv.org/pdf/1802.05215
https://doi.org/10.1137/18M1193992  https://www.osti.gov/servlets/purl/1771021
https://doi.org/10.1137/18M1202049  https://arxiv.org/pdf/1812.00216
https://doi.org/10.1137/19M124993X  https://arxiv.org/pdf/1810.11082
https://doi.org/10.1137/19M1282052  https://www.osti.gov/servlets/purl/1768376
https://doi.org/10.1137/19M1298317  https://arxiv.org/pdf/1911.02664
https://doi.org/10.1137/19M1309894  https://www.osti.gov/servlets/purl/1726182
https://doi.org/10.1137/20M1314495  https://www.osti.gov/servlets/purl/1776671
https://doi.org/10.1145/3144769.3144778  https://www.osti.gov/servlets/purl/1409936
https://doi.org/10.1177/1094342020915762  https://www.osti.gov/servlets/purl/1829973
https://doi.org/10.1177/10943420211020803  https://arxiv.org/pdf/2109.04996
https://doi.org/10.1553/etna_vol49s126  https://epub.oeaw.ac.at/0xc1aa5576_0x00390403.pdf
https://doi.org/10.21105/joss.02945  https://joss.theoj.org/papers/10.21105/joss.02945.pdf
https://doi.org/10.2172/1047794  https://www.osti.gov/servlets/purl/1047794
https://doi.org/10.2172/1807757  https://www.osti.gov/servlets/purl/1807757
https://ieeexplore.ieee.org/document/6877327/  https://www.netlib.org/utk/people/JackDongarra/PAPERS/06877327.pdf
https://ieeexplore.ieee.org/document/7836412  https://www.osti.gov/servlets/purl/1334733
"""


# Scanned slides, one line per page after the path and checksum -------------

SLIDE_NOTES = r"""seminar/sevilla.pdf
f5a6e718e57929c97ecd89f6a7cf3aef7ad873aa1cac41af34c3b0a15e0e5646
Mesh generation and adaptation using green AI. Rubén Sevilla. Zienkiewicz Institute for Modelling, Data and AI. Swansea University, Swansea, Wales, UK.
Joint work with Oubay Hassan, Jason Jones, Agustina Felipe, Callum Lock. Zienkiewicz Institute for Modelling, Data and AI.
Swansea. United Kingdom. Wales.
The carbon footprint of large-scale computing. Carbon footprint, the (not so) hidden cost of HPC. The Exascale era. Supercomputers. Source: www.asianscientist.com
The carbon footprint of HPC. CFD for the design of an aircraft. At least 200 runs to cover the flight envelope.
The carbon footprint of HPC. Current industrial practice involves using over-refined meshes to avoid the requirements of human expertise and the time-consuming process of tailoring meshes.
The carbon footprint of HPC. From the point of view of simulation efficiency, each operating condition requires a different mesh.
Outline. AI to predict mesh spacing using mesh sources and background meshes. How green is the AI system? Extensions to anisotropic spacing, viscous turbulent flows and CAD integration. AI to aid mesh adaptation. High-order HDG and degree adaptation.
AI system to predict mesh spacing. Solution assessment. Spacing function. Simulation.
AI system to predict mesh spacing. How is a spacing function usually defined? Background mesh. A discrete nodal spacing function is defined. The spacing at any point is interpolated from the nodal spacing function in the coarse background mesh.
AI system to predict mesh spacing. How is a spacing function usually defined? Mesh sources (point, lines, planes, etc.). A point source is defined by a position, a desired spacing and a radius of influence. The spacing at any point is calculated as the minimum spacing defined by all the sources.
AI system to predict mesh spacing. How is a spacing function usually defined? Background mesh. A discrete nodal spacing function is defined.
AI system to predict mesh spacing (using a background mesh). Generate a spacing function from a given solution. Hessian of a key variable. Eigenvalues of the Hessian. Scaling factor.
AI system to predict mesh spacing (using a background mesh). Generate a spacing function from a given solution. Interpolate the spacing onto a background mesh. Take a conservative approach to interpolation.
AI system to predict mesh spacing (using a background mesh). Neural network architecture. Hidden layers, inputs, outputs. Each output involves a spacing. Requires mesh morphing for variable geometric configurations.
AI system to predict mesh spacing (using sources). Generate point sources from a given solution. Generate global sources from sets of local sources. 217 Sources 1660 Sources 283 Sources 1660 Sources 407 Sources 1660 Sources ▪ ▪
AI system to predict mesh spacing (using sources). Neural network architecture. Hidden layers, inputs, outputs. Each output involves a position, a spacing and a radius of influence. Meshing using neural networks for improving the efficiency of computer modelling.
AI system to predict mesh spacing (using sources). Use the trained NN to predict the sources characteristics. Design parameters (flow conditions, geometry). Reduce the global set of sources.
Examples. ONERA M6 wing. Variable flow conditions. Mach, angle of attack. Solution from an inviscid compressible flow solver. Hyperparameters are tuned. Number of hidden layers. Neurons per layer. Global point sources. Background mesh. ▪ ▪ ▪ ▪ ▪ ▪ AoA M
Examples. ONERA M6 wing. Variable flow conditions. NN training.
Examples. ONERA M6 wing. Variable flow conditions (2 parameters). 160 training cases. Prediction for unseen test cases. Using sources. Using a background mesh. Spacing ratio.
Examples. ONERA M6 wing. Variable flow conditions (2 parameters). 160 training cases. Suitability of predicted meshes to perform simulations.
Examples. Full aircraft. Variable geometry (11 parameters). Spacing prediction using a background mesh.
Examples. Full aircraft. Variable geometry (11 parameters). 10 vs 20 training cases. Spacing prediction using a background mesh.
How green is the AI system? Carbon footprint for the parametric study using a fixed mesh. Carbon footprint for the parametric study using AI predicted meshes. Mesh generation. CFD solution. Wall clock. Carbon. Energy. Total carbon footprint is more than 35 times lower.
Extension to anisotropic spacing. Isotropic spacing is suboptimal when there is a clear directionality in the solution field. Anisotropic spacing is described using a metric tensor at each node. Three orthogonal directions (eigenvectors of the Hessian of a key variable). Three spacings.
Extension to anisotropic spacing. The AI system needs to predict a metric tensor at each point. Expressing the first direction (minimum spacing) in spherical coordinates. Expressing the second direction in polar coordinates in the normal plane to the first direction.
Examples. ONERA M6 wing. Variable flow. Prediction for unseen test cases.
Examples. ONERA M6 wing. Variable geometry (11 parameters). 40 training cases. Prediction for unseen test cases.
Extension to viscous turbulent flows. Challenges induced by highly stretched elements (boundary layer, shear layer). The computation of the gradient (FEM, FV, FD) involves dividing by an area.
Extension to viscous turbulent flows. Challenges induced by highly stretched elements (boundary layer, shear layer).
Extension to viscous turbulent flows. Challenges induced by highly stretched elements (boundary layer, shear layer). NASA. FLITE (in-house). Very small variations of the pressure can lead to non-physical high gradients.
Extension to viscous turbulent flows. A smoothing of the pressure in the normal direction is proposed. Mesh obtained using the spacing computed with the pressure as key variable.
Extension to viscous turbulent flows. Several key variables required to define the spacing function capable of capturing all flow features. Pressure. Density. Mach.
CAD integration. Use NURBS control points as the design parameters (inputs of the NN). A machine learning approach to predict near-optimal meshes for turbulent compressible flow simulations.
CAD integration. Use NURBS control points as the design parameters (inputs of the NN).
Examples. 23 geometric parameters (control points of two NURBS curves). Spacing ratio (predicted / target). A machine learning approach to predict near-optimal meshes for turbulent compressible flow simulations.
Outline. AI to predict mesh spacing using mesh sources and background meshes. How green is the AI system? Extensions to anisotropic spacing, viscous turbulent flows and CAD integration. AI to aid mesh adaptation. High-order HDG and degree adaptation.
High-order HDG and degree adaptivity. Incompressible Navier-Stokes equations.
High-order HDG and degree adaptivity. Optimal convergence of the norm of the error for velocity, pressure and mixed variable (velocity gradient) using polynomials of degree k. Computation of a super-convergent velocity by solving element-by-element problems. A cheap error indicator.
High-order HDG and degree adaptivity. Example of degree adaptivity for a steady problem (Wang flow).
High-order HDG and degree adaptivity. For transient problems, solution features might travel to elements where the degree of approximation has not been adapted yet. Example of velocity perturbation (gust) travelling in free space.
High-order HDG and degree adaptivity. For transient problems, solution features might travel to elements where the degree of approximation has not been adapted yet. An accurate computation requires repeating each time step.
NN to aid degree-adaptivity. A NN is designed to predict the velocity at a node from the velocity and pressure at a number of points.
NN to aid degree-adaptivity. A trained NN predicts the solution at the next time step so that the degree can be adapted before the solution advances in time, avoiding repeating the time step.
Concluding remarks. An AI system to predict near-optimal isotropic and anisotropic mesh spacing for new simulations. Operating conditions. Geometric variations, including a link with the CAD. Meshes proved to be suitable to perform simulations of unseen cases. Reduction of computational cost and carbon emissions.
Mesh generation and adaptation using green AI. Rubén Sevilla. Zienkiewicz Institute for Modelling, Data and AI. Swansea University, Swansea, Wales, UK.
---
workshop25/13_Fadness_Darcy_Problem.pdf
643635a08c89036bd9e3d029838d84649a5f0fdb291df8e403e716fa328fb566
Algebraic Hybridization for the Darcy Problem. Barry Fadness. Portland State University. MFEM Community Workshop. September 10, 2025.
We want to solve the Darcy Problem. The discrete finite element system is given by [0 B; Bᵀ A] [p; u] = [f; g] where u is velocity and p is pressure. The subvector g is boundary data. We approximate u in the Raviart-Thomas space where the flux is continuous across interior element facets. In hybridization we break the continuity and enforce it through a constraint. On each element we have [0 0 C; 0 0 B; Cᵀ Bᵀ A] [λ; p; u] = [0; f; g]. We abuse notation. The blocks are now element matrices.
Partition the block system. We get two equations. Matrix [0 B; Bᵀ A] is invertible, so solve for [p; u] and substitute it into the other equation.
Assemble the last equation into a global system for the multiplier λ. Store the vectors and matrices in contiguous arrays. But from where does the constraint matrix C come?
In the Hybridization class, the constraint matrix is computed using an integrator for the mixed bilinear form c(μ, v). The multiplier variable μ belongs to a normal trace space on the mesh skeleton. The numerical integration takes most of the time to set up the reduced system. Instead we construct C algebraically to improve the setup time.
The setup time in my new code is roughly 50% faster than my old code. The new code is based on an implementation in the library ParELAG, github.com/llnl/parelag (src > amge > HybridHdivL2.cpp). We rely on the connectivity tables in the MFEM Mesh and FiniteElementSpace classes.
Multiplier degrees of freedom (dofs) which we define correspond to velocity dofs on interior facets. The Mesh class has a list of boundary elements (facets that lie on the true boundary of the mesh). We use the list to obtain an interior facet marker. The FiniteElementSpace has a facet (edge, face) to dof table. Ours for velocity dofs is shown.
Interior facet marker. Facet to velocity dof table. Accumulate the dofs on interior facets into an array. We define the array indices to be the multiplier dof indices, so the array gives a multiplier dof to velocity dof mapping.
For each element, we assume we are given [0 B; Bᵀ A], so we must use the velocity dof order in the element to velocity dof table. Remember that we have (0 C) [0 B; Bᵀ A]⁻¹ in the reduced system. Therefore, we need a facet velocity dof to multiplier dof mapping.
Element to velocity dof table. Facet velocity dof to multiplier dof mapping. Let us compute C for element number 2. We choose the multiplier dof order, unlike in the Hybridization class. The number of element facet dofs can be computed with tables. What if there are interior velocity dofs?
We statically condense the element interior velocity dofs. Because interior (i) dofs are numbered last, the upside down block structure makes elimination convenient. We end up with facet dofs (f) only, and the Schur complement S of Aᵢᵢ is given by the block formula.
---
workshop26/18a_JielinYang.pdf
0f795434ddb2cbdb8c448bb3621a73d2a0fd5440d45e2888b205970ec66ee86c
A h-adaptive Entropy-Stable Oscillation-Eliminating Discontinuous Galerkin Method for the Euler Equations on Curvilinear Meshes. Jielin Yang, Guosheng Fu. Department of Applied and Computational Mathematics and Statistics. University of Notre Dame.
Outline. Motivation. Entropy-Stable DGSEM on Curvilinear Meshes. Oscillation-Eliminating (OE) Procedure. Adaptive Mesh Refinement. Conclusion.
We are interested in robust high-order Discontinuous Galerkin (DG) methods for the compressible Euler equations. The target problems contain curved geometry, shocks, low-density regions, and multiscale flow structures. High-order accuracy for smooth solutions.
Euler Equations and Entropy. We consider the compressible Euler equations. Admissible weak solutions. Entropy stability selects physically relevant solutions after shock formation. Positivity of density and pressure is essential for robustness.
Curvilinear DGSEM. Domain is decomposed into curvilinear quadrilateral elements, each mapped from the reference element. Contravariant fluxes. Euler equations. DG weak form.
Curvilinear DGSEM. Approximation space. Lagrange polynomials at the Gauss-Lobatto nodes. Semi-discrete DGSEM. Interface flux integrals. Friedrichs interface flux.
Entropy-Stable DGSEM. Key idea (Tadmor 1987). Replace the pointwise nonlinear volume flux by entropy-conservative two-point fluxes. Tadmor's entropy-conservative flux. Symmetric, consistent two-point flux. Entropy variables.
Entropy-Stable DGSEM. Chandrashekar flux (2013) is entropy conservative and kinetic-energy preserving.
Entropy-Stable DGSEM. To prove global discrete entropy stability, two algebraic ingredients are essential. Summation-by-Parts (SBP). Derivative matrix. Gauss-Lobatto nodes and quadrature weights. This is the discrete analogue of integration by parts.
Entropy-Stable DGSEM. Theorem (Global discrete entropy stability). Periodic boundary conditions. Entropy-stable interface flux. Curvilinear ES-DGSEM.
Oscillation-Eliminating (OE). Numerical oscillation near the discontinuous points 11
Oscillation-Eliminating (OE). Double Mach reflection problem. Dirty contours are caused by numerical oscillation. 12
Oscillation-Eliminating (OE). Entropy stability alone does not eliminate post-shock oscillations. High-order DG methods typically require additional nonlinear stabilization near discontinuities. Common choices include TVB limiters, WENO reconstructions, and artificial viscosity.
Oscillation-Eliminating (OE). The OE procedure is defined through a pseudo-time ODE. Projection operator and damping coefficient. On Cartesian meshes, one can use an orthogonal modal basis which gives the exact solution.
Oscillation-Eliminating (OE). On general curved meshes, an element-local orthogonal modal basis is not readily available. We use the nested projections. This leads to an exact closed-form OE filter on curvilinear elements.
Oscillation-Eliminating (OE). Damping coefficients.
Oscillation-Eliminating (OE). The zeroth-order coefficient is especially important. It leads to the element-wise shock indicator. Only troubled elements are filtered. Smooth elements are left unchanged.
Summary of ES-OEDG. Algorithmic workflow. Advance the entropy-stable DGSEM with strong-stability-preserving third order Runge-Kutta. At each stage, compute the shock indicator. Mark troubled elements and apply the OE filter only there. Apply the Zhang-Shu positivity-preserving limiter.
Double Mach Reflection. Total number of meshes: 240*960; Cartesian structured elements; 19
Double Mach Reflection. Density. Shock indicator.
2D Mach 3 Flow Past Cylinder. Total number of meshes: 126,082; Curvilinear quadrilateral elements; 21
Adaptive Mesh Refinement. On a nonconforming interface, the fine and coarse trace nodes do not match one-to-one. Standard conforming interface flux pairing is no longer available. As a result, the usual positivity-preserving and entropy-stability arguments break down.
Mortar-Based Flux. Geometric Picture. Fine/mortar evaluation points on the two fine elements.
Mortar-Based Flux. Interpolate the coarse-side state values. Construct a one-to-one interface flux on the fine/mortar points, and then project it back to the coarse side.
Interpolation-Based Flux. Instead of forming a mortar state first, we can assemble the interface flux pairwise. This construction keeps the same pairwise coarse/fine coupling. It empirically retains high-order accuracy. However, the interpolation matrix may contain negative entries.
Entropy-Stable Flux. The entropy-stable flux modifies the pairwise construction when the interpolation weight changes sign. The sign-aware swapping restores the algebra needed in the entropy proof.
AMR Summary. Flux. High-order. PP proof. ES proof. Mortar-based flux. Interpolation-based flux. Entropy-stable flux.
Double Mach Reflection with AMR. Initial number of meshes: 16*64; Max refinement level 5; Max number of elements 19,720; 28
Double Mach Reflection with AMR. Density.
2D Mach 3 Flow Past Cylinder with AMR. Initial number of meshes: 10,397; Max refinement level: 3; Max number of elements: 47,681; 30
Conclusion. Take-home messages. A conforming curvilinear entropy stable DG framework with provable entropy stability. Oscillation-eliminating (OE) procedure to control the oscillation near shocks. AMR on nonconforming meshes with three interface fluxes.
Question? Comment? Thank you!
33
"""


# Offline tests -------------------------------------------------------------

MODULE = sys.modules[__name__]


def run_tests():
    if not shutil.which("node"):
        sys.exit("Install Node to run the JavaScript tests.")
    suite = unittest.defaultTestLoader.loadTestsFromModule(MODULE)
    result = unittest.TextTestRunner().run(suite)
    # Node resolves relative imports from the tools directory when reading stdin.
    js = subprocess.run(["node", "--input-type=module", "-"], input=JS_TESTS,
                        cwd=ROOT / "tools", encoding="utf-8")
    if not result.wasSuccessful() or js.returncode:
        sys.exit(1)


class CatalogTests(unittest.TestCase):
    def test_speaker_headings_dates_and_missing_media(self):
        page = """#### Joachim Schöberl (TU Wien)
##### *A &amp; B*
##### [**9:00am PST, January 5, 2027**](https://example.org)
[Slides](pdf/seminar/deck.pdf) [Recording](https://youtu.be/abcdefghijk)
**Abstract:** An introduction to [FEM](https://example.org).
---
#### Joachim Schöberl (TU Wien)
##### **February 12, 2026**
"""
        first, next_talk = seminar_talks(page)
        self.assertEqual(first["title"], "A & B")
        self.assertEqual(first["date"], "2027-01-05")
        self.assertEqual(first["pdf"], "deck.pdf")
        self.assertEqual(first["video"], "abcdefghijk")
        self.assertEqual(first["abstract"], "An introduction to FEM.")
        self.assertEqual(next_talk["url"], "seminar/#joachim-schoberl-tu-wien_1")
        self.assertEqual(next_talk["title"], "")
        self.assertNotIn("video", next_talk)
        with self.assertRaisesRegex(ValueError, "speaker or date"):
            list(seminar_talks("#### New Speaker\n##### Missing date"))

    def test_all_workshop_media_and_other_recordings_are_reachable_once(self):
        page = (SRC / "videos.md").read_text(encoding="utf-8")
        collections = catalog()
        linked = [talk["video"] for talks in collections.values()
                  for talk in talks if talk.get("video")]
        self.assertEqual(len(linked), len(set(linked)))
        self.assertEqual(set(linked), set(video_links(page)))
        for name in workshop_pages():
            pdfs = [talk["pdf"] for talk in collections[name] if talk.get("pdf")]
            self.assertEqual(len(pdfs), len(set(pdfs)))
            self.assertEqual(set(pdfs), {p.name for p in (SRC / "pdf" / name).glob("*.pdf")})
        workshop = collections["workshop26"]
        lightning = next(t for t in workshop if t.get("video") == "4DY6cLtHp-U")
        self.assertNotIn("pdf", lightning)
        self.assertIn("Maxwell Paik", lightning["abstract"])
        tutorial = next(t for t in workshop if t.get("video") == "gzGWRXlZBwA")
        self.assertEqual(tutorial["title"], "Guided tutorial")
        self.assertEqual(tutorial["listing"]["title"], "LLNL HPC Software Tutorials: MFEM")
        self.assertTrue(tutorial["videoPage"].startswith("videos/#"))
        poster = next(t for t in workshop if t.get("pdf") == "Poster_Yu.pdf")
        self.assertTrue(poster["poster"])
        self.assertEqual(poster["date"], "2026-09-24")
        lecture = next(t for t in collections["other"] if "birs.ca" in t.get("recording", ""))
        self.assertEqual(lecture["video"], "202503201053-Kolev")

    def test_example_and_miniapp_source_links_follow_markdown(self):
        sources = code_links()
        self.assertIn("examples/ex1p.cpp", sources["Example 1: Poisson Problem"])
        self.assertIn("miniapps/shifted/diffusion.cpp", sources["Shifted Diffusion Miniapp"])
        self.assertIn("miniapps/nurbs/nurbs_ex3.cpp", sources["NURBS Example 3: Definite Maxwell Problem"])
        with TemporaryDirectory() as folder, patch.object(MODULE, "SRC", Path(folder)):
            (Path(folder) / "examples.md").write_text(
                "##Example\n[file.cpp](https://github.com/mfem/mfem/blob/master/examples/other.cpp)\n")
            with self.assertRaisesRegex(ValueError, "file.cpp links to"):
                code_links()

    def test_missing_workshop_in_the_search_menu_is_reported(self):
        with patch.object(MODULE, "workshop_pages", return_value={"workshop99": "workshop"}):
            with self.assertRaisesRegex(ValueError, "template/search.html"):
                catalog()

    def test_workshop_archive_follows_the_year_in_the_page(self):
        with TemporaryDirectory() as directory, patch.object(MODULE, "SRC", Path(directory)):
            current = SRC / "workshop.md"
            current.write_text("# MFEM Community Workshop\nSee the 2026 agenda.")
            with self.assertRaisesRegex(ValueError, "workshop.md"):
                workshop_pages()
            current.write_text("#### October 20, 2027\n#### Virtual Meeting")
            self.assertEqual(workshop_pages(), {"workshop27": "workshop"})
            archive = current.with_name("workshop27.md")
            archive.write_text(current.read_text())
            with self.assertRaisesRegex(ValueError, "Two workshop pages"):
                workshop_pages()
            current.write_text("<h4>September 22–25, 2028</h4>\n<h4>Virtual</h4>")
            self.assertEqual(workshop_pages(), {"workshop27": "workshop27", "workshop28": "workshop"})
            archive.write_text(current.read_text())
            with self.assertRaisesRegex(ValueError, "workshop27.md"):
                workshop_pages()

    def test_thumbnail_and_link_must_agree(self):
        youtube = '<a class="youtube" href="https://www.youtube.com/watch?v=abcdefghijk">'
        self.assertEqual(video_links(youtube + "\n[Related](https://youtu.be/abcdefghijk)"), {"abcdefghijk": 1})
        thumbnail = '<img src="https://img.youtube.com/vi/12345678901/preview.jpg">'
        with self.assertRaisesRegex(ValueError, "videos.md:1"):
            video_links(youtube + thumbnail)
        with self.assertRaisesRegex(ValueError, "videos.md:1"):
            video_links(youtube + thumbnail.replace("img.youtube", "i3.ytimg"))
        with self.assertRaisesRegex(ValueError, "missing thumbnail"):
            video_links(youtube + '<img src="../img/videos/no-such-file.png">')
        with self.assertRaisesRegex(ValueError, "repeats"):
            video_links(youtube + "\n" + youtube)


class ExtractionTests(unittest.TestCase):
    def test_webvtt_tags_entities_overlaps_and_elapsed_hours(self):
        captions = """WEBVTT

00:02.000 --> 00:04.000
First line

00:00:02.200 --> 00:00:06.000 align:start
First line
<c>Second &amp; third</c>

cue-4
01:02:03.456 --> 01:02:04.567
<01:02:03.500>Last
"""
        self.assertEqual(parse_vtt(captions), [[2, "First line Second & third"], [3723, "Last"]])
        self.assertEqual(parse_vtt("WEBVTT\n"), [])

    def test_malformed_cues_cannot_silently_replace_a_complete_transcript(self):
        start = "WEBVTT\r\n\r\nNOTE comment\r\n\r\n00:01.000 --> 00:03.000\r\nOne\r\n\r\n"
        self.assertEqual(parse_vtt(start), [[1, "One"]])
        for timing in ["00:04.000 -> 00:07.000", "00:04.000 --> 00:03.000", "00:04.000 --> 00:77.000"]:
            with self.assertRaisesRegex(ValueError, "WebVTT"):
                parse_vtt(start + timing + "\nTwo")
        with self.assertRaisesRegex(ValueError, "WebVTT"):
            parse_vtt(start.rstrip() + "\n00:04.000 --> 00:07.000\nTwo")

    def test_normalize_caption_text_before_storing_it(self):
        self.assertEqual(deduplicate([[8, "ＧＰＵ   mesh"], [8, "GPU mesh refinement…"]]),
                         [[8, "GPU mesh refinement..."]])

    def test_failed_download_does_not_publish_a_partial_track(self):
        def download(command, **options):
            if "stdout" in options:
                options["stdout"].write(b'{"subtitles":{"en":[{"ext":"vtt"}]}}')
                return subprocess.CompletedProcess(command, 0)
            track = Path(command[-1].replace("%(ext)s", "en.vtt"))
            track.write_text("00:00.000 --> 00:01.000\nFirst\n\n00:01.000 --> 00:02.000\nSecond")
            return subprocess.CompletedProcess(command, 1)

        with patch.object(subprocess, "run", download), self.assertRaises(subprocess.CalledProcessError):
            fetch_captions("yt-dlp", "video")

    def test_recording_clips_keep_the_youtube_time_and_need_no_download(self):
        with TemporaryDirectory() as directory:
            clip = Path(directory) / "abcdefghijk+30.vtt"
            clip.write_text("WEBVTT\n\n00:03.000 --> 00:07.000\nFinite elements\n")
            talk = dict(video="abcdefghijk", title="An example")
            self.assertEqual(local_captions(clip, talk, None, False),
                             dict(cues=[[33, "Finite elements"]], source="WebVTT"))
            with patch.object(MODULE, "transcribe", return_value=[[7, "An introduction"]]):
                result = local_captions(clip.with_suffix(".mp4"), talk, None, True)
                self.assertEqual(result, dict(cues=[[37, "An introduction"]], source="Whisper"))

    def test_whisper_keeps_a_reviewable_draft_with_the_clip_offset(self):
        with TemporaryDirectory() as folder, contextlib.redirect_stdout(io.StringIO()) as output:
            directory = Path(folder)
            recording = directory / "abcdefghijk+30.m4a"
            model = directory / "model.bin"
            model.touch()
            draft = "WEBVTT\n\n00:05.000 --> 00:05.000\nWhitney forms\n"
            def run(command, **options):
                if command[0] == "whisper-cli":
                    self.assertIn("--no-gpu", command)
                    self.assertIn("--carry-initial-prompt", command)
                    self.assertIn("Whitney", command[command.index("--prompt") + 1])
                    Path(command[command.index("-of") + 1] + ".vtt").write_text(draft)

            talk = dict(video="abcdefghijk", title="Example")
            with patch.object(shutil, "which", side_effect=["ffmpeg", None]):
                with self.assertRaisesRegex(ValueError, "Missing whisper-cli"):
                    local_captions(recording, talk, model, True)
            with patch.object(MODULE, "DRAFTS", directory), patch.object(subprocess, "run", run), \
                    patch.object(shutil, "which", return_value=True):
                result = local_captions(recording, talk, model, True, "Whitney")
            self.assertEqual(result["cues"], [[35, "Whitney forms"]])
            self.assertIn("zero-duration cues at 00:05.000", output.getvalue())
            saved = recording.with_suffix(".vtt")
            self.assertTrue(saved.read_text().startswith(WHISPER_HEADER))
            corrected = saved.read_text().replace("Whitney forms", "Whitney 1-forms")
            saved.write_text(corrected.replace("--> 00:05", "--> 00:08"))
            self.assertEqual(local_captions(saved, talk, None, False),
                             dict(cues=[[35, "Whitney 1-forms"]], source="Whisper"))

    def test_form_feeds_inside_a_page_keep_slide_numbering(self):
        with patch.object(MODULE, "run_pdf_tool", side_effect=[
                "Pages: 2\n", "First\fpage\fSecond\f", "First\fpage\f", "Second\f"]):
            self.assertEqual(pdf_pages("talk.pdf"), ["First page", "Second"])

    def test_latexit_preserves_visible_words_and_restores_only_the_equation(self):
        source = "\\newcommand{\\foo}{macro}\n\\nabla u % author notes\n= f"
        data = plistlib.dumps(dict(source=source, preamble="hidden"), fmt=plistlib.FMT_BINARY)
        payload = base64.b64encode(len(data).to_bytes(4, "big") + zlib.compress(data)).decode()
        field = 'sha1_base64="abc">' + payload + '</latexit>'
        self.assertEqual(page_text("Title " + field + " <latexit end"), "Title end \\nabla u = f")
        self.assertEqual(page_text("A <latexit " + field.replace(payload, "abc") + " B"), "A B")
        self.assertEqual(page_text("The gradient of u"), "The gradient of u")

    def test_page_notes_are_bound_to_the_right_pdf_and_page_count(self):
        pdf = SRC / "pdf/workshop25/13_Fadness_Darcy_Problem.pdf"
        notes = reviewed_pages(pdf, hashlib.sha256(pdf.read_bytes()).hexdigest())
        self.assertEqual(len(notes), 11)
        self.assertIn("Schur complement", notes[10])
        with self.assertRaisesRegex(ValueError, "Review"):
            reviewed_pages(pdf, "different version")
        with patch.object(MODULE, "run_pdf_tool", return_value="Pages: 11"):
            with self.assertRaisesRegex(ValueError, "11 lines"):
                pdf_pages(pdf, notes[:-1])

    def test_only_headings_and_spoken_transitions_change_the_section(self):
        slides = ["Outline 1. Problem 2. Conclusion", "Methods", "Approach", "An abstract representation",
                  "04. Numerical results", "References"]
        self.assertEqual(sections(slides, HEADING),
                         [[1, "Methods"], [4, "Results"], [5, "References"]])
        speech = ["thanks for the introduction", "a reference element", "let's look at some results",
                  "how this method works", "so in conclusion, ..."]
        self.assertEqual(sections(speech, TRANSITION), [[2, "Results"], [4, "Conclusion"]])
        speech = ["work on multigrid methods", "the next topic", "preliminary results", "thanks"]
        self.assertEqual(sections(speech, TRANSITION),
                         [[0, "Methods"], [1, "General"], [2, "Results"], [3, "General"]])


class PublicationTests(unittest.TestCase):
    arxiv = "https://arxiv.org/abs/2210.12253"
    pdf = "https://arxiv.org/pdf/2210.12253"

    def test_citation_links_select_one_source_and_keep_the_title_url(self):
        page = f"""
- [Unrelated](https://example.org/news.pdf)
1. [First]({self.arxiv}). Also available [here]({self.arxiv}).
  1. [Second](https://doi.org/10.123/abc).
  1. [Third](https://www.osti.gov/biblio/1458627).
  1. [Fourth](https://example.org/paper.pdf#page=3).
  1. [Other](https://example.org/abstract).
"""
        extra = "# Supplemental PDFs\nhttps://doi.org/10.123/abc  https://example.org/second.pdf\n"
        self.assertEqual(publication_sources(page, extra), {
            self.arxiv: self.pdf,
            "https://doi.org/10.123/abc": "https://example.org/second.pdf",
            "https://www.osti.gov/biblio/1458627": "https://www.osti.gov/servlets/purl/1458627",
            "https://example.org/paper.pdf#page=3": "https://example.org/paper.pdf",
        })
        with self.assertRaisesRegex(ValueError, "duplicate"):
            publication_sources(page, extra * 2)
        with self.assertRaisesRegex(ValueError, "Unused"):
            publication_sources("", extra)

    def test_pin_arxiv_version_and_reject_a_different_article(self):
        with patch.object(MODULE, "pdf_pages", return_value=["arXiv:2210.12253v3", "", "AMG"]):
            record = index_paper(self.pdf, None)
            self.assertEqual(record["pdf"], self.pdf + "v3")
            self.assertEqual(record["pages"][1:], ["", "AMG"])
            for target in [self.pdf + "v1", "https://arxiv.org/pdf/2402.15940"]:
                with self.assertRaisesRegex(ValueError, "version"):
                    index_paper(target, None)

    def test_only_the_article_is_indexed_in_a_magazine(self):
        with patch.object(MODULE, "pdf_pages", return_value=[f"Page {i}" for i in range(1, 29)]):
            pages = index_paper(ISSUE, None)["pages"]
            self.assertEqual(pages, [""] * 6 + [f"Page {i}" for i in range(7, 14)])

    def test_page_terms_keep_technical_phrases_and_code(self):
        text = ("We use H(curl) and sum factorization with two degrees of freedom. "
                "LORSolver < HypreBoomerAMG > solver (a , ess_dofs ) ;")
        terms = page_terms(text).splitlines()
        self.assertEqual(terms, sorted(set(terms)))
        for term in ["H(curl)", "sum factorization", "degrees of freedom", "LORSolver<HypreBoomerAMG> solver(a, ess_dofs);"]:
            self.assertTrue(any(term in t for t in terms), term)
        self.assertNotIn(text, terms)

    def test_check_and_refresh_are_offline_until_new_papers_are_requested(self):
        source = self.arxiv
        item = dict(source=source, pdf=self.pdf + "v1", pages=["AMG"])
        with patch.object(MODULE, "publication_sources", return_value={source: self.pdf}), \
                patch.object(MODULE, "fetch_publication", side_effect=ValueError("not a PDF")) as fetch, \
                contextlib.redirect_stdout(io.StringIO()):
            for check in [False, True]:
                self.assertEqual(update_publications({source: item}, check), ([item], []))
            self.assertIn("Missing PDF", update_publications({}, check=True)[1][0])
            fetch.assert_not_called()
            records, errors = update_publications({source: item}, force=True)
            self.assertEqual(records, [item])
            self.assertIn("not a PDF", errors[0])
            fetch.assert_called_once_with(self.pdf)
            fetch.side_effect = None
            fetch.return_value = dict(pdf=item["pdf"], pages=item["pages"])
            stale = dict(item, pdf="https://example.com/previous.pdf")
            self.assertEqual(update_publications({source: stale}), ([item], []))

    def test_failed_source_change_preserves_the_complete_publication_index(self):
        with TemporaryDirectory() as folder, patch.object(MODULE, "DATA", Path(folder)), \
                patch.object(MODULE, "update_publications", return_value=([], ["download failed"])):
            path = DATA / "search.zip"
            saved = encode([dict(source=self.arxiv, pdf=self.pdf + "v1", pages=["AMG"])])
            save_index({"publication-pages.json": saved})
            original = path.read_bytes()
            with self.assertRaisesRegex(SystemExit, "download failed"):
                main(["--publications"])
            self.assertEqual(path.read_bytes(), original)


class IndexTests(unittest.TestCase):
    def test_new_playlist_entries_survive_an_immediate_offline_check(self):
        playlist = {"zzzzzzzzzzz": "Z", "aaaaaaaaaaa": "A"}
        with TemporaryDirectory() as folder, patch.object(MODULE, "SRC", Path(folder)), \
                patch.object(MODULE, "DATA", Path(folder)), patch.object(MODULE, "REPORT", Path(folder) / "report.json"), \
                patch.object(MODULE, "catalog", side_effect=lambda: {"seminar": []}), \
                patch.object(shutil, "which", return_value="yt-dlp"), \
                patch.object(MODULE, "read_playlist", return_value=playlist), \
                patch.object(MODULE, "fetch_captions", return_value=dict(cues=[[3, "Start"]])), \
                contextlib.redirect_stdout(io.StringIO()):
            (SRC / "seminar.md").write_text("https://www.youtube.com/playlist?list=PL123")
            (SRC / "videos.md").write_text("")
            main(["--collection", "seminar", "--youtube-only"])
            main(["--collection", "seminar", "--check"])

    def test_recording_moves_with_its_transcript_and_retires_unused_indexes(self):
        talk = dict(title="Talk", video="abcdefghijk")
        row = dict(talk, cues=[[12, "A talk"], [51, "Second cue"]], source="Whisper")
        with TemporaryDirectory() as folder, patch.object(MODULE, "DATA", Path(folder)), \
                patch.object(MODULE, "catalog", return_value={"workshop_fixture": [talk], "other": []}), \
                patch.object(MODULE, "video_links", return_value={talk["video"]: 1}), \
                contextlib.redirect_stdout(io.StringIO()):
            old = "other-transcripts.json"
            new = "workshop_fixture-transcripts.json"
            slides = "workshop_fixture-slides.json"
            save_index({old: encode([row]), slides: encode([dict(pdf="removed.pdf", pages=["Text"])])})
            with self.assertRaisesRegex(SystemExit, "without --collection"):
                main(["--collection", "other", "--metadata-only"])
            self.assertIn(old, read_index())
            main(["--pdf-only"])
            files = read_index()
            self.assertNotIn(old, files)
            self.assertNotIn(slides, files)
            self.assertEqual(records(files, new, "video")[talk["video"]]["cues"], row["cues"])
            with patch.object(MODULE, "update_publications", return_value=([], [])):
                save_index({**files, "publication-pages.json": encode([])})
                main(["--check"])

    def test_only_seminar_playlist_entries_can_precede_their_listing(self):
        row = dict(video="recording", cues=[[12, "A talk"]])
        with TemporaryDirectory() as directory, patch.object(MODULE, "SRC", Path(directory)):
            def check(collection):
                return verify_captions(collection, [], {row["video"]: row}, {})
            self.assertTrue(check("seminar"))
            row["playlist"] = True
            self.assertEqual(check("seminar"), [])
            self.assertTrue(check("other"))

    def test_retiring_an_unlisted_recording_is_explicit_and_offline(self):
        talk = dict(title="Talk", video="-bcdefghijk")
        groups = {"other": [talk]}
        with TemporaryDirectory() as folder, patch.object(MODULE, "DATA", Path(folder)), \
                patch.object(MODULE, "catalog", return_value=groups), contextlib.redirect_stdout(io.StringIO()):
            name = "other-transcripts.json"
            save_index({name: encode([dict(talk, cues=[[12, "Edited caption"]])])})
            option = "--retire=" + talk["video"]
            with self.assertRaisesRegex(SystemExit, "still listed"):
                main([option])
            groups["other"].clear()
            with self.assertRaisesRegex(SystemExit, option):
                main(["--metadata-only"])
            self.assertIn(name, read_index())
            main([option])
            self.assertNotIn(name, read_index())
            with self.assertRaisesRegex(SystemExit, "No saved transcript"):
                main([option])

    def test_local_recording_files_and_invalid_offsets(self):
        talk = dict(video="abcdefghijk", title="Example")
        with TemporaryDirectory() as folder, contextlib.redirect_stderr(io.StringIO()):
            path = Path(folder) / "abcdefghijk.mp4"
            path.with_name("wrong-video.m4a").touch()
            with self.assertRaisesRegex(ValueError, "No matching recordings"):
                recording_files(path.parent, [talk])
            path.touch()
            self.assertEqual(recording_files(path.parent, [talk]), {"abcdefghijk": path})
            invalid = path.with_name("abcdefghijk+typo.vtt")
            invalid.touch()
            with self.assertRaisesRegex(ValueError, "optional"):
                recording_files(path.parent, [talk])
            invalid.rename(path.with_name("abcdefghijk+30.vtt"))
            with self.assertRaisesRegex(ValueError, "one file"):
                recording_files(path.parent, [talk])
            for offset in ["+", "+word", "+3.5", "+-30"]:
                with self.assertRaisesRegex(ValueError, "optional"):
                    local_captions(path.with_name("abcdefghijk" + offset + ".mp4"), talk, None, True)

    def test_external_recording_import_and_existing_timing_protection(self):
        with TemporaryDirectory() as folder, patch.object(MODULE, "DATA", Path(folder) / "data"):
            with contextlib.redirect_stdout(io.StringIO()):
                key = "202503201053-Kolev"
                clip = Path(folder) / (key + "+30.vtt")
                clip.write_text("WEBVTT\n\n00:07.000 --> 00:09.000\nExample speech\n")
                args = ["--collection", "other", "--recordings", folder]
                main(args)
                name = "other-transcripts.json"
                def cues():
                    return records(read_index(), name, "video")[key]["cues"]
                self.assertEqual(cues(), [[37, "Example speech"]])
                clip.write_text("WEBVTT\n\n00:08.000 --> 00:09.000\nRevised speech\n")
                main(args)
                self.assertEqual(cues(), [[37, "Example speech"]])
                main([*args, "--force"])
                self.assertEqual(cues(), [[38, "Revised speech"]])
                main(["--collection", "other", "--check"])

    def test_refresh_keeps_speech_and_untimed_text_until_new_timings_arrive(self):
        video = "abcdefghijk"
        talks = [dict(video=video, title="Example")]
        saved = {video: dict(video=video, cues=[[15, "An example"]], source="Whisper",
                             transcript="Edited text")}
        original = copy.deepcopy(saved)
        with TemporaryDirectory() as folder, patch.object(MODULE, "REPORT", Path(folder) / "report.json"), \
                patch.object(shutil, "which", return_value="yt-dlp"), \
                patch.object(MODULE, "fetch_captions") as download, contextlib.redirect_stderr(io.StringIO()):
            update_captions("other", talks, saved, False, {video})
            download.assert_not_called()
            download.side_effect = subprocess.CalledProcessError(1, ["yt-dlp"])
            self.assertTrue(update_captions("other", talks, saved, True, {video}))
            self.assertEqual(saved, original)
            download.side_effect = None
            download.return_value = dict(transcript="Revised text")
            self.assertFalse(update_captions("other", talks, saved, True, {video}))
            self.assertEqual(saved[video]["source"], "Whisper")
            self.assertEqual(saved[video]["cues"], original[video]["cues"])
            download.return_value = dict(cues=[[16, "Revised speech"], [22, "Second cue"]])
            self.assertFalse(update_captions("other", talks, saved, True, {video}))
            self.assertNotIn("source", saved[video])
            self.assertEqual(saved[video]["transcript"], "Revised text")
            self.assertEqual(saved[video]["cues"], download.return_value["cues"])

    def test_timing_round_trip_preserves_repeated_seconds_and_long_offsets(self):
        row = dict(video="one", cues=[[8, "a"], [8, "b"], [3601, "c"]])
        files = {"captions.json": encode([row])}
        self.assertEqual(records(files, "captions.json", "video")["one"], row)
        self.assertEqual(json.loads(files["captions.json"])[0]["cueDeltas"][1], [0, "b"])

    def test_duplicate_records_and_repeatable_writes(self):
        with TemporaryDirectory() as directory, patch.object(MODULE, "DATA", Path(directory)):
            path = DATA / "search.zip"
            files = {"captions.json": encode([dict(video="one"), dict(video="two")])}
            save_index(files)
            changed = path.stat().st_mtime_ns
            save_index(files)
            self.assertEqual(path.stat().st_mtime_ns, changed)
            self.assertEqual(len(records(read_index(), "captions.json", "video")), 2)
            files["captions.json"] = encode([dict(video="one")] * 2)
            with self.assertRaisesRegex(ValueError, "Duplicate video"):
                records(files, "captions.json", "video")

    def test_byte_ranges_cover_each_independent_zip_member(self):
        data = (DATA / "search.zip").read_bytes()
        files = read_index()
        self.assertEqual(json.loads(files["code-links.json"]), code_links())
        with ZipFile(io.BytesIO(data)) as archive:
            self.assertEqual(archive.comment, b"")
            for entry in archive.infolist():
                # The JS reader skips the fixed 30-byte header and the ASCII name.
                start = entry.header_offset + 30 + len(entry.filename)
                compressed = data[start:start + entry.compress_size]
                self.assertEqual(zlib.decompress(compressed, -15), files[entry.filename], entry.filename)

    def test_unrelated_updates_preserve_saved_transcripts(self):
        with TemporaryDirectory() as directory, patch.object(MODULE, "DATA", Path(directory)):
            files = {"seminar-transcripts.json": encode([dict(video="demo", cues=[[3, "Reviewed"]])])}
            save_index(files)
            store(read_index(), {"publication-pages.json": b"[]"}, False, [])
            self.assertEqual(read_index(), {**files, "publication-pages.json": b"[]"})

    def test_check_detects_stale_or_missing_pdf_and_bad_cues(self):
        with TemporaryDirectory() as directory, patch.object(MODULE, "SRC", Path(directory)):
            path = Path(directory) / "pdf/seminar/a.pdf"
            path.parent.mkdir(parents=True)
            talks = [dict(pdf="a.pdf", video="v")]
            decks = {"a.pdf": dict(sha256=hashlib.sha256(b"first").hexdigest(), pages=["page"])}
            captions = {"v": dict(cues=[[4, "b"], [2, "a"]])}

            def errors():
                return " ".join(sync_slides("seminar", talks, decks) +
                                verify_captions("seminar", talks, captions, {"v": 1}))

            self.assertIn("Missing PDF", errors())
            path.write_bytes(b"second")
            self.assertIn("stale", errors())
            self.assertIn("Out-of-order", errors())
            path.write_bytes(b"first")
            captions["v"]["cues"].reverse()
            self.assertEqual(errors(), "")


# JavaScript tests, run only by --test --------------------------------------

# language=JavaScript
JS_TESTS = r"""
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {describe, test} from "node:test";

import {citation, compareResults, createIndexReader, findPublications, orderResults, preparePaperPages,
        resultList} from "../template/search/mfem-main.js";
const {createEngine, findDocuments, inflate, matchText, metadataBoost, parseQuery,
       prepareIndex, searchQueries, searchQuery} = globalThis.mfemSearch;

const archive = await readFile(new URL("../src/data/search.zip", import.meta.url));

function serve(url, options) {
  const range = options.headers.Range;
  let start, end;
  if (url === "../data/search.zip") {
    const [, length] = range.match(/^bytes=-(\d+)$/);
    start = Math.max(0, archive.length - Number(length));
    end = archive.length - 1;
  } else {
    assert.match(url, /^\.\.\/data\/search\.zip\?v=\d+-\d+&file=[\w.-]+$/);
    [start, end] = range.match(/^bytes=(\d+)-(\d+)$/).slice(1).map(Number);
  }
  const headers = {"Content-Range": "bytes " + start + "-" + end + "/" + archive.length};
  return new Response(archive.subarray(start, end + 1), {status: 206, headers});
}

const readPart = createIndexReader(serve);
const readLocal = async name => inflate(await readPart(name));

describe("Search archive", () => {
  test("C++ links and a workshop share the directory without fetching unrelated entries", async () => {
    const requests = [];
    const read = createIndexReader((url, options) => {
      requests.push(url);
      return serve(url, options);
    });
    const links = await inflate(await read("code-links.json"));
    assert.ok(Object.values(links).flat().includes("examples/ex1.cpp"));
    // The links may need a separate range as the ZIP directory grows.
    assert.equal(requests[0], "../data/search.zip");
    assert.ok(requests.every(url => url === "../data/search.zip" || url.endsWith("code-links.json")));
    const before = requests.length;
    const catalog = await inflate(await read("workshop23.json"));
    assert.equal(catalog.label, "MFEM Workshop 2023");
    assert.equal(requests.length, before + 1);
    assert.ok(requests.at(-1).endsWith("workshop23.json"));
  });

  test("a server that ignores ranges sends one copy even with a cached ZIP", async () => {
    let downloads = 0;
    const read = createIndexReader(async (url, options) => {
      // Chrome can synthesize a 206 from a previously cached full response.
      if (url === "../data/search.zip" && options.cache !== "no-store") return serve(url, options);
      downloads++;
      return new Response(archive);
    });
    const files = ["workshop23.json", "seminar.json", "workshop21-slides.json"];
    const parts = await Promise.all(files.map(name => read(name)));
    assert.equal(downloads, 1);
    for (const [i, part] of parts.entries()) {
      assert.deepEqual(await inflate(part), await readLocal(files[i]));
    }
  });

  test("parallel range requests can share a full ZIP response", async () => {
    let requests = 0;
    let copies = 0;
    const read = createIndexReader((url, options) => {
      requests++;
      if (!url.includes("?")) return serve(url, options);
      return {status: 200, blob() { copies++; return new Blob([archive]); }};
    });
    const names = ["seminar.json", "workshop23.json"];
    const parts = await Promise.all(names.map(name => read(name)));
    assert.equal(copies, 1);
    for (const [i, part] of parts.entries()) {
      assert.deepEqual(await inflate(part), await readLocal(names[i]));
    }
    const before = requests;
    assert.deepEqual(await inflate(await read("workshop24.json")), await readLocal("workshop24.json"));
    assert.equal(requests, before);
  });

  test("a missing directory, truncated archive or wrong byte range can be retried", async () => {
    for (const status of [200, 206, 503]) {
      let fail = true;
      const read = createIndexReader(async (url, options) => {
        if (fail && status === 200) return new Response(archive.subarray(1));
        if (fail && status === 503) return new Response("unavailable", {status});
        if (fail && url.includes("?")) return new Response("invalid", {status});
        return serve(url, options);
      });
      await assert.rejects(read("seminar.json"));
      fail = false;
      assert.deepEqual(await inflate(await read("seminar.json")), await readLocal("seminar.json"));
    }
  });
});

describe("Queries", () => {
  const matches = (query, text) => Boolean(matchText(parseQuery(query), text));

  test("boolean precedence, grouping, adjacent terms and operator shorthand", () => {
    assert.ok(matches("gpu OR cpu AND cuda", "GPU"));
    assert.ok(!matches("(gpu | cpu) & cuda", "GPU"));
    assert.ok(matches("gpu (cpu Or cuda) -mesh", "CPU and GPU"));
    assert.ok(!matches("gpu (cpu Or cuda) -mesh", "CPU, GPU, and mesh"));
    assert.ok(!matches("gpu OR NOT cuda", "A discussion of finite elements"));
    assert.ok(matches("NOT NOT gpu", "the GPU"));
  });

  test("literal phrases, word endings and scientific notation", () => {
    assert.ok(matches("partial assembly", "Assembly is partial"));
    assert.ok(!matches('"partial assembly"', "Assembly is partial"));
    assert.ok(matches('"partial assembly"', "An example of PARTIAL   assembly"));
    assert.ok(matches("study elements", "Studies of an element"));
    assert.ok(matches("GPU AND CPU", "CPUs and GPUs"));
    assert.ok(matches("GPUs", "GPU acceleration"));
    assert.ok(!matches('"GPU"', "GPUs"));
    assert.ok(!matches("GPU", "GPUsim"));
    assert.ok(!matches("net", "internet"));
    assert.ok(matches('"PA"', "AssemblyLevel::PA, GPU"));
    assert.ok(!matches('"PA"', "parallel and partial assembly"));
    assert.ok(!matches('"DG"', "A mesh edge"));
    assert.ok(!matches('"mesh"', "meshes"));
    assert.ok(matches('"Chebyshev smoother"', "Chebyshev smoothers"));
    assert.ok(matches("H(curl) & C++", "C++ solvers for H(curl)"));
    assert.ok(matches("H(curl)", "H (curl)"));
    assert.ok(matches("H(curl)-conforming", "H(curl)-conforming discretization"));
    assert.ok(matches("H(div)-conforming", "H(div)-conforming finite elements"));
    assert.ok(!matches("H(div)-conforming", "H(div)"));
    assert.ok(matches("H(div) -conforming", "H(div)"));
    assert.ok(matches("H(curl)", "Ωh and curl F"));
    assert.ok(!matches('"H(curl)"', "H (curl)"));
    assert.ok(!matches("H(curl)", "H1 and curl"));
    assert.ok(matches("C++", "C++14 / Python bindings"));
    assert.ok(matches("mfem::Mesh", "mfem::Mesh mesh(file);"));
    assert.ok(!matches("mfem::Mesh", "MFEM supports mesh refinement."));
    assert.ok(!matches('"AssemblyLevel::PA"', "AssemblyLevel::PARTIAL"));
    assert.ok(matches("GetNE() AND Assemble()", "mesh->GetNE(); form.Assemble();"));
    assert.ok(matches("mesh->GetNE() AND form.Assemble()", "mesh->GetNE(); form.Assemble();"));
    assert.ok(!matches("GetNE()", "mesh.GetNElements()"));
    assert.throws(() => parseQuery("mesh NOT()"));
    assert.ok(matches("refinement", "p-refinement"));
    assert.ok(matches("p-refinement", "p-refinement"));
    assert.ok(!matches("p-refinement", "refinement"));
    assert.ok(matches("solver/grid", "a grid and a solver"));
    assert.ok(matches("∂FEM", "∂FEM documentation"));
  });

  test("Kokkos and the surname Kokko are distinct in whole-word searches", () => {
    assert.ok(matches("kokkos", "Kokkos::View"));
    assert.ok(matches("Kokko", "E. Kokko, R. Settgast"));
    assert.ok(!matches("Kokkos", "E. Kokko, R. Settgast"));
    assert.ok(!matches("Kokko", "Kokkos::View"));
    assert.ok(matchText(searchQuery("Kokko", true), "Kokkos::View"));
  });

  test("partial matching finds substrings while quotes and aliases keep their boundaries", () => {
    const partial = (term, text) => Boolean(matchText(searchQuery(term, true), text));
    assert.ok(!matches("linear", "BilinearForm"));
    assert.ok(partial("linear", "BilinearForm"));
    assert.ok(partial("GRID", "Multigrid"));
    assert.ok(partial("C++", "libc++"));
    assert.ok(!partial('"linear"', "BilinearForm"));
    assert.ok(!partial('"PA"', "parallel assembly"));
    assert.ok(partial('linear AND (Grid OR "PA")', "BilinearForm GridFunction"));
    assert.ok(!partial('linear NOT grid', "BilinearForm GridFunction"));
    assert.ok(partial("partial assembly", "use PA here"));
    assert.ok(!partial("partial assembly", "parallel"));
  });

  test("a trailing AND keeps the completed query while the next term is being typed", () => {
    assert.ok(matches("GPU AND", "GPU support"));
    assert.ok(matches("(GPU OR CPU) and  ", "CPU support"));
    assert.ok(!matches("GPU AND assembly", "GPU support"));
    assert.ok(matches("GPU AND assembly", "GPU assembly"));
    assert.ok(matchText(searchQuery("AMG AND"), "algebraic multigrid").related);
    assert.equal(parseQuery("mesh refinement AnD").adjacent, "mesh refinement");
    assert.ok(!matches('"GPU AND"', "GPU support"));
    assert.ok(matches("command", "command"));
    assert.throws(() => parseQuery("GPU AND AND"), /Expected/);
  });

  test("empty input, incomplete expressions and negative-only queries", () => {
    assert.equal(parseQuery("   "), null);
    for (const input of ['"missing', '"', '""', "gpu &", "(cpu OR gpu", "cpu)", "cpu OR ()", "NOT gpu", "-cuda"]) {
      assert.throws(() => parseQuery(input), Error, input);
    }
  });

  test("dense snippets and ranking by frequency, phrase, proximity and talk metadata", () => {
    const q = parseQuery("mesh refine");
    const text = "mesh " + "filler ".repeat(100) + "refine this mesh and refine the next mesh";
    const hit = matchText(q, text);
    assert.ok(hit.snippet.startsWith("…"));
    assert.match(hit.snippet, /refine this mesh/);
    assert.match(hit.snippet, /^…filler /);
    const context = "before ".repeat(60) + "GPU " + "after ".repeat(60);
    assert.match(matchText(parseQuery("gpu"), context).snippet, /^…(before )+GPU( after)+…$/);
    assert.ok(hit.score > matchText(q, "refine mesh").score);
    assert.ok(matches('"refine mesh"', "refine mesh"));
    assert.ok(matchText(parseQuery('"refine mesh"'), "refine mesh").score > matchText(q, "refine mesh").score);
    assert.ok(matchText(q, "mesh refine").score > matchText(q, "mesh " + "slow ".repeat(40) + "refine").score);
    assert.ok(metadataBoost(q, {title: "Mesh refinement", speaker: "Smith"}) > metadataBoost(q, {title: "Elements"}));
    assert.ok(metadataBoost(parseQuery("2024"), {date: "March 12, 2024"}) > 0);
    const accidental = {speaker: "Pazner", title: "Parallel sparse systems"};
    assert.equal(metadataBoost(parseQuery("PA"), accidental), 0);
    assert.ok(metadataBoost(parseQuery("PA", true), accidental) > 0);
  });

  test("prepared entries preserve positions and carry sections only within a talk", () => {
    const caption = "ＧＰＵ   mesh refinement";
    const [first, second] = prepareIndex([
      {video: "a", sections: [[0, "Methods"]], cues: [[0, "Methods"], [83, caption]]},
      {video: "b", cues: [[12, "A different talk"]]}
    ]);
    const entry = first.entries[1];
    assert.equal(entry.at, 83);
    assert.equal(entry.section, "Methods");
    assert.equal(second.entries[0].section, "General");
    for (const input of ['"gpu mesh"', "refinement -cpu", "gpu AND cpu"]) {
      const query = parseQuery(input);
      assert.deepEqual(matchText(query, entry), matchText(query, caption));
    }
  });

  test("the same search finds Fischer's slide and Kronbichler's recording time", async () => {
    async function index(source) {
      return prepareIndex(await readLocal("seminar-" + source + ".json"));
    }
    const query = parseQuery('"Chebyshev smoother"');
    const slides = (await index("slides")).find(deck => deck.pdf === "fischer.pdf");
    const video = (await index("transcripts")).find(recording => recording.video === "46xUzWbU2GI");
    assert.ok(slides.entries.some(page => page.at === 60 - 1 && matchText(query, page)));
    assert.ok(video.entries.some(cue => cue.at === 2138 && matchText(query, cue)));
    const math = (await index("slides")).find(deck => deck.pdf === "williams.pdf").entries[15];
    assert.ok(matchText(parseQuery('"\\nabla \\times"'), math));
    assert.doesNotMatch(math.text, /sha1_base64|<latexit/);
  });

  test("MFEM aliases broaden plain searches without changing quotes, exclusions or groups", () => {
    assert.ok(!matchText(searchQuery("low-order refined"), "Loring"));
    const pairs = [
      ["PA", "partial assembly"], ["AMG", "algebraic multigrid"],
      ["DG", "discontinuous Galerkin"], ["AMR", "adaptive mesh refinement"],
      ["dfem", "∂FEM"], ["Hcurl", "Nédélec"], ["Hdiv", "Raviart-Thomas"],
      ["FEEC", "finite element exterior calculus"], ["TMOP", "mesh optimization"],
      ["SBM", "shifted boundary method"], ["LOR", "low-order refined"]
    ];
    for (const [term, alternate] of pairs) {
      assert.ok(matchText(searchQuery(term), alternate)?.related, term);
      assert.ok(matchText(searchQuery(alternate), term)?.related, alternate);
      assert.ok(!matchText(searchQuery(term), term).related);
      assert.ok(!searchQuery('"' + term + '"').related);
      assert.ok(!searchQuery(term + " -mesh").related);
      assert.ok(!searchQuery("(" + term + " OR grid)").related);
    }
  });
});

describe("Website", () => {
  const documents = Object.fromEntries([
    ["performance/", "Performance", "Performance and partial assembly on GPUs"],
    ["howto/assembly_levels/", "Partial assembly", "Partial assembly with a->SetAssemblyLevel(level);"],
    ["howto/assembly_levels/#opening", "Partial assembly", "First words of this how-to"],
    ["examples/#ex3", "Example 3", "Maxwell in H(curl). Set PA with a flag."],
    ["miniapps/#tesla", "Tesla", "Maxwell on a mesh"],
    ["tutorial/fem/", "Fem", "Finite Element Basics and solvers"],
    ["tutorial/fem/#first", "&nbsp; Finite Element Basics", "How to use MFEM"],
    ["serial-tutorial/", "Serial Tutorial", "Serial example codes"],
    ["parallel-tutorial/", "_Parallel Tutorial", "Parallel example codes"],
    ["parallel-tutorial/#parallel-tutorial", "Parallel Tutorial", "Parallel example codes"],
    ["seminar/#sign-up", "Sign-Up", "Seminar registration"],
    ["workshop/#venue", "Venue", "Workshop registration"],
    ["seminar/#speaker", "Partial assembly", "Partial assembly in a seminar"],
    ["videos/", "Videos", "Partial assembly in recordings"],
    ["workshop25/", "Workshop", "Partial assembly in a workshop"],
    ["publications/#2026", "2026", "Maxwell and GPU algorithms"]
  ].map(([location, title, text]) => [location, {location, title, text}]));

  const search = (term, scope = "all", native = () => []) => findDocuments(term, scope, documents, native);

  test("shortcuts include related terms but keep direct matches first and display headings once", () => {
    const results = search("partial assembly");
    assert.deepEqual(results.map(r => r.location), ["howto/assembly_levels/", "performance/", "examples/#ex3"]);
    assert.equal(results[0].summary, "with a->SetAssemblyLevel(level);");
    assert.equal(results[2].related, true);
    assert.equal(search('"partial assembly"').length, 2);
    assert.equal(search("PA")[0].location, "examples/#ex3");
    assert.deepEqual(search("partial assembly AND"), search("partial assembly"));
    assert.equal(search("partial assembly", "docs").length, 6);
    assert.equal(search("registration", "all").length, 2);
  });

  test("native order and field searches survive while punctuation can fall back to literal matching", () => {
    const ordered = [documents["miniapps/#tesla"], documents["examples/#ex3"]];
    const native = query => {
      assert.equal(query, "title:Maxwell");
      return ordered;
    };
    for (const term of ["title:Maxwell", "title:Maxwell AND"]) {
      assert.deepEqual(search(term, "docs", native).map(r => r.location), ordered.map(r => r.location));
    }
    const misleading = {"a/": {location: "a/", title: "A title", text: "BilinearForm"}};
    assert.deepEqual(findDocuments("title:BilinearForm", "all", misleading, () => []), []);
    assert.deepEqual(findDocuments("title:BilinearForm", "all", misleading, () => [documents["videos/"]]), []);
    assert.equal(search("SetAssemblyLevel", "guides")[0].location, "howto/assembly_levels/");
    assert.equal(search("Finite Element Basics", "guides")[0].title, "Finite Element Basics");
    assert.deepEqual(search('"example codes"', "guides").map(doc => doc.title), ["Serial Tutorial", "Parallel Tutorial"]);
  });

  test("partial website searches include matches outside the native word index", () => {
    const native = () => [documents["examples/#ex3"]];
    const results = findDocuments("well", "docs", documents, native, true);
    assert.deepEqual(results.map(r => r.location), ["examples/#ex3", "miniapps/#tesla"]);
    assert.deepEqual(findDocuments('"well"', "docs", documents, native, true), []);
  });

  test("keep Lunr's order and find additional code references beside punctuation", () => {
    const docs = {
      "api/": {location: "api/", title: "Mesh", text: "mesh->GetNE(); a.SetAssemblyLevel(AssemblyLevel::PARTIAL);"},
      "manual/": {location: "manual/", title: "Guide", text: "GetNE() and AssemblyLevel::PARTIAL"}
    };
    for (const term of ["GetNE", "GetNE()", "AssemblyLevel::PARTIAL"]) {
      const results = findDocuments(term, "docs", docs, () => [docs["manual/"]]);
      assert.deepEqual(results.map(doc => doc.location), ["manual/", "api/"]);
    }
    const calls = findDocuments("mesh->GetNE()", "docs", docs, () => assert.fail("Lunr splits the arrow"));
    assert.deepEqual(calls.map(doc => doc.location), ["api/"]);
    assert.deepEqual(search("H(curl)-conforming", "docs", () => assert.fail("Lunr splits at the hyphen")), []);
  });

  test("website results exclude yearly citation lists, even from a cached MkDocs index", () => {
    const years = Object.values(documents).filter(doc => doc.location.startsWith("publications/"));
    for (const scope of ["all", "docs"]) {
      assert.deepEqual(search("Maxwell AND GPU", scope), []);
      assert.deepEqual(search("Maxwell", scope, () => years).map(r => r.title), ["Example 3", "Tesla"]);
    }
  });

  test("Boolean filters are applied to pages and sections within each requested scope", () => {
    for (const scope of ["examples", "miniapps"]) {
      const results = search("Maxwell OR GPU", scope);
      assert.equal(results.length, 1);
      assert.ok(results[0].location.startsWith(scope + "/"));
    }
    assert.equal(search('Maxwell AND (H(curl) OR mesh) -GPU').length, 2);
    assert.deepEqual(search("Maxwell -(mesh)", "docs", () => assert.fail("expected Boolean search")),
                     search("Maxwell NOT(mesh)", "docs"));
    assert.throws(() => search("Maxwell OR"), /Expected/);
    assert.deepEqual(search(""), []);
  });

  test("website titles use natural ordering and can return to the original relevance order", () => {
    const ranked = Object.freeze(["Example 10", "Zeta", "example 2", "Alpha"].map(title => ({title})));
    assert.deepEqual(orderResults(ranked, "az").map(hit => hit.title),
                     ["Alpha", "example 2", "Example 10", "Zeta"]);
    assert.equal(orderResults(ranked, "relevance"), ranked);
  });
});

describe("Publications", () => {
  const preprint = {title: "arXiv:2505.18576", href: "https://arxiv.org/abs/2505.18576"};
  const paper = citation(
    "S. Petrides, Tz. Kolev, Algebraic Multigrid with Filtering, SIAM Journal, 2026. Also available as arXiv:2505.18576.",
    "2026", [{title: "Algebraic Multigrid with Filtering", href: "https://doi.org/10.1137/25M1763159"}, preprint]);
  const other = citation("W. Pazner, The de Rham complex, in review.", "2026", [{title: "The de Rham complex"}]);
  const older = citation("M. Kuchařík. Multigrid on GPUs, Computing, 2013.", "2015 and earlier",
                         [{title: "Multigrid on GPUs"}]);
  const search = term => findPublications([paper, other, older], searchQueries(term));

  test("all terms must apply to the same citation, even within a single year", () => {
    assert.deepEqual(search("multigrid"), [paper, older]);
    assert.deepEqual(search("Pazner AND multigrid"), []);
    assert.deepEqual(search("Kolev AND multigrid"), [paper]);
    assert.deepEqual(search("multigrid NOT Pazner"), [paper, older]);
    assert.deepEqual(search('"SIAM Journal" 2026'), [paper]);
    assert.deepEqual(search("Kucharik OR Pazner").map(p => p.authors).sort(), ["M. Kuchařík", "W. Pazner"]);
    assert.deepEqual(search("Kuchařík AND GPU"), [older]);
  });

  test("partial names and title fragments match the same paper", () => {
    const query = searchQueries("chař AND ltigr", true);
    assert.deepEqual(findPublications([paper, other, older], query), [older]);
    assert.deepEqual(search("chař AND ltigr"), []);
  });

  test("preserve the title, authors, venue, preprint and individual year", () => {
    assert.equal(paper.authors, "S. Petrides, Tz. Kolev");
    assert.equal(paper.details, "SIAM Journal, 2026.");
    assert.equal(paper.preprint, preprint);
    assert.deepEqual(search("2505.18576"), [paper]);
    assert.deepEqual(search("2026"), [paper, other]);
    assert.deepEqual(search("2013"), [older]);
    assert.deepEqual(search("2015"), []);
  });

  test("publication years come from the year heading or the individual older citation", () => {
    assert.equal(paper.year, 2026);
    assert.equal(other.year, 2026); // No year in the preprint text.
    assert.equal(older.year, 2013);
    const proceedings = citation("A. Author, Methods, Proceedings of Example 2012, pp. 2005-2010, May 2014.",
                                 "2015 and earlier", [{title: "Methods"}]);
    assert.equal(proceedings.year, 2014);
    assert.equal(citation("A. Author, Methods, in review.", "Other", [{title: "Methods"}]).year, null);
  });

  test("preserve awards following a preprint link and prefer direct acronym matches", () => {
    const direct = citation("A. Author, AMG methods, Computing, 2026. arXiv:2505.18576. Best Paper Award.",
                            "2026", [{title: "AMG methods"}, preprint]);
    assert.equal(direct.details, "Computing, 2026. Best Paper Award.");
    assert.deepEqual(findPublications([paper, direct], searchQueries("AMG")), [direct, paper]);
    assert.deepEqual(findPublications([paper, direct], searchQueries('"AMG"')), [direct]);
  });

  const pdf = "https://arxiv.org/pdf/2505.18576v2";
  const pages = preparePaperPages([{source: preprint.href, pdf,
    pages: ["", "Device\nGPU acceleration\nmultigrid on GPUs", "CUDA\nGPU", "A geometric multigrid solver", "Nédélec\nSchrödinger"]}]);
  const inside = (term, partial = false) =>
    findPublications([paper, other, older], searchQueries(term, partial), pages);

  test("citations rank before PDF hits, which link to physical pages and the indexed version", () => {
    const [first, second] = inside("GPU");
    assert.equal(first, older);
    assert.equal(second.title, paper.title);
    assert.equal(second.pdf, pdf);
    assert.deepEqual(second.hits.map(hit => hit.at + 1), [2, 3]);
    assert.match(second.hits[0].snippet, /GPU/);
    assert.equal(inside("multigrid").length, 2);
    assert.equal(inside("multigrid")[0].hits.length, 2);
    assert.equal(paper.hits, undefined);
    assert.deepEqual(search("GPU"), [older]);
  });

  test("page queries respect Boolean operators, partial match, quoted phrases and independent contexts", () => {
    assert.deepEqual(inside("GPU AND CUDA")[0].hits.map(h => h.at), [2]);
    const excerpt = inside("GPU AND CUDA")[0].hits[0].snippet;
    assert.match(excerpt, /GPU/);
    assert.match(excerpt, /CUDA/);
    assert.deepEqual(inside("GPU NOT CUDA")[1].hits.map(h => h.at), [1]);
    assert.deepEqual(inside("CUDA AND geometric"), []);
    for (const term of ['"Nédélec"', "Schrödinger"]) {
      assert.equal(inside(term)[0].hits[0].at, 4);
    }
    assert.deepEqual(inside('"Device GPU"'), []);
    assert.deepEqual(inside('"GPU acceleration"')[0].hits.map(h => h.at), [1]);
    assert.deepEqual(inside("cceler"), []);
    assert.equal(inside("cceler", true)[0].hits[0].at, 1);
    assert.deepEqual(inside("GPU AND")[1].hits.map(h => h.at), [1, 2]);
  });

  test("short aliases need context and direct PDF matches outrank alias-only citations", () => {
    const entries = ["Example", "DG solvers", "Another method", "A third method"].map((title, i) =>
      citation("A. Author, " + title + ", Philadelphia, PA, 2025.", "2025", [{title, href: "https://example.org/" + i}]));
    const pages = ["pressure (Pa)\nDG = C", "a solver", "discontinuous Galerkin", "DG-type discretizations\nGalerkin"];
    const index = preparePaperPages(entries.map(({href}, i) => ({source: href, pdf: href, pages: [pages[i]]})));
    const results = term => findPublications(entries, searchQueries(term), index).map(p => p.title);
    assert.deepEqual(results("partial assembly"), []);
    assert.equal(results("PA").length, 4);
    assert.deepEqual(results("discontinuous Galerkin"), ["Another method", "DG solvers", "A third method"]);
  });

  test("match direct PDFs and prefer literal terms to aliases on other pages", () => {
    const book = {...older, href: "https://example.org/book.pdf"};
    const data = preparePaperPages([{source: book.href, pdf: book.href, pages: ["Algebraic Multigrid", "AMG"]}]);
    const [result] = findPublications([book], searchQueries("AMG"), data);
    assert.deepEqual(result.hits.map(hit => hit.at), [1, 0]);
    assert.equal(result.hits[1].related, true);
    assert.throws(() => preparePaperPages([]), /Empty PDF/);
    assert.throws(() => preparePaperPages([{pdf: "javascript:alert(1)", pages: ["AMG"]}]), /Invalid PDF/);
  });

  test("the committed index resolves real MFEM identifiers to their original paper pages", async () => {
    const data = await readLocal("publication-pages.json");
    const index = preparePaperPages(data);
    assert.equal(index.size, data.length);
    const article = {...other, href: "https://arxiv.org/abs/2210.12253"};
    for (const [term, page] of [["ElementRestriction", 10], ["HypreBoomerAMG", 20]]) {
      const [result] = findPublications([article], searchQueries(term), index);
      assert.match(result.pdf, /\/pdf\/2210\.12253v\d+$/);
      assert.equal(result.hits[0].at + 1, page);
      assert.ok(result.hits[0].snippet.includes(term));
    }
    const all = data.map(({source}) => ({href: source, text: ""}));
    const results = findPublications(all, searchQueries('"sum factorization"'), index);
    assert.ok(results.length >= 3);
    assert.ok(results.every(p => p.hits.every(hit => hit.snippet.toLowerCase().includes("sum factorization"))));
  });

  test("each date direction preserves relevance within a year and leaves undated papers last", () => {
    const ranked = Object.freeze([null, 2014, 2026, 2014].map((year, index) => ({year, index})));
    const positions = mode => orderResults(ranked, mode).map(hit => hit.index);
    assert.deepEqual(positions("oldest"), [1, 3, 2, 0]);
    assert.deepEqual(positions("recent"), [2, 1, 3, 0]);
    assert.deepEqual(positions("relevance"), [0, 1, 2, 3]);
  });

  test("a short preview does not shrink the first page and sorting reuses expanded cards", () => {
    const control = {addEventListener() {}, querySelector: () => ({value: "relevance"})};
    const list = {parentElement: {querySelector: () => control}, children: [], setAttribute() {},
                  append(card) { this.children.push(card); }, replaceChildren() { this.children = []; }};
    const results = resultList(list);
    const hits = Array.from({length: 12}, (_, id) => ({id}));
    const render = hit => ({id: hit.id, open: false});
    results.show(hits.slice(0, 1), render, "Searching PDFs…", true);
    results.show(hits, render);
    assert.equal(list.children.length, 10);
    list.children[0].open = true;
    results.reorder();
    assert.ok(list.children[0].open);
  });
});

describe("Presentations", () => {
  // Use the worker's public message protocol, including progressive and lazy results.
  function setup(request) {
    const calls = [];
    const messages = [];
    let resolve;
    let id = 0;
    const search = createEngine(message => {
      messages.push(message);
      if (message.id === id && message.pending === 0) resolve(message);
    }, async (name, cache) => {
      calls.push({name, cache});
      if (!request) return readLocal(name);
      const response = await request(new URL(name, import.meta.url));
      if (!response.ok) throw new Error("Download failed");
      return response.json();
    });
    function run(term, collection = "seminar", videosOnly = false, partial = false) {
      return new Promise(done => {
        resolve = done;
        search({id: ++id, term, collections: [collection], videosOnly, partial});
      });
    }
    function hits(group, kind) {
      if (!group[kind]) return [];
      search({id, key: group.talk.key, kind});
      const all = [group[kind].first, ...messages.at(-1).hits];
      assert.equal(all.length, group[kind].count);
      return all;
    }
    return {run, hits, messages, calls};
  }

  test("names, titles and abstracts work before either media index loads", async () => {
    const {run, messages, calls} = setup();
    const {results} = await run("Harshitha Menon");
    assert.match(results[0].talk.url, /^seminar\/#harshitha-menon/);
    assert.equal(messages[0].pending, 2);
    assert.equal(messages[0].results[0].talk.url, results[0].talk.url);
    assert.equal((await run("Tobin Isaac")).results[0].talk.speaker, "Tobin Isaac (Georgia Tech)");
    for (const term of ["Schoberl", "Schöberl", '"The Netgen/NGSolve Finite Element Software"']) {
      const {results} = await run(term);
      assert.match(results.sort(compareResults("relevance"))[0].talk.speaker, /Schöberl/);
    }
    const abstracts = (await run('"long-context reasoning"')).results;
    assert.match(abstracts.find(g => g.talk.speaker.includes("Menon")).abstract, /long-context reasoning/);
    assert.equal(messages.filter(message => message.id === 2).length, 1);
    assert.equal(calls.length, 3);
    assert.deepEqual(calls.map(c => c.name), ["seminar.json", "seminar-slides.json", "seminar-transcripts.json"]);
  });

  test("a phrase split between real captions links to the start of the phrase", async () => {
    const {run, hits} = setup();
    const {results} = await run('"partial assembly"');
    const wells = results.find(result => result.talk.video === "D-YcVd4-_2E");
    const match = hits(wells, "video").find(hit => hit.at === 3812);
    assert.match(match.snippet, /partial assembly\?/);
    const llvm = (await run("llvm")).results;
    const dates = mode => llvm.sort(compareResults(mode)).map(g => g.talk.date);
    assert.deepEqual(dates("recent"), dates("oldest").reverse());
    assert.deepEqual(hits(llvm.find(g => g.talk.video === "D-YcVd4-_2E"), "video")
      .map(h => h.at).sort(), [3365, 3383]);
  });

  function fixture() {
    return {
      "seminar.json": {
        talks: [{title: "An example", video: "one", pdf: "a.pdf"}, {title: "Two", video: "two"}],
        slides: "a", transcripts: "b"
      },
      "seminar-slides.json": [{pdf: "a.pdf", pages: ["First", "GPU solver", "GPU result"]}],
      "seminar-transcripts.json": [
        {video: "one", cues: [[5, "partial"], [7, "assembly"], [15, "partial"], [17, "assembly"],
                              [50, "partial"], [80, "assembly"], [100, "A mixed"], [101, "mixed finite"],
                              [103, "finite element"], [105, "solver"], [200, "partial"]]},
        {video: "two", cues: [[0, "assembly"], [10, "GPU"]], transcript: "Original edited caption"}
      ]
    };
  }

  function mock(url) {
    return {ok: true, json: () => fixture()[url.pathname.split("/").pop()]};
  }

  test("partial matching reaches titles, slides and timed captions without reloading them", async () => {
    const {run, calls} = setup(mock);
    assert.equal((await run("xamp OR solv OR ssem")).results.length, 0);
    const {results} = await run("xamp OR solv OR ssem", "seminar", false, true);
    const hit = results.find(group => group.talk.title === "An example");
    assert.equal(hit.priority, 1);
    assert.equal(hit.slides.first.at, 1);
    assert.equal(hit.video.first.at, 7);
    assert.equal((await run('"ssem"', "seminar", false, true)).results.length, 0);
    assert.equal(calls.length, 3);
  });

  test("phrases handle overlaps and stay within a talk and nearby cues", async () => {
    const {run, hits} = setup(mock);
    const {results} = await run('"partial assembly"');
    assert.equal(results.length, 1);
    assert.deepEqual(hits(results[0], "video").map(h => [h.at, h.count]), [[5, 2]]);
    const short = (await run("partial")).results;
    assert.equal(short[0].video.first.at, 5);
    assert.equal(short[0].video.first.snippet, "partial assembly");
    assert.equal(hits(short[0], "video").find(hit => hit.at === 50).snippet, "partial");
    const mixed = (await run('"mixed finite element solver"')).results;
    assert.equal(mixed[0].video.first.at, 100);
    assert.equal(mixed[0].video.first.snippet, "A mixed finite element solver");
    assert.equal((await run('"edited caption"')).results[0].talk.untimed, true);
    const gpu = (await run("GPU", "seminar", true)).results;
    assert.equal(gpu.length, 1);
    assert.equal(gpu[0].slides, null);
    assert.equal(gpu[0].video.first.at, 10);
  });

  test("only timed speech matches use the automatic transcript label", async () => {
    const files = fixture();
    files["seminar-transcripts.json"] = [
      {video: "one", source: "Whisper", cueDeltas: [[30, "Background"], [7, "Whitney forms"]],
       transcript: "Earlier untimed text"}
    ];
    const {run} = setup(url => ({ok: true, json: () => files[url.pathname.split("/").pop()]}));
    const [timed] = (await run('"Whitney forms"')).results;
    assert.equal(timed.talk.automatic, true);
    assert.equal(timed.video.first.at, 37);
    const [fallback] = (await run("earlier")).results;
    assert.equal(fallback.talk.untimed, true);
    assert.equal(fallback.talk.automatic, false);
    assert.equal((await run("Whitney")).results[0].talk.automatic, true);
  });

  test("ignore stale searches, reuse successful requests and reload a failed source", async () => {
    let fail = true;
    const {run, hits, calls, messages} = setup(url => {
      if (fail && url.pathname.endsWith("transcripts.json")) return {ok: false};
      return mock(url);
    });
    run("old query");
    const partial = await run("gpu");
    assert.deepEqual(partial.errors, ["transcripts"]);
    assert.ok(messages.every(m => m.id === 2));
    assert.deepEqual(hits(partial.results[0], "slides").map(h => h.at), [1, 2]);
    fail = false;
    const complete = await run("gpu");
    assert.deepEqual(complete.errors, []);
    assert.equal(complete.results.length, 2);
    assert.equal(calls.length, 4);
    assert.equal(calls.at(-1).cache, "reload");
  });

  test("direct matches precede related results even when an alternate term occurs often", async () => {
    const {run} = setup(async url => {
      if (url.pathname.endsWith("seminar.json")) {
        return {ok: true, json: () => ({talks: [
          {title: "A method", abstract: "AMG"},
          {title: "Algebraic multigrid", abstract: "algebraic multigrid ".repeat(10)}
        ]})};
      }
      throw new Error("unexpected file");
    });
    const {results} = await run("AMG");
    assert.deepEqual(results.sort(compareResults("relevance")).map(g => g.talk.title),
                     ["A method", "Algebraic multigrid"]);
    assert.equal((await run('"AMG"')).results.length, 1);
  });

  test("speaker, then title, then other mentions, regardless of repeated slide text", async () => {
    const talks = [{title: "Other", pdf: "mentions.pdf"}, {title: "Talk by Smith"}, {title: "Research", speaker: "A. Smith"}];
    const {run} = setup(url => ({ok: true, json: () => url.pathname.endsWith("seminar.json")
      ? {talks, slides: "v1"} : [{pdf: "mentions.pdf", pages: ["Smith ".repeat(100)]}]}));
    const {results} = await run("Smith");
    assert.deepEqual(results.sort(compareResults("relevance")).map(g => g.talk.title),
                     ["Research", "Talk by Smith", "Other"]);
  });

  test("folding speaker names does not erase accents from a quoted title", async () => {
    const talks = [{speaker: "Åsa Hansen", title: "Schrödinger operators", date: "2025-01-01",
                    abstract: "Efficient GPU support"}];
    const {run} = setup(() => ({ok: true, json: () => ({talks})}));
    for (const term of ['"Schrödinger operators"', "Asa Hansen", "Åsa Hansen", "Åsa AND Schrödinger"]) {
      assert.equal((await run(term)).results.length, 1);
    }
    for (const term of ["operators NOT Åsa", "operators NOT Asa", "Åsa NOT Schrödinger"]) {
      assert.deepEqual((await run(term)).results, [], term);
    }
    assert.match((await run("GPU AND 2025")).results[0].abstract, /GPU/);
  });

  test("different agenda and Videos descriptions stay searchable as a single recording", async () => {
    const talks = [{title: "Guided tutorial", video: "one", url: "workshop/#day",
                    videoPage: "videos/#tutorial", listing: {title: "LLNL HPC Software Tutorials"}}];
    const {run} = setup(() => ({ok: true, json: () => ({talks})}));
    assert.equal((await run("HPC")).results[0].talk.title, "LLNL HPC Software Tutorials");
    const agenda = (await run("tutorial")).results;
    assert.equal(agenda.length, 1);
    assert.equal(agenda[0].talk.url, "workshop/#day");
    assert.equal(agenda[0].talk.title, "Guided tutorial");
    const videos = (await run("tutorial", "seminar", true)).results;
    assert.equal(videos.length, 1);
    assert.equal(videos[0].talk.title, "LLNL HPC Software Tutorials");
    assert.equal(videos[0].talk.url, "videos/#tutorial");
    assert.equal((await run("guided", "seminar", true)).results.length, 1);
  });

  test("a direct hit is the preview even with many related hits in the same talk", async () => {
    const files = fixture();
    files["seminar-slides.json"][0].pages = ["algebraic multigrid ".repeat(5), "AMG"];
    files["seminar-transcripts.json"][0].cues = [
      [2, "algebraic multigrid"], [5, "AMG"], [21, "algebraic multigrid"], [23, "algebraic multigrid"]
    ];
    const {run} = setup(url => ({ok: true, json: () => files[url.pathname.split("/").pop()]}));
    const {results} = await run("AMG");
    assert.equal(results[0].slides.first.at, 1);
    assert.equal(results[0].video.first.at, 5);
    assert.equal(results[0].video.first.count, 2);
  });

  test("page notes make scanned talks searchable at the correct PDF page", async () => {
    const {run, hits} = setup();
    for (const [collection, pdf, term, page] of [
      ["workshop25", "13_Fadness_Darcy_Problem.pdf", '"Schur complement"', 11],
      ["seminar", "sevilla.pdf", '"AI predicted meshes"', 25],
      ["workshop26", "18a_JielinYang.pdf", '"Zhang-Shu positivity-preserving limiter"', 18]
    ]) {
      const {results} = await run(term, collection);
      const group = results.find(result => result.talk.pdf === pdf);
      assert.ok(group.talk.notes);
      assert.ok(hits(group, "slides").some(hit => hit.at === page - 1));
    }
  });
});
"""


if __name__ == "__main__":
    main()
