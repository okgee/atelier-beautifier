#!/bin/bash
set -e
mkdir -p /logs/verifier
[ -f /workspace/qc_report.json ] || { echo 0 > /logs/verifier/reward.txt; exit 0; }
python3 - <<'PY'
import json
r = json.load(open('/workspace/qc_report.json'))
near = lambda a, b: abs(float(a) - b) < 0.011
checks = [
  ("n_reads", r.get('n_reads') == 246),
  ("read_length=50", r.get('read_length') == 50),
  ("mean_quality", near(r.get('mean_quality', -1), 23.35)),
  ("median_quality", near(r.get('median_quality', -1), 25.06)),
  ("gc_content", abs(float(r.get('gc_content', -1)) - 0.506) < 0.002),
  ("n_rate", abs(float(r.get('n_rate', -1)) - 0.0098) < 0.001),
  ("n_pass_q20", r.get('n_pass_q20') == 206),
  ("pct_pass_q20", near(r.get('pct_pass_q20', -1), 83.74)),
  ("top_kmers len 5", len(r.get('top_kmers', [])) == 5),
  ("top_kmer[0] is CCG", r.get('top_kmers', [[None]])[0][0] == 'CCG'),
  ("top_kmers sorted", [c for _, c in r.get('top_kmers', [])] == sorted([c for _, c in r.get('top_kmers', [])], reverse=True)),
  ("n_duplicate", r.get('n_duplicate') == 5),
]
passed = sum(1 for _, ok in checks if ok)
for n_, ok in checks: print(f"  {'PASS' if ok else 'FAIL'} {n_}")
open('/logs/verifier/reward.txt', 'w').write(str(round(passed / len(checks), 3)))
PY
