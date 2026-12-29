#!/bin/bash
set -e
cat > /workspace/analyze.py <<'PY'
import csv, json
rows = list(csv.DictReader(open('/workspace/titration.csv', newline='', encoding='utf-8')))
V = [float(r['volume_naoh_ml']) for r in rows]; P = [float(r['pH']) for r in rows]
n = len(V)
veq = round(25.00 * 0.1000 / 0.1000, 2)
i_half = min(range(n), key=lambda i: abs(V[i] - veq / 2)); ph_half = P[i_half]; pka = round(ph_half, 2)
deriv = [(P[i] - P[i-1]) / (V[i] - V[i-1]) for i in range(1, n)]
i_max = max(range(len(deriv)), key=lambda i: deriv[i]) + 1  # index in V/P
jump_s, jump_e = V[i_max - 1], V[i_max]; max_d = round(deriv[i_max - 1], 4)
in_buf = [V[i] for i in range(n) if pka - 1 <= P[i] <= pka + 1]
buf_s, buf_e = (round(min(in_buf), 2), round(max(in_buf), 2)) if in_buf else (None, None)
out = {'veq_ml': veq, 'ph_half_eq': ph_half, 'pka_est': pka, 'i_max': i_max, 'jump_start_ml': jump_s, 'jump_end_ml': jump_e,
       'max_dpH_dV': max_d, 'buffer_start_ml': buf_s, 'buffer_end_ml': buf_e, 'n_points': n,
       'is_monotonic': all(V[i] < V[i+1] for i in range(n-1)), 'ph_min': round(min(P), 2), 'ph_max': round(max(P), 2)}
json.dump(out, open('/workspace/titration_result.json', 'w'), indent=2); print(json.dumps(out))
PY
python3 /workspace/analyze.py
