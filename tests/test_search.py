"""Offline tests for the search data builders, using only the standard library."""

import base64
import contextlib
import copy
import hashlib
import io
import json
import plistlib
import subprocess
import sys
import tempfile
import unittest
import zlib
from pathlib import Path
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "tools"))
import search_catalog as catalog
import build_search as index
import search_media as media
import search_publications as publications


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
        for name in catalog.workshop_pages():
            pdfs = [talk["pdf"] for talk in collections[name] if talk.get("pdf")]
            self.assertEqual(len(pdfs), len(set(pdfs)))
            self.assertEqual(set(pdfs), {p.name for p in (catalog.SRC / "pdf" / name).glob("*.pdf")})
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
        sources = catalog.code_links()
        self.assertIn("examples/ex1p.cpp", sources["Example 1: Poisson Problem"])
        self.assertIn("miniapps/shifted/diffusion.cpp", sources["Shifted Diffusion Miniapp"])
        self.assertIn("miniapps/nurbs/nurbs_ex3.cpp", sources["NURBS Example 3: Definite Maxwell Problem"])
        with tempfile.TemporaryDirectory() as folder, patch.object(catalog, "SRC", Path(folder)):
            (Path(folder) / "examples.md").write_text(
                "##Example\n[file.cpp](https://github.com/mfem/mfem/blob/master/examples/other.cpp)\n")
            with self.assertRaisesRegex(ValueError, "file.cpp links to"):
                catalog.code_links()

    def test_missing_workshop_in_the_search_menu_is_reported(self):
        with patch.object(catalog, "workshop_pages", return_value={"workshop99": "workshop"}):
            with self.assertRaisesRegex(ValueError, "template/search.html"):
                catalog.catalog()

    def test_workshop_archive_follows_the_year_in_the_page(self):
        with tempfile.TemporaryDirectory() as directory, patch.object(catalog, "SRC", Path(directory)):
            current = catalog.SRC / "workshop.md"
            current.write_text('<a href="../search/">Search</a>')
            with self.assertRaisesRegex(ValueError, "workshop.md"):
                catalog.workshop_pages()
            current.write_text('[Search](search.md?source=workshop27)')
            self.assertEqual(catalog.workshop_pages(), {"workshop27": "workshop"})
            archive = current.with_name("workshop27.md")
            archive.write_text(current.read_text())
            with self.assertRaisesRegex(ValueError, "Two workshop pages"):
                catalog.workshop_pages()
            current.write_text('[Search](search.md?source=workshop28)')
            self.assertEqual(catalog.workshop_pages(), {"workshop27": "workshop27", "workshop28": "workshop"})
            archive.write_text('[Search](search.md?source=workshop28)')
            with self.assertRaisesRegex(ValueError, "workshop27.md"):
                catalog.workshop_pages()

    def test_thumbnail_and_link_must_agree(self):
        youtube = '<a class="youtube" href="https://www.youtube.com/watch?v=abcdefghijk">'
        self.assertEqual(catalog.video_links(youtube + "\n[Related](https://youtu.be/abcdefghijk)"), {"abcdefghijk": 1})
        thumbnail = '<img src="https://img.youtube.com/vi/12345678901/preview.jpg">'
        with self.assertRaisesRegex(ValueError, "videos.md:1"):
            catalog.video_links(youtube + thumbnail)
        with self.assertRaisesRegex(ValueError, "videos.md:1"):
            catalog.video_links(youtube + thumbnail.replace("img.youtube", "i3.ytimg"))
        with self.assertRaisesRegex(ValueError, "missing thumbnail"):
            catalog.video_links(youtube + '<img src="../img/videos/no-such-file.png">')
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

    def test_malformed_cues_cannot_silently_replace_a_complete_transcript(self):
        start = "WEBVTT\r\n\r\nNOTE comment\r\n\r\n00:01.000 --> 00:03.000\r\nOne\r\n\r\n"
        self.assertEqual(media.parse_vtt(start), [[1, "One"]])
        for timing in ["00:04.000 -> 00:07.000", "00:04.000 --> 00:03.000", "00:04.000 --> 00:77.000"]:
            with self.assertRaisesRegex(ValueError, "WebVTT"):
                media.parse_vtt(start + timing + "\nTwo")
        with self.assertRaisesRegex(ValueError, "WebVTT"):
            media.parse_vtt(start.rstrip() + "\n00:04.000 --> 00:07.000\nTwo")

    def test_normalize_caption_text_before_storing_it(self):
        self.assertEqual(media.deduplicate([[8, "ＧＰＵ   mesh"], [8, "GPU mesh refinement…"]]),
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
            media.fetch_captions("yt-dlp", "video")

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

    def test_whisper_keeps_a_reviewable_draft_with_the_clip_offset(self):
        with tempfile.TemporaryDirectory() as folder, contextlib.redirect_stdout(io.StringIO()) as output:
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
            with patch.object(media.shutil, "which", side_effect=["ffmpeg", None]):
                with self.assertRaisesRegex(ValueError, "Missing whisper-cli"):
                    media.local_captions(recording, talk, model, True)
            with patch.object(media, "DRAFTS", directory), patch.object(media.subprocess, "run", run), \
                    patch.object(media.shutil, "which", return_value=True):
                result = media.local_captions(recording, talk, model, True, "Whitney")
            self.assertEqual(result["cues"], [[35, "Whitney forms"]])
            self.assertIn("zero-duration cues at 00:05.000", output.getvalue())
            saved = recording.with_suffix(".vtt")
            self.assertTrue(saved.read_text().startswith(media.WHISPER_HEADER))
            corrected = saved.read_text().replace("Whitney forms", "Whitney 1-forms")
            saved.write_text(corrected.replace("--> 00:05", "--> 00:08"))
            self.assertEqual(media.local_captions(saved, talk, None, False),
                             dict(cues=[[35, "Whitney 1-forms"]], source="Whisper"))

    def test_form_feeds_inside_a_page_keep_slide_numbering(self):
        with patch.object(media, "run_pdf_tool", side_effect=[
                "Pages: 2\n", "First\fpage\fSecond\f", "First\fpage\f", "Second\f"]):
            self.assertEqual(media.pdf_pages("talk.pdf"), ["First page", "Second"])

    def test_latexit_preserves_visible_words_and_restores_only_the_equation(self):
        source = "\\newcommand{\\foo}{macro}\n\\nabla u % author notes\n= f"
        data = plistlib.dumps(dict(source=source, preamble="hidden"), fmt=plistlib.FMT_BINARY)
        payload = base64.b64encode(len(data).to_bytes(4, "big") + zlib.compress(data)).decode()
        field = 'sha1_base64="abc">' + payload + '</latexit>'
        self.assertEqual(media.page_text("Title " + field + " <latexit end"), "Title end \\nabla u = f")
        self.assertEqual(media.page_text("A <latexit " + field.replace(payload, "abc") + " B"), "A B")
        self.assertEqual(media.page_text("The gradient of u"), "The gradient of u")

    def test_page_notes_are_bound_to_the_right_pdf_and_page_count(self):
        pdf = catalog.SRC / "pdf/workshop25/13_Fadness_Darcy_Problem.pdf"
        notes = media.reviewed_pages(pdf, hashlib.sha256(pdf.read_bytes()).hexdigest())
        self.assertEqual(len(notes), 11)
        self.assertIn("Schur complement", notes[10])
        with self.assertRaisesRegex(ValueError, "Review"):
            media.reviewed_pages(pdf, "different version")
        with patch.object(media, "run_pdf_tool", return_value="Pages: 11"):
            with self.assertRaisesRegex(ValueError, "11 lines"):
                media.pdf_pages(pdf, notes[:-1])

    def test_only_headings_and_spoken_transitions_change_the_section(self):
        slides = ["Outline 1. Problem 2. Conclusion", "Methods", "Approach", "An abstract representation",
                  "04. Numerical results", "References"]
        self.assertEqual(index.sections(slides, index.HEADING),
                         [[1, "Methods"], [4, "Results"], [5, "References"]])
        speech = ["thanks for the introduction", "a reference element", "let's look at some results",
                  "how this method works", "so in conclusion, ..."]
        self.assertEqual(index.sections(speech, index.TRANSITION), [[2, "Results"], [4, "Conclusion"]])
        speech = ["work on multigrid methods", "the next topic", "preliminary results", "thanks"]
        self.assertEqual(index.sections(speech, index.TRANSITION),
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
        self.assertEqual(publications.sources(page, extra), {
            self.arxiv: self.pdf,
            "https://doi.org/10.123/abc": "https://example.org/second.pdf",
            "https://www.osti.gov/biblio/1458627": "https://www.osti.gov/servlets/purl/1458627",
            "https://example.org/paper.pdf#page=3": "https://example.org/paper.pdf",
        })
        with self.assertRaisesRegex(ValueError, "duplicate"):
            publications.sources(page, extra * 2)
        with self.assertRaisesRegex(ValueError, "Unused"):
            publications.sources("", extra)

    def test_pin_arxiv_version_and_reject_a_different_article(self):
        with patch.object(publications, "pdf_pages", return_value=["arXiv:2210.12253v3", "", "AMG"]):
            record = publications.index_pdf(self.pdf, None)
            self.assertEqual(record["pdf"], self.pdf + "v3")
            self.assertEqual(record["pages"][1:], ["", "AMG"])
            for target in [self.pdf + "v1", "https://arxiv.org/pdf/2402.15940"]:
                with self.assertRaisesRegex(ValueError, "version"):
                    publications.index_pdf(target, None)

    def test_only_the_article_is_indexed_in_a_magazine(self):
        with patch.object(publications, "pdf_pages", return_value=[f"Page {i}" for i in range(1, 29)]):
            pages = publications.index_pdf(publications.ISSUE, None)["pages"]
            self.assertEqual(pages, [""] * 6 + [f"Page {i}" for i in range(7, 14)])

    def test_page_terms_keep_technical_phrases_and_code(self):
        text = ("We use H(curl) and sum factorization with two degrees of freedom. "
                "LORSolver < HypreBoomerAMG > solver (a , ess_dofs ) ;")
        terms = publications.page_terms(text).splitlines()
        self.assertEqual(terms, sorted(set(terms)))
        for term in ["H(curl)", "sum factorization", "degrees of freedom", "LORSolver<HypreBoomerAMG> solver(a, ess_dofs);"]:
            self.assertTrue(any(term in t for t in terms), term)
        self.assertNotIn(text, terms)

    def test_check_and_refresh_are_offline_until_new_papers_are_requested(self):
        source = self.arxiv
        item = dict(source=source, pdf=self.pdf + "v1", pages=["AMG"])
        with patch.object(publications, "sources", return_value={source: self.pdf}), \
                patch.object(publications, "fetch", side_effect=ValueError("not a PDF")) as fetch, \
                contextlib.redirect_stdout(io.StringIO()):
            for check in [False, True]:
                self.assertEqual(publications.update({source: item}, check), ([item], []))
            self.assertIn("Missing PDF", publications.update({}, check=True)[1][0])
            fetch.assert_not_called()
            records, errors = publications.update({source: item}, force=True)
            self.assertEqual(records, [item])
            self.assertIn("not a PDF", errors[0])
            fetch.assert_called_once_with(self.pdf)
            fetch.side_effect = None
            fetch.return_value = dict(pdf=item["pdf"], pages=item["pages"])
            stale = dict(item, pdf="https://example.com/previous.pdf")
            self.assertEqual(publications.update({source: stale}), ([item], []))

    def test_failed_source_change_preserves_the_complete_publication_index(self):
        with tempfile.TemporaryDirectory() as folder, patch.object(index, "DATA", Path(folder)), \
                patch.object(publications, "update", return_value=([], ["download failed"])):
            path = index.DATA / "publication-pages.json"
            saved = index.encode([dict(source=self.arxiv, pdf=self.pdf + "v1", pages=["AMG"])])
            index.write(path, saved)
            with self.assertRaisesRegex(SystemExit, "download failed"):
                index.main(["--publications"])
            self.assertEqual(path.read_bytes(), saved)


class IndexTests(unittest.TestCase):
    def test_new_playlist_entries_survive_an_immediate_offline_check(self):
        playlist = {"zzzzzzzzzzz": "Z", "aaaaaaaaaaa": "A"}
        with tempfile.TemporaryDirectory() as folder, patch.object(index, "SRC", Path(folder)), \
                patch.object(index, "DATA", Path(folder)), patch.object(index, "REPORT", Path(folder) / "report.json"), \
                patch.object(index, "catalog", side_effect=lambda: {"seminar": []}), \
                patch.object(index.shutil, "which", return_value="yt-dlp"), \
                patch.object(index, "read_playlist", return_value=playlist), \
                patch.object(index, "fetch_captions", return_value=dict(cues=[[3, "Start"]])), \
                contextlib.redirect_stdout(io.StringIO()):
            (index.SRC / "seminar.md").write_text("https://www.youtube.com/playlist?list=PL123")
            (index.SRC / "videos.md").write_text("")
            index.main(["--collection", "seminar", "--youtube-only"])
            index.main(["--collection", "seminar", "--check"])

    def test_recording_moves_with_its_transcript_and_retires_unused_indexes(self):
        talk = dict(title="Talk", video="abcdefghijk")
        row = dict(talk, cues=[[12, "A talk"], [51, "Second cue"]], source="Whisper")
        with tempfile.TemporaryDirectory() as folder, patch.object(index, "DATA", Path(folder)), \
                patch.object(index, "catalog", return_value={"workshop_fixture": [talk], "other": []}), \
                patch.object(index, "video_links", return_value={talk["video"]: 1}), \
                contextlib.redirect_stdout(io.StringIO()):
            old = index.DATA / "other-transcripts.json"
            new = index.DATA / "workshop_fixture-transcripts.json"
            index.write(old, index.encode([row]))
            slides = index.DATA / "workshop_fixture-slides.json"
            index.write(slides, index.encode([dict(pdf="removed.pdf", pages=["Text"])]))
            with self.assertRaisesRegex(SystemExit, "without --collection"):
                index.main(["--collection", "other", "--metadata-only"])
            self.assertTrue(old.exists())
            index.main(["--pdf-only"])
            self.assertFalse(old.exists())
            self.assertFalse(slides.exists())
            self.assertEqual(index.records(new, "video")[talk["video"]]["cues"], row["cues"])
            with patch.object(publications, "update", return_value=([], [])):
                index.write(index.DATA / "publication-pages.json", index.encode([]))
                index.main(["--check"])

    def test_only_seminar_playlist_entries_can_precede_their_listing(self):
        row = dict(video="recording", cues=[[12, "A talk"]])
        with tempfile.TemporaryDirectory() as directory, patch.object(index, "SRC", Path(directory)):
            def check(collection):
                return index.verify_captions(collection, [], {row["video"]: row}, {})
            self.assertTrue(check("seminar"))
            row["playlist"] = True
            self.assertEqual(check("seminar"), [])
            self.assertTrue(check("other"))

    def test_retiring_an_unlisted_recording_is_explicit_and_offline(self):
        talk = dict(title="Talk", video="-bcdefghijk")
        groups = {"other": [talk]}
        with tempfile.TemporaryDirectory() as folder, patch.object(index, "DATA", Path(folder)), \
                patch.object(index, "catalog", return_value=groups), contextlib.redirect_stdout(io.StringIO()):
            path = index.DATA / "other-transcripts.json"
            index.write(path, index.encode([dict(talk, cues=[[12, "Edited caption"]])]))
            option = "--retire=" + talk["video"]
            with self.assertRaisesRegex(SystemExit, "still listed"):
                index.main([option])
            groups["other"].clear()
            with self.assertRaisesRegex(SystemExit, option):
                index.main(["--metadata-only"])
            self.assertTrue(path.exists())
            index.main([option])
            self.assertFalse(path.exists())
            with self.assertRaisesRegex(SystemExit, "No saved transcript"):
                index.main([option])

    def test_local_recording_files_and_invalid_offsets(self):
        talk = dict(video="abcdefghijk", title="Example")
        with tempfile.TemporaryDirectory() as folder, contextlib.redirect_stderr(io.StringIO()):
            path = Path(folder) / "abcdefghijk.mp4"
            path.with_name("wrong-video.m4a").touch()
            with self.assertRaisesRegex(ValueError, "No matching recordings"):
                index.recording_files(path.parent, [talk])
            path.touch()
            self.assertEqual(index.recording_files(path.parent, [talk]), {"abcdefghijk": path})
            invalid = path.with_name("abcdefghijk+typo.vtt")
            invalid.touch()
            with self.assertRaisesRegex(ValueError, "optional"):
                index.recording_files(path.parent, [talk])
            invalid.rename(path.with_name("abcdefghijk+30.vtt"))
            with self.assertRaisesRegex(ValueError, "one file"):
                index.recording_files(path.parent, [talk])
            for offset in ["+", "+word", "+3.5", "+-30"]:
                with self.assertRaisesRegex(ValueError, "optional"):
                    media.local_captions(path.with_name("abcdefghijk" + offset + ".mp4"), talk, None, True)

    def test_external_recording_import_and_existing_timing_protection(self):
        with tempfile.TemporaryDirectory() as folder, patch.object(index, "DATA", Path(folder) / "data"):
            with contextlib.redirect_stdout(io.StringIO()):
                key = "202503201053-Kolev"
                clip = Path(folder) / (key + "+30.vtt")
                clip.write_text("WEBVTT\n\n00:07.000 --> 00:09.000\nExample speech\n")
                args = ["--collection", "other", "--recordings", folder]
                index.main(args)
                path = index.DATA / "other-transcripts.json"
                def cues():
                    return index.records(path, "video")[key]["cues"]
                self.assertEqual(cues(), [[37, "Example speech"]])
                clip.write_text("WEBVTT\n\n00:08.000 --> 00:09.000\nRevised speech\n")
                index.main(args)
                self.assertEqual(cues(), [[37, "Example speech"]])
                index.main([*args, "--force"])
                self.assertEqual(cues(), [[38, "Revised speech"]])
                index.main(["--collection", "other", "--check"])

    def test_refresh_keeps_speech_and_untimed_text_until_new_timings_arrive(self):
        video = "abcdefghijk"
        talks = [dict(video=video, title="Example")]
        saved = {video: dict(video=video, cues=[[15, "An example"]], source="Whisper",
                             transcript="Edited text")}
        original = copy.deepcopy(saved)
        with tempfile.TemporaryDirectory() as folder, patch.object(index, "REPORT", Path(folder) / "report.json"), \
                patch.object(index.shutil, "which", return_value="yt-dlp"), \
                patch.object(index, "fetch_captions") as download, contextlib.redirect_stderr(io.StringIO()):
            index.update_captions("other", talks, saved, False, {video})
            download.assert_not_called()
            download.side_effect = subprocess.CalledProcessError(1, ["yt-dlp"])
            self.assertTrue(index.update_captions("other", talks, saved, True, {video}))
            self.assertEqual(saved, original)
            download.side_effect = None
            download.return_value = dict(transcript="Revised text")
            self.assertFalse(index.update_captions("other", talks, saved, True, {video}))
            self.assertEqual(saved[video]["source"], "Whisper")
            self.assertEqual(saved[video]["cues"], original[video]["cues"])
            download.return_value = dict(cues=[[16, "Revised speech"], [22, "Second cue"]])
            self.assertFalse(index.update_captions("other", talks, saved, True, {video}))
            self.assertNotIn("source", saved[video])
            self.assertEqual(saved[video]["transcript"], "Revised text")
            self.assertEqual(saved[video]["cues"], download.return_value["cues"])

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
                return " ".join(index.sync_slides("seminar", talks, decks) +
                                index.verify_captions("seminar", talks, captions, {"v": 1}))

            self.assertIn("Missing PDF", errors())
            path.write_bytes(b"second")
            self.assertIn("stale", errors())
            self.assertIn("Out-of-order", errors())
            path.write_bytes(b"first")
            captions["v"]["cues"].reverse()
            self.assertEqual(errors(), "")


if __name__ == "__main__":
    unittest.main()
