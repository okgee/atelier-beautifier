# EastBridge 办公自动化 RL 环境样例（Harbor 格式）

三个原创、未公开、可自动判分的 Agent 任务，取自跨境代购公司的真实业务流程。
每个任务目录符合 Harbor 规范：`task.toml` · `instruction.md` · `environment/Dockerfile` · `solution/solve.sh` · `tests/test.sh`。

| 任务 | 考点 | 难度 | 判分项 | Oracle | NOP |
|---|---|---|---|---|---|
| `office-order-reconcile` | 订单-付款-退款多表对账、大小写无关匹配、时间优先、业务规则异常分类 | medium | 9 | 1.0 | 0 |
| `shipping-rate-engine` | 区域查表、体积重、ceil 阶梯计费、偏远前缀、超限/不可达、2 位小数 | medium | 11 | 1.0 | 0 |
| `support-rota-conflicts` | 跨时区班次转 UTC、区间相交、假日本地日期、多类事件不同规则 | hard | 10 | 1.0 | 0 |

**验证方式**：Docker 构建 `environment/Dockerfile` → 容器内执行 `solution/solve.sh` 后跑 `tests/test.sh`（Oracle），
以及不执行 solve 直接跑 test（NOP）。三组结果均为 Oracle 1.0 / NOP 0（在 Docker 29 上实测）。

**部分分**：每个 `test.sh` 按 PASS 项数 / 总项数写 reward（0–1）。

**设计说明**：
- 数据含干扰项（金额差一分、未知邮箱、重复候选、已被使用的付款），防止"看起来对"的解法过判
- 任务相互独立，无网络依赖，标准库即可完成
- `instruction.md` 规则编号与 `test.sh` 检查点一一对应，可追溯

作者：zhengshou · 843532172@qq.com
