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

The same search serves the seminars, each workshop agenda and the Videos page. A workshop search loads only that year. The Videos page searches recordings across years and skips slide downloads.

1. Add the speaker, title, date and abstract to [the seminar page](src/seminar.md). A future talk can have just a speaker and date. Link any slides in `src/pdf/seminar/` and add the recording to [Videos](src/videos.md).
2. For a workshop, link each slide deck and recording in its agenda row. When several speakers share a recording, link it once at the session level and link each PDF with its talk. Set `data-source="workshop26"` on the search widget for the 2026 workshop, for example. This matches the PDF directory name. Keep it unchanged when archiving the page as `workshop26.md`. The next workshop needs only its new year on `workshop.md`.
3. Run the update from the repository root. Commit the changed files under `src/data/` with the page.

   ```sh
   python3 tools/build-search.py
   python3 tools/build-search.py --check
   ```

The update reuses unchanged PDFs and saved transcripts. New PDFs need Poppler (`pdftotext` and `pdfinfo`). The recording updater uses `yt-dlp` for English captions from the playlist and the links on the page. It keeps the previous text if a download fails. See `.cache/seminar/` for reports of skipped recordings.

| To do this | Add this option |
| --- | --- |
| Update titles, speakers, abstracts and links offline | `--metadata-only` |
| Limit work to one collection | `--collection seminar`, `--collection workshop26` or `--collection other` |
| Refresh slide text offline | `--pdf-only` |
| Update only YouTube captions | `--youtube-only` |
| Refresh previously indexed sources | `--force` |
| Validate page links, thumbnails, PDF checksums, cue order and generated data offline without writing | `--check` |

The previous `tools/build-seminar-{indexes,slides,transcripts}.py` commands still work.

**Image-only slides.** If extraction yields empty pages or just slide numbers, add reviewed text in `tools/slide-text/<collection>/<PDF name without .pdf>.txt`. The first line is the PDF’s SHA-256 checksum. Follow it with one line per physical page, including blank pages. The examples for [Sevilla](tools/slide-text/seminar/sevilla.txt) and [Fadness](tools/slide-text/workshop25/13_Fadness_Darcy_Problem.txt) use slide headings and readable text from the images. Run `--pdf-only`. Results label these snippets as page notes. Replacing a PDF requires reviewing its notes.

**Local recordings.** If a caption track is missing or has no timing, name an audio or video file after its YouTube ID, e.g. `WJ5dAhOR6Gg.mp4`. Use `WJ5dAhOR6Gg+30.m4a` if the clip starts 30 seconds into the linked recording. Check the time alignment, especially with an edited recording. Keep media, models and drafts outside the repository.

```sh
python3 tools/build-search.py --recordings /path/to/recordings --model /path/to/ggml-large-v3-turbo.bin
```

This mode uses FFmpeg and whisper.cpp's `whisper-cli` locally. Add `--no-gpu` for CPU-only transcription. Review technical terms and spot-check timestamp links. To supply corrected captions directly, use a `VIDEO_ID.vtt` file and omit `--model`. Existing timed captions are kept unless you request `--force`. For an external recording, use the page’s filename without its extension, e.g. `202503201053-Kolev.mp4` for the BIRS talk. Results show a time to seek to in the external player.

**How search works.** [The catalog reader](tools/search_catalog.py) extracts metadata from Markdown. [The index builder](tools/search_index.py) writes `presentations.json` and, for each collection, a catalog with content versions for the slides and transcripts. PDF entries are arrays of pages. In `cueDeltas` each pair holds the seconds since the previous cue and its spoken text. The first time is measured from the start of the recording. The reader adds these intervals once when the file loads. Sparse section markers store an entry index and a label inferred from headings. [The search engine](src/js/presentation-engine.js) loads the catalog on the first query and reports results as each file arrives. It runs in a browser worker with an in-page fallback. [The query parser](src/js/seminar-query.js) is shared by all sources.

**Site search.** The main [search page](src/search.md) accepts `?q=multigrid&source=workshops`, `?q=AMG&source=examples` and `?q=partial+assembly`. Documentation searches use the existing MkDocs index. Restricting the search to documentation, examples, miniapps, tutorials or publications skips all presentation downloads. Edit [the MFEM topics](src/js/mfem-topics.js) to add aliases and direct links to examples or guides. Related terms apply only to a complete unquoted query and rank below direct matches.

**Try it.** Search for `"Chebyshev smoother"` and check Fischer’s slide 60 and Kronbichler’s recording at 35:38. Quoted phrases can span nearby captions. Terms separated by spaces mean AND. For example, `"partial assembly" (gpu OR cuda) -mesh` excludes matches containing “mesh.” You can also use `&`, `|` and `NOT`. Choose a sort order and copy the URL to share the search.

Run the offline tests with

```sh
python3 -m unittest discover -s tests
node --test tests/*.mjs
```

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
