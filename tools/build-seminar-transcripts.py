"""Compatibility entry point. New scripts can call build-search.py directly."""

import sys

from search_index import main

if __name__ == "__main__":
    main(["--collection", "seminar", "--youtube-only", *sys.argv[1:]])
