#!/usr/bin/env python3
"""Cetak hanya bagian spec agent site yang dibutuhkan satu role, supaya
subagent tidak membaca seluruh agent-spec.json (±74 KB, ±20 ribu token).

  python3 .claude/skills/tulis-artikel/scripts/spec.py riset <site>
  python3 .claude/skills/tulis-artikel/scripts/spec.py tulis <site> <kategori> <bentuk>
  python3 .claude/skills/tulis-artikel/scripts/spec.py periksa <site> <kategori>

Sumber tetap agent-spec.json dan GENERAL_RULES (brief.ts); script ini hanya
memilih bagian, tidak mengubah isi aturan.
"""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[4]


def spec(site):
    return json.loads((ROOT / f"apps/web/scripts/sites/{site}/agent-spec.json").read_text())


def general_rules():
    src = (ROOT / "packages/core/src/generated/brief.ts").read_text()
    m = re.search(r"export const GENERAL_RULES = `(.*?)`", src, re.S)
    return m.group(1) if m else "(GENERAL_RULES tidak ditemukan di brief.ts)"


def out(title, value):
    print(f"## {title}")
    print(value if isinstance(value, str) else json.dumps(value, ensure_ascii=False, indent=1))
    print()


def main(argv):
    if len(argv) < 2 or argv[0] not in ("riset", "tulis", "periksa"):
        print(__doc__)
        return 2
    role, site = argv[0], argv[1]
    s = spec(site)
    if role == "riset":
        out("ruleLanguage.stopRule", s["ruleLanguage"]["stopRule"])
        out("categories (ringkas)", {k: {"name": v["name"], "parent": v.get("parentSlug"), "topicScope": v["topicScope"], "sourceHints": v["sourceHints"], "recommendedTags": v["recommendedTags"]} for k, v in s["categories"].items() if isinstance(v, dict)})
        out("categoryRoutingRules", s["categoryRoutingRules"])
        out("articleTypeRules", s["articleTypeRules"])
        out("articleShapes (nama saja)", [k for k in s["articleShapes"] if k != "sequenceSemantics"])
        out("writingRules.research", s["writingRules"]["research"])
        out("writingRules.practiceQuestions", s["writingRules"]["practiceQuestions"])
        latihan = [m for m in s["menusAndClickableMap"]["headerMenu"] if m.get("pageSlug") == "latihan-cpns"]
        if latihan:
            out("Menu Latihan CPNS", latihan[0].get("agentRoutingAction"))
        return 0
    if len(argv) < 3:
        print(__doc__)
        return 2
    kategori = argv[2]
    if kategori not in s["categories"]:
        print(f"kategori {kategori} tidak ada di spec", file=sys.stderr)
        return 2
    if role == "tulis":
        if len(argv) < 4 or argv[3] not in s["articleShapes"]:
            print(f"bentuk wajib salah satu: {[k for k in s['articleShapes'] if k != 'sequenceSemantics']}", file=sys.stderr)
            return 2
        out("GENERAL_RULES (aturan umum semua site)", general_rules())
        out("writingRules", s["writingRules"])
        out("renderingRules (aturan untuk agent)", [{"rule": r["rule"], "agentRule": r.get("agentRule", r.get("behavior"))} for r in s["renderingRules"]])
        out("outputContract", s["outputContract"])
        out(f"categories.{kategori}", s["categories"][kategori])
        out("articleShapes.sequenceSemantics", s["articleShapes"].get("sequenceSemantics"))
        out(f"articleShapes.{argv[3]}", s["articleShapes"][argv[3]])
        if argv[3] == "hub-seri":
            out("seriesAndInternalLinks", s["seriesAndInternalLinks"])
        return 0
    # periksa: hanya aturan yang menentukan benar/salah isi, bukan bentuk payload
    out("writingRules.research", s["writingRules"]["research"])
    out("writingRules.warnings", s["writingRules"]["warnings"])
    out("writingRules.practiceQuestions", s["writingRules"]["practiceQuestions"])
    out(f"categories.{kategori}.topicScope", s["categories"][kategori]["topicScope"])
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
