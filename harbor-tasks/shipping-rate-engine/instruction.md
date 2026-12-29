# 国际运费报价引擎

`/workspace` 下有：

- `zones.json` — 国家 → 区域码（`{"US":"Z1","GB":"Z2",...}`），未列出的国家属于 `ZX`（不承运）
- `rates.json` — 每个区域的报价规则：
  ```json
  {"Z1": {"first_kg": 9.5, "next_kg": 3.2, "fuel_surcharge": 0.12, "remote_surcharge": 4.0, "remote_postcodes": ["99","98"]},
   "Z2": {...}}
  ```
- `parcels.csv` — 待报价包裹：`parcel_id,country,weight_kg,length_cm,width_cm,height_cm,postcode`

请实现 `/workspace/quote.py` 并运行，输出 `/workspace/quotes.json`（数组，按 `parcel_id` 升序）。每条报价规则：

1. **计费重** = max(实重, 体积重)，体积重 = 长×宽×高(cm) ÷ 5000，向上保留 2 位小数。
2. **基础运费** = `first_kg` + ceil(计费重 − 1) × `next_kg`，计费重 ≤ 1 时只收 `first_kg`。
3. **燃油附加** = 基础运费 × `fuel_surcharge`。
4. **偏远附加**：`postcode` 以 `remote_postcodes` 中任一前缀开头 → 加 `remote_surcharge`。
5. **不可达**：国家不在 `zones.json` → `{"parcel_id":..., "quotable": false, "reason": "no-zone"}`。
6. **超限**：任一边 > 120 cm 或计费重 > 30 kg → `quotable:false, reason:"oversize"`。
7. 可报价的包裹：`{"parcel_id","zone","billable_kg","base","fuel","remote","total_usd"}`，金额全部保留 2 位小数，`total_usd = base + fuel + remote`。

不要修改输入文件。
