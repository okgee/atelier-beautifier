#!/bin/bash
set -e
cat > /workspace/qc.py <<'PY'
import json, statistics
from collections import Counter
reads = []
with open('/workspace/reads.fastq', encoding='utf-8') as f:
    while True:
        h = f.readline()
        if not h: break
        seq = f.readline().strip(); f.readline(); q = f.readline().strip()
        reads.append((seq, [ord(c) - 33 for c in q]))
n = len(reads)
lengths = {len(s) for s, _ in reads}
read_length = lengths.pop() if len(lengths) == 1 else None
per_read_q = [sum(qs) / len(qs) for _, qs in reads]
mean_q = round(sum(per_read_q) / n, 2); med_q = round(statistics.median(per_read_q), 2)
bases = ''.join(s for s, _ in reads)
acgt = sum(bases.count(b) for b in 'ACGT'); gc = bases.count('G') + bases.count('C')
gc_content = round(gc / acgt if acgt else 0.0, 4); n_rate = round(bases.count('N') / len(bases) if bases else 0.0, 4)
passed = [s for (s, qs), mq in zip(reads, per_read_q) if mq >= 20.0]
n_pass = len(passed); pct = round(100.0 * n_pass / n, 2)
km = Counter()
for s in passed:
    for i in range(len(s) - 2):
        k = s[i:i+3]
        if 'N' not in k: km[k] += 1
top = sorted(km.items(), key=lambda x: (-x[1], x[0]))[:5]
n_dup = n_pass - len(set(passed))
out = {'n_reads': n, 'read_length': read_length, 'mean_quality': mean_q, 'median_quality': med_q, 'gc_content': gc_content,
       'n_rate': n_rate, 'n_pass_q20': n_pass, 'pct_pass_q20': pct, 'top_kmers': [[k, c] for k, c in top], 'n_duplicate': n_dup}
json.dump(out, open('/workspace/qc_report.json', 'w'), indent=2); print(json.dumps(out))
PY
python3 /workspace/qc.py
