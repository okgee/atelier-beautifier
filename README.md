# Atelier — 作品美化 Agent

[![Live Demo](https://img.shields.io/badge/demo-live%20on%20GitHub%20Pages-1d4ed8)](https://okgee.github.io/atelier-beautifier/)
[![Theme Pack](https://img.shields.io/badge/theme%20pack-10%20genres%20%2B%20HUD%20regex-c9a96e)](https://okgee.github.io/atelier-beautifier/themes.html)
[![Harbor Tasks](https://img.shields.io/badge/Harbor%20tasks-8%20%C2%B7%20lint%200%20%C2%B7%20check%2088%2F88-16a34a)](https://github.com/okgee/atelier-beautifier/tree/main/harbor-tasks)
[![Tests](https://img.shields.io/badge/tests-10%2F10%20%C2%B7%20node--test-0ea5e9)](https://github.com/okgee/atelier-beautifier/tree/main/test)

![cyberpunk](https://raw.githubusercontent.com/okgee/atelier-beautifier/main/theme-pack/preview-jpg/cyberpunk-desktop.jpg)

输入作品的 JSON 设定，分析世界观与玩法，生成一套与题材匹配的高精度交互游玩界面；再通过多轮对话**只改局部**，可逐步撤回。桌面 / 手机自适应。

## 它考三件事
1. **审美**：配色、字体、版式、装饰、状态栏都从题材推导，不是换皮。
2. **精度**：每种题材有独立的版式原型（卷轴 / 横幅 / HUD / 出血边栏 / 信箱 / 浮卡 / 灯笼 / 铭牌），细节到位。
3. **可控**：每条指令只触碰它声明的 spec 路径，其余像素级不变；每一步可撤回。

## 支持的题材（自动识别）
仙侠 · 武侠 · 奇幻 · 科幻 · 赛博朋克 · 悬疑 · 恐怖 · 恋爱 · 历史 · 现代

## 会做的修改
配色（#hex / 颜色名 / 深浅色模式）· 标题字体（衬线 / 无衬线 / 等宽）· 字号 · 状态栏位置（顶 / 左 / 右 / 底）· 改数值 · 加 / 删状态栏 · 标题文案 · 主角名 · 圆角 · 颗粒 / 暗角 · 紧凑 / 宽松 · 撤回 N 步

## CLI
```bash
npx atelier-beautifier ./my-character.json --out ./out
# → out/atelier-<genre>.theme.json  (User Settings → UI Theme → Import)
# → out/atelier-<genre>.hud.json    (Extensions → Regex → Import)
# → out/preview.html
```

## 运行（Web UI）
```bash
npx serve .        # 或任意静态服务器
# 打开 http://localhost:3000
```

## 结构
```
src/design.js   题材 → DesignSpec（配色 / 字体 / 版式 / 状态栏 / 纹理）
src/render.js   DesignSpec → 独立 HTML（CSS 变量 + data-layout 驱动同一套 DOM）
src/edit.js     自然语言 → 精确 patch，带逆操作栈与 diff
src/app.js      编辑器 ↔ 预览 ↔ 对话 的编排
samples.json    三部示例作品（仙侠 / 赛博朋克 / 悬疑）
```

## 导出为 SillyTavern 主题
点「导出酒馆主题」得到 JSON，在酒馆 **User Settings → UI Theme → Import** 导入即可。`st-themes/` 内附三套示例（仙侠 / 赛博朋克 / 悬疑）。

## 其他作品：EastBridge Sourcing

同一套业务流程也做成了一个真实可用的平台——粘贴淘宝 / 1688 / JD 链接，即时美元报价，PayPal 付款，订单跟踪，管理后台。Node 零运行时依赖 + SQLite + Docker，22 个测试，支持反向代理子路径部署。

[![EastBridge](https://raw.githubusercontent.com/okgee/atelier-beautifier/main/portfolio/eastbridge-home-hero.png)](https://www.aipayminder.com/eastbridge/)

| 报价引擎 | 手机端 |
|---|---|
| [![quote](https://raw.githubusercontent.com/okgee/atelier-beautifier/main/portfolio/eastbridge-quote-result.png)](https://www.aipayminder.com/eastbridge/) | [![mobile](https://raw.githubusercontent.com/okgee/atelier-beautifier/main/portfolio/eastbridge-mobile.png)](https://www.aipayminder.com/eastbridge/) |

→ 在线站点：https://www.aipayminder.com/eastbridge/
