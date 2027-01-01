"""Extract page text and English caption cues for the presentation search indexes."""

import base64
import html
import json
import os
import plistlib
import re
import shutil
import subprocess
import unicodedata
import zlib
from functools import cache
from pathlib import Path
from tempfile import TemporaryDirectory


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
    text = Path(__file__).with_name("slide-notes.txt").read_text(encoding="utf-8")
    notes = {}
    for block in re.split(r"^---\n", text, flags=re.M):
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
        raise ValueError(f"Review slide-notes.txt for the new version of {pdf.name}")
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


DRAFTS = Path(__file__).resolve().parents[1] / ".cache" / "seminar" / "whisper"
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
