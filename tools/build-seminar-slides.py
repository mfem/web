"""Rebuild the FEM@LLNL slide search index using Poppler's PDF tools."""

import json
import re
import shutil
import subprocess
import sys
import unicodedata
from pathlib import Path
from tempfile import NamedTemporaryFile


SRC = Path(__file__).resolve().parents[1] / "src"
INDEX = SRC / "data" / "seminar-slides.json"


def linked_slides():
    """Read each slide link with its preceding speaker and talk title."""
    speaker = title = ""
    for line in (SRC / "seminar.md").read_text(encoding="utf-8").splitlines():
        if line.startswith("#### "):
            speaker = line[5:].strip()
            title = ""
        elif line.startswith("##### ") and not title:
            title = line[6:].strip().strip("*")
        for name in re.findall(r"\]\(pdf/seminar/([^/)]+\.pdf)\)", line):
            if not speaker or not title:
                sys.exit(f"Missing speaker or talk title before the link to {name}")
            yield speaker, title, name


def run_pdf_tool(command):
    result = subprocess.run(command, capture_output=True, encoding="utf-8", errors="replace")
    if result.returncode:
        sys.exit(f"{command[0]} failed: {result.stderr.strip()}")
    return result.stdout


def slide_pages(name):
    pdf = SRC / "pdf" / "seminar" / name
    info = run_pdf_tool(["pdfinfo", str(pdf)])
    count = re.search(r"^Pages:\s+(\d+)$", info, re.MULTILINE)
    if not count:
        sys.exit(f"Could not determine the number of pages in {pdf}")
    page_count = int(count[1])

    def extract(*options):
        return run_pdf_tool(["pdftotext", "-enc", "UTF-8", *options, str(pdf), "-"])

    pages = extract().removesuffix("\f").split("\f")
    # Some PDFs also contain literal form feeds. Use physical page numbers
    # for these decks so links to all following slides stay accurate.
    if len(pages) != page_count:
        pages = [extract("-f", str(i), "-l", str(i)) for i in range(1, page_count + 1)]
    return [" ".join(unicodedata.normalize("NFKC", page).split()) for page in pages]


def main():
    if not shutil.which("pdftotext") or not shutil.which("pdfinfo"):
        sys.exit("Install Poppler (pdftotext and pdfinfo) to update the seminar slide index.")
    entries = []
    page_count = 0
    for speaker, title, name in linked_slides():
        pages = slide_pages(name)
        if not any(pages):
            print(f"No searchable text in {name}", file=sys.stderr)
        deck = dict(speaker=speaker, title=title, pdf=name, pages=pages)
        entries.append(json.dumps(deck, ensure_ascii=False, separators=(",", ":")))
        page_count += len(pages)
    if not entries:
        sys.exit("No seminar slide links found in src/seminar.md")

    INDEX.parent.mkdir(exist_ok=True)
    # One line per deck keeps changes localized when adding or replacing slides.
    with NamedTemporaryFile("w", encoding="utf-8", dir=INDEX.parent, delete=False) as tmp:
        tmp.write("[\n" + ",\n".join(entries) + "\n]\n")
    Path(tmp.name).replace(INDEX)
    print(f"Indexed {len(entries)} slide decks ({page_count} pages).")


if __name__ == "__main__":
    main()
