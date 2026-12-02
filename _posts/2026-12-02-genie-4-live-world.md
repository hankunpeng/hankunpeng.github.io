---
title: Genie 4 实时交互世界模拟：拆解 genie-4-live-world 技能与协议细节
date: 2026-12-02 10:56:00 +0800
categories: [技术, 智能体工程]
tags: [gemini-api, genie-4, world-model, webrtc, websocket, ai-agent, skills]
description: 结合 Google Gemini API 插件中的 genie-4-live-world 技能与官方文档，拆解 Genie 4 在 Live Interactions API 下的双通道架构、临时令牌鉴权和 64 KB 信令上限，以及会话生命周期与计费边界。
mermaid: true
---

2026 年 11 月 19 日，Google 在 Gemini API 的 `v1beta` 接口上正式开放了实时交互世界模型 **Genie 4**（`models/genie-4`）。与传统「给一段提示词、等几分钟生成一段固定视频」的用法不同，Genie 4 建立在有状态的 **Live Interactions API** 之上，以 `24 fps` 连续推流 `16:9`（`1280x720`）的 3D 场景画面，并同步输出 `48 kHz` 16-bit 立体声，响应客户端实时发来的键盘动作与自然语言指令。

让编程智能体直接接入这类新模型，最容易出现两类工程偏差。一类是接口认知过时，模型的训练语料里沉淀着内测阶段的原始 WebRTC SDP `fetch` 写法，或者容易把实时世界模型混同为离线视频切片生成（`gemini-omni-1.2-flash`）与语音对话 Live API。另一类是协议细节遗漏，生成出来的代码经常把 `GEMINI_API_KEY` 直接放进浏览器脚本，把 `reference_image` 塞进 `world_prompt` 内部，或者只调用 `detach()` 断开本地连接，却放任云端继续推理并按秒计费。

Google 在官方 `gemini-api` 插件（`2.9.0` 版）中随 `gemini-api-dev` 与 `gemini-live-api-dev` 等技能一并提供了 `genie-4-live-world`，把模型边界、临时令牌签发与协议约束压缩成智能体可直接执行的工程规范。 [Genie 4 官方文档](https://aistudio.google.com/docs/genie) · [gemini-skills 开源仓库](https://github.com/google-gemini/gemini-skills)

## 模型定位与硬性边界：算清帧率、延迟与计费账

在同一套 `gemini-api` 插件里，涉及多媒体流和实时交互的技能共有三个，接手任务前需要先按模型形态分清边界。

| 技能名称 | 对应模型与接口 | 输出形态 | 核心控制方式 |
| --- | --- | --- | --- |
| `genie-4-live-world` | `models/genie-4`（Live Interactions API `v1beta`） | 实时 `24 fps` `16:9` 世界视频流与 `48 kHz` 立体声 | `user_action` 键盘控制与 `input` 文本实时引导 |
| `gemini-omni-flash-api` | `gemini-omni-1.2-flash`（Interactions API） | 离线生成、编辑或续写视频片段 | 首尾帧、参考图与视频片段输入 |
| `gemini-live-api-dev` | Gemini Live 系列模型（Live API） | 低延迟双向音视频对话 | 实时音频流、非阻塞函数调用与语音打断 |

确定选用 `genie-4-live-world` 后，有四组硬性运行约束直接决定产品架构与成本上限：

- **Token 换算与按秒计费**：Genie 4 仅对付费层级（Paid Tier）开放，免费层配额为 **0**，也不支持 Batch API、Flex 或 Priority 推理模式。官方按 **100 万** Token 定价，文本或参考图输入为 `$1.50`，文本输出为 `$9.00`，视频输出为 `$17.50`（已包含 `48 kHz` 立体声音频）。由于模型以 `24 fps` 输出画面且每帧消耗 `240` 个视频 Token，每秒输出稳定消耗 `5,760` 个视频 Token，折合每秒约 **`$0.101`**（每分钟约 **`$6.05`**）。
- **并发配额与 120 秒会话上限**：付费层按账单等级划分并发上限，Tier 1 仅允许 **2** 个并发会话（每日 `50` 次请求），Tier 2 为 **5** 个（每日 `250` 次），Tier 3 为 **10** 个（每日 `1,000` 次）。所有会话最长只能连续运行 **120 秒**（**2 分钟**），一旦结束、取消或超时便无法恢复续接。按照技能文档给出的实测经验，画面连贯性与物体恒常性在前 **45 秒** 到 **90 秒** 表现最稳。
- **被拒绝的常规 Gemini 能力**：在 `models/genie-4` 上启用音频输入、函数调用（Tools）与 Google Search 联网检索，或者配置结构化输出（`response_format`）与 `system_instruction`，都会被服务端直接拒绝。
- **集群分布与网络往返（RTT）阈值**：虽然所有支持 Gemini API 的付费地区均可调用，但专属推理集群仅部署在美国、西欧与日本。北美（`US` 和 `CA`）、西欧与中欧（`EU` 成员国及 `GB`、`CH` 等国）以及东亚地区（如 `JP`、`KR` 与 `TW`）通常能获得 `< 150 ms` 的 RTT 与完整的 `24 fps` 体验。RTT 超过 **150 ms** 时操控响应会出现明显滞后，高于 **333 ms** 后帧率会从 `24 fps` 开始下掉，在 **800 ms** 左右会降到约 `10 fps`。

## 双通道传输架构与临时令牌鉴权

SDK 基线方面，Python 需升级至 `google-genai >= 3.5.0`（运行环境 `Python >= 3.11`），JavaScript 与 TypeScript 需升级至 `@google/genai >= 3.5.0`（`Node.js >= 22`），并在初始化客户端或创建交互时显式指定 `v1beta` API 版本。

`genie-4-live-world` 按运行端把传输链路分成两条路线。在浏览器端，推荐直接给 `interactions.connect()` 传入 `{ transport: "webrtc" }`，远程 `16:9` 视频与 `48 kHz` 立体声音轨可直接通过 `session.transport.setVideoElement(videoEl)` 绑定到 `<video autoplay playsinline>` 标签，无需手动拼装底层 `InteractionWebRTCTransport`，而所有 JSON 控制信令与生命周期事件则走名为 `"events"` 的 `RTCDataChannel`。在 Python（`client.aio.interactions.connect`）和 Node.js（`{ transport: "websocket" }`）环境中，客户端通过 WebSocket 接收 `step.delta` 事件，从中取出 Base64 编码的 `image/jpeg` 帧以及 `48 kHz` 16-bit 小端立体声 PCM 数据。

```mermaid
sequenceDiagram
    participant B as "Browser (@google/genai)"
    participant S as "Backend (Node.js / Python)"
    participant G as "Gemini Live Interactions API"

    B->>S: "POST /api/genie-session"
    S->>G: "interactions.create(models/genie-4, v1beta)"
    G-->>S: "interaction.id"
    S->>G: "interactions.authTokens.create(interaction.id)"
    G-->>S: "auth_tokens/..."
    S-->>B: "{ interactionId, authToken }"
    B->>G: "interactions.connect(interactionId, transport: webrtc)"
    G-->>B: "SDP 音视频轨 + events DataChannel"
    B->>G: "world_setup (world_prompt / reference_image)"
    loop "最长 120 秒实时交互"
        B->>G: "user_action (key_down/up) 或 input (文本引导)"
        G-->>B: "24 fps 16:9 视频 + 48 kHz 立体声"
    end
    B->>G: "session.complete() (立即停止云端计费)"
    G-->>B: "interaction.completed"
```

浏览器端的安全底线绝不允许把长效 `GEMINI_API_KEY` 打包进前端代码。后端需要先创建交互，再为该次交互签发一次性的短效临时令牌（以 `"auth_tokens/..."` 开头）。如果签发临时令牌失败，应当顺手调用 `cancel()` 清理刚刚创建的交互记录。

```typescript
import { GoogleGenAI } from "@google/genai";

const serverAi = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    apiVersion: "v1beta",
});

export async function createGenieSession() {
    const interaction = await serverAi.interactions.create(
        { model: "models/genie-4", api_version: "v1beta" },
        { timeout_ms: 30_000 },
    );

    try {
        const tokenResp = await serverAi.interactions.authTokens.create(
            interaction.id,
            { api_version: "v1beta" },
            { timeout_ms: 30_000 },
        );
        return {
            interactionId: interaction.id,
            authToken: tokenResp.auth_token,
        };
    } catch (err) {
        await serverAi.interactions
            .cancel(interaction.id, { api_version: "v1beta" }, { timeout_ms: 15_000 })
            .catch(() => {});
        throw err;
    }
}
```

这里有一个容易写错的 SDK 传参细节：`interactions.connect()` 本身没有 `auth_token` 参数。前端拿到临时令牌后，必须把它直接作为 `apiKey` 传入 `new GoogleGenAI({ apiKey: authToken, apiVersion: "v1beta" })`（Python 客户端同理，传给 `api_key`）。浏览器原生的 `WebSocket` 对象无法自定义 `x-goog-api-key` 请求头，而只要 `@google/genai` 识别到 `apiKey` 以 `"auth_tokens/"` 开头，降级到 WebSocket 握手时就会自动把令牌拼成 `?auth_token=...` 查询参数完成鉴权。

```typescript
import { GoogleGenAI } from "@google/genai";

const KEY_MAP: Record<string, string> = {
    KeyW: "key_w", KeyA: "key_a", KeyS: "key_s", KeyD: "key_d",
    ArrowUp: "arrow_up", ArrowDown: "arrow_down",
    ArrowLeft: "arrow_left", ArrowRight: "arrow_right",
};

export async function startWorld(videoEl: HTMLVideoElement, promptText: string) {
    const { interactionId, authToken } = await fetch("/api/genie-session", {
        method: "POST",
    }).then((r) => r.json());

    const clientAi = new GoogleGenAI({ apiKey: authToken, apiVersion: "v1beta" });
    const session = await clientAi.interactions.connect(
        interactionId,
        { transport: "webrtc", api_version: "v1beta" },
        { timeout_ms: 30_000 },
    );
    session.transport.setVideoElement(videoEl);

    const eventLoop = (async () => {
        for await (const event of session.receive()) {
            if (event.event_type === "error") {
                console.error("Genie 4 error:", event.error);
            } else if (event.event_type === "interaction.completed") {
                break;
            }
        }
    })();

    await session.send({
        event_type: "world_setup",
        world_prompt: { text: promptText },
    });

    const heldKeys = new Set<string>();
    const sendKey = (action: "key_down" | "key_up", input: string) =>
        void session.send({ event_type: "user_action", action, input }).catch(console.error);

    const onKeyDown = (e: KeyboardEvent) => {
        if (e.repeat) return;
        const input = KEY_MAP[e.code];
        if (!input || heldKeys.has(input)) return;
        e.preventDefault();
        heldKeys.add(input);
        sendKey("key_down", input);
    };

    const onKeyUp = (e: KeyboardEvent) => {
        const input = KEY_MAP[e.code];
        if (!input || !heldKeys.delete(input)) return;
        e.preventDefault();
        sendKey("key_up", input);
    };

    const releaseAll = () => {
        for (const input of heldKeys) sendKey("key_up", input);
        heldKeys.clear();
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", releaseAll);

    return {
        steer: (text: string) => session.send(text),
        stop: async () => {
            window.removeEventListener("keydown", onKeyDown);
            window.removeEventListener("keyup", onKeyUp);
            window.removeEventListener("blur", releaseAll);
            releaseAll();
            await session.complete();
            await eventLoop;
        },
    };
}
```

## 信令协议细节与四处高频工程暗礁

写通首帧只是起点，`genie-4-live-world` 用大量篇幅标注了四处最容易在生产环境踩空的协议细则：

- **`world_setup` 的顶层字段与禁用 `"type"` 键**：建立连接后发出的第一条客户端消息必须是 `world_setup`。其中 `world_prompt` 可以是纯字符串或 `{"text": "..."}`，而参考图 `reference_image`（`{"mime_type": "image/jpeg", "data": "..."}`）必须作为顶层字段与 `world_prompt` 并列，绝不能嵌套进 `world_prompt` 里面。两者的对象结构中都禁止出现常规多模态消息惯用的 `"type"` 字段。
- **WebRTC `64 KB` DataChannel 单包上限**：WebRTC 通道下，所有 `session.send(...)` 发出的 JSON 都会走底层的 SCTP `RTCDataChannel`，单条负载上限严格卡在 **65,536 字节（64 KB）**。只要初始化 `world_setup` 时带了 `reference_image`，就必须先将图片压成 `16:9`（`1280x720` 或 `640x360`）的 JPEG，把原始字节压到 **42 KB** 以下（Base64 编码后低于 `56 KB`），确保整条 JSON 报文严格小于 `64 KB`。如果业务必须直传高清大图，就只能改走 `{ transport: "websocket" }`。
- **长按去重、失焦释放与自然语言介入**：`user_action` 事件里的 `action` 支持 `key_down`、`key_up` 和 `key_click`，而 `input` 字段则接受 `key_w` 到 `key_d` 与四个方向键，外加 `key_e` 与 `space`。前端监听键盘时必须拦截 `KeyboardEvent.repeat` 避免连发拥堵，同时在窗口 `blur` 时对 `heldKeys` 集合里的所有键位补发 `key_up`，防止用户切换标签页后角色一直卡死朝前跑。至于改变天气、开关门或让 NPC 开口说话等动作，直接把快捷键映射到 `session.send("...")` 发送 `input` 文本事件即可实时改变画面走向。
- **`complete()` 与 `detach()` 的计费差异及单迭代器约束**：连接实例上不存在 `close()` 方法。调用 `detach()` 只是发送 `interaction.disconnect` 并切断本地连接，服务端仍会继续推进画面并计费，直到耗尽 **120 秒** 上限。退出 Python 的 `async with` 上下文块而不先调用 `complete()` 同样不会终止计费。正常结束务必执行 `await session.complete()`（或 `await conn.complete()`），再等 `receive()` 消费到 `interaction.completed`。另外，`receive()` 自身会跨生成步持续产出事件，外层不能套 `while True:` 循环，同一条连接同一时刻也只允许存在 **1 个** 活跃的 `receive()` 迭代器。

在 Python 服务端或无头离线管线中，异步 WebSocket 是唯一传输方式，清理逻辑尤其需要外层 `try ... finally` 兜底 `cancel()`：

```python
import asyncio
import base64
from google import genai

client = genai.Client(http_options={"api_version": "v1beta"})

async def run_genie_world() -> None:
    interaction = await client.aio.interactions.create(
        model="models/genie-4", api_version="v1beta", timeout=30.0
    )
    completed = False
    try:
        async with client.aio.interactions.connect(
            interaction.id, api_version="v1beta", timeout=30.0
        ) as conn:
            async def consume_events() -> None:
                async for event in conn.receive():
                    if event.event_type == "step.delta" and event.delta.data:
                        raw = base64.b64decode(event.delta.data)
                        if event.delta.type == "video":
                            _ = len(raw)  # 16:9 JPEG frame (24 fps)
                        elif event.delta.type == "audio":
                            _ = len(raw)  # 48 kHz 16-bit LE stereo PCM
                    elif event.event_type in ("error", "interaction.completed"):
                        break

            consumer = asyncio.create_task(consume_events())
            try:
                await conn.send({
                    "event_type": "world_setup",
                    "world_prompt": {
                        "text": "First-person walk along a stone canal path. Audio: footsteps on stone, water lapping."
                    },
                })
                await asyncio.sleep(2.0)
                await conn.send({"event_type": "user_action", "action": "key_down", "input": "key_w"})
                await asyncio.sleep(2.5)
                await conn.send({"event_type": "user_action", "action": "key_up", "input": "key_w"})
                await conn.send("Soft snow begins falling and lanterns light up.")
                await asyncio.sleep(3.0)

                await conn.complete()
                completed = True
                await consumer
            except Exception:
                await conn.cancel()
                raise
            finally:
                if not consumer.done():
                    consumer.cancel()
                await asyncio.gather(consumer, return_exceptions=True)
    finally:
        if not completed:
            await client.aio.interactions.cancel(
                interaction.id, api_version="v1beta", timeout=15.0
            )
```

## 提示词策略与本地技能联动

即便信令协议与生命周期全部写对，提示词的写法仍会直接影响生成出来的世界是否稳定。`genie-4-live-world` 总结了两条经验规则：

- **优先选择第一人称步行视角**：相比第三人称追尾视角或高速行驶的载具视角，第一人称步行在连续控制下的空间一致性更稳，不容易在急转弯或高速穿行时出现结构撕裂。
- **写清物理接触拟音（Foley）**：在 `world_prompt` 里补充具体的物理声响（如「鞋底踩在湿石板上的脚步声」「河水拍打石岸声」「微风吹动树叶的沙沙声」），比写「背景配史诗级管弦乐」或「持续引擎轰鸣」更能换来细腻贴合的 `48 kHz` 立体声效果。

在本地工具链中，`genie-4-live-world` 并不孤立工作。它所在的 `gemini-api` 插件同时挂载了 `gemini-api-docs` MCP 服务（`https://gemini-api-docs-mcp.dev`），提供 `gemini_search_docs` 与 `gemini_get_doc` 两个实时文档检索工具，帮助智能体核对最新 SDK 字段与定价变动，只有在该 MCP 服务未安装时才回退去拉取 `aistudio.google.com/docs/models/genie-4.md`。值得一提的是，目前 GitHub 公开仓库 `google-gemini/gemini-skills` 停留在 `2.8.0` 版（包含 `4` 个技能），而本地已安装的 `2.9.0` 版插件率先合入了 `genie-4-live-world`。

只要项目需要从零搭建基于 `models/genie-4` 的实时交互世界应用，或者需要把内测阶段手写的原始 WebRTC 与 WebSocket 原型迁移到新版 `@google/genai` 和 `google-genai` SDK，都可以直接唤起这份技能来完成规范校验与代码重构。
