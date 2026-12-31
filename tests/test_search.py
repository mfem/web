"""Offline tests for the presentation data builders, using only the standard library."""

import hashlib
import json
import sys
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "tools"))
import search_catalog as catalog
import search_index as index
import search_media as media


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
        first, next_talk = catalog.seminar_talks(page)
        self.assertEqual(first["title"], "A & B")
        self.assertEqual(first["date"], "2027-01-05")
        self.assertEqual(first["pdf"], "deck.pdf")
        self.assertEqual(first["video"], "abcdefghijk")
        self.assertEqual(first["abstract"], "An introduction to FEM.")
        self.assertEqual(next_talk["url"], "seminar/#joachim-schoberl-tu-wien_1")
        self.assertEqual(next_talk["title"], "")
        self.assertNotIn("video", next_talk)
        with self.assertRaisesRegex(ValueError, "speaker or date"):
            list(catalog.seminar_talks("#### New Speaker\n##### Missing date"))

    def test_all_workshop_media_and_other_recordings_are_reachable_once(self):
        page = (catalog.SRC / "videos.md").read_text(encoding="utf-8")
        collections = catalog.catalog()
        linked = [talk["video"] for talks in collections.values()
                  for talk in talks if talk.get("video")]
        self.assertEqual(len(linked), len(set(linked)))
        self.assertEqual(set(linked), set(catalog.video_links(page)))
        for name in catalog.WORKSHOPS:
            pdfs = [talk["pdf"] for talk in collections[name] if talk.get("pdf")]
            self.assertEqual(len(pdfs), len(set(pdfs)))
            self.assertEqual(set(pdfs), {p.name for p in (catalog.SRC / "pdf" / name).glob("*.pdf")})
        workshop = collections["workshop26"]
        lightning = next(t for t in workshop if t.get("video") == "4DY6cLtHp-U")
        self.assertNotIn("pdf", lightning)
        self.assertIn("Maxwell Paik", lightning["abstract"])
        poster = next(t for t in workshop if t.get("pdf") == "Poster_Yu.pdf")
        self.assertTrue(poster["poster"])
        self.assertEqual(poster["date"], "2026-09-24")
        self.assertTrue(any("birs.ca" in t.get("recording", "") for t in collections["other"]))

    def test_thumbnail_and_link_must_agree(self):
        youtube = '<a href="https://www.youtube.com/watch?v=abcdefghijk">'
        thumbnail = '<img src="https://img.youtube.com/vi/12345678901/preview.jpg">'
        with self.assertRaisesRegex(ValueError, "videos.md:1"):
            catalog.video_links(youtube + thumbnail)
        with self.assertRaisesRegex(ValueError, "repeats"):
            catalog.video_links(youtube + "\n" + youtube)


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
        self.assertEqual(media.parse_vtt(captions), [[2, "First line Second & third"], [3723, "Last"]])
        self.assertEqual(media.parse_vtt("WEBVTT\n"), [])

    def test_recording_clips_keep_the_youtube_time_and_need_no_download(self):
        with tempfile.TemporaryDirectory() as directory:
            clip = Path(directory) / "abcdefghijk+30.vtt"
            clip.write_text("WEBVTT\n\n00:03.000 --> 00:07.000\nFinite elements\n")
            talk = dict(video="abcdefghijk", title="An example")
            self.assertEqual(media.local_captions(clip, talk, None, False),
                             dict(cues=[[33, "Finite elements"]], source="WebVTT"))
            with patch.object(media, "transcribe", return_value=[[7, "An introduction"]]):
                result = media.local_captions(clip.with_suffix(".mp4"), talk, None, True)
                self.assertEqual(result, dict(cues=[[37, "An introduction"]], source="Whisper"))

    def test_form_feeds_inside_a_page_keep_slide_numbering(self):
        with patch.object(media, "run_pdf_tool", side_effect=[
                "Pages: 2\n", "First\fpage\fSecond\f", "First\fpage\f", "Second\f"]):
            self.assertEqual(media.slide_pages("talk.pdf"), ["First page", "Second"])

    def test_page_notes_are_bound_to_the_right_pdf_and_page_count(self):
        pdf = catalog.SRC / "pdf/workshop25/13_Fadness_Darcy_Problem.pdf"
        notes = media.reviewed_pages(pdf, hashlib.sha256(pdf.read_bytes()).hexdigest())
        self.assertEqual(len(notes), 11)
        self.assertIn("Schur complement", notes[10])
        with self.assertRaisesRegex(ValueError, "Review"):
            media.reviewed_pages(pdf, "different version")
        with patch.object(media, "run_pdf_tool", return_value="Pages: 11"):
            with self.assertRaisesRegex(ValueError, "11 lines"):
                media.slide_pages(pdf, notes[:-1])

    def test_only_store_section_changes(self):
        self.assertEqual(index.sections(["intro", "Methods", "Approach", "results"], 300),
                         [[1, "Methods"], [3, "Results"]])


class IndexTests(unittest.TestCase):
    def test_timing_round_trip_preserves_repeated_seconds_and_long_offsets(self):
        row = dict(video="one", cues=[[8, "a"], [8, "b"], [3601, "c"]])
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / "captions.json"
            index.write(path, index.encode([row]))
            self.assertEqual(index.records(path, "video")["one"], row)
            self.assertEqual(json.loads(path.read_bytes())[0]["cueDeltas"][1], [0, "b"])

    def test_duplicate_records_and_repeatable_writes(self):
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / "captions.json"
            content = index.encode([dict(video="one"), dict(video="two")])
            index.write(path, content)
            changed = path.stat().st_mtime_ns
            index.write(path, content)
            self.assertEqual(path.stat().st_mtime_ns, changed)
            self.assertEqual(len(index.records(path, "video")), 2)
            path.write_text(json.dumps([dict(video="one")] * 2))
            with self.assertRaisesRegex(ValueError, "Duplicate video"):
                index.records(path, "video")

    def test_check_detects_stale_or_missing_pdf_and_bad_cues(self):
        with tempfile.TemporaryDirectory() as directory, patch.object(index, "SRC", Path(directory)):
            path = Path(directory) / "pdf/seminar/a.pdf"
            path.parent.mkdir(parents=True)
            talks = [dict(pdf="a.pdf", video="v")]
            decks = {"a.pdf": dict(sha256=hashlib.sha256(b"first").hexdigest(), pages=["page"])}
            captions = {"v": dict(cues=[[4, "b"], [2, "a"]])}

            def errors():
                return " ".join(index.verify("seminar", talks, decks, captions, {"v": 1}))

            self.assertIn("Missing PDF", errors())
            path.write_bytes(b"second")
            self.assertIn("stale", errors())
            self.assertIn("Out-of-order", errors())
            path.write_bytes(b"first")
            captions["v"]["cues"].reverse()
            self.assertEqual(errors(), "")


if __name__ == "__main__":
    unittest.main()
