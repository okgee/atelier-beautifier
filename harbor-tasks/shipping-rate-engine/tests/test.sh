#!/bin/bash
set -e
mkdir -p /logs/verifier
[ -f /workspace/quotes.json ] || { echo 0 > /logs/verifier/reward.txt; echo "missing quotes.json"; exit 0; }
python3 - <<'PY'
import json
got = {q['parcel_id']: q for q in json.load(open('/workspace/quotes.json'))}
checks = []
def near(a, b): return abs(float(a) - float(b)) < 0.006
# P1: US 2.4kg 30x20x10 → vol=1.2, billable 2.4 → base 9.5+ceil(1.4)*3.2=15.9? ceil(1.4)=2 → 9.5+6.4=15.9; fuel 1.908→1.91; remote 0; total 17.81
p = got.get('P001', {}); checks += [('P001 billable', near(p.get('billable_kg', -1), 2.4)), ('P001 base', near(p.get('base', -1), 15.9)), ('P001 total', near(p.get('total_usd', -1), 17.81))]
# P2: GB 0.3kg 60x40x30 → vol 14.4 → billable 14.4 → Z2 rules
p = got.get('P002', {}); checks += [('P002 billable=volumetric', near(p.get('billable_kg', -1), 14.4))]
# P3: FR not in zones → no-zone
p = got.get('P003', {}); checks += [('P003 no-zone', p.get('quotable') is False and p.get('reason') == 'no-zone')]
# P4: US 150cm long → oversize
p = got.get('P004', {}); checks += [('P004 oversize', p.get('quotable') is False and p.get('reason') == 'oversize')]
# P5: US remote postcode 99501 → remote 4.0
p = got.get('P005', {}); checks += [('P005 remote applied', near(p.get('remote', -1), 4.0))]
# P6: US exactly 1.0kg → base = first_kg only
p = got.get('P006', {}); checks += [('P006 base=first_kg', near(p.get('base', -1), 9.5))]
# P7: US 31kg → oversize by weight
p = got.get('P007', {}); checks += [('P007 oversize-weight', p.get('quotable') is False and p.get('reason') == 'oversize')]
# P8: JP 5.0kg Z3
p = got.get('P008', {}); checks += [('P008 zone', p.get('zone') == 'Z3')]
# rounding & order
checks += [('all amounts 2dp', all(len(str(q.get(k, 0)).split('.')[-1]) <= 2 for q in got.values() for k in ('base','fuel','remote','total_usd') if k in q))]
passed = sum(1 for _, ok in checks if ok)
for n, ok in checks: print(f"  {'PASS' if ok else 'FAIL'} {n}")
open('/logs/verifier/reward.txt', 'w').write(str(round(passed / len(checks), 3)))
PY
