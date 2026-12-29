# 客服排班冲突检测

一家跨境代购公司的客服团队分布在两个时区。`/workspace` 下：

- `agents.json` — 客服：`[{"id":"cs1","tz":"Asia/Shanghai","shift":["09:00","18:00"]}]`（`shift` 为本地时间，周一至周五）
- `calendar.csv` — 本周日程（**UTC** 时间）：`event_id,agent_id,start_utc,end_utc,kind`，`kind` ∈ `shift|meeting|leave|training`
- `holidays.json` — 法定假日：`{"2026-12-25":["CN"],"2026-12-26":["CN"],"2026-12-25":["US"]}`（日期 → 国家代码列表）
- `agent_country.json` — 客服 → 国家：`{"cs1":"CN"}`

请实现 `/workspace/rota.py` 并运行，输出 `/workspace/conflicts.json`，按 `agent_id` 再按 `start_utc` 排序，列出所有问题：

1. **重叠**：同一客服的两个非 `shift` 事件时间区间有交集（`[s1,e1)` 与 `[s2,e2)` 相交当且仅当 `s1 < e2 and s2 < e1`）→ `{"type":"overlap","agent_id","events":[id1,id2]}`，`events` 按字典序。
2. **班外**：`meeting|training` 事件有任何部分落在该客服的 shift 之外（把 shift 按 `tz` 转成 UTC，仅周一至周五）→ `{"type":"outside_shift","agent_id","event":id}`。
3. **假日排班**：`shift` 事件的 UTC 开始日期（按客服本地日期）落在其国家的 holiday 内 → `{"type":"holiday_shift","agent_id","event":id}`。
4. **假日非排班**：`leave` 事件不受影响；`meeting|training` 落在假日**不**算问题（只检查 `shift`）。

不要用任何第三方库；Python 3.12 标准库 `zoneinfo` 可用。不要修改输入文件。
