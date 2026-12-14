#!/usr/bin/env python3
"""Work out the last day to claim a price-drop refund.

Examples:
  python3 deadline.py --store bestbuy --purchased 2026-11-20
  python3 deadline.py --store "Macy's" --purchased 2026-12-01 --today 2026-12-14
  python3 deadline.py --store other --days 10 --purchased 2026-12-01
  python3 deadline.py --list

The store rules are built into this file (between the RULES markers), so the
script works on its own. Only the Python standard library is used.
"""
from __future__ import annotations

import argparse
import json
import re
import sys
from datetime import date, datetime, timedelta

try:
    from zoneinfo import ZoneInfo
except ImportError:  # Python < 3.9
    ZoneInfo = None

# --- RULES START: generated from the PriceDrop Buddy app by `npm run skill`. Do not edit by hand. ---
RULES = {
    "last_checked": "2026-12-14",
    "stores": {
        "bestbuy": {
            "name": "Best Buy",
            "days": 15,
            "how_to_claim": "Use Best Buy's online chat or visit a store with your receipt.",
            "holidays": [
                {
                    "name": "Best Buy Holiday Price Match Guarantee",
                    "buy_from": "2026-10-30",
                    "buy_to": "2026-12-31",
                    "claim_by": "2027-01-15"
                }
            ]
        },
        "target": {
            "name": "Target",
            "days": 14,
            "how_to_claim": "Use Target's online chat or visit Guest Services with your receipt.",
            "holidays": [
                {
                    "name": "Target Holiday Price Match Guarantee",
                    "buy_from": "2026-11-01",
                    "buy_to": "2026-12-24",
                    "claim_by": "2026-12-24"
                }
            ]
        },
        "homedepot": {
            "name": "Home Depot",
            "days": 30,
            "how_to_claim": "Visit the store's customer service desk with your receipt.",
            "holidays": []
        },
        "costco": {
            "name": "Costco",
            "days": 30,
            "how_to_claim": "Visit the membership or returns counter with your receipt.",
            "holidays": []
        },
        "kohls": {
            "name": "Kohl's",
            "days": 14,
            "how_to_claim": "Visit a Kohl's store with your receipt. For Kohls.com orders, contact Kohl's Customer Service.",
            "holidays": []
        },
        "macys": {
            "name": "Macy's",
            "days": 10,
            "how_to_claim": "Visit a Macy's store with your receipt. For online orders, call 1-800-289-6229 with your order number.",
            "holidays": [
                {
                    "name": "Macy's Holiday Price Match Guarantee",
                    "buy_from": "2026-11-12",
                    "buy_to": "2026-12-24",
                    "claim_by": "2026-12-24"
                }
            ]
        },
        "gap": {
            "name": "Gap, Old Navy or Banana Republic",
            "days": 14,
            "how_to_claim": "Take your receipt to the store. For online orders, contact that brand's customer service.",
            "holidays": []
        }
    }
}
# --- RULES END ---

# Other ways people write store names -> the id in stores.json.
ALIASES = {
    "best buy": "bestbuy",
    "the home depot": "homedepot",
    "home depot": "homedepot",
    "costco wholesale": "costco",
    "kohl's": "kohls",
    "macy's": "macys",
    "old navy": "gap",
    "banana republic": "gap",
    "gap factory": "gap",
}


def load_rules() -> dict:
    return RULES


def parse_day(text: str) -> date:
    return datetime.strptime(text, "%Y-%m-%d").date()


def today_eastern() -> date:
    if ZoneInfo is not None:
        try:
            return datetime.now(ZoneInfo("America/New_York")).date()
        except Exception:
            pass
    return date.today()


def store_key(text: str) -> str:
    key = text.strip().lower()
    key = re.sub(r"\.com$", "", key)
    return ALIASES.get(key, re.sub(r"[^a-z]", "", key))


def work_out(store: str, purchased: date, today: date, days: int | None = None, rules: dict | None = None) -> dict:
    rules = rules or load_rules()
    rule = rules["stores"].get(store_key(store))
    if rule is None and days is None:
        raise ValueError(f"No rule for store '{store}'. Pass --days N with the store's number of days.")
    window = days if days is not None else rule["days"]
    normal = purchased + timedelta(days=window)
    deadline, used = normal, f"{window}-day window"
    for h in (rule or {}).get("holidays", []):
        if parse_day(h["buy_from"]) <= purchased <= parse_day(h["buy_to"]):
            if parse_day(h["claim_by"]) > normal:
                deadline, used = parse_day(h["claim_by"]), h["name"]
            break
    left = (deadline - today).days
    return {
        "store": rule["name"] if rule else store,
        "purchased": purchased.isoformat(),
        "claim_by": deadline.isoformat(),
        "days_left": left,
        "status": "closed" if left < 0 else ("last day" if left == 0 else "open"),
        "rule": used,
        "how_to_claim": rule["how_to_claim"] if rule else "Check the store's price adjustment policy.",
        "rules_last_checked": rules["last_checked"],
    }


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description="Price-drop refund deadline")
    ap.add_argument("--store", help="store name or id, e.g. bestbuy, target, \"Macy's\"; any name with --days")
    ap.add_argument("--purchased", help="purchase date, YYYY-MM-DD")
    ap.add_argument("--today", help="today's date, YYYY-MM-DD (default: today in US Eastern time)")
    ap.add_argument("--days", type=int, help="window in days, for stores not listed")
    ap.add_argument("--json", action="store_true", help="print JSON")
    ap.add_argument("--list", action="store_true", help="list the stores and rules")
    a = ap.parse_args(argv)
    rules = load_rules()

    if a.list:
        print(f"Rules last checked {rules['last_checked']}")
        for k, r in rules["stores"].items():
            extra = "; ".join(f"{h['name']}: bought {h['buy_from']} to {h['buy_to']}, claim by {h['claim_by']}"
                              for h in r["holidays"])
            print(f"{k}: {r['name']}, {r['days']} days" + (f" ({extra})" if extra else ""))
        return 0
    if not a.store or not a.purchased:
        ap.error("--store and --purchased are required")
    try:
        result = work_out(a.store, parse_day(a.purchased),
                          parse_day(a.today) if a.today else today_eastern(), a.days, rules)
    except ValueError as e:
        print(e, file=sys.stderr)
        return 2
    if a.json:
        print(json.dumps(result, indent=2))
    else:
        r = result
        when = {"closed": f"closed {-r['days_left']} day(s) ago", "last day": "today is the last day"}.get(
            r["status"], f"{r['days_left']} day(s) left")
        print(f"{r['store']}, bought {r['purchased']}: claim by {r['claim_by']} ({when}). Rule: {r['rule']}.")
        print(f"How to claim: {r['how_to_claim']}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
