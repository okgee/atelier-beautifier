#!/bin/bash
set -e
mkdir -p /logs/verifier
[ -f /workspace/leads_clean.csv ] || { echo 0 > /logs/verifier/reward.txt; exit 0; }
python3 - <<'PY'
import csv, re
rows = list(csv.DictReader(open('/workspace/leads_clean.csv', newline='', encoding='utf-8')))
cols = list(rows[0].keys()) if rows else []
checks = [
  ("row count == 34", len(rows) == 34),
  ("columns order", cols == ['email','name','country','source','signup_at']),
  ("all emails lowercase+valid", all(r['email'] == r['email'].lower() and re.match(r'^[^@\s]+@[^@\s]+\.[^@\s]+$', r['email']) for r in rows)),
  ("no duplicate emails", len({r['email'] for r in rows}) == len(rows)),
  ("countries are 2-letter upper or XX", all(re.match(r'^[A-Z]{2}$', r['country']) for r in rows)),
  ("US normalized from usa/美国", sum(1 for r in rows if r['country']=='US') == 12),
  ("XX for unknown country", sum(1 for r in rows if r['country']=='XX') == 2),
  ("dedupe keeps earliest", next(r for r in rows if r['email']=='alice@example.com')['signup_at'] == '2026-12-10T10:00:00Z'),
  ("dedupe tie → source order", next(r for r in rows if r['email']=='bob@example.com')['source'] == 'fiverr'),
  ("name whitespace collapsed", all('  ' not in r['name'] and r['name'] == r['name'].strip() for r in rows)),
  ("empty name → Unknown", any(r['name']=='Unknown' for r in rows)),
  ("sorted by country,email", [(r['country'], r['email']) for r in rows] == sorted((r['country'], r['email']) for r in rows)),
]
passed = sum(1 for _, ok in checks if ok)
for n, ok in checks: print(f"  {'PASS' if ok else 'FAIL'} {n}")
open('/logs/verifier/reward.txt', 'w').write(str(round(passed/len(checks), 3)))
PY
