#!/usr/bin/env python3
"""Fetch per-level pet upgrade cost and time from community pet pages.

PekkaDex never invents a game number. The pet cards show what the Pet House
asks for each level, so this script reads the published tables and writes
assets/data/pet-levels.json. Every row is level 2 to max, because level 1 is
the level a pet is unlocked at and costs nothing.

Source: cocwiki.com pet pages (community data, not checked in game).

Usage:  python3 tools/fetch-pet-levels.py
"""
import html
import json
import re
import sys
import time
import urllib.request
from pathlib import Path

BASE = "https://cocwiki.com/pets/"
UA = "Mozilla/5.0 (PekkaDex pet cost indexer)"
ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "assets" / "data" / "pet-levels.json"

# id in assets/data/pets.json -> page slug on the community site
PETS = {
    "lassi": "lassi",
    "electro-owl": "electro-owl",
    "mighty-yak": "mighty-yak",
    "unicorn": "unicorn",
    "frosty": "frosty",
    "diggy": "diggy",
    "poison-lizard": "poison-lizard",
    "phoenix": "phoenix",
    "spirit-fox": "spirit-fox",
    "angry-jelly": "angry-jelly",
    "sneezy": "sneezy",
    "greedy-raven": "greedy-raven",
}

CELL = re.compile(r"<t[dh][^>]*>(.*?)</t[dh]>", re.S)
ROW = re.compile(r"<tr[^>]*>(.*?)</tr>", re.S)
TAG = re.compile(r"<[^>]+>")


def text(cell):
    return html.unescape(TAG.sub("", cell)).replace("\u200b", "").strip()


def fetch(slug):
    req = urllib.request.Request(BASE + slug, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=45) as res:
        return res.read().decode("utf-8", "replace")


def parse(page):
    """Return [[level, cost, time], ...] from the first table that carries
    both an Upgrade Cost and an Upgrade Time column."""
    for table in re.findall(r"<table.*?</table>", page, re.S):
        rows = ROW.findall(table)
        if not rows:
            continue
        head = [text(c).lower() for c in CELL.findall(rows[0])]
        if "upgrade cost" not in head or "upgrade time" not in head:
            continue
        cost_i = head.index("upgrade cost")
        time_i = head.index("upgrade time")
        out = []
        for row in rows[1:]:
            cells = [text(c) for c in CELL.findall(row)]
            if not cells or not re.match(r"^lv\s*\d+$", cells[0], re.I):
                continue
            level = re.sub(r"^lv\s*", "", cells[0], flags=re.I)
            cost = cells[cost_i] if cost_i < len(cells) else ""
            span = cells[time_i] if time_i < len(cells) else ""
            if level == "1":
                continue
            out.append([level, cost or "\u2014", span or "\u2014"])
        if out:
            return out
    return []


def main():
    items = {}
    for pet_id, slug in PETS.items():
        try:
            rows = parse(fetch(slug))
        except Exception as error:  # network or page change
            print(f"skip {pet_id}: {error}", file=sys.stderr)
            continue
        if not rows:
            print(f"skip {pet_id}: no upgrade table found", file=sys.stderr)
            continue
        max_level = int(rows[-1][0])
        items[pet_id] = {
            "maxLevel": max_level,
            "upgrades": max_level - 1,
            "rows": rows,
        }
        print(f"{pet_id}: {len(rows)} rows, max level {max_level}")
        time.sleep(0.7)
    if not items:
        sys.exit("no pet tables were read")
    data = {
        "schema": 1,
        "source": "cocwiki.com pet pages",
        "sourceUrl": "https://cocwiki.com/pets",
        "fetched": time.strftime("%Y-%m-%d"),
        "note": (
            "Dark Elixir cost and upgrade time for each pet level, collected from a community "
            "pet site. Not checked in game, so the pet cards mark it as community data. "
            "Level 1 is the unlock level and has no upgrade."
        ),
        "verified": False,
        "verification": "community",
        "items": items,
    }
    OUT.write_text(json.dumps(data, indent=1, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"wrote {OUT.relative_to(ROOT)} with {len(items)} pets")


if __name__ == "__main__":
    main()
