#!/bin/bash
set -e
cat > /workspace/quote.py <<'PY'
import csv, json, math
zones = json.load(open('/workspace/zones.json')); rates = json.load(open('/workspace/rates.json'))
def r2(x): return round(x + 1e-9, 2)
out = []
for p in csv.DictReader(open('/workspace/parcels.csv', newline='', encoding='utf-8')):
    z = zones.get(p['country'])
    if not z: out.append({'parcel_id': p['parcel_id'], 'quotable': False, 'reason': 'no-zone'}); continue
    L, Wd, H = float(p['length_cm']), float(p['width_cm']), float(p['height_cm'])
    vol = L * Wd * H / 5000; actual = float(p['weight_kg'])
    billable = r2(math.ceil(max(actual, vol) * 100) / 100)
    if max(L, Wd, H) > 120 or billable > 30: out.append({'parcel_id': p['parcel_id'], 'quotable': False, 'reason': 'oversize'}); continue
    rt = rates[z]
    base = rt['first_kg'] + (0 if billable <= 1 else math.ceil(billable - 1) * rt['next_kg'])
    fuel = base * rt['fuel_surcharge']
    remote = rt['remote_surcharge'] if any(p['postcode'].startswith(pre) for pre in rt.get('remote_postcodes', [])) else 0.0
    out.append({'parcel_id': p['parcel_id'], 'zone': z, 'billable_kg': billable, 'base': r2(base), 'fuel': r2(fuel), 'remote': r2(remote), 'total_usd': r2(base + fuel + remote)})
out.sort(key=lambda x: x['parcel_id'])
json.dump(out, open('/workspace/quotes.json', 'w'), indent=2)
print(json.dumps(out))
PY
python3 /workspace/quote.py
