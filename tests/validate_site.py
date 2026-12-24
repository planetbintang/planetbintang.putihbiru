#!/usr/bin/env python3
"""Pemeriksaan struktur HTML dan aset lokal PlanetBintang."""
from collections import Counter
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit
import sys

ROOT = Path(__file__).resolve().parents[1]
HTML_FILES = [
    ROOT / "index.html",
    ROOT / "re_" / "index.html",
    ROOT / "re_" / "halaman" / "index.html",
    ROOT / "re_" / "halaman" / ".halaman" / "index.html",
]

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
        if tag in {"img", "iframe", "source"} and a.get("src"):
            self.assets.append((tag, a["src"]))
        if tag == "a" and a.get("href", "").startswith("#"):
            self.anchors.append(a["href"][1:])

def main():
    errors = []
    total_ids = total_assets = total_anchors = 0
    for html in HTML_FILES:
        if not html.is_file():
            errors.append(f"Halaman tidak ditemukan: {html.relative_to(ROOT)}")
            continue
        parser = SiteParser()
        try:
            parser.feed(html.read_text(encoding="utf-8"))
            parser.close()
        except Exception as exc:
            errors.append(f"HTML gagal dibaca ({html.relative_to(ROOT)}): {exc}")
            continue

        duplicates = sorted(k for k, v in Counter(parser.ids).items() if v > 1)
        if duplicates:
            errors.append(f"ID HTML duplikat ({html.relative_to(ROOT)}): " + ", ".join(duplicates))

        for kind, raw in parser.assets:
            parts = urlsplit(raw)
            if parts.scheme or parts.netloc or raw.startswith("//") or not parts.path:
                continue
            decoded = unquote(parts.path)
            target = (ROOT / decoded.lstrip("/")) if decoded.startswith("/") else (html.parent / decoded)
            target = target.resolve()
            if not target.is_relative_to(ROOT.resolve()) or not target.is_file():
                errors.append(f"{kind} lokal tidak ditemukan ({html.relative_to(ROOT)}): {raw}")

        id_set = set(parser.ids)
        for anchor in parser.anchors:
            if anchor and unquote(anchor) not in id_set:
                errors.append(f"Tujuan jangkar tidak ditemukan ({html.relative_to(ROOT)}): #{anchor}")

        total_ids += len(parser.ids)
        total_assets += len(parser.assets)
        total_anchors += len(parser.anchors)

    package = ROOT / "re_" / "layanan" / "package.json"
    try:
        import json
        manifest = json.loads(package.read_text(encoding="utf-8"))
        if manifest.get("type") != "module" or "mulai" not in manifest.get("scripts", {}):
            errors.append("package.json layanan re_ belum memiliki konfigurasi Node.js yang diperlukan.")
    except Exception as exc:
        errors.append(f"package.json layanan re_ tidak sah: {exc}")

    if errors:
        print("PEMERIKSAAN SITUS GAGAL:")
        for error in errors:
            print("- " + error)
        return 1

    print(f"OK: {len(HTML_FILES)} halaman; {total_ids} ID; {total_assets} aset lokal; {total_anchors} jangkar; package.json layanan valid.")
    return 0

if __name__ == "__main__":
    sys.exit(main())
