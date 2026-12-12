#!/usr/bin/env python3
"""Shrink the large art files in assets/ without changing their names.

The site shows skins, sceneries, pets and gear at 800 px or less (see the
thumbnail sizes in README.md), so a file wider than 1400 px only costs
download time. This script re-encodes .webp and .jpg files over 250 KB:

- the long edge is capped at 1400 px,
- WebP is written at quality 80 (method 6), JPEG at quality 82,
- the file is only replaced when the new file is at least 15% smaller,
- .png files are left alone, because a WebP payload in a .png name can be
  served with the wrong content type.

Every original is already in git, so a bad result can be reverted with
`git checkout -- assets/`.

Usage:
    python3 -m venv /tmp/imgvenv
    /tmp/imgvenv/bin/pip install pillow
    /tmp/imgvenv/bin/python tools/optimize-images.py [--dry-run]
"""
from __future__ import annotations

import os
import sys

from PIL import Image

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "assets")
MIN_BYTES = 250 * 1024
MAX_EDGE = 1400
WEBP_QUALITY = 80
JPEG_QUALITY = 82
MIN_GAIN = 0.15


def targets():
    for base, _dirs, files in os.walk(ROOT):
        for name in files:
            lower = name.lower()
            if not lower.endswith((".webp", ".jpg", ".jpeg")):
                continue
            path = os.path.join(base, name)
            if os.path.getsize(path) >= MIN_BYTES:
                yield path


def convert(path: str, dry_run: bool) -> tuple[int, int]:
    before = os.path.getsize(path)
    with Image.open(path) as image:
        image.load()
        width, height = image.size
        scale = min(1.0, MAX_EDGE / max(width, height))
        if scale < 1.0:
            image = image.resize((max(1, round(width * scale)), max(1, round(height * scale))), Image.LANCZOS)
        has_alpha = image.mode in ("RGBA", "LA") or (image.mode == "P" and "transparency" in image.info)
        image = image.convert("RGBA" if has_alpha else "RGB")
        suffix = os.path.splitext(path)[1].lower()
        if suffix == ".webp":
            save_args = {"format": "WEBP", "quality": WEBP_QUALITY, "method": 6}
        else:
            save_args = {"format": "JPEG", "quality": JPEG_QUALITY, "optimize": True, "progressive": True}
        if dry_run:
            return before, 0
        tmp = path + ".tmp"
        image.save(tmp, **save_args)
    after = os.path.getsize(tmp)
    if after >= before * (1 - MIN_GAIN):
        os.remove(tmp)
        return before, before
    os.replace(tmp, path)
    return before, after


def main() -> int:
    dry_run = "--dry-run" in sys.argv
    total_before = 0
    total_after = 0
    changed = 0
    checked = 0
    for path in targets():
        checked += 1
        before, after = convert(path, dry_run)
        total_before += before
        total_after += after
        if after < before:
            changed += 1
            print(f"{path}: {before // 1024} KB -> {after // 1024} KB")
    saved = total_before - total_after
    print(f"checked {checked} files, rewrote {changed}, saved {saved // 1024 // 1024} MB")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
