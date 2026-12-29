#!/bin/bash
set -e
mkdir -p /logs/verifier
[ -f /workspace/titration_result.json ] || { echo 0 > /logs/verifier/reward.txt; exit 0; }
python3 - <<'PY'
import json
r = json.load(open('/workspace/titration_result.json'))
near = lambda a, b: a is not None and abs(float(a) - b) < 0.011
checks = [
  ("veq_ml = 25.00", near(r.get('veq_ml'), 25.00)),
  ("ph_half_eq", near(r.get('ph_half_eq'), 4.73)),
  ("pka_est", near(r.get('pka_est'), 4.73)),
  ("i_max", r.get('i_max') == 25),
  ("jump_start_ml", near(r.get('jump_start_ml'), 24.00)),
  ("jump_end_ml", near(r.get('jump_end_ml'), 25.00)),
  ("max_dpH_dV", abs(float(r.get('max_dpH_dV', -9)) - 2.59) < 0.02),
  ("buffer_start_ml", near(r.get('buffer_start_ml'), 3.00)),
  ("buffer_end_ml", near(r.get('buffer_end_ml'), 22.00)),
  ("n_points", r.get('n_points') == 51),
  ("is_monotonic", r.get('is_monotonic') is True),
  ("ph_min", near(r.get('ph_min'), 2.88)),
  ("ph_max", near(r.get('ph_max'), 12.52)),
]
passed = sum(1 for _, ok in checks if ok)
for n_, ok in checks: print(f"  {'PASS' if ok else 'FAIL'} {n_}")
open('/logs/verifier/reward.txt', 'w').write(str(round(passed / len(checks), 3)))
PY
