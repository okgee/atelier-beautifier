# API 日志异常检测

`/workspace/access.log` 是一个代购平台 API 一天的访问日志（ nginx combined 格式，每行一条）。**其中混杂了少量格式损坏的行、以及来自爬虫的请求**。请写 `/workspace/analyze.py` 并运行，产出 `/workspace/report.json`：

1. **解析**：每行格式 `IP - - [time] "METHOD path HTTP/x" status bytes "referer" "ua"`。无法解析的行计入 `malformed_lines`，不参与其他统计。
2. **爬虫过滤**：`ua` 含（不区分大小写）`bot|crawl|spider|curl|python-requests|wget|headless` 的请求归为爬虫，计入 `crawler_requests`，不参与 3–5。
3. **按小时统计**：对非爬虫的 `2xx/3xx` 请求，按 `time` 的小时（00–23）计数。输出 `hourly_counts`（24 个整数，索引 = 小时）。
4. **错误率**：非爬虫请求中，`5xx / 总数`，保留 3 位小数。
5. **异常小时**：对 `hourly_counts`，某小时的请求数 **> 均值 + 2×标准差**（均值和标准差都基于这 24 个值，总体标准差）→ 列入 `anomaly_hours`（整数列表，升序）。
6. **Top 路径**：非爬虫请求中按 `path`（去掉 query string）计数，输出前 5 个 `[path, count]`，按 count 降序、path 升序。

输出结构：
```json
{"total_lines": int, "malformed_lines": int, "crawler_requests": int,
 "hourly_counts": [24 ints], "error_rate": float, "anomaly_hours": [ints], "top_paths": [[path, count] × 5]}
```
不要用第三方库；只用 Python 3.12 标准库。
