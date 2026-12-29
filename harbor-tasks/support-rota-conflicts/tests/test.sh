#!/bin/bash
set -e
mkdir -p /logs/verifier
[ -f /workspace/conflicts.json ] || { echo 0 > /logs/verifier/reward.txt; exit 0; }
python3 - <<'PY'
import json
got = json.load(open('/workspace/conflicts.json'))
S = set()
for c in got:
    S.add((c['type'], c['agent_id'], tuple(c['events']) if c['type'] == 'overlap' else c.get('event')))
expected = {
  ('overlap', 'cs1', ('E003', 'E004')),          # two meetings intersect
  ('outside_shift', 'cs1', 'E005'),               # training 19:00 local, after 18:00
  ('outside_shift', 'cs2', 'E007'),               # meeting crosses shift end
  ('holiday_shift', 'cs1', 'E001'),               # CN shift on 2026-12-25 local
}
forbidden = {
  ('holiday_shift', 'cs3', 'E009'),               # US agent, 12-25 is US holiday → should FLAG... (see below)
}
checks = [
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
