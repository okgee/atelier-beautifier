# 自由落体最小二乘拟合

`/workspace/freefall.csv` 是一次自由落体实验：`t_s,y_m`（时间秒、位移米，物体从静止释放，y 向下为正，含测量噪声）。理论：y = ½ g t²。

请写 `/workspace/fit.py` 并运行，产出 `/workspace/fit_result.json`：

1. **线性化拟合**：令 x = t²，则 y = (g/2) x。用**普通最小二乘（无截距）**拟合斜率 k = Σxy / Σx²；则 `g_fit = 2k`（保留 4 位）。
2. **残差**：每个点 `r_i = y_i − k·x_i`；`rss = Σr²`（保留 6 位）；`rmse = sqrt(rss / n)`（保留 6 位）。
3. **斜率标准误**：`se_k = sqrt(rss / (n − 1) / Σx²)`；`se_g = 2·se_k`（保留 4 位）。
4. **95% 置信区间**：`g_lo = g_fit − 1.96·se_g`，`g_hi = g_fit + 1.96·se_g`（各保留 4 位）。
5. **R²**（无截距形式）：`1 − rss / Σy²`（保留 4 位）。
6. **与标准值比较**：`g_std = 9.80665`；`pct_error = 100·(g_fit − g_std) / g_std`（保留 3 位）；`within_2sigma` 为 `abs(g_fit − g_std) < 2·se_g`（布尔）。
7. **离群点**：`|r_i| > 2·rmse` 的点索引列表 `outliers`（0-based，升序）。

输出结构：
```json
{"g_fit": float, "rss": float, "rmse": float, "se_g": float, "g_lo": float, "g_hi": float,
 "r_squared": float, "g_std": 9.80665, "pct_error": float, "within_2sigma": bool, "outliers": [int]}
```
不要用第三方库（无 numpy/scipy）；Python 3.12 标准库 `math` 即可。
