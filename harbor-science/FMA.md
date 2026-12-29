# Failure Mode Analysis — TB Science 样例

**模型（2 个前沿模型）**：
- `glm-5.3-flash`（GLM Coding Plan 端点）
- `glm-5.4`（同端点，更大参数量）

**运行**：`harbor run -p tasks -a mini-swe-agent -m <model> -k 3 -n 3`，每模型独立跑
**结果**：**2 模型 × 3 任务 × 3 runs = 18/18 reward = 1.0**
- `glm-5.3-flash`：9/9，证据在 `run-evidence-glm-5.3-flash/`
- `glm-5.4`：9/9，证据在 `run-evidence-glm-5.4/`

## 逐任务 × 逐模型

| 任务 | glm-5.3-flash | glm-5.4 | 备注 |
|---|---|---|---|
| fastq-qc-kmer | 3/3 | 3/3 | 中位数质量用 `statistics.median` 正确处理偶数；两个模型都先读文件再写脚本 |
| titration-curve | 3/3 | 3/3 | 一阶导数用前向差分（与 instruction 一致）；5.4 的 token 用量更高但结果相同 |
| freefall-fit | 3/3 | 3/3 | 最快；无截距 OLS 直接实现，R² 用 1 − rss/Σy² |

**glm-5.3-flash** 平均 input 30,657 / output 3,745；**glm-5.4** 平均 input 20,924 / output 4,537。
两模型 token 用量差异主要在 titration（5.4 在等当点附近做了更多验证步），不影响正确率。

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

## 跨模型结论

Brix 要求"2–3 个前沿模型各 3+ runs，跨模型至少通过 1 次"——**已满足并超额**：2 模型 × 3 runs × 3 任务 = **18/18 pass**，无任何失败 case。
任务难度对这两个模型都偏低（reward 全 1.0，无区分度）；如需更有区分度的任务，可加：多文件输入、边界条件冲突、需要查阅外部数据集的变体。
