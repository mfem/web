# mfem / web

This repo contains the MFEM website [MkDocs](https://www.mkdocs.org/) sources.

To make changes to the website, clone this repo and use one of the two supported setups from its root directory.

- **Python 3.11 or later with MkDocs 1.6.1** uses `Markdown>=3.11.4,<4`, `Jinja2>=3.1.6,<4`, `PyYAML`, and `mkdocs-exclude-search`.
- **Python 3.9 with MkDocs 1.0.4** uses `Markdown==3.0`, `Jinja2<3.1.0`, `PyYAML`, and `mkdocs-exclude-search`. It also needs `setuptools<82` for `pkg_resources`.

We recommend using a virtual environment for either setup. Some Python installations, including Homebrew's, require one by default when installing packages with `pip`.

Create the environment with Python 3.11 or later. For the legacy setup, use `python3.9` instead of `python3`. If your Python executable has a different name, use its path instead.

```sh
python3 -m venv mfem-web-venv
```

The following commands use the environment's Python directly. On Windows, use `.\mfem-web-venv\Scripts\python.exe` in place of `mfem-web-venv/bin/python`.

Install the requirements with

```sh
mfem-web-venv/bin/python -m pip install -r requirements.txt
```

Preview the site with

```sh
mfem-web-venv/bin/python -m mkdocs serve
```

If your existing Python 3.9 environment has Jinja2 3.1.x, use `python3.9 old-mkdocs.py serve` to preview the site in that environment.

- Edit or add `.md` files under `src/`. Update `nav` in `mkdocs.yml` when changing the menu.
- Open the local preview at `http://127.0.0.1:8000/`. To use a different port, append `--dev-addr 127.0.0.1:4000` to the preview command.
  When editing files under `template/` with MkDocs 1.6.1, append `--watch-theme` to the preview command. MkDocs 1.0.4 watches these files automatically.
- To check the build, replace `serve` with `build --strict`. To publish, replace it with `gh-deploy`.
  If MkDocs 1.0.4 reports a previous deployment with 1.6.1, append `--ignore-version` to the `gh-deploy` command.

#### Updating seminar search

Search reads the talk descriptions from Markdown. Add new recordings to [Videos](src/videos.md) as well as the agenda or seminar page.

- For a [seminar](src/seminar.md), add the speaker, title, date, abstract and links. A future talk can start with just a speaker and date. Put slides in `src/pdf/seminar/`.
- For a [workshop](src/workshop.md), link slides and recordings in the agenda. Link a shared recording once for the session. The date heading determines the PDF folder, e.g. `src/pdf/workshop26/` for 2026. When archiving a workshop, keep the year in its filename and add the new year to [Search](template/search.html).

From the repository root, run

```sh
python3 tools/build_search.py
python3 tools/build_search.py --check
```

Commit the updated `src/data/search.zip` with the pages. The builder reuses unchanged slides and saved transcripts. For a text-only change, run the first command with `--metadata-only` to work offline. New PDFs need Poppler. Downloading YouTube captions needs `yt-dlp`.

See [Maintaining search](#maintaining-search) for missing captions, scanned slides and tests.

#### Updating publication search

Add a citation to [Selected Publications](src/publications.md). Search reads the list directly.
To include a linked PDF, run `python3 tools/build_search.py --publications` and commit
`src/data/search.zip`. See [indexing papers](#indexing-papers) for alternate sources and checks.

#### Breadcrumbs:

- Each article collection has a tag and a base page under `src/`.
  * `tag-howto:` for `howto/howto-index.md`
  * `tag-gettingstarted:` for `getting-started.md`
  * `tag-fem:` for `fem.md`
  * `tag-mesh:` for `mesh-formats.md`
- Put each applicable tag on its own line at the start of the article. Leave a blank line after the last tag. See `src/fem.md` for an article in two collections.
- Each tag adds a link back to its base page below the article's table of contents. To list the article on the base page, add a link there as well.
- To add a new collection, see the code in `template/toc.html`.

#### Checklist for adding examples:

- Add a one-line summary of the example in `src/features.md`.
- Add an image under `src/img/examples/`, e.g. `src/img/examples/ex1.png`.
- Add a brief description in `src/examples.md` based on the top of the C++ file. Follow the surrounding entries for the image and source links, and give the entry a unique ID, e.g. `<div id="ex1" markdown="1">`.
- Add a `showExample(...)` call with the same ID and the appropriate categories to `evaluate()` in `src/js/example-filters.js`.
- When editing C++ source links or section titles in Examples or Miniapps, run `python3 tools/build_search.py --metadata-only` and commit `src/data/search.zip` with the page.

The Examples page (`src/examples.md`) and the Miniapps page (`src/miniapps.md`) share the filters and filter expressions in `src/js/example-filters.js`. When a filter is selected, each page links to the matching entries on the other page and shows their count.

#### To add a new Application / Finite Elements / Discretization / Solver category:

- Add an `<option>` with a unique value to the appropriate `<select>` in `FILTERS_HTML` at the top of `src/js/example-filters.js`, e.g.
  `<option value="wave">Wave</option>\`
- Use the option value in the filter expressions for the applicable entries in `evaluate()`, e.g.
  `showExample("ex25", (maxwell || wave) && hcurl && galerkin && (gmres || ams));`

#### Checklist for adding miniapps:

- Consider adding a one-line summary of the miniapp in `src/features.md`.
- Add an image under `src/img/examples/`, e.g. `src/img/examples/shaper.png`.
- Add a description in `src/miniapps.md` and a matching `showMiniapp(...)` call in `evaluate()` in `src/js/example-filters.js`, as for an example. The Shaper miniapp uses the ID `shaper`.
- If the miniapp is part of a group, add it to the group's page as well, e.g. `src/meshing-miniapps.md` for meshing miniapps.

### Maintaining search

A normal MkDocs build needs no search tools or downloads.
[Search](template/search.html) has three independently sorted lists.
[mfem-main.js](template/search/mfem-main.js) handles the form, URL, downloads,
publications and result cards. [mfem-worker.js](template/search/mfem-worker.js)
holds the query parser, topic aliases, suggested links and the search engines
for the website and talks. The same code can run on the page if workers are
blocked. Styles live in [base.css](template/css/base.css).

| Source | Start with | What it searches |
| --- | --- | --- |
| Website | `findDocuments` | MkDocs pages and headings. Lunr handles ordinary terms and field queries. |
| Publications | `findPublications` | Individual citations and optionally the pages of available PDFs. |
| Presentations | `searchCollection` | Talk descriptions, then slides and timed captions for the selected collections. |

#### Updating search data

Run `python3 tools/build_search.py` from the repository root. The
[builder](tools/build_search.py) reuses saved transcripts and unchanged PDFs.

| Option | Purpose |
| --- | --- |
| `--check` | Verify links, thumbnails, checksums, cue order and generated files offline. |
| `--test` | Run offline Python and JavaScript tests. |
| `--metadata-only` | Refresh descriptions and source links from Markdown offline. |
| `--collection workshop26` | Limit a presentation update to a year, `seminar` or `other`. |
| `--pdf-only` | Extract slides and LaTeXiT formulas offline with Poppler’s `pdftotext` and `pdfinfo`. |
| `--youtube-only` | Fetch English captions with `yt-dlp`. |
| `--recordings DIR` | Import local media or corrected captions. |
| `--retire=VIDEO_ID` | Remove a saved transcript after removing or replacing its recording. |
| `--publications` | Index new or changed publication PDF links with curl and Poppler. |
| `--force` | Reprocess material that is already indexed. |

Before a full PDF rebuild, check that `pdftotext -v` and `pdfinfo -v` report
Poppler. Xpdf installs commands with the same names but extracts different text.

When a video moves between collections, run `--metadata-only` without
`--collection` to move its captions too. The builder checks the seminar
playlist as well as page links. Failed downloads keep previous captions
and leave a report in `.cache/seminar/`. Recordings without captions
are searchable by description.

#### Inspect the indexes

[`search.zip`](src/data/search.zip) contains the C++ links, presentation catalogs,
slide text, timed captions and publication index. The browser reads the ZIP
directory from the end of the file, then requests just the entries it needs.
For example, the 2023 workshop filter loads its catalog, slides and captions.
**Recordings** skips slides. A server that ignores byte ranges sends the ZIP
once per search page. In either case the browser decompresses only the selected
entries with `DecompressionStream("deflate-raw")`.

Use `unzip -v` to compare entry checksums across revisions and `unzip -p` to
read a particular catalog.

```sh
unzip -v src/data/search.zip
unzip -p src/data/search.zip seminar.json
```

The archive preserves extracted text and edited captions. If two branches
update it, keep both sets of caption edits and rerun the builder on the merged pages.
Pages stay in physical order. Each `cueDeltas` pair gives elapsed seconds since
the previous caption and its text, starting at zero. Section markers give the
index where the label changes.

#### Indexing papers

Keep each citation on one numbered line under its year, with authors, linked
title, venue, year and an optional preprint. All citations are searchable directly.
The builder recognizes arXiv, OSTI and PDF links.
For a separate public manuscript, check its title, authors and version, then add
the citation and PDF URLs to `PUBLICATION_PDFS` in [the builder](tools/build_search.py).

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

#### Fill a gap in the captions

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

#### Make an image-only deck searchable

If extraction gives blank pages or only slide numbers, add a section to
`SLIDE_NOTES` in [the builder](tools/build_search.py). Separate decks with `---` on its own line.
Give the path relative to `src/pdf/`, the PDF’s SHA-256 checksum on the next line,
then one line per physical page, including blank pages. Run the builder with
`--pdf-only`. Results label these snippets as page notes. Check the notes again
if the PDF changes.

#### Test a change

Use Python 3.9 or newer. Only `--test` also requires Node 22.7 or newer.
Both checks run offline against the committed data.

```sh
python3 tools/build_search.py --check
python3 tools/build_search.py --test
```

Check these searches on desktop and mobile in a local preview.

- Search for `multigrid`. Expand a presentation, toggle **Highlight matches**,
  sort another column, then go Back. The presentation should stay open.
  Check that each **Show more** button disappears after its last batch.
- In Publications, try `Kolev AND multigrid` for citation matches. Enable
  **Search inside publications** and search for `HypreBoomerAMG`. It should link
  to page 20 in the GPU preconditioning paper. Try `"sum factorization"` for multiple pages.
- In seminars, `"Chebyshev smoother"` should find Fischer’s slide 60 and
  Kronbichler’s recording at 35:38. With Workshop 2021 selected, `HypreParMatrixFromBlocks`
  should find slide 13 and 12:20 in the phase change talk.
- Open `seminar/?q=multigrid&sort=oldest#search`. It should redirect to Search
  with the seminar filter and the oldest match first.
