#!/bin/bash
set -e
cat > /workspace/clean.py <<'PY'
import csv, re
COUNTRY = {'us':'US','usa':'US','united states':'US','美国':'US','gb':'GB','uk':'GB','united kingdom':'GB','英国':'GB','de':'DE','germany':'DE','德国':'DE','fr':'FR','france':'FR','法国':'FR','jp':'JP','japan':'JP','日本':'JP','cn':'CN','china':'CN','中国':'CN'}
EMAIL = re.compile(r'^[^@\s]+@[^@\s]+\.[^@\s]+$')
rows = list(csv.DictReader(open('/workspace/leads_raw.csv', newline='', encoding='utf-8')))
best = {}
for r in rows:
    email = (r['email'] or '').strip().lower()
    if not EMAIL.match(email): continue
    country = COUNTRY.get((r['country'] or '').strip().lower(), 'XX')
    name = re.sub(r'\s+', ' ', (r['name'] or '').strip()) or 'Unknown'
    row = {'email': email, 'name': name, 'country': country, 'source': (r['source'] or '').strip(), 'signup_at': (r['signup_at'] or '').strip()}
    k = email
    if k not in best or (row['signup_at'], row['source']) < (best[k]['signup_at'], best[k]['source']):
        best[k] = row
out = sorted(best.values(), key=lambda x: (x['country'], x['email']))
with open('/workspace/leads_clean.csv', 'w', newline='', encoding='utf-8') as f:
    w = csv.DictWriter(f, fieldnames=['email','name','country','source','signup_at']); w.writeheader(); w.writerows(out)
print(f'{len(out)} rows')
PY
python3 /workspace/clean.py
