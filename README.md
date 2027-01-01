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
- For a [workshop](src/workshop.md), link slides and recordings in the agenda. Link a shared recording once for the session. Use the PDF folder name in the search button’s link, e.g. `?source=workshop26`. When archiving a workshop, keep its link, update the year on `workshop.md` and add the new option to [Search](template/search.html).

From the repository root, run

```sh
python3 tools/build_search.py
python3 tools/build_search.py --check
```

Commit the updated files in `src/data/` with the pages. The builder reuses unchanged slides and saved transcripts. For a text-only change, run the first command with `--metadata-only` to work offline. New PDFs need Poppler. Downloading YouTube captions needs `yt-dlp`.

The [search maintenance guide](tools/README.md) covers missing captions, local recording transcription, scanned slides, topic links and tests.

#### Updating publication search

Add a citation to [Selected Publications](src/publications.md). Search reads the list directly.
To include a linked PDF, run `python3 tools/build_search.py --publications` and commit the updated
`src/data/publication-pages.json`. See [indexing papers](tools/README.md#indexing-papers) for alternate sources and checks.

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
- When editing C++ source links or section titles in Examples or Miniapps, run `python3 tools/build_search.py --metadata-only` and commit `src/data/code-links.json` with the page.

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
