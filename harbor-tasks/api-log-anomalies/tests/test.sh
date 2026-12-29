#!/bin/bash
set -e
mkdir -p /logs/verifier
[ -f /workspace/report.json ] || { echo 0 > /logs/verifier/reward.txt; exit 0; }
python3 - <<'PY'
import json
r = json.load(open('/workspace/report.json'))
checks = [
  ("total_lines", r.get('total_lines') == 10000),
  ("malformed_lines", r.get('malformed_lines') == 120),
  ("crawler_requests", r.get('crawler_requests') == 950),
  ("hourly length 24", len(r.get('hourly_counts', [])) == 24),
  ("hourly sum == 2xx/3xx non-bot", sum(r.get('hourly_counts', [])) == 7180),
  ("anomaly_hours == [3, 14]", r.get('anomaly_hours') == [3, 14]),
  ("error_rate", abs(r.get('error_rate', -1) - 0.034) < 0.002),
  ("top_paths length 5", len(r.get('top_paths', [])) == 5),
  ("top1 is /api/quote", r.get('top_paths', [[None]])[0][0] == '/api/quote'),
  ("top sorted desc", [c for _, c in r.get('top_paths', [])] == sorted([c for _, c in r.get('top_paths', [])], reverse=True)),
  ("query stripped", all('?' not in p for p, _ in r.get('top_paths', []))),
]
passed = sum(1 for _, ok in checks if ok)
for n, ok in checks: print(f"  {'PASS' if ok else 'FAIL'} {n}")
open('/logs/verifier/reward.txt', 'w').write(str(round(passed/len(checks), 3)))
PY
