#!/bin/bash
set -e
cat > /workspace/analyze.py <<'PY'
import re, json, math, statistics
LINE = re.compile(r'^(\S+) \S+ \S+ \[(\d{2}/\w{3}/\d{4}:\d{2}):\d{2}:\d{2} [+-]\d{4}\] "(\S+) (\S+) [^"]*" (\d{3}) (\S+) "([^"]*)" "([^"]*)"$')
BOT = re.compile(r'bot|crawl|spider|curl|python-requests|wget|headless', re.I)
total = malformed = crawlers = 0
hourly = [0]*24; errs = 0; good = 0; paths = {}
for raw in open('/workspace/access.log', encoding='utf-8', errors='replace'):
    raw = raw.rstrip('\n')
    if not raw.strip(): continue
    total += 1
    m = LINE.match(raw)
    if not m: malformed += 1; continue
    ip, t, meth, path, status, nbytes, ref, ua = m.groups()
    if BOT.search(ua): crawlers += 1; continue
    good += 1
    st = int(status)
    if 500 <= st < 600: errs += 1
    if 200 <= st < 400:
        hh = int(t.split(':')[1]); hourly[hh] += 1
    p = path.split('?')[0]; paths[p] = paths.get(p, 0) + 1
mean = statistics.mean(hourly); sd = statistics.pstdev(hourly)
anom = sorted(h for h, c in enumerate(hourly) if c > mean + 2*sd)
top = sorted(paths.items(), key=lambda x: (-x[1], x[0]))[:5]
out = {'total_lines': total, 'malformed_lines': malformed, 'crawler_requests': crawlers, 'hourly_counts': hourly,
       'error_rate': round(errs/good, 3) if good else 0.0, 'anomaly_hours': anom, 'top_paths': [[p, c] for p, c in top]}
json.dump(out, open('/workspace/report.json', 'w'), indent=2)
print(json.dumps(out))
PY
python3 /workspace/analyze.py
