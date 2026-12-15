---
title: "Token 即大宗商品（Tokens as Commodities）"
date: 2026-12-14 00:00:00 +0800
categories: [AI, Translation]
tags: [AI, Token, Commodity, Kevin Kelly, GPU]
image:
  path: /assets/img/posts/2026-12-14-tokens-as-commodities/cover.png
  alt: Tokens as Commodities
---

> **作者 / Author:** Kevin Kelly  
> **站点 / Site:** Substack（KK — Kevin Kelly）  
> **原文链接 / Source:** [Tokens as Commodities](https://kevinkelly.substack.com/p/tokens-as-commodities)  
> **发布日期 / Published:** 2026 年 12 月 14 日 / December 14, 2026  

---

Starting about 20 years ago, I began predicting that AI would become a commodity like electricity, something you would get from a utility, buying as much intelligence as you needed. You would no more produce your own AI than you produce your own electricity; as long as you were willing to subscribe, AI would flow to you in whatever amounts you needed.

大约 20 年前，我开始预测：AI 会像电力一样成为一种大宗商品，你可以从公用事业公司那里获取它，需要多少智能就买多少。你不会自己发电，同样也不会自己生产 AI；只要愿意订阅，无论需要多少，AI 都会流向你。

Today, that is a pretty good description of how we buy AI. It has become a utility, and its tokens are treated like a commodity. Employees track how many tokens they use in a month, and projects get token budgets.

如今，这已经相当准确地描述了我们购买 AI 的方式。它已经成为一种公用事业，其 token 也被当作大宗商品对待。员工会统计自己一个月用了多少 token，项目也有了 token 预算。

But tokens are not quite a commodity yet. A commodity is a product or service that is fungible (one unit can replace another), and whose unit can be specified well enough to be traded among many buyers and sellers. Copper is a commodity with essentially one traded grade: cathode copper 99.99% pure. Oil, on the other hand, comes in hundreds of varieties reflecting its complex chemistry, all priced against a few benchmark crudes. Agricultural commodities like soybeans and corn are in between, with a handful of numbered grades measuring defects like moisture and broken kernels.

但 token 还不完全是大宗商品。大宗商品是一种可互换（一个单位可以替代另一个单位）的产品或服务，其交易单位的规格足够明确，能够在众多买卖双方之间交易。铜是一种大宗商品，基本上只有一个交易等级：纯度 99.99% 的阴极铜。而石油则有数百个品种，反映出其复杂的化学成分，都参照少数几种基准原油定价。大豆、玉米这类农产品介于两者之间，按水分、破碎粒等瑕疵指标划分为少数几个编号等级。

In theory, electricity should have only one grade, since all electrons are exactly the same. But electricity is not easily stored, so its price is tied to where and when it is produced.

理论上，电力应该只有一个等级，因为所有电子都完全相同。但电力不易储存，所以它的价格与生产地点和时间绑定。

AI resembles electricity in this way. A finished token can be saved like any text, but the capacity to make tokens cannot be stored. Just as a power plant’s output is lost if no one is using it, every hour an AI chip sits idle is gone for good. And while we tend to imagine that one token of AI is the same as all tokens, increasingly there are important differences:

AI 在这一点上很像电力。一个已经生成的 token 可以像任何文本一样保存下来，但生产 token 的能力却无法储存。就像发电厂的产出如果没人使用就会白白浪费一样，AI 芯片闲置的每一小时也一去不返。虽然我们习惯以为所有 AI token 都一模一样，但它们之间正越来越多地显现出重要差异：

**Price:** A token produced by an open-weights model might be 100X cheaper than one produced by a closed frontier model.

**价格：** 开放权重模型生成的 token，价格可能只有闭源前沿模型所生成 token 的百分之一。

**Latency:** How long before the first token arrives. If your tokens come from halfway around the world, even a quarter-second delay may be too long for a robot acting in real time.

**延迟：** 首个 token 到达需要多久。如果你的 token 来自地球另一端，哪怕四分之一秒的延迟，对需要实时行动的机器人来说也可能太长。

**Security:** What does the source promise about keeping your prompts, and the tokens it returns, private?

**安全：** 提供方对保障你输入的提示词及返回 token 的隐私做出了怎样的承诺？

**Strength:** Some tokens carry more reasoning than others.

**强度：** 有些 token 蕴含的推理量比其他 token 更多。

**Speed:** How fast the tokens arrive once they start. One model may stream 1,000 tokens a second and another 50; the first feels like a conversation, the second like waiting.

**速度：** 开始输出后，token 到达的速度有多快。一个模型可能每秒流式输出 1000 个 token，另一个只有 50 个；前者像对话，后者像等待。

**Context:** How much a token “knows” about what came before. A token produced with a million words of context knows more than one produced with a few pages.

**上下文：** 一个 token 对前文“知道”多少。带着一百万词上下文生成的 token，比只带几页纸上下文生成的懂得更多。

**Freshness:** How recent the model’s knowledge is. A token from a model trained last month knows about events a two-year-old model has never heard of.

**新鲜度：** 模型的知识有多新。上个月训练的模型生成的 token，知道两年前的模型从未听说过的事件。

**Jurisdiction:** Where the token was made and whose laws govern it. A token generated in China, the EU or the US carries different legal obligations, censorship and export rules.

**司法辖区：** token 在哪里生成，受哪里的法律管辖。在中国、欧盟或美国生成的 token，适用不同的法律义务、审查制度和出口规则。

**Character:** Every model has its own values and guardrails. The same question gets a different answer depending on whose tokens you buy.

**性格：** 每个模型都有自己的价值观和护栏。同一个问题，买谁家的 token，就会得到不同的答案。

**Reliability:** Will the tokens be there when you need them? Some sources guarantee capacity and uptime; others are cheap but can be cut off or throttled at busy times, like interruptible electricity.

**可靠性：** 你需要时，token 能随时供应吗？有些提供方保证容量和正常运行时间；另一些很便宜，但在高峰时段可能被掐断或限流，就像可中断电力一样。

**Reproducibility:** Will the same request give the same tokens tomorrow? For auditing, science or law, tokens you can reproduce are worth more than tokens that come out different every run.

**可复现性：** 同样的请求明天会给出同样的 token 吗？对于审计、科学或法律而言，能复现的 token 比每次运行结果都不同的 token 更有价值。

**Permanence:** Will this model still exist next year? Models are retired often, so tokens from a model with a guaranteed long life are worth more to anyone building on them.

**持久性：** 这个模型明年还会存在吗？模型经常会退役，因此对于基于模型进行开发的人来说，如果某个模型能保证长期存续，它生成的 token 就更有价值。

**Liability:** Who is responsible if the token causes harm or infringes copyright? Some providers indemnify their customers; others leave the risk entirely with you.

**责任：** 如果 token 造成损害或侵犯版权，谁来负责？有些供应商会为客户提供赔偿保障，另一些则把风险完全留给你。

**Greenness:** How much power went into each token, and from what source. “Green tokens” may signal they were generated using renewable energy.

**绿色程度：** 每个 token 消耗了多少电力，来自什么能源。“绿色 token”可能意味着它们是由可再生能源生成的。

As attention to these qualities begins to emerge, we’ll soon see them being premiered in advertisements, like: “Buy our tokens because they are 100 milliseconds, ISO secure, 5 nine uptime, and trained in the last 30 days.”

随着人们开始关注这些品质，很快就会看到它们被搬上广告宣传，比如：“买我们的 token，因为它们延迟 100 毫秒、通过 ISO 安全认证、可用性达到五个九，而且是在过去 30 天内训练的。”

Because tokens vary in so many ways, there is not yet a trading market for them as a commodity. In May 2026, the Shanghai Futures Exchange was reported to be in the early stages of designing futures contracts tied to AI tokens, but right now you can’t trade token futures.

由于 token 在这么多方面存在差异，目前还没有把它们作为大宗商品来交易的市场。据报道，2026 年 5 月，上海期货交易所正处在设计 AI token 期货合约的早期阶段，但目前你还无法交易 token 期货。

Instead, a market is emerging in compute time on AI chips, measured in GPU-hours. Here you measure what you get not by token count but by your time on the chip producing the tokens. CME and ICE, two of the largest exchange operators, have both announced GPU-hour futures. But even here, one GPU-hour does not equal another. In late November 2026, one index priced an hour on an Nvidia H100 at $3.09, a B200 at $9.76, and a B300 at $10.81.

取而代之的是，一个关于 AI 芯片计算时间的市场正在兴起，以 GPU 小时计量。在这里，衡量你所获产出的不是 token 数量，而是你占用芯片生产 token 的时长。全球最大的交易所运营商之二——芝加哥商品交易所（CME）和洲际交易所（ICE）——都宣布推出了 GPU 小时期货。但即便在这里，一个 GPU 小时也不等于另一个。2026 年 11 月下旬，一项指数将英伟达 H100 的一小时定价为 3.09 美元，B200 为 9.76 美元，B300 为 10.81 美元。

Right now, the GPU-hour is a wholesale unit, used by companies renting chips to run their own models. For retail consumers, the token is more likely to remain the unit we buy, unless AI starts running for us continuously, with agents working nonstop, so that what we pay for is time rather than tokens. Much like electricity.

目前，GPU 小时是批发单位，供租用芯片运行自己模型的公司使用。对于普通消费者，token 更可能仍是我们购买的单位——除非 AI 开始为我们持续运行，智能体（agent）不知疲倦地工作，到那时，我们付费购买的将是时间，而不是 token。就像电力一样。
