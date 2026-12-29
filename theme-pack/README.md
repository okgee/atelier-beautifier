# Atelier 酒馆美化包 · 第一辑（10 套）

每套包含**两部分**，对应酒馆用户真正需要的两个层次：

1. **UI 主题**（`themes/*.json`）→ User Settings → UI Theme → Import
   改全局配色、字体、气泡、旁白样式。
2. **状态栏 HUD 正则**（`hud/*.json`）→ Extensions → Regex → Import ⭐
   让模型每轮只输出一行 `[状态|灵力:75|气血:36|境界:筑基]`，正则在**显示时**把它渲染成带图标的胶囊 HUD。
   `markdownOnly: true` — 历史回喂给模型的仍是那一行纯文本，不烧 token，不打碎缓存。
   这是 2026 年美化卡的核心做法：**模型吐标记，正则画界面**。

## 安装
1. 主题：User Settings（人像）→ UI Theme → Import → 选 `themes/atelier-<题材>.json` → Ctrl+F5
2. HUD：Extensions（扩展）→ Regex → Import → 选 `hud/atelier-<题材>-hud.json` → 确认已启用
3. 在角色卡的「后置指令 / Author's Note」加一句：
   > 每次回复末尾单独一行输出：`[状态|灵力:…|气血:…|境界:…|心境:…]`，只输出这一行，不要解释。
   （字段名按你导入的 HUD 脚本里的 `scriptName` 对应）
4. 建议关闭 User Settings 里的 No Blur Effect 以保留毛玻璃

## 10 套一览
| 题材 | 主题 | 版式 | HUD 字段 |
|---|---|---|---|
| 仙侠 | 云岫 | 卷轴侧栏 | 灵力 / 气血 / 境界 / 心境 |
| 武侠 | 铁衣 | 卷轴侧栏 | 生命 / 内力 / 体力 / 羁绊 |
| 奇幻 | 炉火 | 徽记横幅 | 生命 / 内力 / 体力 / 羁绊 |
| 恐怖 | 烛影 | 灯笼单栏 | 生命 / 饥饿 / 恐惧 / 第 N 夜 |
| 历史 | 碑铭 | 铭牌侧栏 | 生命 / 内力 / 体力 / 羁绊 |
| 科幻 | 霜轨 | HUD | 氧气 / 船体 / 能量 / 坐标 |
| 赛博朋克 | 霓虹雨 | 出血边栏 | 理智 / 船体 / 能量 / 坐标 |
| 悬疑 | 雾港 | 信箱居中 | 线索 / 理智 / 时辰 / 信任 |
| 恋爱 | 樱讯 | 浮动卡片 | 好感 / 心情 / 时间 / 地点 |
| 现代 | 白噪 | 浮动卡片 | 生命 / 精神 / 状态 |

（HUD 字段由 Atelier 根据玩法自动推导，可在 `index.json` 查看每套的 marker 格式）

## 自定义
- 主题：改 JSON 里 `custom_css` 的色值 / `font-family`
- HUD：改 `replaceString` 里的 `background` / `border` / `color`；字段名改 `findRegex` 和 `replaceString` 中的 label

## 这些怎么来的
用 Atelier（https://okgee.github.io/atelier-beautifier/ ）生成：输入作品设定 → 推导设计 → 导出主题 + HUD。
也可以用它给你的角色卡生成专属的一套。

---
作者：zhengshou ｜ 授权：购买后可用于个人酒馆，可修改；请勿二次分发或打包转售。
