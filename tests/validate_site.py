#!/usr/bin/env python3
"""Pemeriksaan statis dasar situs PlanetBintang PutihBiru."""
from collections import Counter
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit
import sys

ROOT = Path(__file__).resolve().parents[1]
HTML = ROOT / "index.html"

class SiteParser(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.ids, self.assets, self.anchors = [], [], []
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if a.get("id"):
            self.ids.append(a["id"])
        if tag == "script" and a.get("src"):
            self.assets.append(("script", a["src"]))
        if tag == "link" and "stylesheet" in a.get("rel", "").lower().split() and a.get("href"):
            self.assets.append(("stylesheet", a["href"]))
        if tag == "img" and a.get("src"):
            self.assets.append(("image", a["src"]))
        if tag == "a" and a.get("href", "").startswith("#"):
            self.anchors.append(a["href"][1:])

def main():
    errors = []
    if not HTML.is_file():
        print("GAGAL: index.html tidak ditemukan")
        return 1
    parser = SiteParser()
    parser.feed(HTML.read_text(encoding="utf-8"))
    duplicates = sorted(k for k, v in Counter(parser.ids).items() if v > 1)
    if duplicates:
        errors.append("ID HTML duplikat: " + ", ".join(duplicates))
    for kind, raw in parser.assets:
        parts = urlsplit(raw)
        if parts.scheme or parts.netloc or raw.startswith("//"):
            continue
        path = unquote(parts.path).lstrip("/")
        if not path:
            continue
        target = (ROOT / path).resolve()
        if not target.is_relative_to(ROOT.resolve()) or not target.is_file():
            errors.append(f"{kind} lokal tidak ditemukan: {raw}")
    id_set = set(parser.ids)
    for anchor in parser.anchors:
        if anchor and unquote(anchor) not in id_set:
            errors.append("Tujuan jangkar tidak ditemukan: #" + anchor)
    if errors:
        print("PEMERIKSAAN SITUS GAGAL:")
        for error in errors:
            print("- " + error)
        return 1
    print(f"OK: index.html terbaca; {len(parser.ids)} ID unik; {len(parser.assets)} referensi aset lokal valid; {len(parser.anchors)} tautan jangkar valid.")
    return 0

if __name__ == "__main__":
    sys.exit(main())
