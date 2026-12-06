#!/usr/bin/env python3
"""Ambil teks bersih sebuah halaman web, atau hanya potongan di sekitar kata
kunci, supaya subagent tidak menempelkan seluruh HTML ke konteks.

  python3 .claude/skills/tulis-artikel/scripts/teks.py <url> [kata kunci ...]
  python3 .claude/skills/tulis-artikel/scripts/teks.py <url> --simpan <file.txt>

Tanpa kata kunci: 6.000 karakter pertama + panjang total. Dengan kata kunci:
potongan ±300 karakter di sekitar setiap kemunculan (maks 8 per kata kunci).
Baris pertama keluaran: status HTTP dan URL akhir setelah redirect.
"""
import html
import re
import sys
import urllib.request

UA = "Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36"


def fetch(url):
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept-Language": "id-ID,id;q=0.9"})
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            return r.status, r.geturl(), r.read().decode(r.headers.get_content_charset() or "utf-8", "replace")
    except urllib.error.HTTPError as e:
        return e.code, url, e.read().decode("utf-8", "replace")
    except Exception as e:  # jaringan, timeout, TLS
        return 0, url, f"GAGAL: {e}"


def clean(raw):
    t = re.sub(r"<(script|style|noscript|svg)[^>]*>.*?</\1>", " ", raw, flags=re.S | re.I)
    t = re.sub(r"<[^>]+>", " ", t)
    return re.sub(r"\s+", " ", html.unescape(t)).strip()


def main(argv):
    if not argv:
        print(__doc__)
        return 2
    url, rest = argv[0], argv[1:]
    status, final, raw = fetch(url)
    text = clean(raw)
    print(f"[{status}] {final} ({len(text)} karakter)")
    if rest[:1] == ["--simpan"] and len(rest) > 1:
        open(rest[1], "w").write(text)
        print(f"disimpan ke {rest[1]}")
        return 0
    if not rest:
        print(text[:6000])
        return 0
    for kw in rest:
        hits = [m.start() for m in re.finditer(re.escape(kw), text, re.I)][:8]
        print(f"\n== '{kw}': {len(hits)} kemunculan")
        for h in hits:
            print("…" + text[max(0, h - 300): h + 300] + "…")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
