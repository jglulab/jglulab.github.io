#!/usr/bin/env python3
"""Generate the WebP derivatives the site actually serves.

The repository keeps the original PNG/JPG masters (offline preview and the
no-WebP fallback in every <picture>). This script only writes the small
derivatives under assets/img/, which is what browsers download.

    python3 scripts/build-images.py

Re-run it after replacing a poster or a portrait, then commit assets/img/.
"""
from __future__ import annotations

import json
import pathlib

from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "assets" / "img"
OUT_TEAM = OUT / "team"


def save(src: pathlib.Path, dst: pathlib.Path, width: int, quality: int = 82) -> None:
    image = Image.open(src).convert("RGBA" if src.suffix.lower() == ".png" else "RGB")
    if image.mode == "RGBA" and src.suffix.lower() != ".png":
        image = image.convert("RGB")
    if image.width > width:
        height = round(image.height * width / image.width)
        image = image.resize((width, height), Image.LANCZOS)
    dst.parent.mkdir(parents=True, exist_ok=True)
    if image.mode == "RGBA":
        image.save(dst, "WEBP", quality=quality, method=6, exact=False)
    else:
        image.save(dst, "WEBP", quality=quality, method=6)
    print(f"{dst.relative_to(ROOT)!s:42s} {image.width}x{image.height}  "
          f"{dst.stat().st_size // 1024:4d} KB  (master {src.stat().st_size // 1024} KB)")


def main() -> None:
    projects = json.loads((ROOT / "data" / "zh" / "projects.json").read_text("utf-8"))
    for project in projects:
        source = ROOT / project["cover"]
        if source.exists():
            save(source, OUT / f"poster-{project['slug']}.webp", 1400)

    people = json.loads((ROOT / "data" / "zh" / "people.json").read_text("utf-8"))
    for person in people:
        source = ROOT / person["photo"]
        if source.exists():
            save(source, OUT_TEAM / f"{person['slug']}.webp", 480, 80)

    for name, width, quality in (("lab_logo_img", 160, 88), ("sjtu_logo", 200, 88), ("pdf_icon", 96, 88)):
        source = ROOT / "images" / f"{name}.png"
        if source.exists():
            save(source, OUT / f"{name}.webp", width, quality)


if __name__ == "__main__":
    main()
