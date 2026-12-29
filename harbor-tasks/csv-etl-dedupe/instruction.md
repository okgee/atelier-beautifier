# 客户线索清洗与去重

`/workspace/leads_raw.csv` 是从三个渠道导出的客户线索（字段：`email,name,country,source,signup_at`），存在以下问题，请写 `/workspace/clean.py` 并运行，产出 `/workspace/leads_clean.csv`：

1. **邮箱规范化**：转小写、去首尾空格；格式不是 `x@y.z` 的行**整行删除**。
2. **国家规范化**：统一为两位大写 ISO 码。映射：`us/usa/united states/美国→US`，`gb/uk/united kingdom/英国→GB`，`de/germany/德国→DE`，`fr/france/法国→FR`，`jp/japan/日本→JP`，`cn/china/中国→CN`；无法识别的 → `XX`。
3. **去重**：按规范化后的 `email` 去重；同一 email 多行时**保留 `signup_at` 最早的一行**；若时间相同，保留 `source` 字典序小的。
4. **姓名**：去掉名字中的连续空白和首尾空白；为空的填 `Unknown`。
5. **排序**：按 `country` 升序，再按 `email` 升序。
6. **输出**：与输入相同的列名和顺序，UTF-8，带表头。

不要用第三方库。
