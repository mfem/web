# Maintaining MFEM search

For a new talk, follow the [update checklist](../README.md#updating-seminar-search).
All commands here run from the repository root. Only the generated JSON goes in
[the site data directory](../src/data/). The website needs no search server.

## Search categories

**All MFEM** searches the three groups below. The existing `source=docs`,
`source=publications` and `source=talks` links select just one group.

- **Website** uses the MkDocs index for pages and sections, including examples,
  miniapps, tutorials, news and event information.
- **Publications** reads the rendered [Selected Publications](../src/publications.md)
  list once per visit. Keep one numbered item per paper under a year heading.
  Put the authors first, link the title, then give the venue, year and optional
  arXiv link. A search matches terms within one citation. Linked PDFs are not
  downloaded. Editing the Markdown is enough to update this category.
- **Presentations** searches talk descriptions, slides and recording transcripts.
  The commands below maintain these and the example and miniapp source links.

The buttons on Seminar, Videos and each workshop page open Search with the
corresponding filter selected. Choose **All MFEM** to broaden the same query.
Old links such as `seminar/?q=multigrid&sort=oldest` still work.

Each group starts in **Relevance** order. **A–Z** sorts website titles
numerically within a series, so Example 2 comes before Example 10. **Newest**
and **Oldest** use the publication year or presentation date. Papers from the
same year stay in relevance order. Shared links keep each choice independently
with `website-sort=az`, `publication-sort=recent|oldest` and `sort=recent|oldest`.

**Partial match** finds unquoted text inside words and class names. For example,
`linear` matches `BilinearForm`. A shared link keeps this option as `partial=1`.
Quoted words, phrases and automatically added synonyms keep their usual matching
rules. **Highlight matches** changes the display without repeating a search.

## Update one part of the index

Use `python3 tools/build-search.py` with the options below.
The earlier `build-seminar-{indexes,slides,transcripts}.py` commands still work.

| Task | Option |
| --- | --- |
| Refresh only titles, speakers, abstracts and links | `--metadata-only` |
| Work on one collection | `--collection seminar`, `--collection workshop26` or `--collection other` |
| Refresh slides offline with Poppler’s `pdftotext` and `pdfinfo` | `--pdf-only` |
| Update English captions with `yt-dlp` | `--youtube-only` |
| Reprocess previously indexed sources | `--force` |
| Check the generated data offline without writing it | `--check` |

The updater uses both the seminar playlist and the recording links in the pages.
If a download fails it keeps the previous text and reports the problem in
`.cache/seminar/`. A talk with no captions is still searchable by speaker, date,
title and abstract. A single untimed transcript links to the recording.

## Fill a gap in the captions

1. Put a local recording in its own folder outside the repository. Name it after
   the YouTube ID, e.g. `WJ5dAhOR6Gg.mp4`. If a clip begins 30 seconds into the
   linked recording, call it `WJ5dAhOR6Gg+30.m4a`. An external player uses the
   page filename without its extension, e.g. `202503201053-Kolev.mp4` for BIRS.
2. Use FFmpeg, whisper.cpp’s `whisper-cli` and a local speech model.

   ```sh
   python3 tools/build-search.py --recordings /path/to/recordings \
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
   python3 tools/build-search.py --recordings /path/to/corrected --force
   python3 tools/build-search.py --check
   ```

   Existing timings are kept unless you specify `--force`. A supplied WebVTT
   file needs no audio tools or model. Keep your edited copy outside the cache.

## Make an image-only deck searchable

If extraction gives blank pages or only slide numbers, put reviewed text in
`tools/slide-text/<collection>/<PDF name without .pdf>.txt`. Start with the PDF’s
SHA-256 checksum and add one line per physical page, including blank pages.
See [Sevilla](slide-text/seminar/sevilla.txt) and
[Fadness](slide-text/workshop25/13_Fadness_Darcy_Problem.txt). Run the builder
with `--pdf-only`. Results label these snippets as page notes. Check the notes
again if the PDF changes.

## Where to make changes

| Task | Files |
| --- | --- |
| Read seminar, workshop or video entries and example source links | [search_catalog.py](search_catalog.py) |
| Extract PDF pages, captions and speech | [search_media.py](search_media.py) |
| Generate or validate the JSON | [search_index.py](search_index.py) |
| Add an MFEM acronym or a direct link to a tutorial or example | [mfem-topics.js](../src/js/mfem-topics.js) |
| Change how queries match words and phrases | [seminar-query.js](../src/js/seminar-query.js) |
| Change ranking, caption grouping or data loading | [presentation-engine.js](../src/js/presentation-engine.js) |
| Handle search queries or render presentation cards | [seminar-search.js](../src/js/seminar-search.js) and [presentation-results.js](../src/js/presentation-results.js) |
| Change search controls or the shared Website and Publications card | [search.html](../template/search.html) |
| Style the controls and all three groups of cards | [base.css](../template/css/base.css) |
| Change how citations are read, matched or displayed | [publications.js](../src/js/publications.js) |
| Change website scopes or matching | [documentation-query.js](../src/js/documentation-query.js) and the [MkDocs adapters](../template/search/) |

The small `presentations.json` directory lists collections. Each catalog gives
the versions of its slide and transcript files. PDF pages stay in physical
order. When Poppler emits LaTeXiT metadata, the builder extracts the formula as
plain TeX. In `cueDeltas` each pair holds seconds since the previous cue and
normalized text. The first time is relative to the beginning of the recording.
Section markers store the entry index where a heading changes.

The browser reports results as each file arrives. A worker keeps the controls
responsive. The same engine runs on the page when workers are unavailable.
Choosing a single workshop loads only that year. **Recordings** skips slides.
Website and publication searches skip all presentation downloads. Example and
miniapp source links come from the Markdown and load only for relevant results.

## Test a change

```sh
python3 tools/build-search.py --check
python3 -m unittest discover -s tests
node --test tests/*.mjs
```

The check covers page links, thumbnails, PDF checksums, cue order and generated
files. Use the [local preview](../README.md) for the following checks.

- Open `search/?q=multigrid`. Check that the counts and first cards line up
  across all three columns on desktop and the groups stack on a phone.
  Expand a slide match and toggle **Highlight matches** off and on. All three
  groups should update without collapsing the expanded result.
- On the same page, sort Website by **A–Z** and Publications by **Oldest**.
  The presentation should stay expanded. Use Back to undo just the last sort,
  then choose **Relevance** to recover the original website order.
- Click **Show more** in each column until the number of cards matches the
  count. Each button should disappear after its last batch. A search with no
  matches should have no **Show more** buttons.
- Try `search/?q=multigri&partial=1`, toggle **Partial match** and use Back.
  Matches for `multigrid` should return with the checkbox selected.
- Under **All MFEM**, type `GPU AND`. The results and suggested links should
  match `GPU` until you add a second term, such as `assembly`.
- Select **Publications** and try `Kolev AND multigrid`. Each result should show
  both terms in the same citation. Follow a paper title and an arXiv link.
- Search the seminars for `multigrid`. In the Kronbichler result, click **Video**
  and expand **Show more**. Check that all six timestamps appear. Click **Slides**
  to see the slide matches and **Abstract** to see the matching passage.
- Search the seminars for `"Chebyshev smoother"`. Open Fischer’s slide 60 and
  Kronbichler’s recording at 35:38. Phrases can span adjacent captions.
- On Workshop 2021, click **Search this workshop** and search for
  `HypreParMatrixFromBlocks`. The result links to slide 13 and the 12:20 mark
  in the phase change talk.
- Open `seminar/?q=multigrid&sort=oldest#search`. Search should show seminars
  with the oldest match first. Check that Back skips the redirect.
- Try `"\nabla \times"` for a TeX formula and `"partial assembly" (gpu OR cuda) -mesh`
  for a Boolean expression. Adjacent terms mean AND in presentation searches.
  You can also use `&`, `|` and `NOT`.
- Search for `llvm` and sort by date. Talks without recordings should sort by
  seminar date too. Copy the URL to check the query and sort order.
- Try `search/?q=multigrid&source=workshops` and `search/?q=AMG&source=examples`.
  Website search uses Lunr for ordinary queries and the shared parser for
  partial matches, phrases and Boolean expressions. Only a whole unquoted
  topic expands to related terms. Direct matches rank first. Quoting a word
  searches for that spelling, e.g. `"PA"` matches `AssemblyLevel::PA` but skips
  `parallel`.
