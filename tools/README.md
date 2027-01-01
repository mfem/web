# Maintaining MFEM search

MkDocs publishes a static site. Use the [update checklist](../README.md#updating-seminar-search)
when the content changes. A normal site build needs no downloads or search tools.

## How it works

[Search](../template/search.html) has one form and three independent result lists.
[mfem-main.js](../template/search/mfem-main.js) reads the query and URL, then asks
only the selected sources for results. Start with the relevant row when reviewing a change.

| Source | What the browser searches | Code |
| --- | --- | --- |
| Website | MkDocs pages and headings. Example and miniapp hits also load the existing C++ links. | [website.js](../template/search/website.js), [MkDocs worker](../template/search/mfem-worker.js) |
| Publications | Each entry in [Selected Publications](../src/publications.md), then matching pages from available PDFs. | [publications.js](../template/search/publications.js) |
| Presentations | Seminar, workshop and video descriptions, then slide pages and timed captions. | [presentations.js](../template/search/presentations.js) |

[query.js](../template/search/query.js) handles phrases, Boolean expressions and partial
matches. Website searches use Lunr for ordinary terms and field queries.
[mfem-topics.js](../template/search/mfem-topics.js) lists suggested links and aliases
for whole, unquoted topics. [results.js](../template/search/results.js) handles sorting,
pagination and links to pages or timestamps. Styling lives in [base.css](../template/css/base.css).

## Updating search data

Run `python3 tools/build_search.py` from the repository root. Commit changes in
[src/data/](../src/data/) with the corresponding pages. The [builder](build_search.py)
reuses existing transcripts and unchanged PDFs. Use `--force` to reprocess them.

| Option | Purpose |
| --- | --- |
| `--check` | Verify links, thumbnails, checksums, cue order and generated files offline. |
| `--metadata-only` | Refresh descriptions and source links from Markdown offline. |
| `--retire=VIDEO_ID` | Remove a saved transcript after removing or replacing its recording on the site. |
| `--collection workshop26` | Limit a presentation update to a year, `seminar` or `other`. |
| `--pdf-only` | Extract slides offline with Poppler’s `pdftotext` and `pdfinfo`. |
| `--youtube-only` | Fetch English captions with `yt-dlp`. |
| `--recordings DIR` | Import local media or corrected captions. |
| `--publications` | Index new or changed publication PDF links with curl and Poppler. |

Before a full PDF rebuild, check that `pdftotext -v` and `pdfinfo -v` report
Poppler. Xpdf installs commands with the same names but extracts different text.

[search_catalog.py](search_catalog.py) reads agenda, seminar, recording and source links.
When a video moves between collections, use `--metadata-only` without `--collection`
to move its captions too. [search_media.py](search_media.py) extracts slide text,
LaTeXiT formulas and captions. The updater checks the seminar playlist as well as
the page links. Failed downloads keep the previous captions and leave a report in
`.cache/seminar/`. A recording without captions is searchable by description.

Each collection has a small catalog with versions of the larger slide and transcript
files. Separate downloads let the browser show descriptions first, load only the chosen
workshop and skip slides for **Recordings**. The browser fetches `code-links.json` only
for relevant results and `publication-pages.json` only with PDF search enabled.
Pages stay in physical order. Each `cueDeltas` pair gives elapsed seconds since the
previous caption and its text. The first time starts at zero. Section markers give
the index where the label changes.

## Indexing papers

Keep each citation on one numbered line under its year, with authors, linked
title, venue, year and an optional preprint. All citations are searchable directly.
[search_publications.py](search_publications.py) recognizes arXiv, OSTI and PDF links.
For a separate public manuscript, check its title, authors and version, then add
the citation and PDF URLs to [publication-pdfs.txt](publication-pdfs.txt).

```sh
python3 tools/build_search.py --publications
python3 tools/build_search.py --check
```

To download a newer version, remove its local copy from `.cache/publications/`
and rerun with `--publications --force`. Commit only the updated links and index.
If a download fails, the builder leaves the last complete index in place.
The next run reuses successful downloads from the cache.

The index stores distinct short expressions per page in alphabetical order.
Quoted text must fit within an expression. Boolean terms must match the same
citation or PDF page. Direct matches come before related terms, with citation
matches first in each group. A paper appears once. The browser opens the PDF
only when a visitor follows a page link.
Page numbers refer to the indexed version and may differ from print.

## Fill a gap in the captions

1. Put a local recording in its own folder outside the repository. Name it after
   the YouTube ID, e.g. `WJ5dAhOR6Gg.mp4`. If a clip begins 30 seconds into the
   linked recording, call it `WJ5dAhOR6Gg+30.m4a`. An external player uses the
   page filename without its extension, e.g. `202503201053-Kolev.mp4` for BIRS.
2. Use FFmpeg, whisper.cpp’s `whisper-cli` and a local speech model.

   ```sh
   python3 tools/build_search.py --recordings /path/to/recordings \
       --model /path/to/ggml-large-v3-turbo.bin
   ```

   Add `--no-gpu` for CPU-only transcription. With a recent whisper.cpp, use
   `--vocabulary "MFEM, CutFEM, Nitsche, Dirichlet"` to supply technical terms
   throughout a talk. Media and models stay on your machine.
3. Review the WebVTT draft in `.cache/seminar/whisper/`. Check names and technical
   terms against the slides. Listen around any zero-duration cues flagged by
   the builder. Whisper can put a whole passage at the same time. Check links
   near the beginning, middle and end, especially after video edits. External
   players show a time to seek to manually.
4. To apply corrections, save the edited `.vtt` in a separate folder, keeping
   any `+seconds` in its name. Leave the `WEBVTT` header intact to preserve the
   automatic transcript label. Import it with

   ```sh
   python3 tools/build_search.py --recordings /path/to/corrected --force
   python3 tools/build_search.py --check
   ```

   Existing timings are kept unless you specify `--force`. A supplied WebVTT
   file needs no audio tools or model. Keep your edited copy outside the cache.

## Make an image-only deck searchable

If extraction gives blank pages or only slide numbers, add a section to
[slide-notes.txt](slide-notes.txt). Separate decks with `---` on a line by itself.
Give the path relative to `src/pdf/`, the PDF’s SHA-256 checksum on the next line,
then one line per physical page, including blank pages. Run the builder with
`--pdf-only`. Results label these snippets as page notes. Check the notes again
if the PDF changes.

## Test a change

Use Python 3.9 or newer and Node 22.7 or newer. These checks use the standard
libraries and committed data.

```sh
python3 tools/build_search.py --check
python3 tools/test_search.py
node --test tools/test_search.mjs
```

In a [local preview](../README.md), check these paths on desktop and mobile.

- Search for `multigrid`. Expand a presentation, toggle **Highlight matches**,
  sort another column, then go Back. The presentation should stay open.
  Check that each **Show more** button disappears after its last batch.
- In Publications, `HypreBoomerAMG` should link to page 20 in the GPU preconditioning
  paper. Try `"sum factorization"` for multiple pages. Turn off **Search inside PDFs**
  and try `Kolev AND multigrid` for citation matches alone.
- In seminars, `"Chebyshev smoother"` should find Fischer’s slide 60 and
  Kronbichler’s recording at 35:38. On Workshop 2021, `HypreParMatrixFromBlocks`
  should find slide 13 and 12:20 in the phase change talk.
- Open `seminar/?q=multigrid&sort=oldest#search`. It should redirect to Search
  with the seminar filter and the oldest match first.
