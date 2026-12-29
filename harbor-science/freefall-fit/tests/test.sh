#!/bin/bash
set -e
mkdir -p /logs/verifier
[ -f /workspace/fit_result.json ] || { echo 0 > /logs/verifier/reward.txt; exit 0; }
python3 - <<'PY'
import json
r = json.load(open('/workspace/fit_result.json'))
near = lambda a, b, tol=1e-4: a is not None and abs(float(a) - b) < tol
checks = [
  ("g_fit", near(r.get('g_fit'), 9.8158, 2e-4)),
  ("rss", near(r.get('rss'), 0.008929, 2e-6)),
  ("rmse", near(r.get('rmse'), 0.021129, 2e-6)),
  ("se_g", near(r.get('se_g'), 0.0051, 2e-4)),
  ("g_lo", near(r.get('g_lo'), 9.8058, 2e-4)),
  ("g_hi", near(r.get('g_hi'), 9.8258, 2e-4)),
  ("r_squared", near(r.get('r_squared'), 1.0, 2e-5)),
  ("g_std", r.get('g_std') == 9.80665),
  ("pct_error", near(r.get('pct_error'), 0.093, 2e-3)),
  ("within_2sigma", r.get('within_2sigma') is True),
  ("outliers", r.get('outliers') == [7]),
  ("ci ordering", float(r.get('g_lo', 1)) < float(r.get('g_fit', 0)) < float(r.get('g_hi', 2))),
]
passed = sum(1 for _, ok in checks if ok)
for n_, ok in checks: print(f"  {'PASS' if ok else 'FAIL'} {n_}")
open('/logs/verifier/reward.txt', 'w').write(str(round(passed / len(checks), 3)))
PY
