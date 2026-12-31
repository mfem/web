"""Update the FEM@LLNL recording index from the playlist's English subtitles."""

import argparse
import html
import json
import re
import shutil
import subprocess
import sys
from pathlib import Path
from tempfile import NamedTemporaryFile, TemporaryDirectory


SRC = Path(__file__).resolve().parents[1] / "src"
INDEX = SRC / "data" / "seminar-transcripts.json"
REPORT = SRC.parent / ".cache" / "seminar" / "youtube-index.report.json"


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
    return cues


def fetch_cues(downloader, video):
    url = f"https://www.youtube.com/watch?v={video}"
    with TemporaryDirectory() as directory:
        info = Path(directory) / "info.json"
        with info.open("wb") as out:
            subprocess.run([downloader, "--ignore-config", "--no-playlist", "--dump-single-json", url],
                           stdout=out, check=True)
        metadata = json.loads(info.read_text(encoding="utf-8"))
        output = str(Path(directory) / "%(id)s.%(ext)s")
        last_error = None
        for kind, mode in [("subtitles", "--write-sub"), ("automatic_captions", "--write-auto-sub")]:
            tracks = metadata.get(kind) or {}
            english = [lang for lang, formats in tracks.items()
                       if re.fullmatch(r"en(?:-[\w-]+)?", lang)
                       and any(fmt.get("ext") == "vtt" for fmt in formats)]
            if not english:
                continue
            # Download just one track, preferring plain English to regional or translated variants.
            lang = min(english, key=lambda name: (len(name), name))
            result = subprocess.run([downloader, "--ignore-config", "--load-info-json", str(info),
                                     "--skip-download", mode, "--sub-lang", lang, "--sub-format", "vtt",
                                     "-o", output])
            track = Path(directory) / f"{video}.{lang}.vtt"
            if track.exists():
                cues = parse_vtt(track.read_text(encoding="utf-8-sig"))
                if cues:
                    return cues
            if result.returncode:
                last_error = result
        if last_error:
            last_error.check_returncode()
        return []


def read_playlist(downloader, playlist_url):
    data = subprocess.check_output(
        [downloader, "--ignore-config", "--flat-playlist", "--dump-single-json", playlist_url])
    entries = json.loads(data)["entries"]
    return {entry["id"]: entry.get("title") or entry["id"] for entry in entries if entry.get("id")}


def save_index(records):
    INDEX.parent.mkdir(exist_ok=True)
    # One line per recording. Replace the index only after the complete file is ready.
    with NamedTemporaryFile("w", encoding="utf-8", dir=INDEX.parent, delete=False) as out:
        rows = (json.dumps(r, ensure_ascii=False, separators=(",", ":")) for r in records)
        out.write("[\n" + ",\n".join(rows) + "\n]\n")
    Path(out.name).replace(INDEX)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--force", action="store_true", help="Also refresh indexed recordings.")
    args = parser.parse_args()
    downloader = shutil.which("yt-dlp") or shutil.which("youtube-dl")
    if not downloader:
        sys.exit("Install yt-dlp to update the seminar transcript index.")

    page = (SRC / "seminar.md").read_text(encoding="utf-8")
    playlist = re.search(r"https://www.youtube.com/playlist\?list=[\w-]+", page)
    if not playlist:
        sys.exit("Missing YouTube playlist link in src/seminar.md")
    try:
        videos = read_playlist(downloader, playlist[0])
    except (subprocess.CalledProcessError, ValueError, KeyError):
        videos = {}
    playlist_count = len(videos)
    if not playlist_count:
        print("Could not read the seminar playlist; using recordings linked from src/seminar.md.",
              file=sys.stderr)
    # The seminar page may link recordings before they reach the playlist.
    for video in re.findall(r"(?:youtu\.be/|youtube\.com/watch\?v=)([\w-]{11})(?![\w-])", page):
        videos.setdefault(video, video)

    previous = json.loads(INDEX.read_text(encoding="utf-8")) if INDEX.exists() else []
    records = {r["video"]: r for r in previous}
    skipped = []
    failures = []
    for video, title in videos.items():
        if video in records and not args.force:
            continue
        try:
            cues = fetch_cues(downloader, video)
            if cues:
                if title == video and video in records:
                    title = records[video]["title"]
                records[video] = {"video": video, "title": title, "cues": cues}
                continue
            reason = "no English captions"
        except subprocess.CalledProcessError:
            reason = "caption download failed"
            failures.append(video)
        skipped.append({"id": video, "title": title, "reason": reason})
        print(f"{video}: {reason}", file=sys.stderr)

    updated = list(records.values())
    if updated != previous:
        save_index(updated)
    report = {"playlist_loaded": bool(playlist_count), "total_playlist_entries": playlist_count,
              "indexed_videos": len(records), "skipped_videos": skipped}
    REPORT.parent.mkdir(parents=True, exist_ok=True)
    REPORT.write_text(json.dumps(report, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"Indexed {len(records)} recordings. Update report: {REPORT}")
    if not records or not playlist_count or failures:
        sys.exit("Incomplete transcript update. See the report for details.")


if __name__ == "__main__":
    main()
