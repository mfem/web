"""Refresh the two search indexes used on the FEM@LLNL seminar page."""

import argparse
import subprocess
import sys
from pathlib import Path


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--force", action="store_true", help="Also rebuild previously indexed material.")
    source = parser.add_mutually_exclusive_group()
    source.add_argument("--pdf-only", dest="sources", action="store_const", const=["slides"])
    source.add_argument("--youtube-only", dest="sources", action="store_const", const=["transcripts"])
    args = parser.parse_args()

    failed = False
    for name in args.sources or ["slides", "transcripts"]:
        script = Path(__file__).with_name(f"build-seminar-{name}.py")
        flags = ["--force"] if args.force else []
        result = subprocess.run([sys.executable, str(script), *flags])
        if result.returncode:
            failed = True
    sys.exit(int(failed))
