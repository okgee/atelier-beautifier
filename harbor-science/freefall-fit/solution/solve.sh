#!/bin/bash
set -e
cat > /workspace/fit.py <<'PY'
import csv, json, math
rows = list(csv.DictReader(open('/workspace/freefall.csv', newline='', encoding='utf-8')))
t = [float(r['t_s']) for r in rows]; y = [float(r['y_m']) for r in rows]; n = len(t)
x = [ti * ti for ti in t]
sxx = sum(xi * xi for xi in x); sxy = sum(xi * yi for xi, yi in zip(x, y)); syy = sum(yi * yi for yi in y)
k = sxy / sxx; g = round(2 * k, 4)
res = [yi - k * xi for xi, yi in zip(x, y)]
rss = sum(r * r for r in res); rmse = math.sqrt(rss / n)
se_k = math.sqrt(rss / (n - 1) / sxx); se_g = 2 * se_k
r2 = 1 - rss / syy; g_std = 9.80665
out = {'g_fit': g, 'rss': round(rss, 6), 'rmse': round(rmse, 6), 'se_g': round(se_g, 4), 'g_lo': round(g - 1.96 * se_g, 4), 'g_hi': round(g + 1.96 * se_g, 4),
       'r_squared': round(r2, 4), 'g_std': g_std, 'pct_error': round(100 * (g - g_std) / g_std, 3), 'within_2sigma': abs(g - g_std) < 2 * se_g,
       'outliers': [i for i, r in enumerate(res) if abs(r) > 2 * rmse]}
json.dump(out, open('/workspace/fit_result.json', 'w'), indent=2); print(json.dumps(out))
PY
python3 /workspace/fit.py
