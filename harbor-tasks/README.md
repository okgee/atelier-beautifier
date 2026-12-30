# EastBridge Agent RL 环境 — 5 个 Harbor 格式任务

原创、未公开、可自动判分，取自跨境代购公司的真实业务流程。覆盖 Brix 采购方向中的 **第 4 类「办公自动化环境」** 与 **第 5 类「通用终端与工具环境」**。

| # | 任务 | 类别 | 考点 | 难度 | 判分项 | Oracle | NOP |
|---|---|---|---|---|---|---|---|
| 1 | `office-order-reconcile` | 办公自动化 | 订单-付款-退款三表对账，大小写无关匹配、时间优先、异常分类 | medium | 9 | 1.0 | 0 |
| 2 | `shipping-rate-engine` | 办公自动化 | 区域查表、体积重、ceil 阶梯计费、偏远前缀、超限/不可达 | medium | 11 | 1.0 | 0 |
| 3 | `support-rota-conflicts` | 办公自动化 | 跨时区班次转 UTC、区间相交、假日本地日期、多类事件不同规则 | hard | 10 | 1.0 | 0 |
| 4 | `api-log-anomalies` | 终端/数据 | nginx 日志解析、爬虫过滤、按小时统计、均值+2σ 异常、Top 路径 | medium | 11 | 1.0 | 0 |
| 5 | `csv-etl-dedupe` | 终端/数据 | 邮箱/国家规范化、按最早时间去重、tie-break、排序输出 | easy | 12 | 1.0 | 0 |

每个任务目录：`task.toml` · `instruction.md` · `environment/Dockerfile` · `solution/solve.sh` · `tests/test.sh`。Python 3.12 标准库即可完成，无网络依赖。

**验证**（Harbor CLI v0.32.0 + Docker 29 实测）——满足 Brix 验收标准全部四项：
- `harbor lint <task>` → **5/5 零告警**
- `harbor check <task>`（独立 LLM 按 Harbor 内置 rubric 评分，11 项/任务）→ **55/55 全 pass**，原始报告见 `check-reports/`
- Oracle：构建 `environment/Dockerfile` → 容器内执行 `solution/solve.sh` 后跑 `tests/test.sh` → **reward 1.0 ×5**
- NOP：跳过 solve 直接 test → **reward 0 ×5**

评估器在过程中抓出并已修复 6 个真实缺陷（见 `check-reports/README.md`）。

**部分分**：`test.sh` 按 PASS 项 / 总项写 reward（0–1）。

**设计要点**：
- 数据含干扰项（金额差一分、未知邮箱、重复候选、已用付款、格式损坏行、query string），"看起来对"的解法过不了
- `instruction.md` 规则编号与 `test.sh` 检查点一一对应，可追溯
- 可按贵方 QC Rubric 补 Failure Mode Analysis 与设计规范文档

作者：zhengshou · admin@aipayminder.com
