#!/usr/bin/env python3
"""Build small WebP thumbnails for the skin and scenery collections.

The originals are 1-5 MB each, which makes a 276-item grid very slow on a
phone. This writes one small thumbnail per item to assets/thumbs/ and a
manifest (assets/data/thumbs.json) with the real pixel size, so the page can
reserve space and avoid layout shift.

Run: /tmp/imgvenv/bin/python tools/build-thumbnails.py
Needs Pillow. Nothing here invents art: items without a file are skipped and
the page falls back to a letter tile.
"""
import json
import os
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "assets", "thumbs")
MANIFEST = os.path.join(ROOT, "assets", "data", "thumbs.json")

JOBS = [
    ("skins", (320, 400), 72),
    ("sceneries", (480, 360), 70),
]


def load(name):
    with open(os.path.join(ROOT, "assets", "data", name + ".json"), encoding="utf-8") as fh:
        return json.load(fh)


def source_path(item):
    path = item.get("thumb") or item.get("art") or ""
    if not path or not path.startswith("./"):
        return None
    full = os.path.join(ROOT, path[2:])
    return full if os.path.isfile(full) else None


def main():
    manifest = {"schema": 1, "note": "Small WebP copies made from the archive art. Sizes are the real thumbnail pixels.", "items": {}}
    total = 0
    for kind, box, quality in JOBS:
        doc = load(kind)
        items = doc.get(kind) or []
        outdir = os.path.join(OUT, kind)
        os.makedirs(outdir, exist_ok=True)
        made = 0
        for item in items:
            if not item.get("id"):
                continue
            src = source_path(item)
            if not src:
                continue
            dest = os.path.join(outdir, item["id"] + ".webp")
            try:
                with Image.open(src) as img:
                    img = img.convert("RGBA")
                    img.thumbnail(box, Image.LANCZOS)
                    # WebP keeps alpha but a flat RGB copy is smaller.
                    if img.getbbox() is not None:
                        img.save(dest, "WEBP", quality=quality, method=5)
                    w, h = img.size
            except Exception as exc:  # noqa: BLE001 - skip one bad file, keep the run
                print("skip", item["id"], exc)
                continue
            manifest["items"][item["id"]] = {
                "kind": kind,
                "thumb": "./assets/thumbs/%s/%s.webp" % (kind, item["id"]),
                "full": (item.get("art") or item.get("thumb") or ""),
                "fallback": "",
                "w": w,
                "h": h,
                "version": 1,
            }
            made += 1
            total += 1
        print(kind, "thumbnails:", made)

    os.makedirs(os.path.dirname(MANIFEST), exist_ok=True)
    with open(MANIFEST, "w", encoding="utf-8") as fh:
        json.dump(manifest, fh, indent=1, ensure_ascii=False)
        fh.write("\n")
    size = sum(os.path.getsize(os.path.join(dp, f)) for dp, _, fs in os.walk(OUT) for f in fs)
    print("total", total, "files,", round(size / 1048576, 1), "MB")


if __name__ == "__main__":
    main()
