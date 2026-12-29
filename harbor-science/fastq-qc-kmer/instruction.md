# FASTQ 质控与 k-mer 统计

`/workspace/reads.fastq` 是一个 Illumina 测序输出（4 行/读段：header、序列、`+`、质量行，Phred+33）。请写 `/workspace/qc.py` 并运行，产出 `/workspace/qc_report.json`：

1. **读段数** `n_reads`；**读长分布**：所有读段长度相同则为该值，否则为 `null`（字段 `read_length`）。
2. **每读段平均质量**：质量字符 − 33 求均值；报告全体读段的均值 `mean_quality`（保留 2 位）和 **中位数** `median_quality`（保留 2 位；偶数个读段取中间两值平均）。
3. **GC 含量**：全部序列中 G+C 占 A+C+G+T 的比例 `gc_content`（保留 4 位；忽略 N）。
4. **N 碱基比例** `n_rate`（保留 4 位）。
5. **质量过滤**：按每读段平均质量 ≥ `Q20`（即 20.0）过滤，`n_pass_q20` 为通过数；`pct_pass_q20` 保留 2 位（百分比，0–100）。
6. **k-mer**（k=3）：统计**过滤后**读段的全部 3-mer，输出出现次数最高的 5 个 `top_kmers`（`[[kmer, count], …]`，按 count 降序、kmer 字典序升序）。k-mer 内含 N 则跳过。
7. **重复读段**：过滤后完全相同的序列视为重复，`n_duplicate` 为去重后减少的条数。

输出结构：
```json
{"n_reads": int, "read_length": int|null, "mean_quality": float, "median_quality": float,
 "gc_content": float, "n_rate": float, "n_pass_q20": int, "pct_pass_q20": float,
 "top_kmers": [[str,int]×5], "n_duplicate": int}
```
不要用第三方库；Python 3.12 标准库。
