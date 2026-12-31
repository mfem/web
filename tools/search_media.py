"""Extract page text and English caption cues for the presentation search indexes."""

import html
import json
import os
import re
import subprocess
import unicodedata
from pathlib import Path
from tempfile import TemporaryDirectory


def run_pdf_tool(command):
    result = subprocess.run(command, capture_output=True, encoding="utf-8", errors="replace")
    if result.returncode:
        raise ValueError(f"{command[0]} failed: {result.stderr.strip()}")
    return result.stdout


def reviewed_pages(pdf, checksum):
    """An optional text file with a PDF checksum followed by one line per page."""
    path = Path(__file__).parent / "slide-text" / pdf.parent.name / (pdf.stem + ".txt")
    if not path.is_file():
        return None
    digest, *pages = path.read_text(encoding="utf-8").splitlines()
    if digest != checksum:
        raise ValueError(f"Review {path} for the new version of {pdf.name}")
    return pages


def slide_pages(pdf, notes=None):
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
    # Some PDFs also contain literal form feeds. Use physical page numbers
    # for these decks so links to all following slides stay accurate.
    if len(pages) != page_count:
        pages = [extract("-f", str(i), "-l", str(i)) for i in range(1, page_count + 1)]
    return [" ".join(unicodedata.normalize("NFKC", page).split()) for page in pages]


def deduplicate(cues):
    """Rolling subtitles repeat a shorter line at the very same timestamp."""
    result = []
    for at, text in cues:
        if result and result[-1][0] == at:
            previous = result[-1][1]
            if text == previous or text.startswith(previous + " "):
                result.pop()
        result.append([at, text])
    return result


def parse_vtt(source):
    """Return [start in whole seconds, caption text] for each WebVTT cue."""
    cues = []
    for block in re.split(r"\n\s*\n", source.strip()):
        lines = block.splitlines()
        for i, line in enumerate(lines):
            timestamp = re.match(r"^(?:(\d+):)?(\d{2}):(\d{2})\.\d{3}\s+-->", line)
            if timestamp:
                hours, minutes, seconds = (int(n or 0) for n in timestamp.groups())
                caption = re.sub(r"<[^>]+>", "", " ".join(lines[i + 1:]))
                caption = " ".join(html.unescape(caption).split())
                if caption:
                    cues.append([hours * 3600 + minutes * 60 + seconds, caption])
                break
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
            if result.returncode:
                last_error = result
        if last_error and not captions:
            last_error.check_returncode()
        return captions


def read_playlist(downloader, playlist_url):
    data = subprocess.check_output(
        [downloader, "--ignore-config", "--flat-playlist", "--dump-single-json", playlist_url])
    entries = json.loads(data)["entries"]
    return {entry["id"]: entry.get("title") or entry["id"] for entry in entries if entry.get("id")}


def transcribe(path, model, prompt, cpu_only=False):
    """Transcribe a local recording without sending media to a service."""
    if not model or not model.is_file():
        raise ValueError("Pass --model with the path to a whisper.cpp model.")
    with TemporaryDirectory() as directory:
        audio = Path(directory) / "audio.wav"
        output = Path(directory) / "speech"
        subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-i", str(path), "-vn",
                        "-ar", "16000", "-ac", "1", "-c:a", "pcm_s16le", str(audio)], check=True)
        command = ["whisper-cli", "-m", str(model), "-f", str(audio), "-l", "en",
                   "-ovtt", "-of", str(output), "-ml", "100", "-sow", "-sns", "-pp",
                   "--prompt", prompt]
        if cpu_only:
            command += ["--no-gpu", "--threads", str(min(os.cpu_count() or 4, 8))]
        subprocess.run(command, check=True, stdout=subprocess.DEVNULL)
        return parse_vtt(output.with_suffix(".vtt").read_text(encoding="utf-8-sig"))


def local_captions(path, talk, model, cpu_only):
    # A clip named VIDEO+30.m4a begins 30 seconds into the linked recording.
    video, separator, offset = path.stem.partition("+")
    if video != talk["video"] or (separator and not offset.isdecimal()):
        raise ValueError(f"Expected a video ID and optional +seconds in {path.name}")
    if path.suffix.lower() == ".vtt":
        cues = parse_vtt(path.read_text(encoding="utf-8-sig"))
        source = "WebVTT"
    else:
        prompt = "MFEM. " + talk.get("speaker", "") + ". " + talk["title"] + "."
        cues = transcribe(path, model, prompt, cpu_only)
        source = "Whisper"
    if not cues:
        raise ValueError(f"No speech cues in {path.name}")
    return dict(cues=[[at + int(offset or 0), text] for at, text in cues], source=source)
