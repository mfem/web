"""Refresh or check the static search files for MFEM presentations."""

import argparse
import hashlib
import json
import re
import shutil
import subprocess
import sys
from pathlib import Path
from tempfile import NamedTemporaryFile

from search_catalog import SRC, catalog, code_links, collection_label, video_links
from search_media import (deduplicate, fetch_captions, local_captions, read_playlist,
                          recording_id, reviewed_pages, slide_pages)

DATA = SRC / "data"
REPORT = SRC.parent / ".cache" / "seminar" / "youtube-index.report.json"

# Store changes of section only. Positions here are indices in pages or cues.
HEADINGS = {
    "Abstract": r"abstract",
    "Introduction": r"introduction",
    "Methods": r"methods?|methodology|approach",
    "Results": r"results?",
    "Conclusion": r"conclusions?",
    "References": r"references?",
}
PATTERNS = {name: re.compile(r"\b(?:" + words + r")\b", re.I) for name, words in HEADINGS.items()}


def sections(texts, limit):
    result = []
    current = None
    for i, text in enumerate(texts):
        for name, pattern in PATTERNS.items():
            if pattern.search(text[:limit]):
                if name != current:
                    result.append([i, name])
                    current = name
                break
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


def store(path, data, check, errors):
    if not check:
        write(path, data)
    elif not path.is_file() or path.read_bytes() != data:
        errors.append(f"Missing or stale {path.name}")


def records(path, key):
    saved = json.loads(path.read_bytes()) if path.exists() else []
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
        raise ValueError(f"Duplicate {key} in {path}")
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


def current_slide_text(pdf, checksum, deck):
    if not deck or deck.get("sha256") != checksum:
        return False
    notes = reviewed_pages(pdf, checksum)
    if notes is None:
        return "source" not in deck
    return deck.get("source") == "page notes" and deck["pages"] == notes


def update_slides(directory, slides, force):
    files = {pdf.name: pdf for pdf in directory.glob("*.pdf")}
    for obsolete in slides.keys() - files.keys():
        print(f"  Removed PDF from index: {obsolete}")
        del slides[obsolete]
    for pdf in sorted(files.values()):
        checksum = hashlib.sha256(pdf.read_bytes()).hexdigest()
        if not force and current_slide_text(pdf, checksum, slides.get(pdf.name)):
            continue
        if not shutil.which("pdftotext") or not shutil.which("pdfinfo"):
            raise ValueError("Install Poppler (brew install poppler or apt install poppler-utils).")
        notes = reviewed_pages(pdf, checksum)
        deck = dict(pdf=pdf.name, sha256=checksum, pages=slide_pages(pdf, notes))
        if notes is not None:
            deck["source"] = "page notes"
        slides[pdf.name] = deck


def update_captions(collection, talks, transcripts, force):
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
        videos.update(listed)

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
        video, _ = recording_id(path)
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


def verify(collection, talks, slides, transcripts, links):
    directory = SRC / "pdf" / collection
    errors = []
    for key in ("pdf", "video"):
        names = [talk[key] for talk in talks if talk.get(key)]
        if len(names) != len(set(names)):
            errors.append(f"A {key} is assigned to more than one talk")
    linked = {t["pdf"] for t in talks if t.get("pdf")}
    files = {pdf.name for pdf in directory.glob("*.pdf")}
    for name in sorted(linked | slides.keys() | files):
        path = directory / name
        if not path.is_file():
            errors.append(f"Missing PDF {path}")
        elif not current_slide_text(path, hashlib.sha256(path.read_bytes()).hexdigest(), slides.get(name)):
            errors.append(f"Slide index is missing or stale for {name}")
        elif not any(slides[name]["pages"]):
            print(f"  No searchable text in {name}")
        if name not in linked:
            print(f"  Unlinked PDF: {name}")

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
        if video not in videos:
            print(f"  Recording without a talk entry: {video}")
    return errors


def build(collection, talks, links, args, files=None):
    slide_path = DATA / f"{collection}-slides.json"
    caption_path = DATA / f"{collection}-transcripts.json"
    slides = records(slide_path, "pdf")
    captions = records(caption_path, "video")
    before = {name: row.copy() for name, row in {**slides, **captions}.items()}
    errors = []
    if args.recordings:
        import_recordings(talks, captions, files, args)
    elif not (args.check or args.metadata_only or args.youtube_only):
        update_slides(SRC / "pdf" / collection, slides, args.force)
    if not (args.check or args.metadata_only or args.pdf_only or args.recordings):
        if update_captions(collection, talks, captions, args.force):
            errors.append("Incomplete transcript update. See the report in .cache/seminar/")

    for deck in slides.values():
        deck["sections"] = sections(deck["pages"], 300)
    for recording in captions.values():
        recording["cues"] = deduplicate(recording["cues"])
        recording["sections"] = sections((text for _, text in recording["cues"]), 200)

    # A playlist may precede the web page. Keep such material accessible by title.
    issues = verify(collection, talks, slides, captions, links)
    errors.extend(issues)
    linked = {t.get("video") for t in talks}
    for key, item in captions.items():
        if key not in linked:
            talks.append(dict(title=item["title"], video=key))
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
    updates[DATA / f"{collection}.json"] = (json.dumps(manifest, ensure_ascii=False, indent=2) + "\n").encode()
    if not issues:
        for path, data in updates.items():
            store(path, data, args.check, errors)
    summary = f"{collection}: {len(talks)} entries, {len(slides)} PDFs, {len(captions)} transcripts"
    if not args.check:
        after = {**slides, **captions}
        added = len(after.keys() - before.keys())
        updated = sum(after[key] != before[key] for key in after.keys() & before.keys())
        unchanged = len(after) - added - updated
        summary += f" ({added} new, {updated} updated, {unchanged} unchanged)"
    print(summary)
    return errors


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--collection", help="Limit the update to one collection, e.g. seminar or workshop26.")
    parser.add_argument("--force", action="store_true", help="Refresh previously indexed material too.")
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--pdf-only", action="store_true", help="Rebuild PDFs without network access.")
    mode.add_argument("--youtube-only", action="store_true", help="Update recordings only.")
    mode.add_argument("--metadata-only", action="store_true", help="Use the committed pages and captions.")
    mode.add_argument("--check", action="store_true", help="Validate everything offline without writing files.")
    mode.add_argument("--recordings", type=Path, metavar="DIR",
                      help="Import local audio, video or WebVTT files named by recording ID, offline.")
    parser.add_argument("--model", type=Path, help="Local whisper.cpp model for --recordings.")
    parser.add_argument("--no-gpu", action="store_true", help="Run Whisper on the CPU.")
    parser.add_argument("--vocabulary", default="", help="Technical names and terms to supply throughout transcription.")
    args = parser.parse_args(argv)
    if args.recordings and not args.recordings.is_dir():
        parser.error("--recordings must name a directory")
    if not args.recordings and (args.model or args.no_gpu or args.vocabulary):
        parser.error("--model, --no-gpu and --vocabulary require --recordings")
    errors = []
    try:
        links = video_links((SRC / "videos.md").read_text(encoding="utf-8"))
        collections = catalog()
        labels = {name: collection_label(name) for name in collections}
        if args.collection and args.collection not in collections:
            parser.error("Choose a collection from " + ", ".join(collections))
        selected = [args.collection] if args.collection else collections
        files = None
        if args.recordings:
            talks = (talk for name in selected for talk in collections[name])
            files = recording_files(args.recordings, talks)
        directory = (json.dumps(labels, ensure_ascii=False, indent=2) + "\n").encode()
        store(DATA / "presentations.json", directory, args.check, errors)
        if not args.collection:
            links_data = (json.dumps(code_links(), ensure_ascii=False, indent=2) + "\n").encode()
            store(DATA / "code-links.json", links_data, args.check, errors)
        for name in selected:
            print(labels[name])
            errors.extend(build(name, collections[name], links, args, files))
    except (OSError, ValueError, KeyError, subprocess.CalledProcessError) as exc:
        sys.exit(f"Cannot update presentation search: {exc}")
    if errors:
        sys.exit("\n".join(errors))
