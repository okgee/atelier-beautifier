# EastBridge TB Science 样例 — 3 个 Harbor 格式科研任务

面向 Brix「TB Science 风格任务」采购（V2EX #1265211）。原创、未公开、容器化、可自动判分，Harbor 格式。

| 任务 | 学科 | 考点 | 难度 | 判分项 |
|---|---|---|---|---|
| `fastq-qc-kmer` | 生物信息 | FASTQ 解析、Phred 质量、GC/N 含量、Q20 过滤、3-mer 计数、重复检测 | medium | 12 |
| `titration-curve` | 化学 | 强碱滴定弱酸曲线、等当点、半等当点 pKa、一阶导数突跃、缓冲区间 | medium | 13 |
| `freefall-fit` | 物理 | 无截距最小二乘、残差/标准误、95% CI、R²、离群点检测 | medium | 12 |

每个任务：`task.toml` · `instruction.md` · `environment/Dockerfile` · `solution/solve.sh` · `tests/test.sh`。Python 3.12 标准库，无网络依赖。

**镜像预装 agent 工具链**（`mini-swe-agent==3.1.0` + git/curl），这样 agent 阶段不需要网络，任务本身保持 `network_mode = "no-network"`。

## 验收（对照 Brix 四条硬门槛，全部通过）
| 门槛 | 结果 |
|---|---|
| `harbor lint` 无告警 | **3/3 零告警** |
| `harbor check` 质量评估 | **33/33 全 pass**（独立 LLM rubric，原始报告 `check-reports/`） |
| Oracle = 1 / NOP = 0 | **1.0 ×3 / 0 ×3**（Docker 29） |
| **前沿模型实测 2 模型 × 3+ runs** | `harbor run`：mini-swe-agent on `glm-5.3-flash` **和** `glm-5.4`，**2 × 3 任务 × 3 runs = 18/18 reward 1.0**，trajectories 在 `run-evidence-glm-5.3-flash/` 与 `run-evidence-glm-5.4/`，FMA 在 `FMA.md` |

评估器在过程中抓出 2 个规范歧义（半等当点平局无 tie-break、i_max 约定隐式），已修正。

作者：zhengshou · admin@aipayminder.com
