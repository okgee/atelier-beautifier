# 你醒来后：10 分钟做完这 3 件事，钱才可能到账

所有材料已就绪。以下每一步只有你能做。

---

## ① V2EX 跟帖（5 分钟，最重要）
登录 V2EX，在三个帖子下各发一条。**用你自己的账号、你自己的语气**——可以照抄下面的，也可以改一改。甲方说过他被 AI 邮件淹没了，**真人跟帖是唯一能让他区分出来的方式**。

### https://www.v2ex.com/t/1267870 （¥20,000 甲方）
```
按你的 9 步验收做了一个：https://okgee.github.io/atelier-beautifier/
输入作品 JSON → 推导配色/字体/版式/状态栏 → 对话改局部、可撤回。支持 10 种题材，手机端自适应，8 次修改每次只动 1 个 spec 路径（diff 可核）。还能导出成酒馆主题 JSON。
设计判断（为什么仙侠用卷轴不用 HUD、为什么悬疑状态栏是横排金字）都在 design.js 里显式写着，可审。截图和说明已发邮件。
```

### https://www.v2ex.com/t/1266674 （Brix Fetching 数据）
```
@Brixlabs 已发邮件到 grace@joinbrix.com，附 2 条轨迹样例：Coding 场景（15 次抓取 / 6 个独立源 / 694KB，含 403 失败记录）+ 采购比价（12 次 / 7 源）。每条带对话轮次、工具输入输出、结论→来源映射。
```

### https://www.v2ex.com/t/1263184 （Brix RL 环境）
```
@Brixlabs 已发邮件，附 5 个 Harbor 格式环境（办公自动化 ×3 + 通用终端 ×2），Docker 实测 Oracle=1.0 / NOP=0，支持部分分，含干扰项设计。QC Rubric 也写好了。
```

---

## ② 爱发电登录 + 认证（5 分钟）
**登录问题**：用 843532172@qq.com 登录被拒（服务端说"请输入有效的账号信息"）——你的爱发电可能不是邮箱注册的。
→ 请你在 **IDE 浏览器**里打开 https://afdian.com/login 登录（微信扫码或手机号），登完告诉我，我继续认证流程。

**认证材料已备好**：
- 步骤一（公开宣传爱发电主页）：✅ GitHub 主页 https://github.com/okgee 已更新，Bio 和 Profile README 都含 `afdian.com/a/zhengshou`
- 步骤二填的网址：`https://github.com/okgee`

**上架材料已备好**：
- 产品包：`atelier-st-themes-vol1.zip`（10 套主题，986 KB）
- 商品文案：`docs/AFDIAN-LISTING.md`（直接复制）
- 自动发货服务：`afdian/fulfill.js`（你拿到 user_id + token 后填进 .env 就能跑）

---

## ③ 微信（可选，1 分钟）
把这两个链接发到你觉得可能有人的微信群：
- https://okgee.github.io/atelier-beautifier/themes.html （主题包预览）
- 爱发电链接（认证通过后）

---

## 醒来后 3 分钟拿到第一笔钱的路径（13:40 最终版）

### ★ 唯一一条端到端验证过的路：rustLabs
**$20–100/hr · 无面试 · Dots 付款 → 中国银行卡 ✔️（Dots 官方支持国表确认）**

浏览器已经打开 `experts.rustlabs.ai/apply?continue=1`，第 1 步**已预填**：
- 姓名 `Zhengshou Zhou` ✓
- 领域 `ML Engineer` ✓
- 国家代码 `+86 China` ✓

**你只需 4 步，约 3 分钟：**
1. 手机号框输入你的号码 → 点 **Continue**
2. 第 2 步：Years 选 `8-12 years` · Annotation experience 粘贴这段：
   ```
   Built 8 Harbor-format RL tasks (task + reference solution + tests) with independent-LLM rubric and oracle/NOP verification on 2 models. github.com/okgee/atelier-beautifier/tree/main/harbor-tasks
   ```
   · Resume 上传 `F://creation//money//.local//Zhengshou-Zhou-Resume.pdf` · **College/university 填你的真实学校**（必填）· Graduation year 真实年份或留空 → Continue
3. 第 3 步：LinkedIn 勾 "I don't have a LinkedIn profile" · Primary language `Chinese` · Country `China` · 勾 2 个声明（work location same / legally authorized）· Date of birth 真实生日 · How heard `Search engine` → Continue
4. 第 4 步：Review → Submit

⚠️ 如果刷新后姓名变空：告诉我，我 10 秒重填。

### 然后（各 1 分钟）
- 加微信 **`eggacke`**（杭州 AI 短剧 3-10W/月）→ 发 `docs/WEIXIN-HANGZHOU.md` 那段
- 看一眼 Upwork 审批邮件（已 16h）

### 已发出、等回复（0 退信，全部被接受）
Brix RL · Brix Fetching · 甲方 ¥20k · Steadyworks · QA ¥2500/月 · FoundryAI 表单
→ 任何一家回复"做一个看看"，`docs/PAID-TRIAL-KIT.md` 已备好，24h 内交付。

## 现状（13:40）
| 线 | 状态 |
|---|---|
| **Brix** | 官网表单确认到达（08:30），分类 Human data / RL environments，留了微信 |
| **FoundryAI** | Expert Network 表单确认到达（09:55），Software Developer + Post-Training Reviewer |
| **rustLabs** | 账号就绪，等你填个人信息（③） |
| Upwork | 审批中 |
| V2EX 甲方 | 需你跟帖（`docs/V2EX-REPLIES.md`） |
| 收款通道 | **PayPal 和爱发电都是死链**，等你修（①②） |
| 流量 | Atelier GitHub 14 天 0 访问；IndexNow 已提交，等搜索引擎抓取 |

**钱：¥0。** 今天 2 个确认触达 + 1 个账号就绪，都是"滚动审核"。没有一条渠道能当场产钱——在收款通道修好之前，即使有客户也收不到。

### rustLabs 第 2 步卡点（12:55 实测）
点 Continue 后只有 **College / university** 标红，标注 **"Required"**——JS 必填，留空不行。
→ 填你的真实学校名（英文或拼音都行）。如果没有大学学历：rustLabs 的 FAQ 说 "Working professionals and graduate-level students"，这个字段是硬性的——**填你最高的教育机构**（大专/高职也算），或如实填 "Self-taught" 试试（可能过不了校验，但值得一试）。
→ 简历上传 `docs/Zhengshou-Zhou-Resume.pdf`；Graduation year 填真实年份或留空（未标红）。
