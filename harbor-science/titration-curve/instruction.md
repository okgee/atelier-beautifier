# 酸碱滴定曲线与等当点

`/workspace/titration.csv` 是一次 **强碱滴定弱酸** 的实验数据：`volume_naoh_ml,pH`（每行一个滴定点，NaOH 体积递增）。已知：弱酸初始体积 25.00 mL，浓度 0.1000 mol/L；NaOH 浓度 0.1000 mol/L；温度 25 °C。

请写 `/workspace/analyze.py` 并运行，产出 `/workspace/titration_result.json`：

1. **等当点体积** `veq_ml`（理论值，按化学计量比 1:1 计算，保留 2 位）。
2. **半等当点 pH**：体积最接近 `veq_ml / 2` 的数据点对应的 pH → `ph_half_eq`（直接取数据里的值）。**若两个点到 `veq_ml/2` 的距离相等（平局），取体积较小的那个**。
3. **pKa 估计**：半等当点时 pH ≈ pKa，`pka_est = ph_half_eq`（保留 2 位）。
4. **pH 突跃范围**：对相邻点计算一阶导数 `ΔpH/ΔV = (pH[i] − pH[i−1]) / (V[i] − V[i−1])`（i ≥ 1），取导数最大的 `i` 作为 `i_max`（0-based，即**后一个点**的索引；平局取较小的 i）。突跃范围 `jump_start_ml = V[i_max − 1]`、`jump_end_ml = V[i_max]`；`max_dpH_dV` 为该最大导数（保留 4 位）。
5. **缓冲区间**：pH 在 `[pka_est - 1, pka_est + 1]` 内的数据点对应的体积范围 `buffer_start_ml`/`buffer_end_ml`（最小/最大体积，保留 2 位）。
6. **数据质量**：`n_points` 数据点数；`is_monotonic` 体积是否严格递增（`true/false`）；`ph_min`/`ph_max`（保留 2 位）。

输出结构：
```json
{"veq_ml": float, "ph_half_eq": float, "pka_est": float, "i_max": int,
 "jump_start_ml": float, "jump_end_ml": float, "max_dpH_dV": float,
 "buffer_start_ml": float, "buffer_end_ml": float,
 "n_points": int, "is_monotonic": bool, "ph_min": float, "ph_max": float}
```
不要用第三方库（无 numpy/scipy）；Python 3.12 标准库。
