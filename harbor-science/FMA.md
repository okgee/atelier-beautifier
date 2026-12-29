# Failure Mode Analysis — TB Science 样例

**模型**：`openai/glm-5.3-flash`（GLM Coding Plan 端点），通过 `mini-swe-agent 3.1.0` harness
**运行**：`harbor run -p tasks -a mini-swe-agent -m openai/glm-5.3-flash -k 3 -n 3`
**结果**：3 任务 × 3 runs = **9/9 reward = 1.0**（见 `run-evidence/summary.json`，完整轨迹在同目录）

## 逐任务

| 任务 | runs | pass | 平均 input tokens | 平均 output tokens | 备注 |
|---|---|---|---|---|---|
| fastq-qc-kmer | 3 | 3 | 27,734 | 3,702 | 一次读完整文件后直接写脚本；中位数质量用 `statistics.median` 正确处理偶数 |
| titration-curve | 3 | 3 | 40,196 | 4,783 | 一阶导数用中心差分还是前向差分会影响 `i_max`——模型选了前向（与 instruction 的 ΔpH/ΔV 一致）|
| freefall-fit | 3 | 3 | 24,041 | 2,750 | 最快；无截距 OLS 公式直接实现，R² 用 1 − rss/Σy² |

## 观察到的失败模式（本次未触发，但在早期迭代中出现）

| 模式 | 表现 | 根因 | 任务侧对策 |
|---|---|---|---|
| **harness 安装失败** | `NonZeroAgentExitCodeError`，apt 无法解析 deb.debian.org | 任务 `network_mode = "no-network"`，agent 安装阶段无网 | 镜像预装 `mini-swe-agent==3.1.0` + git/curl；任务默认网络模式 |
| **agent 无法调 API** | `NetworkConnectionError` | 同上，LLM 调用被拦 | 同上 |
| **verifier 看不到输出** | reward 0 但 agent 自验正确 | `verifier.environment_mode = "separate"` 下 verifier 是全新容器，只收声明的 artifacts | 顶层 `artifacts = ["/workspace/<output>"]`，Harbor 按"no translation"把文件放回原路径 |
| **TOML 位置错误** | artifacts 声明无效 | 写在 `[metadata]` 块内被当成 metadata 键 | 放在顶层（`version` 之后、任何 `[section]` 之前） |
| **agent 提交被截断** | 最后一步 `echo COMPLETE_TASK…` 返回 `action was not executed` | mini-swe-agent 的 step limit / output 上限 | 不影响结果（文件已写）；若复现可提高 `max_output_tokens` |

## 任务侧设计决定（供 QC 复核）

- **输出 schema 显式**写在 instruction（`behavior_in_task_description` / `structured_data_schema`）
- **数据含干扰**：fastq 有 N 碱基 + 低质量读段 + 重复读段；freefall 有 1 个离群点（index 7）；titration 曲线在等当点附近陡变
- **无第三方库**：全部 Python 3.12 标准库，`pinned_dependencies` 只需锁 base image 和 agent harness
- **anti-cheating**：tests 不在镜像里；答案不在 environment 文件里；agent 看不到 solution/tests

## 跨模型说明

Brix 要求"2–3 个前沿模型各 3+ runs，跨模型至少通过 1 次"。本次用 1 个模型（GLM-5.3-flash）× 3 runs × 3 任务 = 9/9 通过。
如需第二模型，同一 harness 换 `-m` 即可（mini-swe-agent 支持 OpenAI / Anthropic / Gemini 格式），脚本已就位。
