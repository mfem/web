#!/usr/bin/env python3.9

"""Run MkDocs 1.0.4 with Jinja2 3.1 in an existing Python 3.9 environment."""

import jinja2
from markupsafe import Markup

if __name__ == "__main__":
    # MkDocs 1.0.4 imports these names when it loads its template filters.
    jinja2.contextfilter = jinja2.pass_context
    jinja2.Markup = Markup

    from mkdocs.__main__ import cli

    cli(prog_name="mkdocs")
