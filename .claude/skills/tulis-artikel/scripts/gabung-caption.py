#!/usr/bin/env python3
"""Gabungkan caption.json (keluaran subagent penulis-caption) ke payload.json
sebagai field `social`. Pemanggil: orkestrator skill tulis-artikel.

  python3 gabung-caption.py <folder-artikel>

caption.json: {"threads": "..."}. Hanya kunci yang dikenal skema (threads)
yang disalin; sisanya diabaikan agar payload tetap lolos strictObject.
Validasi isi dilakukan articles:check --social, bukan di sini.
"""
import json
import os
import sys

if len(sys.argv) != 2:
    sys.exit("Pakai: gabung-caption.py <folder-artikel>")
d = sys.argv[1]
payload_path = os.path.join(d, "payload.json")
caption = json.load(open(os.path.join(d, "caption.json"), encoding="utf-8"))
payload = json.load(open(payload_path, encoding="utf-8"))
social = {k: caption[k].strip() for k in ("threads",) if isinstance(caption.get(k), str) and caption[k].strip()}
if not social:
    sys.exit("caption.json tidak berisi caption yang sah (threads)")
payload["social"] = social
tmp = payload_path + ".tmp"
with open(tmp, "w", encoding="utf-8") as f:
    json.dump(payload, f, ensure_ascii=False, indent=2)
    f.write("\n")
os.replace(tmp, payload_path)
print("social.threads:", len(social["threads"]), "karakter")
