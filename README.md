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

1. Add the talk to [`src/seminar.md`](src/seminar.md) in date order. Keep the speaker, title, date, PDF link and recording link together, following the preceding entry. The regular site search picks up the title, speaker and abstract on the next MkDocs build, even when the talk has no slides or recording.
2. Put slides in `src/pdf/seminar/` and link the recording on YouTube when available. Refresh the indexes from the repository root, then commit the changed files in `src/data/`.

   ```sh
   python3 tools/build-seminar-indexes.py
   ```

   Use `--pdf-only` or `--youtube-only` to update one source. The PDF builder needs Poppler (`pdftotext` and `pdfinfo`) for new or changed decks. The transcript builder uses `yt-dlp` to get English captions from the seminar playlist and recordings linked on the page. Both builders reuse the committed indexes. Pass `--force` to refresh existing material. A failed caption download keeps the previous transcript. See `.cache/seminar/youtube-index.report.json` for skipped recordings.

The seminar page loads these indexes on the first search. It checks each PDF page and caption for the query, groups hits by talk and links to the matching slide or video time. Nearby mentions in a recording share one link. Section labels such as Methods and Results are inferred from headings. Results default to relevance. Most recent and Oldest use the dates listed on the seminar page for both sources.

Double quotes match a phrase. Adjacent terms mean AND. For example, `"partial assembly" (gpu OR cuda) -mesh` requires the phrase and either GPU term, and excludes matches containing “mesh.” The search also accepts `&`, `|` and `NOT`.

To check both sources in the local preview, search for `"Chebyshev smoother"`. Open Fischer’s slide 60 and the 35:38 timestamp in Kronbichler’s recording. The query parser and ranking tests run with `node --test tests/seminar-query.mjs`.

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
