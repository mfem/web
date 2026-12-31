"""Rebuild the FEM@LLNL slide search index using Poppler's PDF tools."""

import argparse
import hashlib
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


def run_pdf_tool(command):
    result = subprocess.run(command, capture_output=True, encoding="utf-8", errors="replace")
    if result.returncode:
        sys.exit(f"{command[0]} failed: {result.stderr.strip()}")
    return result.stdout


def slide_pages(pdf):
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
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--force", action="store_true", help="Re-extract even unchanged PDFs.")
    args = parser.parse_args()
    previous = json.loads(INDEX.read_text(encoding="utf-8")) if INDEX.exists() else []
    cached = {deck["pdf"]: deck for deck in previous}
    entries = []
    page_count = 0
    for pdf in sorted((SRC / "pdf" / "seminar").glob("*.pdf")):
        checksum = hashlib.sha256(pdf.read_bytes()).hexdigest()
        deck = cached.get(pdf.name, {})
        if args.force or deck.get("sha256") != checksum:
            if not shutil.which("pdftotext") or not shutil.which("pdfinfo"):
                sys.exit("Install Poppler (pdftotext and pdfinfo) to update the seminar slide index.")
            pages = slide_pages(pdf)
            if not any(pages):
                print(f"No searchable text in {pdf.name}", file=sys.stderr)
            deck = dict(pdf=pdf.name, sha256=checksum, pages=pages)
        entries.append(json.dumps(deck, ensure_ascii=False, separators=(",", ":")))
        page_count += len(deck["pages"])
    if not entries:
        sys.exit("No PDFs found in src/pdf/seminar")

    INDEX.parent.mkdir(exist_ok=True)
    # One line per deck keeps changes localized when adding or replacing slides.
    with NamedTemporaryFile("w", encoding="utf-8", dir=INDEX.parent, delete=False) as tmp:
        tmp.write("[\n" + ",\n".join(entries) + "\n]\n")
    Path(tmp.name).replace(INDEX)
    print(f"Indexed {len(entries)} slide decks ({page_count} pages).")


if __name__ == "__main__":
    main()
