# Atelier 酒馆主题包 · 第一辑（10 套）

SillyTavern（酒馆）可直接导入的 UI 主题，每套对应一种题材，配色 / 字体 / 版式 / 状态栏样式都从题材推导，不是换皮。

## 安装
1. 酒馆 → **User Settings**（人像图标）→ **UI Theme** → **Import a theme file**
2. 选 `themes/atelier-<题材>.json`
3. 刷新页面（Ctrl+F5）。建议 **User Settings 里关闭 No Blur Effect** 以保留毛玻璃效果
4. 状态栏样式作用于正则生成的 `<status>` 块（`.status-bar` / `.stat-bar`）

## 10 套一览
| 题材 | 主题名 | 版式 | 适合 |
|---|---|---|---|
| 仙侠 | 云岫 | 卷轴侧栏 | 修仙、宗门、古风 |
| 武侠 | 铁衣 | 卷轴侧栏 | 江湖、门派、快意恩仇 |
| 奇幻 | 炉火 | 徽记横幅 | 西幻、龙与魔法 |
| 恐怖 | 烛影 | 灯笼单栏 | 怪谈、克苏鲁、老宅 |
| 历史 | 碑铭 | 铭牌侧栏 | 朝堂、探案、架空历史 |
| 科幻 | 霜轨 | HUD | 星际、世代飞船 |
| 赛博朋克 | 霓虹雨 | 出血边栏 | 义体、黑客、都市 |
| 悬疑 | 雾港 | 信箱居中 | 侦探、民国、推理 |
| 恋爱 | 樱讯 | 浮动卡片 | 校园、日常、青春 |
| 现代 | 白噪 | 浮动卡片 | 都市、市井、便利店 |

`preview/` 是每套的静态预览页（可直接浏览器打开），`preview-jpg/` 是截图。

## 自定义
每个 JSON 的 `custom_css` 顶部有注释标明分区（Fonts / Message bubbles / Narration / Avatar / HUD / …），直接改色值即可。想换字体改 `font` 和 `custom_css` 里的 `font-family`。

## 这些主题怎么来的
用 Atelier（https://okgee.github.io/atelier-beautifier/ ）生成：输入作品设定 → 推导设计 → 导出。你也可以用它给自己的角色卡生成专属主题。

---
作者：zhengshou ｜ 授权：购买后可用于个人酒馆，可修改；请勿二次分发或打包转售。
