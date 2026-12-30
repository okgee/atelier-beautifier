# 数据集 QC Rubric — Harbor 任务设计规范

适用：本仓库 5 个任务，及后续按本规范产出的任务。

## 1. 任务包完整性（硬性，缺一不收）
| 检查项 | 标准 | 验证方法 |
|---|---|---|
| 文件结构 | `task.toml` · `instruction.md` · `environment/Dockerfile` · `solution/solve.sh` · `tests/test.sh` 齐全 | `tree` 检查 |
| 构建可复现 | `docker build environment/` 在干净机器上 ≤ 5 分钟成功 | CI 冷构建 |
| Oracle = 1.0 | 容器内执行 `solve.sh` 后 `test.sh` 写入 `1.0` | 自动化 trial |
| NOP = 0 | 不执行 `solve.sh`，`test.sh` 写入 `0` | 自动化 trial |
| 无网络依赖 | `[environment] network_mode = "no-network"`，`instruction.md` 只用标准库 | 构建后断网跑 Oracle |

## 2. 题目质量
| 维度 | 合格线 | 优秀线 |
|---|---|---|
| 规则可追溯 | `instruction.md` 每条编号规则 ↔ `test.sh` 至少一个检查点 | 检查点命名含规则编号 |
| 干扰项 | ≥ 2 类（差一分钱、未知键、重复候选、损坏行…） | 干扰项覆盖每条规则的边界 |
| 边界覆盖 | 每条规则至少一个边界用例（=, <, 空, 极值） | 边界用例在 `instruction.md` 中有提示 |
| 确定性 | 输出与顺序完全确定（无随机、无字典序歧义） | 多次运行 byte-equal |
| 难度标注 | `difficulty` 与实际规则数 / 跨表依赖一致 | 有 2–3 个"看似对但错"的陷阱 |

## 3. 判分脚本
| 检查项 | 标准 |
|---|---|
| 部分分 | `reward = passed / total`，保留 3 位小数 |
| 早期返回 | 输出文件缺失 → 写 `0` 并退出，不抛异常 |
| 可读输出 | 每个检查点打印 `PASS/FAIL <name>` |
| 不依赖 locale | 显式 `encoding='utf-8'`，不依赖系统 locale |

## 4. 原创性与合规
- 数据由作者按真实业务规则构造，不复制任何公开 benchmark 或仓库
- 参考解、测试、数据均为原创；不含任何真实个人或雇主数据
- 附作者声明（见 README）

## 5. 失败模式分析（Failure Mode Analysis）模板
对每个任务，用前沿模型实测后填：

| 模型 | 运行 | 通过 | 典型失败 | 归因 |
|---|---|---|---|---|
| model-a | 3 | 2 | 浮点比较未容差 → fee 求和差 0.01 | 规则 4 "保留两位小数" 未明确中间精度 |
| model-b | 3 | 1 | 去重时未先 lower() email | 规则 1 与规则 3 的依赖顺序被忽略 |

归因分类：**规则歧义** / **边界遗漏** / **精度/类型** / **顺序依赖** / **输出格式**。每类对应修改 `instruction.md` 或数据。

---
作者：zhengshou · admin@aipayminder.com
