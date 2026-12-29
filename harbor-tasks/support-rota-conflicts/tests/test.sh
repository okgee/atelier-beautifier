#!/bin/bash
set -e
mkdir -p /logs/verifier
[ -f /workspace/conflicts.json ] || { echo 0 > /logs/verifier/reward.txt; exit 0; }
python3 - <<'PY'
import json
got = json.load(open('/workspace/conflicts.json'))
# ordering: agent_id asc, then start_utc asc (start_utc taken from calendar.csv; overlap uses its earliest event)
import csv as _csv
_start = {}
for _r in _csv.DictReader(open('/workspace/calendar.csv', newline='', encoding='utf-8')):
    _start[_r['event_id']] = _r['start_utc']
def _k(c):
    ids = c['events'] if c['type'] == 'overlap' else [c['event']]
    return (c['agent_id'], min(_start[i] for i in ids))
order_ok = all(_k(got[i-1]) <= _k(got[i]) for i in range(1, len(got)))
S = set()
for c in got:
    S.add((c['type'], c['agent_id'], tuple(c['events']) if c['type'] == 'overlap' else c.get('event')))
checks = [
  ("sorted by agent_id,event", order_ok),
  ('overlap cs1 E003/E004', ('overlap','cs1',('E003','E004')) in S),
  ('no overlap cs2 shift vs meeting (shift excluded)', not any(c[0]=='overlap' and c[1]=='cs2' for c in S)),
  ('outside_shift cs1 E005', ('outside_shift','cs1','E005') in S),
  ('outside_shift cs2 E007', ('outside_shift','cs2','E007') in S),
  ('no outside_shift for E003', ('outside_shift','cs1','E003') not in S),
  ('holiday_shift cs1 E001 (CN)', ('holiday_shift','cs1','E001') in S),
  ('holiday_shift cs3 E009 (US)', ('holiday_shift','cs3','E009') in S),
  ('no holiday_shift cs2 on 12-26? (GB not holiday)', ('holiday_shift','cs2','E010') not in S),
  ('leave never flagged', not any(c[2]=='E002' for c in S if len(c)>2)),
  ('count == 5', len(S) == 5),
]
passed = sum(1 for _, ok in checks if ok)
for n, ok in checks: print(f"  {'PASS' if ok else 'FAIL'} {n}")
open('/logs/verifier/reward.txt','w').write(str(round(passed/len(checks),3)))
PY
