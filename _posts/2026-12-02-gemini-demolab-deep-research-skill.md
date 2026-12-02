---
title: 21 行规则如何拿下 90% 盲测胜率：拆解 Gemini DemoLab 的 deep-research 技能
date: 2026-12-02 11:28:00 +0800
categories: [技术, 智能体工程]
tags: [gemini, deep-research, multi-agent, subagent, ai-agent, skills]
description: 结合 Google Gemini DemoLab 开源的 deep-research 技能源码，辨析本地多智能体研究编排与云端托管 Deep Research API 的边界，并拆解其五步调度规则如何抑制检索死循环与慢节点拖尾。
mermaid: true
---

2026 年 11 月 27 日，Google Gemini 团队向 [`google-gemini/demolab`](https://github.com/google-gemini/demolab) 仓库合入了名为 `deep-research` 的新技能，同时把整套插件版本升至 `1.1.0`。

打开它的核心定义文件 `skills/deep-research/SKILL.md`，整份源码算上前置元信息和空行也只有 **21 行**（约 **2,200 字节**），里面没有附带任何 Python 辅助脚本，也没有捆绑专用的搜索命令行工具，正文仅仅写了 **5 条** 编排工作流。在 Gemini 团队针对 Gemini 4 模型开展的数百轮盲测对比中，评委选择这份技能产出报告的比例超过了 **90%** 。

通用编程智能体接到复杂调研任务时，即使拥有联网搜索与子智能体工具，也常常自己把流程跑偏。它们要么为了一个简单事实同时派发过多重叠的子任务，要么直接照抄搜索摘要里的二手失真数字，或者遇到付费墙和死链后在原地反复重试，甚至为了等一个卡死的检索节点拖垮整轮响应。`deep-research` 只靠极精简的规则约束，把主智能体限定成负责拆解、止损与合成的「首席研究员」。 [Gemini DemoLab 仓库](https://github.com/google-gemini/demolab) · [deep-research 技能源码](https://github.com/google-gemini/demolab/blob/main/skills/deep-research/SKILL.md)

## 同名不同物：本地编排技能与云端托管研究智能体

谈到 Gemini 生态里的「Deep Research」，开发者很容易把两件完全不同的产品混为一谈。在 Gemini Interactions API（`v1beta`）里，Google 已经提供了官方托管的研究智能体 `deep-research-preview-04-2026` 与 `deep-research-max-preview-04-2026`，调用方通过 `client.interactions.create(agent=..., background=True)` 或 `gemini-api` 命令行即可发起后台长任务并轮询结果。

`google-gemini/demolab` 仓库里的 `deep-research` 技能走的是另一条路线，它运行在用户本机的编程智能体宿主内，负责调度宿主自带的搜索与子智能体能力。

| 对比维度 | DemoLab `deep-research` 技能 | Gemini API 托管 Deep Research 智能体 |
| --- | --- | --- |
| 形态与体量 | **21 行** Markdown 提示词规约，无外部脚本 | Google 云端托管的沙箱研究智能体 |
| 运行宿主 | Antigravity 与 Claude Code，以及 Codex 和 Cursor 等本地客户端 | Google 远端服务器后台异步执行，客户端轮询 `interactions.get` |
| 可触达数据源 | 本地代码仓、已登录浏览器会话 `browser` 及私有 MCP 与公开网页 | 公开互联网，以及显式传入 API 的文件与远程 MCP |
| 并发与止损控制 | 主智能体显式拆分 **2 到 5 个** 子问题并限制单路 **8 到 12 步**，支持取消慢节点 | 云端黑盒自主规划检索路径与轮次 |
| 计费归属 | 消耗当前本地编程工具会话配额 | 计入 `GEMINI_API_KEY` 所属项目的 API 账单 |

两者的工程选型分界非常清楚。如果任务跑在后端无人值守脚本、CI 流水线或业务服务内部，应当通过 SDK 调用云端托管智能体。如果研究工作发生在日常研发过程中，需要把本地仓库源码、内网登录页面与公开一手文档交叉对照，本地运行的 `deep-research` 技能更合适。

## 五道调度闸门：21 行源码逐条拆解

`deep-research` 把一次复杂调研拆解为首尾相接的五个阶段，每一条规则都对应多智能体并行系统中一个具体的工程故障模式。

```mermaid
flowchart TD
    S1["1. Orient first: 厘清歧义并做 1 次探路检索"] --> BRANCH{"问题复杂度判断"}
    BRANCH -->|"窄问题 / 单一事实"| S1A["直接作答或最多 2 路子智能体"]
    BRANCH -->|"宽泛 / 复杂议题"| S1B["拆分为 3 至 5 个不重叠子问题（慢/重思考模型压至 2 至 3 个）"]
    S1A --> S2
    S1B --> S2
    S2["2. Gather in parallel: 并发派发 research 或 browser，单路限 8 至 12 步预算"] --> S3["3. Keep evidence primary: 核对一手出处，耗尽预算即返回部分结论与缺口"]
    S3 --> S4["4. Resolve gaps: 边收边读，多数完成即取消卡死慢节点"]
    S4 -->|"存在关键缺口或高风险数据"| S4A["补 1 轮定向检索或拉起 1 路独立核验子智能体"]
    S4A --> S5
    S4 -->|"证据闭环"| S5["5. Synthesize: 写入 Artifact 或直接输出（2 句摘要 + 行内引用 + Unresolved）"]
```

把源码第 **17 行** 到第 **21 行** 的五条规则逐条拆开，可以看到这套提示词的调度逻辑十分克制：

- **定界探路与按推理成本限流（Orient first）**：第 1 条要求只在范围确实含糊时才向用户确认。面对陌生主题先执行 **1 次** 快速检索摸清地形，再决定是否拆解。窄问题或单一事实直接回答，最多动用 **2 个** 子智能体。宽泛议题才拆成 **3 到 5 个** 互不重叠的子问题，并且明确写明在慢速模型或高思考模型（Slow or High-Thinking Models）上要把并行度收紧到 **2 到 3 个**，防止重推理模型扇出过多并发导致整轮交互耗时失控。
- **按页面形态选通道并锁死步数预算（Gather in parallel）**：第 2 条要求并发拉起 `research` 子智能体，遇到需要完整渲染动态页面或登录鉴权的网页时切换为 `browser` 子智能体。宿主环境不支持子智能体时，自动退化为主会话顺序执行各条检索线索。派发每路子智能体时必须分配互不重叠的视角、时间范围和信源边界，并给单路设定最多 **8 到 12 次** 网页搜索或工具调用的预算上限，直接堵死某个分支钻进冷门词条无限循环的路径。
- **强制溯源一手出处并允许「带缺口交卷」（Keep evidence primary）**：第 3 条禁止子智能体照搬搜索引擎摘要作为论据，要求把关键数字溯源到一手页面或官方文档并摘录原文原话与原始输出。更重要的是最后半句授权，只要子智能体触及 **8 到 12 步** 预算上限，就必须立刻交回已核实的结论与尚未查清的缺口清单，把「承认没查到」设为合法输出，避免模型为了完成任务强行脑补。
- **流式回收与主动斩断慢节点（Resolve gaps and avoid straggler stalls）**：多智能体并行系统的实际耗时由最慢的那个分支决定。第 4 条规定主智能体应当在结果陆续返回时就开始阅读消化，一旦大多数支路已经交卷而某个节点迟迟卡住，直接取消该卡顿子任务继续往下走。只有核心证据依然残缺时才允许补跑 **1 轮** 定向检索，并且只在面对高风险或重度依赖数据的报告时，才额外拉起一个全新的独立核验子智能体做交叉复查。
- **产物隔离与强制 `Unresolved` 透明披露（Synthesize）**：第 5 条规定只要当前会话提供 `Artifact Directory Path`，就把完整报告写入独立的 Artifact 文件，主对话窗口只留简短指针和关键决策，避免数千字调研全文撑爆后续编码任务的上下文，而在无头运行环境下再直接输出全文。在格式上，报告开头只用 **2 句话** 概括核心结论，行内附带可点击引用链接，遇到信源互相打架或数据缺失时必须单列 `Unresolved` 小节交代未决项。

## 原生宿主契合度与跨工具安装避坑

仔细看 `skills/deep-research/SKILL.md` 的前置元数据与正文措辞，能读出它明显的原生出身。YAML 头信息里标明了 `origin: gemini-original`，正文里直接点名 `research` 子智能体、`browser` 通道和 `Artifact Directory Path`，这些名称与 Google Antigravity 本身的内置子智能体类型（`invoke_subagent` 的 `research`）以及会话产物目录规范完全吻合。第 4 条写到取消卡死节点，对应的正是 Antigravity 里调用 `manage_subagents` 执行 `kill` 终止失控子代理的操作。

为了让同一套规则在外部客户端也能顺畅运行，仓库同时打包了 `.claude-plugin`、`.codex-plugin`、`.cursor-plugin` 与根级 `plugin.json` 等多套插件清单，并在第 2 条与第 5 条分别写好了「无子智能体工具时的串行降级」和「无 Artifact 目录时的直接输出」兜底分支。把这份技能装进本地环境前，有两处细节值得留意：

- **按需单装避免前端技能冲突**：`google-gemini/demolab` 仓库里同时放着 `deep-research` 与专门面向前端界面的 `gemini-frontend-design`。如果你的 `~/.agents/skills/` 里已经装有 `impeccable` 或 Anthropic 的 `frontend-design`，整包安装 `demolab` 插件会让两套前端视觉指导同时进入触发候选列表。如果只想用研究编排能力，建议只单装 `deep-research`：

```sh
# 仅安装 deep-research 单项技能，避免引入第二套前端设计规则
npx skills add google-gemini/demolab --skill deep-research

# 需要整包接入 DemoLab 插件时（Antigravity CLI）
agy plugin install https://github.com/google-gemini/demolab
```

- **中文场景下的输出语言覆盖**：源码第 5 条明确要求 `using Simplified Technical English`（使用简明技术英语），这是因为团队的内部盲测基准以英文技术报告为主。平时希望用中文沉淀调研结论时，只要在发起请求的提示词里补充一句「请用中文输出报告」，用户输入指令会覆盖技能文件里的默认英文格式，同时完整保留「两句话开篇摘要、行内可点击引用与 `Unresolved` 缺口披露」的骨架。如果团队长期固定产出中文报告，也可以在安装后把本地 `SKILL.md` 第 5 步里的英文限定直接改成中文要求。

`deep-research` 在描述里专门加了一句限制：`Do not use for simple factual lookups`。查某个 API 参数默认值、确认一次发布日期或者定位单条报错堆栈时，一次直接检索或调用 `gemini-api-docs` MCP 的 `gemini_search_docs` 远比拉起多路子智能体更快也更省额度。只有面对跨多个一手信源的对比评估、架构取舍或各方说法冲突的开放性难题，这套 **21 行** 编排规约才能跑出它的真正价值。
