"""Build a page index from the PDF links in Selected Publications."""

import hashlib
import re
import subprocess
import time
from pathlib import Path
from tempfile import TemporaryDirectory
from urllib.parse import urldefrag, urlsplit

from search_catalog import SRC
from search_media import pdf_pages

CACHE = SRC.parent / ".cache" / "publications"
ALTERNATES = Path(__file__).with_name("publication-pdfs.txt")
ARXIV = re.compile(r"https://arxiv\.org/(?:abs|pdf)/(\d{4}\.\d{4,5})(v\d+)?(?:\.pdf)?")
OSTI = re.compile(r"https://www\.osti\.gov/(?:pages/)?(?:biblio|servlets/purl)/(\d+)")
# "Ambassadors of Code" is one article in a magazine. Use physical PDF pages.
ISSUE = "https://str.llnl.gov/sites/str/files/2024-04/01.18.pdf"


def sources(markdown, alternates=""):
    """Join on an existing citation link, independent of list order or wording."""
    extra = {}
    for row in alternates.splitlines():
        if not row.strip() or row.startswith("#"):
            continue
        citation, pdf = row.split()
        if citation in extra or not pdf.startswith("https://") or "#" in pdf:
            raise ValueError(f"Invalid or duplicate PDF source for {citation}")
        extra[citation] = pdf
    papers = {}
    for line in markdown.splitlines():
        if not re.match(r"\s*\d+\. ", line):
            continue
        links = re.findall(r"\]\((https://[^\s)]+)\)", line)
        for link in links:
            arxiv = ARXIV.fullmatch(link)
            if arxiv:
                papers[link] = "https://arxiv.org/pdf/" + arxiv[1] + (arxiv[2] or "")
                break
            osti = OSTI.fullmatch(link)
            if osti:
                papers[link] = link.replace("/biblio/", "/servlets/purl/")
                break
            if urlsplit(link).path.lower().endswith(".pdf"):
                papers[link] = urldefrag(link).url
                break
        else:
            if links and links[0] in extra:
                papers[links[0]] = extra.pop(links[0])
    if extra:
        raise ValueError(f"Unused entries in {ALTERNATES.name}: {', '.join(extra)}")
    return papers


# Separate keyword groups at clause boundaries. Keep technical terms and
# connectors in phrases such as "degrees of freedom" and "H(curl)".
BOUNDARY = re.compile(
    r"[;:!?,.](?= |$)|(?<!\S)(a(?! (?:priori|posteriori))|an|the|this|these|that|those|we|which|"
    r"are|is|was|were|be|been|has|have|can|may|will|but|while|where|when|also|"
    r"using|used|given|since|from|such|by|or|and|as|with)(?= |$)", re.I)
IDENTIFIER = re.compile(r"\b[A-Z][a-z]+\w*[A-Z]\w+\b")
STATEMENT = re.compile(r"\b(\w+)\s*<\s*(\w+)\s*>\s*(\w+)\s*\(\s*([\w, ]+?)\s*\)\s*;")
# PDF margins sometimes contain the IP of the person who downloaded the
# paper. Do not include contact addresses or download stamps in search.
NOISE = re.compile(r"[^\s@]*@[^\s@]+|\b(?:\d{1,3}\.){3}\d{1,3}\b|[\x00-\x1f\x7f]")


def page_terms(text):
    """Index short, distinct expressions, without storing the paper in reading order."""
    text = NOISE.sub("; ", text)
    # Poppler inserts spaces in typeset C++ examples.
    terms = set()
    for cls, arg, name, args in STATEMENT.findall(text):
        arguments = re.sub(r"\s*,\s*", ", ", args)
        terms.add(f"{cls}<{arg}> {name}({arguments});")
    text = STATEMENT.sub("; ", text)
    for identifier in IDENTIFIER.finditer(text):
        # Include a little context for class names that occur just once.
        start = identifier.start()
        terms.add(" ".join(text[:start].split()[-4:] + text[start:].split()[:5]))
    for group in BOUNDARY.split(text):
        if not group:
            continue
        words = group.split()
        # Overlap only long groups so a technical phrase at the cut survives.
        for start in range(0, len(words), 5):
            term = " ".join(words[start:start + 8])
            if re.search(r"[^\W\d_]\w|\w[^\W\d_]|C\+\+", term):
                terms.add(term)
            if start + 8 >= len(words):
                break
    return "\n".join(sorted(terms))


def index_pdf(url, path):
    pages = pdf_pages(path)
    if url == ISSUE:
        pages = [""] * 6 + pages[6:13]
    if url.startswith("https://arxiv.org/"):
        # Pin the PDF that was actually indexed, even when the abstract URL
        # points at the latest version. Page breaks change between versions.
        version = re.search(r"arXiv:\s*(\d{4}\.\d{4,5}v\d+)", pages[0], re.I)
        if not version or not valid_target(url, "https://arxiv.org/pdf/" + version[1]):
            raise ValueError(f"Cannot verify the arXiv version of {url}")
        url = "https://arxiv.org/pdf/" + version[1]
    indexed = [page_terms(page) for page in pages]
    if not any(indexed):
        raise ValueError(f"No searchable text in {url}")
    return dict(pdf=url, pages=indexed)


def valid_target(url, pdf):
    base = ARXIV.fullmatch(url)
    if base and not base[2]:
        return bool(re.fullmatch(re.escape(url) + r"v\d+", pdf))
    return url == pdf


def cache_path(url):
    name = urlsplit(url).path.rsplit("/", 1)[-1].removesuffix(".pdf")
    return CACHE / (hashlib.sha256(url.encode()).hexdigest()[:12] + "-" + name + ".pdf")


def fetch(url):
    path = cache_path(url)
    if path.is_file():
        return index_pdf(url, path)
    path.parent.mkdir(parents=True, exist_ok=True)
    remote = url.replace("https://arxiv.org/", "https://export.arxiv.org/")
    with TemporaryDirectory(dir=path.parent) as tmp:
        draft = Path(tmp) / "paper.pdf"
        if remote != url:
            time.sleep(3)
        subprocess.run(["curl", "-fsSL", "--proto", "=https", "--max-time", "300",
                        "--max-filesize", "200000000", "-A", "MFEM-web search (https://github.com/mfem/web)",
                        "-o", str(draft), remote], check=True)
        record = index_pdf(url, draft)
        draft.replace(path)
        return record


def update(previous, check=False, force=False):
    papers = sources((SRC / "publications.md").read_text(encoding="utf-8"),
                     ALTERNATES.read_text(encoding="utf-8"))
    results = []
    errors = []
    for source, url in sorted(papers.items()):
        item = previous.get(source)
        if not check and (force or not item or not valid_target(url, item["pdf"])):
            print(f"  Indexing {url}", flush=True)
            try:
                item = dict(source=source, **fetch(url))
            except (OSError, subprocess.CalledProcessError, ValueError) as exc:
                # Keep an earlier good index if a source is temporarily down.
                errors.append(f"{source}: {exc}")
                if not item or not valid_target(url, item["pdf"]):
                    continue
        if not item:
            if check:
                errors.append(f"Missing PDF index for {source}. Run the builder with --publications.")
            continue
        pages = item["pages"]
        if (not valid_target(url, item["pdf"]) or not isinstance(pages, list) or
                not all(isinstance(page, str) for page in pages) or not any(pages)):
            raise ValueError(f"Invalid indexed paper: {source}")
        results.append(item)
    count = sum(bool(page) for item in results for page in item["pages"])
    print(f"Publications: {len(results)} PDFs, {count} searchable pages")
    return results, errors
