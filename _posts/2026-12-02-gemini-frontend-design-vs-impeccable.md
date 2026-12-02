---
title: Gemini Frontend Design 与 Impeccable 对比：单文件模型调优与全链路设计工程
date: 2026-12-02 12:35:00 +0800
categories: [技术, 前端工程]
tags: [frontend, ui-design, design-system, gemini, impeccable, ai-agent, skills]
description: 对照 Google Gemini DemoLab 的 gemini-frontend-design 与 Paul Bakaus 维护的 Impeccable（4.13.0），拆解二者在架构体量和反同质化机制上的差异，以及排版动效参数的潜在冲突与本地分工。
mermaid: true
---

此前在 [Modern Web Guidance 与 Frontend Design 的异同]({% post_url 2026-11-25-modern-web-guidance-vs-frontend-design %}) 一文中，我把前端智能体技能拆成了两条线。一条是 Google Chrome 团队用来校验现代浏览器 API 的 `modern-web-guidance-plugin`，另一条是 Anthropic 只有 71 行的纯提示词技能 `frontend-design`。那篇文章末尾顺带提了一句，我也一直在用同属前端视觉赛道的 [Impeccable](https://impeccable.style)。

把视野放大到今天的前端设计技能生态，站在视觉工程光谱两端的恰好是两套思路迥异的作品。一端是 Google Gemini 团队于 2026 年 11 月 10 日合入 [`google-gemini/demolab`](https://github.com/google-gemini/demolab) 的 `gemini-frontend-design`（`v1.0.0`），一份 **245 行**、约 **16 KB** 的单文件提示词，专门针对 Gemini 4 模型家族的审美习惯做定向纠偏。在 Google 开展的盲测评估中，对比无技能基准它拿下了 **67%** 的偏好率，对比热门第三方前端设计技能拿下了 **75%** 的胜率。另一端则是 Paul Bakaus 维护的 Impeccable（本地已装 `4.13.0` 版，引擎 `0.1.34`），一套包含 **69 个** 文件、总计 **2.3 MB** 的设计工程脚手架，内置 **50 份** 参考剧本、原生二进制命令行与浏览器热更新工具。 [gemini-frontend-design 源码](https://github.com/google-gemini/demolab/blob/main/skills/gemini-frontend-design/SKILL.md) · [Impeccable 官网](https://impeccable.style)

## 架构与体量对照：单次直出提示词与有状态设计工程台

把这两套方案摆上同一张对照表，最先映入眼帘的差距不只是磁盘体量，更是它们对「智能体应该如何参与前端工作流」的底层预设。

| 对比维度 | `gemini-frontend-design`（`v1.0.0`） | `impeccable`（`v4.13.0`） |
| --- | --- | --- |
| 维护主体 | Google Gemini 团队（隶属 DemoLab 插件） | Paul Bakaus 开源维护 |
| 形态与体量 | 单文件 `SKILL.md` 共 **245 行**（`15,982` 字节） | **69 个** 文件共 **2.3 MB**（含原生二进制 CLI 与 **5 个** 子智能体定义） |
| 上下文加载 | 触发后整份提示词常驻当前会话 | 先跑 `impeccable context`，再按 **24 个** 命令按需读取参考手册 |
| 项目记忆 | 无状态，每轮从现存代码推断框架与 Token | 持久化维护仓库级的 `PRODUCT.md`、`DESIGN.md` 与 `.impeccable/` 配置 |
| 平台范围 | Web 网站与 Web 应用 | Web 全场景，以及原生 `iOS` 与 `Android` 界面 |
| 质量门禁 | 交付前核对清单，并用桌面与 `390x844` 移动双视口截图自检 | 编辑器 `PostToolUse` 即时钩子与 `Stop` 深度扫描钩子执行确定性检查 |
| 迭代方式 | 对话轮次内直接生成或改写源码 | 支持 `impeccable live` 在浏览器直接点选 DOM 元素热替换多套变体 |

两套执行流在架构上的分叉可以用下面这张流程图看清楚：

```mermaid
flowchart TD
    subgraph GFD["gemini-frontend-design: 单轮直出闭环"]
        G1["加载 245 行 SKILL.md 原则"] --> G2["按页面用途匹配开屏构图与 3 档字号"]
        G2 --> G3["编码并按需生成 bespoke 配图"]
        G3 --> G4["核对清单 + 桌面与 390x844 双视口截图复查"]
    end

    subgraph IMP["Impeccable: 有状态全生命周期闭环"]
        I1["运行 CLI impeccable context 加载项目状态"] --> I2{"路由分支"}
        I2 -->|"新建视觉世界"| I3["impeccable concept-seed 掷骰子 + serve-question 决策页"]
        I2 -->|"存量精修 / 审计"| I4["按 24 个命令读取对应 reference/*.md"]
        I3 --> I5["加载 craft-floor.md 红线并修改 UI"]
        I4 --> I5
        I5 --> I6["PostToolUse 与 Stop 钩子扫描 + impeccable shot 截图验收"]
    end
```

`16 KB` 与 `2.3 MB` 之间的体量差，本质上来自场景假设的差异。DemoLab 团队造 `gemini-frontend-design` 的初衷，是让 Gemini 4 无需安装外部二进制程序、也不用填写初始化问卷，在单次对话里直接交出视觉完成度够高的网页 Demo。Impeccable 的预设恰好相反，作者认为大模型在跨回合的长期项目演进里一定会发生风格漂移。要稳住一个产品的界面秩序，单靠对话开始前念一遍原则远远不够，必须依赖持久化项目记忆来锚定上下文（例如当前这个博客仓库根目录下的 `PRODUCT.md` 与 `DESIGN.md`），再配合非大模型驱动的确定性检测器，才能把设计规范焊死在本地工程环境里。

## 审美底线共识：两套方案共同封杀的生成式套路

尽管体量相差上百倍，两套技能在识别并封杀「AI 生成味界面」这件事上却高度同频，有四条基线在两边源码里几乎一字不差地出现。

- **需求简报永远高于反套路规则**：`gemini-frontend-design` 第一节就写明，遇到用户点名要求极简、粗野主义或复古年代感时应当全力照办。`impeccable` 则把 `The brief wins` 放在设计总则首行，规定哪怕用户指定的设计语言撞上了饱和模式警告也必须遵从，把清晰简报强行扭回智能体个人偏好的行为视为失败。
- **封杀标题眉题与卡片套娃**：两份文档都把章节标题上方常驻的全大写 `.eyebrow` 与 `.kicker` 列为头号清理对象。`gemini-frontend-design` 要求所有板块直接用 `<h1>` 或 `<h2>` 开篇，禁止在标题和图片上粘贴无交互功能的圆角胶囊与方框标签，也禁止在卡片里面继续嵌套边框卡片。`impeccable` 在 `craft-floor.md` 里把标题眉题设为不可豁免的绝对禁令，同样断言嵌套卡片永远出错，并直接剔除「大数字配小标签」的模板化指标栏。
- **按页面任务决定是否保留 Hero 大首屏**：`gemini-frontend-design` 把新闻首页与博客，以及文档、数据看板和效率工具划归内容直达型页面，严禁用 `100vh` 营销横幅把正文或控件挡在折叠线下方。只有品牌站、落地页或作品集才配拥有出血到 `y = 0` 的大首屏，同时废除左文右图的 `50/50` 对半模板，把首屏辅助文案压在 **25 个** 词以内。`impeccable` 则把同一套思路正式拆成 `Persuade`（说服）与 `Operate`（操作），以及 `Read`（阅读）和 `Experience`（体验）四种页面模式，按页面本身的任务而非公司行头控制表现力。
- **克制数字字体、对比度与直白文案**：两者都拒绝没有步骤意义的 `01 / 02` 装饰性章节编号，也同样禁止为了制造技术感额外引入第三套等宽字体去排价格、日期或计数器，要求直接沿用正文字体的 `font-variant-numeric: tabular-nums`。无障碍与界面文案方面，正文 `4.5:1` 对比度、尊重 `prefers-reduced-motion` 系统偏好以及去掉空洞宣传腔的直白文案，都是双方必过的底线。

## 三处核心分歧：反同质化算法、排版动效硬参数与存量迭代

真正决定两个技能能否混用、以及各自适合什么工作的，是下面这三处思路与具体数值的正面分歧。

- **反同质化机制：模型内省菜单与本地程序掷骰子**：`gemini-frontend-design` 把调教重点放在消除 Gemini 4 自身的惯性。源码特意点名模型一看到 *"craft"* 或 *"warm"* 就容易自动配出暖米色加陶土红，或者偏爱深石板灰加霓虹紫光晕，随后给出了居中巨幅标题配交互舞台和全出血画布，以及前景主体遮挡大字与海报色块四类参考构图供模型按需组合。`impeccable`（`new-work-world.md`）则认为把选择权留给模型自己依然会滑向安全牌，于是把方向选型做成了一套刚性协议。开新视觉方案前，智能体必须先根据受众生活世界列出跨越至少 **3 个** 材质家族的 **7 个** 意象，随后强行执行本地命令 `impeccable concept-seed` 由程序掷骰子指派主方向与挑战者，再调用 `impeccable serve-question` 在浏览器弹出带视觉小样的交互决策页交给用户拍板。
- **排版与动效的硬指标冲突**：只要把两份源码里的 CSS 数值并排放在一起，就能看到多处直接打架的门槛，同一轮对话里同时启用两边必定让模型无所适从。

| 具体指标 | `gemini-frontend-design` 规范 | `impeccable`（`craft-floor.md`）规范 |
| --- | --- | --- |
| 展示标题最大字号 | 鼓励使用 `clamp(3.5rem, 7.5vw, 8rem)` 巨幅标题 | 展示字号上限封顶为 **`6rem`** |
| 展示标题字距（Tracking） | 收紧至 `-0.02em` 到 `-0.05em` | 硬性底线停在 **`-0.04em`**（推荐 `-0.02em` 至 `-0.03em`） |
| 正文行宽与阶梯约束 | 正文 `<= 65ch`，首屏下严锁最多 **3 档** 字号，禁 `< 13px` 文字 | 正文行宽 **65 至 75ch**，要求用 `font-fetch` 自托管字体并定制选区与滚动条样式 |
| CSS 动效属性白名单 | 限定 `140ms` 至 `240ms` 的 `transform`、`opacity` 与 `clip-path` | 鼓励跨出位移与透明度，按需使用 `blur` 和 `backdrop-filter`，以及 `mask` 与阴影 |

- **单次交付验收与存量工程微创手术**：`gemini-frontend-design` 全文围绕「做对首屏并维持整页水准」展开，最后靠拉起本地服务检查桌面与 `390x844` 移动截图收尾，缺少针对存量项目局部改版的约束。`impeccable` 则把「局部打磨」与「推翻重做」切得一清二楚，要求局部改动严格保留原有视觉身份与文案，重做则必须带 `--replace-world` 参数替换 `DESIGN.md`。它把日常维护拆成 `critique` 与 `audit` 评审动作，外加 `polish`、`bolder` 与 `quieter` 等共 **24 个** 指令，支持接入 Claude Code 与 Codex，以及 Cursor 和 GitHub Copilot 的编辑器钩子做实时合规检测，还能用 `impeccable live` 在本地开发服务器运行态页面上点选元素热替换 HTML 与 CSS 变体。

## 本地共存策略：避免双挂冲突，按任务形态分工

因为两份技能的 `description` 触发范围都很宽泛，覆盖新建界面、改版与视觉设计，把它们同时装进 `~/.agents/skills/` 全局目录并不是好主意。一旦用户在主会话里提出前端改版需求，两份定义可能同时命中，直接引发 `8rem` 与 `6rem` 字号打架，甚至出现一会儿遵守 `concept-seed` 流程、一会儿跳过前置检查直接写代码的不稳定状态。

更稳妥的做法是按任务性质在工作流层面划清边界：

- **长期维护的产品仓库与多端项目**：保留 `impeccable` 作为唯一全局前端视觉主技能，用仓库里的 `PRODUCT.md` 与 `DESIGN.md` 管住跨会话的视觉一致性，编码阶段再配合 `modern-web-guidance-plugin` 处理原生浏览器接口。如果同时想使用 `google-gemini/demolab` 里的多智能体研究能力（见 [拆解 Gemini DemoLab 的 deep-research 技能]({% post_url 2026-12-02-gemini-demolab-deep-research-skill %})），安装时用单技能过滤命令只装 `deep-research`，避开整包安装把 `gemini-frontend-design` 带进全局触发池：

```sh
npx skills add google-gemini/demolab --skill deep-research
```

- **独立原型、单轮展示页与无头沙箱任务**：调用 Gemini 4 系列模型做单次展示页、独立活动页或纯代码沙箱实验，不方便运行原生二进制交互决策页，也不想维护 `PRODUCT.md` 状态文件时，可以在那个独立项目的 `.agents/skills/` 目录下按需放入 `gemini-frontend-design`。用 **16 KB** 的纯提示词约束，既能绕开 Gemini 4 默认的暖米色与 `50/50` 模板反射，又能保留极轻快的单轮出图与双视口验收节奏。
