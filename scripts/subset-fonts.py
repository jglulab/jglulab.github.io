#!/usr/bin/env python3
"""Build the CJK webfont subsets that the site actually ships.

The full Noto SC masters stay in assets/fonts/ (never downloaded: nothing
references them) so the subsets can always be rebuilt. The @font-face rules in
assets/css/base.css point at the *.subset.woff2 files.

    python3 scripts/subset-fonts.py

Re-run this after adding content with new Chinese characters, then commit the
regenerated subsets. Any glyph left out of the subset falls back to the system
font in the stack (PingFang SC / Microsoft YaHei / Songti SC / SimSun).
"""
from __future__ import annotations

import pathlib
import re
import subprocess

ROOT = pathlib.Path(__file__).resolve().parent.parent
FONTS = ROOT / "assets" / "fonts"

TARGETS = [
    ("noto-sans-sc-regular", "noto-sans-sc-regular.subset"),
    ("noto-sans-sc-bold", "noto-sans-sc-bold.subset"),
    ("noto-serif-sc-semibold", "noto-serif-sc-semibold.subset"),
]

# Latin, digits and the punctuation an editorial layout actually uses.
EXTRA = (
    "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz"
    ".,;:!?()[]{}<>/\\|@#$%^&*_+=~`'\"“”‘’—–·…《》〈〉「」『』【】、。，；：？！"
    "（）％℃±×÷→←↑↓≈≤≥§¶†‡•①"
)


def collected_text() -> str:
    chunks = []
    for pattern in ("data/*/*.json", "htmls/*.html", "index*.html", "assets/js/*.js"):
        for path in ROOT.glob(pattern):
            text = path.read_text("utf-8", errors="ignore")
            if path.suffix == ".html":
                text = re.sub(r"<[^>]+>", " ", text)
            chunks.append(text)
    return "\n".join(chunks)


def main() -> None:
    text = collected_text()
    charset = "".join(sorted({c for c in text if c.isprintable()} | set(EXTRA)))
    charset_file = ROOT / ".subset-chars.txt"
    charset_file.write_text(charset, "utf-8")
    print(f"subset charset: {len(charset)} characters")

    for source, output in TARGETS:
        src = FONTS / f"{source}.woff2"
        dst = FONTS / f"{output}.woff2"
        before = src.stat().st_size // 1024
        subprocess.run(
            [
                "pyftsubset", str(src),
                f"--text-file={charset_file}",
                "--flavor=woff2",
                "--layout-features=kern,liga,palt,vert",
                "--no-hinting",
                "--desubroutinize",
                f"--output-file={dst}",
            ],
            check=True,
        )
        print(f"{dst.name:38s} {before:5d} KB -> {dst.stat().st_size // 1024:4d} KB")

    charset_file.unlink()


if __name__ == "__main__":
    main()
