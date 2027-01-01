"""Refresh or check the static MFEM search files."""

import argparse
import hashlib
import json
import re
import shutil
import subprocess
import sys
from pathlib import Path
from tempfile import NamedTemporaryFile

import search_publications
from search_catalog import SRC, catalog, code_links, collection_label, video_links
from search_media import (clip_info, deduplicate, fetch_captions, local_captions,
                          pdf_pages, read_playlist, reviewed_pages, slide_notes)

DATA = SRC / "data"
REPORT = SRC.parent / ".cache" / "seminar" / "youtube-index.report.json"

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


def store(path, data, check, errors):
    if check:
        current = path.read_bytes() if path.is_file() else None
        if current != data:
            errors.append(f"Missing or stale {path.name}")
    elif data is None:
        # The last slide or recording left this collection.
        path.unlink(missing_ok=True)
    else:
        write(path, data)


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


def saved_captions(collections, selected, retire=()):
    """Keep existing timings when a Videos entry joins an agenda or seminar."""
    owners = {t["video"]: name for name, talks in collections.items() for t in talks if t.get("video")}
    saved = {name: {} for name in selected}
    remaining = set(retire)
    for old in collections:
        for video, row in records(DATA / f"{old}-transcripts.json", "video").items():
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


def build(collection, talks, captions, links, args, files):
    slide_path = DATA / f"{collection}-slides.json"
    caption_path = DATA / f"{collection}-transcripts.json"
    slides = records(slide_path, "pdf")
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
    updates[DATA / f"{collection}.json"] = (json.dumps(manifest, ensure_ascii=False, indent=2) + "\n").encode()
    summary = f"{collection}: {len(talks)} entries, {len(slides)} PDFs, {len(captions)} transcripts"
    if not args.check:
        after = {**slides, **captions}
        added = len(after.keys() - before.keys())
        updated = sum(after[key] != before[key] for key in after.keys() & before.keys())
        unchanged = len(after) - added - updated
        summary += f" ({added} new, {updated} updated, {unchanged} unchanged)"
    print(summary)
    return updates, errors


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
    mode.add_argument("--check", action="store_true", help="Validate everything offline without writing files.")
    mode.add_argument("--recordings", type=Path, metavar="DIR",
                      help="Import local audio, video or WebVTT files named by recording ID, offline.")
    parser.add_argument("--model", type=Path, help="Local whisper.cpp model for --recordings.")
    parser.add_argument("--no-gpu", action="store_true", help="Run Whisper on the CPU.")
    parser.add_argument("--vocabulary", default="", help="Technical names and terms to supply throughout transcription.")
    args = parser.parse_args(argv)
    if args.publications and args.collection:
        parser.error("--publications cannot be limited to a presentation collection")
    if args.recordings and not args.recordings.is_dir():
        parser.error("--recordings must name a directory")
    if not args.recordings and (args.model or args.no_gpu or args.vocabulary):
        parser.error("--model, --no-gpu and --vocabulary require --recordings")
    errors = []
    try:
        if args.publications or (args.check and not args.collection):
            path = DATA / "publication-pages.json"
            papers, errors = search_publications.update(records(path, "source"), args.check, args.force)
            if args.publications and errors:
                sys.exit("\n".join(errors))
            store(path, encode(papers), args.check, errors)
            if args.publications:
                return
        links = video_links((SRC / "videos.md").read_text(encoding="utf-8"))
        collections = catalog()
        if args.collection and args.collection not in collections:
            parser.error("Choose a collection from " + ", ".join(collections))
        selected = [args.collection] if args.collection else collections
        captions = saved_captions(collections, selected, args.retire)
        if args.retire:
            args.pdf_only = True  # Allow a replacement deck in the same offline update.
        files = None
        if args.recordings:
            talks = (talk for name in selected for talk in collections[name])
            files = recording_files(args.recordings, talks)
        # Validate all collections before writing either side of a move.
        updates = {}
        if not args.collection:
            for name in slide_notes():
                if not (SRC / "pdf" / name).is_file():
                    raise ValueError(f"Missing PDF for slide-notes.txt entry {name}")
            updates[DATA / "code-links.json"] = (json.dumps(code_links(), ensure_ascii=False, indent=2) + "\n").encode()
        for name in selected:
            print(collection_label(name))
            changed, failures = build(name, collections[name], captions[name], links, args, files)
            updates.update(changed)
            errors.extend(failures)
        for path, data in updates.items():
            store(path, data, args.check, errors)
    except (OSError, ValueError, KeyError, subprocess.CalledProcessError) as exc:
        sys.exit(f"Cannot update search: {exc}")
    if errors:
        sys.exit("\n".join(errors))


if __name__ == "__main__":
    main()
