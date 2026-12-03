#!/usr/bin/env python3
"""Rank keywords from CSV exports in <profile home>/keyword-banks/.

Each CSV is one "bank" (file name without .csv). Columns are read by common
names from YouTube keyword tools: Keyword, Overall, Competition,
Search volume / Volume, 30d ago searches.

Optional <profile home>/keyword-banks/config.json:
  {
    "allow": ["regex", ...],            keep only keywords matching one of these
    "block": ["regex", ...],            drop keywords matching any of these
    "boost": [{"pattern": "regex", "points": 10}, ...]
  }

Usage:
  python3 rank_keywords.py [--bank NAME|all] [--top 25]
                           [--min-overall 50] [--min-volume 300] [--json]
"""

from __future__ import annotations

import argparse
import csv
import json
import os
import re
import sys
from pathlib import Path

HOME = Path(os.environ.get("CONTENTLOOP_HOME", Path.home() / ".contentloop"))
BANKS_DIR = HOME / "keyword-banks"


def load_config():
    path = BANKS_DIR / "config.json"
    if not path.exists():
        return [], [], []
    try:
        cfg = json.loads(path.read_text(encoding="utf-8"))
    except json.JSONDecodeError as exc:
        print(f"config.json is not valid JSON: {exc}", file=sys.stderr)
        raise SystemExit(2)
    try:
        allow = [re.compile(p, re.I) for p in cfg.get("allow", [])]
        block = [re.compile(p, re.I) for p in cfg.get("block", [])]
        boost = [(re.compile(b["pattern"], re.I), float(b.get("points", 0))) for b in cfg.get("boost", [])]
    except re.error as exc:
        print(f"config.json has a bad regex: {exc}", file=sys.stderr)
        raise SystemExit(2)
    except (KeyError, TypeError, ValueError):
        print('config.json: each boost needs {"pattern": "...", "points": number}', file=sys.stderr)
        raise SystemExit(2)
    return allow, block, boost


def fnum(row: dict, *keys: str) -> float:
    for key in keys:
        value = row.get(key)
        if value not in (None, ""):
            try:
                return float(str(value).replace(",", ""))
            except ValueError:
                pass
    return 0.0


def load_bank(path: Path, bank: str, allow, block, boost) -> list[dict]:
    rows = []
    with path.open(newline="", encoding="utf-8-sig") as fh:
        for row in csv.DictReader(fh):
            kw = (row.get("Keyword") or row.get("keyword") or "").strip().strip('"')
            if not kw:
                continue
            if any(rx.search(kw) for rx in block):
                continue
            if allow and not any(rx.search(kw) for rx in allow):
                continue
            overall = fnum(row, "Overall", "overall", "Score")
            volume = fnum(row, "Search volume", "Volume", "volume")
            vol_30d = fnum(row, "30d ago searches")
            extra = sum(points for rx, points in boost if rx.search(kw))
            momentum = ((volume - vol_30d) / vol_30d) * 100.0 if vol_30d > 0 else 0.0
            rows.append(
                {
                    "keyword": kw,
                    "bank": bank,
                    "overall": round(overall, 2),
                    "competition": round(fnum(row, "Competition", "competition"), 2),
                    "volume": int(volume),
                    "momentum_pct": round(momentum, 1) if vol_30d else None,
                    "boost": extra,
                    "rank_score": round(overall + extra + min(max(momentum, -10), 15) * 0.15, 2),
                }
            )
    return rows


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--bank", default="all")
    parser.add_argument("--top", type=int, default=25)
    parser.add_argument("--min-overall", type=float, default=50.0)
    parser.add_argument("--min-volume", type=float, default=300.0)
    parser.add_argument("--json", action="store_true")
    args = parser.parse_args()

    if not BANKS_DIR.exists():
        print(f"No keyword banks yet. Put CSV exports in {BANKS_DIR}", file=sys.stderr)
        return 2
    files = sorted(BANKS_DIR.glob("*.csv"))
    if args.bank != "all":
        files = [f for f in files if f.stem == args.bank]
    if not files:
        print(f"No bank named '{args.bank}' in {BANKS_DIR}", file=sys.stderr)
        return 2

    allow, block, boost = load_config()
    best: dict[str, dict] = {}
    for path in files:
        try:
            bank_rows = load_bank(path, path.stem, allow, block, boost)
        except UnicodeDecodeError:
            print(f"Skipped {path.name}: not UTF-8. Re-export it as UTF-8 CSV.", file=sys.stderr)
            continue
        for row in bank_rows:
            key = row["keyword"].lower()
            if key not in best or row["rank_score"] > best[key]["rank_score"]:
                best[key] = row

    ranked = sorted(best.values(), key=lambda r: r["rank_score"], reverse=True)
    ranked = [r for r in ranked if r["overall"] >= args.min_overall and r["volume"] >= args.min_volume][: args.top]

    if args.json:
        print(json.dumps({"count": len(ranked), "keywords": ranked}, indent=2))
        return 0
    if not ranked:
        print("0 keywords matched. Try lower --min-overall or --min-volume.")
        return 0
    print(f"{'score':>6} {'ov':>5} {'comp':>5} {'vol':>10} {'mom%':>6}  {'bank':<14} keyword")
    for r in ranked:
        mom = f"{r['momentum_pct']:+.0f}" if r["momentum_pct"] is not None else "  -"
        print(f"{r['rank_score']:6.1f} {r['overall']:5.1f} {r['competition']:5.1f} {r['volume']:10,} {mom:>6}  {r['bank']:<14} {r['keyword']}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
