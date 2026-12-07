---
title: "无人审查的软件工厂会产出 slop：Dex Horthy 的 12 条实践和《反 slop 宣言》"
summary: "Dex Horthy《12 Rules for a Software Factory That Doesn't Ship Slop》的图文解读：SlopCodeBench 约 16%、forward / back pressure、12 条实践逐条看、No AI Slop 宣言，附核实标注与原文文字稿。"
publishedAt: "2026-12-06T12:00:00-08:00"
category: "视频精炼"
tags: ["coding-agents","software-factory","video-notes"]
parent: "dex-horthy-anti-slop"
---

原视频：[12 Rules for a Software Factory That Doesn't Ship Slop](https://www.youtube.com/watch?v=-NFMsM2y0Vk)\
讲者：Dex（Dexter）Horthy，Factory 技术员工（前 HumanLayer CEO/联合创始人）· 时长 20:24 · 发布于 2026-11-23（AI Engineer 频道）

https://www.youtube.com/watch?v=-NFMsM2y0Vk

<div class="callout"><p><strong>一段话讲清楚：</strong>"软件工厂"指让 AI agent 自动完成从需求到上线的研发流水线。Dex 认为它并不新鲜，就是好的工程实践，只是把"人写代码"换成了"agent 写代码"。他引用新基准 SlopCodeBench 说明：模型擅长一次性解题，但在需求不断变化、要持续维护代码库的场景里，最好成绩只有约 16%。所以他给出 12 条做法（自动触发与自动检查、先规划但别过度规划、可视化对齐、用 lint 拦 slop、统一存放设计与决策……），核心是<strong>人必须继续理解系统、继续审查</strong>。最后他发布了《No AI Slop 宣言》。宣言把 slop 定义为"生产者投入的精力少于消费者理解它要花的精力"，结论是："认真对待你做的东西（give a shit）"。</p></div>

## 1. 为什么要谈这个：数据显示模型不擅长维护代码

讲者开场说，去年夏天"软件工厂"大热，他当时凭直觉讲过"还是要读代码"，因为 RL 训练出来的模型很爱"只想让测试通过" [00:55](https://www.youtube.com/watch?v=-NFMsM2y0Vk\&t=55s)。现在他有了数据。

### SlopCodeBench：最好成绩约 16%

SlopCodeBench（SCB）来自威斯康星大学麦迪逊分校 Gabriel Orlanski 的团队 <span class="pill" data-tone="green">已核实</span>。它不让模型一次解完一道题，而是像真实开发那样**分阶段加需求**：先写个简单版本，再要求支持新语言、再加功能……每个阶段（checkpoint）既测新功能也测旧功能。讲者说：GPT-5.5 约 15%，"Astra"16.3% [01:25](https://www.youtube.com/watch?v=-NFMsM2y0Vk\&t=85s)。核实后：Astra 指 GPT-6 Astra（XHigh），strict 通过率 16.33%，即 196 个 checkpoint 中通过 32 个；GPT-5.5 在论文 v2 中是 14.8% <span class="pill" data-tone="green">已核实</span>。

![SlopCodeBench 严格通过率（实色）与核心通过率（浅色）（原视频 01:32）](/images/dex-horthy-anti-slop-software-factory-image-guide/img-01.webp)

**SlopCodeBench 严格通过率（实色）与核心通过率（浅色**） 最强的 GPT-6 Astra XHigh 只有 16.33% 的 checkpoint 做到"新旧测试全过"；放宽到只看核心测试，通过率在 66–74%。可见差距主要出在回归：改新需求时把旧功能弄坏。\
原始视频帧 · [01:32 ↗](https://www.youtube.com/watch?v=-NFMsM2y0Vk\&t=92s)

<div class="callout"><p><strong>解读（本文作者）</strong></p><p>这里的"16%"是最严格的指标：某个阶段的全部测试，包括回归测试，都要通过。排行榜上还有更宽松的 iso solve（最高约 32%）和 core solve（最高约 74%）。讲者引用的是对模型最不利的那一个，这符合他的论点，读者要知道这个口径。</p></div>

### Faros 报告：AI 用得越多，审查越被跳过

讲者接着引用 Faros 的研究，说"30% 的 PR 未经审查就合并，评论更长更多，每个 PR 的事故更多，每个开发者的 bug 更多" [01:35](https://www.youtube.com/watch?v=-NFMsM2y0Vk\&t=95s)。

![Faros《AI Engineering Report 2026》中的一页（原视频 01:37）](/images/dex-horthy-anti-slop-software-factory-image-guide/img-02.webp)

**Faros《AI Engineering Report 2026》中的一页** 幻灯片上写的是"+31.3% PRs skip review entirely"，也就是增幅，而不是占比。数据来自 4,000 个团队的 22,000 名开发者。\
原始视频帧 · [01:37 ↗](https://www.youtube.com/watch?v=-NFMsM2y0Vk\&t=97s)

注意口径 <span class="pill" data-tone="amber">有出入</span>：报告说的是高 AI 采用率下，无审查合并的 PR **增加了 31.3%**，不是"30% 的 PR 无审查合并"。其余数字与报告一致：评论数 +25%，评论长度 +22.7%，每 PR 事故 +242.7%，bug +54%。

<div class="callout"><p><strong>讲者观点</strong></p><p>标题原本叫"软件工厂为什么会失败"，被大家理解成"Dex 反对软件工厂"。其实他是工厂的大粉丝，只是想指出哪些做法会让工厂失败 <a href="https://www.youtube.com/watch?v=-NFMsM2y0Vk&#x26;t=101s">01:41</a>。</p></div>

## 2. 软件工厂就是好工程：forward / back pressure

他借了两条推文来定调。Lauren（@poteto）说"你不需要软件工厂，这只是营销"；Factory 的 Eno Reyes 回应说，工厂的意义是"**让每份工作都走同样的阶段，标准化的是流程，而不是产出**" <span class="pill" data-tone="green">已核实</span> [02:25](https://www.youtube.com/watch?v=-NFMsM2y0Vk\&t=145s)。Dex 的结论是：软件工厂就是好工程 [02:12](https://www.youtube.com/watch?v=-NFMsM2y0Vk\&t=132s)。

他用一张"2022 年的软件工厂"图说明，这套流水线 AI 出现之前就有：需求进 tracker → 有人开发 → 自动/手动测试 → PR → CI → 人测人审 → 灰度上线 → 用户 → 投诉与需求回到团队；线上出事有监控把人叫醒 [02:43](https://www.youtube.com/watch?v=-NFMsM2y0Vk\&t=163s)。

!["A Software Factory Circa 2022"（含规划环节的完整版）（原视频 10:02）](/images/dex-horthy-anti-slop-software-factory-image-guide/img-03.webp)

**"A Software Factory Circa 2022"（含规划环节的完整版**） LOOP #1 是开发—审查的返工循环，LOOP #2 是用户反馈回到团队。图下方的绿色批注属于第 3 条实践：花 1 小时规划，把审查从 6 小时降到 20 分钟。\
原始视频帧 · [10:02 ↗](https://www.youtube.com/watch?v=-NFMsM2y0Vk\&t=602s)

让它变成"agentic"只需要一步：把"someone builds the thing"换成"agent builds the thing"，也就是编排、harness、沙箱、模型 [04:00](https://www.youtube.com/watch?v=-NFMsM2y0Vk\&t=240s)。之后可以从两个方向逐步加强：

<span class="pill" data-tone="blue">解读重绘</span> 两种"压力"分别作用在流水线的两端

<div class="rows"><div class="row"><span><strong>待办 / tracker</strong></span><span>新任务从这里进入</span></div><div class="row"><span><strong>Agent 构建</strong></span><span>编排 · harness · 沙箱 · 模型</span></div><div class="row"><span><strong>自动检查</strong></span><span>agentic 审查/测试 · CI · lint · 形式化验证</span></div><div class="row"><span><strong>人审 → 上线 → 用户</strong></span><span>人只看低级问题已被清掉的结果</span></div></div>

<div class="rows"><div class="row"><span><strong>↺ Back pressure</strong></span><span>"自动检查"不过关就打回"Agent 构建"，agent 自己改到更好，不需要人介入。</span></div><div class="row"><span><strong>↻ Forward pressure</strong></span><span>"用户"的反馈和线上事故直接变成"待办"里的新任务，工作自动开始。</span></div></div>

- **Forward pressure**（什么让工作开始）：把功能请求、线上事故直接路由进工厂。凌晨 3 点被叫醒时，你看到的是一个可能修好问题的 PR，而不只是一段堆栈 [04:08](https://www.youtube.com/watch?v=-NFMsM2y0Vk\&t=248s)。
- **Back pressure**（让 agent 自己爬坡）：现在开发只要几分钟到几小时，审查和测试却仍要几小时到几天。所以要上 agentic 代码审查、agentic 回归测试，加强 CI、linter，甚至做 Lean 形式化验证，让 agent 不用人介入就能把结果改好 [04:24](https://www.youtube.com/watch?v=-NFMsM2y0Vk\&t=264s)。

!["The Agentic Software Factory"（原视频 04:52）](/images/dex-horthy-anti-slop-software-factory-image-guide/img-04.webp)

**"The Agentic Software Factory"** 红框是 back pressure 的两类来源：传统 CI/静态扫描，以及新增的 agentic 代码审查/回归测试。它们的结果回流给构建环节（orchestration / sandbox），而不是直接交给人。\
原始视频帧 · [04:52 ↗](https://www.youtube.com/watch?v=-NFMsM2y0Vk\&t=292s)

## 3. 12 条实践逐条看

他把这套方法类比为 2025 年的"context engineering"：从一堆炒作里提炼出不会过时的东西 [05:23](https://www.youtube.com/watch?v=-NFMsM2y0Vk\&t=323s)。最初只有 9 条，现在是 12 条 [05:53](https://www.youtube.com/watch?v=-NFMsM2y0Vk\&t=353s)。

<span class="pill" data-tone="blue">解读重绘</span> 12 条实践总览（分组是本文作者加的，编号和标题来自幻灯片；点击跳到对应小节）

**让流水线转起来**

- [#1 Loops](#1-loops--forward-pressure--back-pressure-0600)：forward + back pressure
- [#6 帮 agent 测试自己的工作](#6-帮-agent-测试自己的工作-1126)：截图、浏览器、视频、curl
- [#9 让模型做实验](#9-让模型做实验-1225)：feature flag
- [#10 随时间复利](#10-随时间复利-1237)：评估一切，从历史会话学习

**保住代码质量与理解**

- [#2 认清敌人](#2-认清敌人-0623)：无人看管的模型不维护代码质量
- [#3 先规划再构建](#3-先规划再构建-0922)
- [#4 别过度规划](#4-别过度规划找杠杆-1006)：找杠杆
- [#5 可视化对齐](#5-可视化对齐构建前或构建后1101)
- [#7 用确定性工具对抗 slop](#7-用确定性工具对抗-slop-1139)：lint 规则
- [#8 slop 也是工具](#8-slop-也是工具-1210)：原型、vibe coding

**组织与平台**

- [#11 统一你的 forge](#11-统一你的-forge-1241)：代码、设计、决策放一起
- [#12 不是什么都能买](#12-不是什么都能买-1325)：验证只有你自己能做

### #1 Loops = Forward Pressure + Back Pressure [06:00](https://www.youtube.com/watch?v=-NFMsM2y0Vk\&t=360s)

"Loops"曾经很火，他认为更有用的视角是上一节说的两种压力：怎么让工作自动开始？怎么保证到人手里时，低级问题已经修掉了？

### #2 认清敌人 [06:23](https://www.youtube.com/watch?v=-NFMsM2y0Vk\&t=383s)

<div class="callout"><p><strong>讲者观点</strong></p><p>无人看管的模型不擅长长期维护、改进代码库质量。如果你只是不停往机器里塞需求，它不会自己让代码变好。你主动让模型去修代码库，它什么都能修，但前提是你知道代码里有什么、想要什么 <a href="https://www.youtube.com/watch?v=-NFMsM2y0Vk&#x26;t=390s">06:30</a>。</p></div>

SCB 的机制正对应这一点：从零克隆 Excel 或 Redis 要求事先知道完整需求，但大多数人是一个功能接一个功能地交付。人在这个过程中会发现"这个抽象不好，要收拢"，模型不会 [07:06](https://www.youtube.com/watch?v=-NFMsM2y0Vk\&t=426s)。

![SlopCodeBench 的出题方式（原视频 07:05）](/images/dex-horthy-anti-slop-software-factory-image-guide/img-05.webp)

**SlopCodeBench 的出题方式** 初始需求：Python 代码搜索 → 加 JavaScript 和 C++ 支持 → 更多功能。同一个 main.py 越改越大，质量从"好"变成"开始退化"再到"不可维护"。\
原始视频帧 · [07:05 ↗](https://www.youtube.com/watch?v=-NFMsM2y0Vk\&t=425s)

他提到 SCB 用 \~200 条自定义规则衡量代码质量，其中 \~50 条基于已有做法 <span class="pill" data-tone="gray">未能核实</span>（公开论文和文章写的都是 137 条 AST-grep 规则）。Orlanski 当天发了文章《Slop Is Moving Up the Stack》<span class="pill" data-tone="green">已核实</span>，下面这张表就出自那里：

![新旧 Claude 模型的坏模式出现频率（原视频 08:32）](/images/dex-horthy-anti-slop-software-factory-image-guide/img-06.webp)

**新旧 Claude 模型的坏模式出现频率** 例如 type(x) == T 代替 isinstance 增加了约 19 倍，class X(object) 在旧模型中为 0，在 Opus 5.5 XHigh 中出现 126 次。\
原始视频帧 · [08:32 ↗](https://www.youtube.com/watch?v=-NFMsM2y0Vk\&t=512s)

- 模型学会了用抛异常代替返回 tuple <span class="pill" data-tone="green">已核实</span>，但新代码更长，错误处理整体更差 [08:22](https://www.youtube.com/watch?v=-NFMsM2y0Vk\&t=502s)。
- "Claude 和 GLM 回到了 Python 2 风格"：% 格式化字符串回来了，默认不用 f-string <span class="pill" data-tone="green">已核实</span>[08:40](https://www.youtube.com/watch?v=-NFMsM2y0Vk\&t=520s)。
- "slop 在随时间放大" <span class="pill" data-tone="amber">有出入</span>：表中这些特定模式确实变多了，但同一篇文章说逐行 slop 每月下降约 3.7 次/千行。作者的结论是 slop "上移"到了设计层，表现为重写库代码、抽象设计差。

![Anthropic 的 Fable 5.2 提示指南截图："说清代码归谁"（原视频 09:02）](/images/dex-horthy-anti-slop-software-factory-image-guide/img-07.webp)

**Anthropic 的 Fable 5.2 提示指南截图："说清代码归谁"** 如果提示里说明代码库归模型所有，它更愿意合并重复代码、顺手修相关问题。讲者说这一点还没定论，他们正在跑基准。\
原始视频帧 · [09:02 ↗](https://www.youtube.com/watch?v=-NFMsM2y0Vk\&t=542s)

Anthropic 文档确实有这一节 <span class="pill" data-tone="green">已核实</span>。现在的页面写着：加上"归属句"后，合并重复代码的比例从不到 10% 升到约 75%，但输出 token 多了 70–80%，还会做没人要求的改动。截图里的建议句与现在页面的措辞不同，页面可能已更新。讲者的结论是：所以我们要带着这个认知工作，**人要持续理解系统和代码** [09:15](https://www.youtube.com/watch?v=-NFMsM2y0Vk\&t=555s)。

### #3 先规划再构建 [09:22](https://www.youtube.com/watch?v=-NFMsM2y0Vk\&t=562s)

幻灯片："前期 30 分钟，省下审查时的数小时。"旧工厂里本来就有架构评审和 sprint 规划。即便 agent 让开发变快了，*认真做的*审查仍然慢，所以规划的价值没变：降低返工概率，缩短审查时间 [09:43](https://www.youtube.com/watch?v=-NFMsM2y0Vk\&t=583s)。上面 2022 图里的"6 小时 → 20 分钟"是讲者的示意 <span class="pill" data-tone="gray">讲者举例，非实测</span>。

### #4 别过度规划，找杠杆 [10:06](https://www.youtube.com/watch?v=-NFMsM2y0Vk\&t=606s)

他承认自己也犯过这个错：花 6 小时写 spec，结果觉得"不如直接 YOLO"。他给了三个点 <span class="pill" data-tone="gray">讲者举例，非实测</span>：

| 做法 | 前期投入 | 之后要返工的概率 |
| - | - | - |
| 随手写两句 prompt（YOLO） | 2 分钟 | \~50% |
| 手写一份详细 spec | 5 小时 | \~10% |
| 全部代码手写 | 20 小时 | \~0%（不算人自己犯错） |

判断用的是**期望痛苦 = 要改的概率 × 改起来有多痛** [10:35](https://www.youtube.com/watch?v=-NFMsM2y0Vk\&t=635s)。按钮颜色不值得在规划时和模型争，以后改很便宜；数据库 schema 要一开始就做对，以后改很痛 [10:45](https://www.youtube.com/watch?v=-NFMsM2y0Vk\&t=645s)。

!["expected pain"曲线（原视频 10:57）](/images/dex-horthy-anti-slop-software-factory-image-guide/img-08.webp)

**"expected pain"曲线** 前 5 小时的投入消掉了约 80% 的期望痛苦，之后投入越多收益越小。所以要按问题本身决定站在曲线的哪个位置。\
原始视频帧 · [10:57 ↗](https://www.youtube.com/watch?v=-NFMsM2y0Vk\&t=657s)

### #5 可视化对齐（构建前或构建后）[11:01](https://www.youtube.com/watch?v=-NFMsM2y0Vk\&t=661s)

他发布了一个叫 **show-me** 的 skill：让 agent 用 HTML 草图、表格、图表代替大段文字。理由是人类躲避天敌、找果子已经几百万年，读文字只有约 5,000 年 <span class="pill" data-tone="gray">讲者举例，非实测</span> [11:14](https://www.youtube.com/watch?v=-NFMsM2y0Vk\&t=674s)。他说安装量约 4 万，幻灯片上是 37.3K <span class="pill" data-tone="green">已核实</span>。

![show-me 的安装命令与安装量（原视频 11:17）](/images/dex-horthy-anti-slop-software-factory-image-guide/img-09.webp)

**show-me 的安装命令与安装量** npx skills add humanlayer/skills --skill show-me；仓库 humanlayer/skills。\
原始视频帧 · [11:17 ↗](https://www.youtube.com/watch?v=-NFMsM2y0Vk\&t=677s)

### #6 帮 agent 测试自己的工作 [11:26](https://www.youtube.com/watch?v=-NFMsM2y0Vk\&t=686s)

给 agent 截图、浏览器、录屏、curl，凡是能帮它验证结果的都给。做 iOS 应用，就要让 agent 能在它的运行环境里构建、运行、测试 [11:33](https://www.youtube.com/watch?v=-NFMsM2y0Vk\&t=693s)。

### #7 用确定性工具对抗 slop [11:39](https://www.youtube.com/watch?v=-NFMsM2y0Vk\&t=699s)

- Dillon Mulroy 的 **dmmulroy/anti-slop**：一套 Oxlint 规则，拦截 agent 常写的低质量 TS/JS 模式 [11:46](https://www.youtube.com/watch?v=-NFMsM2y0Vk\&t=706s)。讲者说"约 100 条规则" <span class="pill" data-tone="amber">有出入</span>，仓库里实际是 18 条通用规则加 5 条 Effect 规则。讲者介绍他是 Cloudflare 首席工程师，演讲时属实，他 11 月 27 日已离职加入 Anthropic。
- Factory 也有一个 ESLint 插件 <span class="pill" data-tone="green">已核实</span>，官方建议参考思路自己写规则，而不是直接引入。
- 也可以直接拿 SlopCodeBench 的 Python 规则来用 [12:01](https://www.youtube.com/watch?v=-NFMsM2y0Vk\&t=721s)。

![dmmulroy/anti-slop 仓库（原视频 11:52）](/images/dex-horthy-anti-slop-software-factory-image-guide/img-10.webp)

**dmmulroy/anti-slop 仓库** 讲者的意思是：每种语言都有这类规则集，应该用起来。\
原始视频帧 · [11:52 ↗](https://www.youtube.com/watch?v=-NFMsM2y0Vk\&t=712s)

### #8 slop 也是工具 [12:10](https://www.youtube.com/watch?v=-NFMsM2y0Vk\&t=730s)

Vibe coding、原型、side project、放在 feature flag 后面先验证有没有人要：这些场景下 slop 完全没问题。不是每一行代码都必须完美。

### #9 让模型做实验 [12:25](https://www.youtube.com/watch?v=-NFMsM2y0Vk\&t=745s)

给模型一个 feature flag 系统（PostHog、Statsig、LaunchDarkly 等），让它试不同方案，看哪个表现更好再做决定。

### #10 随时间复利 [12:37](https://www.youtube.com/watch?v=-NFMsM2y0Vk\&t=757s)

评估一切，从过去的会话中学习。这一条讲者只用了一句话带过。

### #11 统一你的 forge [12:41](https://www.youtube.com/watch?v=-NFMsM2y0Vk\&t=761s)

Forge 指代码托管与协作平台。过去大家在邮件列表里传 git 补丁，Linux 社区至今如此；GitHub 把提交集中了起来。但现在计划、spec、agent 会话、"我的 Claude 是这么说的"散落在 Slack、Google Docs、Notion、Linear 里，同事之间来回粘贴 agent 的回答 [12:54](https://www.youtube.com/watch?v=-NFMsM2y0Vk\&t=774s)。他主张把设计和决策也集中到一起，这样以后不仅能看到代码，还能看到代码背后的每一个决定 [13:20](https://www.youtube.com/watch?v=-NFMsM2y0Vk\&t=800s)。

!["The Forge Lifecycle"（原视频 13:12）](/images/dex-horthy-anti-slop-software-factory-image-guide/img-11.webp)

**"The Forge Lifecycle"** 四个阶段：邮件列表上的补丁 → GitHub 集中管理提交 → AI 原生 forge 出现之前，计划、spec 和会话四处散落 → 集中的 AI 原生 forge，把产品 spec、prompt、设计、计划、会话和代码放在一起。\
原始视频帧 · [13:12 ↗](https://www.youtube.com/watch?v=-NFMsM2y0Vk\&t=792s)

### #12 不是什么都能买 [13:25](https://www.youtube.com/watch?v=-NFMsM2y0Vk\&t=805s)

他把工厂拆成几层：基础设施/沙箱可以买也可以自建；开发环境与每个团队强相关，很难有好的通用抽象；harness 可以用前沿产品，也可以拿 OpenCode、Pi 这类极简框架深度定制；最上面的 control plane 负责分派工作、协作会话与计划、自动化调度、权限与审计 [13:30](https://www.youtube.com/watch?v=-NFMsM2y0Vk\&t=810s)。

![工厂的分层与"买还是建"（原视频 13:52）](/images/dex-horthy-anti-slop-software-factory-image-guide/img-12.webp)

**工厂的分层与"买还是建"** 从下往上：基础设施 → 开发环境 → harness → control plane。右侧是每层的建议：哪些可以买，哪些不自己掌控就会摩擦巨大。\
原始视频帧 · [13:52 ↗](https://www.youtube.com/watch?v=-NFMsM2y0Vk\&t=832s)

<div class="callout"><p><strong>讲者观点</strong></p><p>没人能卖给你"代码验证"，因为只有你知道该怎么测自己的代码。通用的部分有现成的积木可用，但"软件工厂"本身是一种思考工作的方式，不是一个可以直接买来的黑盒 <a href="https://www.youtube.com/watch?v=-NFMsM2y0Vk&#x26;t=838s">13:58</a>。</p></div>

<div class="callout"><p><strong>解读（本文作者）</strong></p><p>讲者刚加入 Factory，他也说"很高兴 Factory 解决了这张图里的很多部分" <a href="https://www.youtube.com/watch?v=-NFMsM2y0Vk&#x26;t=832s">13:52</a>。读这一节时可以记住这层利益关系；不过"验证买不来"这个结论，恰好不利于卖平台的一方。</p></div>

## 4. No AI Slop 宣言

他说工厂的目的是提高人的杠杆，而这件事比软件本身更大 [14:24](https://www.youtube.com/watch?v=-NFMsM2y0Vk\&t=864s)。随后发布 [slopmanifesto.com](https://www.slopmanifesto.com/) <span class="pill" data-tone="green">已核实</span>。宣言由 AIE Code Summit 2026 的讲者和参会者共同撰写，格式模仿 2001 年的《敏捷宣言》。讲者特别感谢 Swyx 和 Philip，并说签名者里有来自 ZoomInfo、xAI、OpenAI 的人 <span class="pill" data-tone="gray">未能核实</span> [14:53](https://www.youtube.com/watch?v=-NFMsM2y0Vk\&t=893s)。

![宣言原文页面（原视频 14:45）](/images/dex-horthy-anti-slop-software-factory-image-guide/img-13.webp)

**宣言原文页面** 标题为"No AI Slop: A Manifesto"，开头回顾 2001 年 17 位工程师在犹他州 Snowbird 的滑雪小屋写下敏捷宣言。\
原始视频帧 · [14:45 ↗](https://www.youtube.com/watch?v=-NFMsM2y0Vk\&t=885s)

### 五条价值观：我们更看重左边 [15:09](https://www.youtube.com/watch?v=-NFMsM2y0Vk\&t=909s)

| 更看重 | 胜过 |
| - | - |
| **结果**（outcomes） | 产出（output） |
| **理解** | 速度 |
| **我们自己的思考** | 模型给的初稿 |
| **更好的工作** | 更省事的工作 |
| **改进系统** | 给输出打补丁 |

### 他们相信什么 [15:27](https://www.youtube.com/watch?v=-NFMsM2y0Vk\&t=927s)

- AI 是大多数人用过的最有用的工具，但一群 agent 一天的产出，超过一个人一辈子能审查的量。
- **slop 的定义**：生产者投入的精力，少于他要求消费者花在理解上的精力 [15:42](https://www.youtube.com/watch?v=-NFMsM2y0Vk\&t=942s)。
- 用 AI 不等于 slop。把 AI 的输出原样转手、不对质量和读者体验负责，才是 slop。
- AI 不能替代人的判断，只能放大判断，也会放大判断的缺失 [15:59](https://www.youtube.com/watch?v=-NFMsM2y0Vk\&t=959s)。
- **slop 是不对称的**：生成一千行 PR 或十页文档的成本趋近于零，审查成本却基本不变 [16:11](https://www.youtube.com/watch?v=-NFMsM2y0Vk\&t=971s)。
- 反复绕开问题而不是正确解决，slop 就会扩散；偏爱"添加"、不擅长"删减"的工具也在制造它；很多 slop 来自公司施加的压力。
- **slop 会复利**：知识库、聊天记录、代码里的 slop 越多，下一个 agent 读到并照抄的就越多；团队里的 slop 越多，大家越没有斗志去对抗它 [16:41](https://www.youtube.com/watch?v=-NFMsM2y0Vk\&t=1001s)。

### 因此决心 [17:15](https://www.youtube.com/watch?v=-NFMsM2y0Vk\&t=1035s)

1. 人的时间和注意力极其宝贵，要用在刀刃上。
2. 对抗 slop，因为 AI 应该让工作*更好*，而不只是更省事。
3. 系统、工具、产品要为"高效引出人的意图"和"让人高效理解"而优化。
4. 和模型协作时自己思考：先查资料、代码和已有方案，真正理解问题再动手。
5. 不管 AI 帮了多少，我们对发出去的东西负责。
6. agent 写的东西发给别人时要说明，并且先确认它确实好。
7. 收到 slop 时要指出来，温和、有同理心地请对方先自己审一遍。讲者说自己两边都当过 [18:12](https://www.youtube.com/watch?v=-NFMsM2y0Vk\&t=1092s)。

## 5. 为什么审查仍然重要 [18:16](https://www.youtube.com/watch?v=-NFMsM2y0Vk\&t=1096s)

<div class="callout"><p><strong>讲者观点</strong></p><p><strong>审查某样东西永远有 alpha。</strong>（alpha 指超额回报。）模型变强后，我们也许不再读大部分代码，但仍会审查计划、设计或结果。如果什么都不审、什么思考都不带，你得到的就是和所有人一样的 AI 输出 <a href="https://www.youtube.com/watch?v=-NFMsM2y0Vk&#x26;t=1098s">18:18</a>。</p><p>agent 审查、linter、验证器很有用，但不够。审查哪一部分取决于风险高低 <a href="https://www.youtube.com/watch?v=-NFMsM2y0Vk&#x26;t=1114s">18:34</a>。</p><p>交付了什么、谁在用、帮到了谁，比代码行数、合并的 PR 数，或者"同时跑了多少个 agent"重要得多 <a href="https://www.youtube.com/watch?v=-NFMsM2y0Vk&#x26;t=1128s">18:48</a>。</p><p>未经审查的输出不一定是坏的：一次性 prompt、vibe coding 都是放对了地方的高杠杆工具。slop 只有在<em>破坏目标</em>时才是坏的，比如有用的产品、可维护的系统、为大家省时间 <a href="https://www.youtube.com/watch?v=-NFMsM2y0Vk&#x26;t=1140s">19:00</a>。</p><p>没人完全想明白这件事，每个人都在重新校准自己能接受什么 <a href="https://www.youtube.com/watch?v=-NFMsM2y0Vk&#x26;t=1160s">19:20</a>。</p></div>

结尾：去 slopmanifesto.com 阅读并签名。TL;DR："give a shit"，认真对待你做的事 [19:48](https://www.youtube.com/watch?v=-NFMsM2y0Vk\&t=1188s)。

## 6. 解读与局限

<div class="callout"><p><strong>解读（本文作者）</strong></p><p><strong>主线</strong>：这场演讲的 12 条实践可以浓缩成一句话：<em>让机器做能自动检查的部分，让人保住对系统的理解和最终判断。</em>第 1、6、7、9 条是在加强自动检查和反馈；第 2–5、11 条是在保护人的理解；第 12 条和宣言说明人的判断不可外包。</p><p><strong>证据强度不一</strong>：SlopCodeBench 和 Faros 是真实数据，但讲者引用时有简化。16% 是最严格的口径；Faros 的 31.3% 是增幅，不是占比；"slop 在放大"在原文里更准确的说法是"slop 上移到了设计层"。规划部分的 50%/10%/0%、6 小时 → 20 分钟都是示意，不是测量结果。</p><p><strong>利益关系</strong>：讲者是 SlopCodeBench 的合作者（与团队一起做研究、写评测文章），也是刚加入 Factory 的员工，show-me 是他自己的 skill。这些不改变论点本身，但值得知道。</p><p><strong>没展开的部分</strong>：#9、#10 各只有一句话，没有给具体做法；"审查哪个子集"也只给了"取决于风险"这一个原则。</p></div>

## 7. 证据与来源

核实时间 2026-12-06。状态说明：已核实 = 一手或可靠来源与说法一致（口头取整在约 10% 以内也算）；有出入 = 来源存在但数字或含义不同；未能核实 = 没找到可靠来源。共 18 条：已核实 12，有出入 3，未能核实 3。

| 说法 | 状态 | 来源与说明 |
| - | - | - |
| SCB 出自威斯康星大学 Orlanski 团队 | <span class="pill" data-tone="green">已核实</span> | [arXiv 2603.24755](https://arxiv.org/abs/2603.24755) |
| 最好成绩约 16%（Astra 16.3%，GPT-5.5 约 15%） | <span class="pill" data-tone="green">已核实</span> | [scbench.ai](https://www.scbench.ai/leaderboard)：GPT-6 Astra XHigh strict 16.33%；GPT-5.5 14.8% |
| 约 200 条自定义规则，约 50 条基于既有做法 | <span class="pill" data-tone="gray">未能核实</span> | 公开的论文 v2 和[文章](https://gabeorlanski.github.io/posts/slop-moves-up/)写的都是 137 条 |
| Orlanski 当天发布文章 | <span class="pill" data-tone="green">已核实</span> | 《Slop Is Moving Up the Stack》，2026-11-12 |
| 模型用抛异常代替返回 tuple | <span class="pill" data-tone="green">已核实</span> | 同上文章 |
| Claude、GLM 写 Python 2 风格 | <span class="pill" data-tone="green">已核实</span> | 同上：% 格式化在 36 题中有 14–23 题成为主要风格 |
| "slop 随时间放大" | <span class="pill" data-tone="amber">有出入</span> | 同上：特定模式变多，但逐行 slop 在下降，slop 是"上移" |
| Faros："30% PR 无审查合并"等 | <span class="pill" data-tone="amber">有出入</span> | [Faros](https://www.faros.ai/blog/ai-code-quality-senior-engineer-review-burden)：原文是增幅 +31.3%，其余数字一致 |
| HumanLayer 加入 Factory | <span class="pill" data-tone="green">已核实</span> | 2026-11-04 宣布（Factory 的 LinkedIn 公告，据搜索摘要） |
| 2025 年 6 月讲 context engineering | <span class="pill" data-tone="green">已核实</span> | [12-Factor Agents](https://ai.engineer/talks/12-factor-agents) |
| show-me 约 4 万安装 | <span class="pill" data-tone="green">已核实</span> | 幻灯片显示 37.3K；[humanlayer/skills](https://github.com/humanlayer/skills) |
| anti-slop 约 100 条规则；作者在 Cloudflare | <span class="pill" data-tone="amber">有出入</span> | 仓库实际 18+5 条规则；作者已于 2026-11-27 从 Cloudflare 转到 Anthropic |
| Factory 有 ESLint 插件 | <span class="pill" data-tone="green">已核实</span> | [Factory-AI/eslint-plugin](https://github.com/Factory-AI/eslint-plugin) |
| Fable 5.2 指南：告诉模型代码归它，它会整理代码 | <span class="pill" data-tone="green">已核实</span> | [Anthropic 文档](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-fable-5-2)：合并重复代码的比例从 <10% 升到约 75% |
| slopmanifesto.com 内容如演讲所述 | <span class="pill" data-tone="green">已核实</span> | [slopmanifesto.com](https://www.slopmanifesto.com/)（检索时 1,068 个签名） |
| 签名者来自 ZoomInfo、xAI、OpenAI | <span class="pill" data-tone="gray">未能核实</span> | 抓到的签名列表片段里没有；Dex 后来的推文提到 OpenAI |
| Eno Reyes："标准化流程而非产出" | <span class="pill" data-tone="green">已核实</span> | [X 推文](https://x.com/EnoReyes/status/2118767454721851680)（通过搜索结果确认） |
| Lauren 前一天的演讲观点 | <span class="pill" data-tone="gray">未能核实</span> | 只看到幻灯片上的推文，没检索到演讲内容 |

**文字稿来源**：本地 whisper（ggml-large-v3）转写，专有名词对照了 YouTube 自动字幕和视频描述。**未核实的部分**：上表中"未能核实"的三条；"Coda"的引语（11:15）、Ben Davis 的 FPS 游戏推文等次要内容没有查。**版权说明**：文中截帧仅用于学习和解读，版权归原作者（Dex Horthy / AI Engineer）所有；"解读重绘"图由本文作者根据视频内容绘制。

## 附录：原文文字稿（按章节折叠）

勘误：这是机器转写的原文，未经修改，其中有几处识别错误：Cloud → Claude（08:44、12:56）；Pharos → Faros（01:35）；Dylan Mulroy → Dillon Mulroy、CloudFlare → Cloudflare（11:46）；FBS games → FPS games（09:07）；Coda 疑为人名，未确认（11:14）；Swix → swyx（05:40、14:53）；Gabe Orlansky → Gabe Orlanski（07:52）。

文字稿来源：whisper:ggml-large-v3

<details><summary>00:00　12 factor factories and the war on slop</summary><div><p><a href="https://www.youtube.com/watch?v=-NFMsM2y0Vk&#x26;t=0s">00:00</a> Hi everybody, I'm Dex. This is 12 Factor Factories, which started as a joke title but then everyone started calling it that. And the war on slop. So thank you all for coming. I like to yap about coding agents on the internet. And like a year ago, we did the whole context engineering</p><p><a href="https://www.youtube.com/watch?v=-NFMsM2y0Vk&#x26;t=30s">00:30</a> thing. A lot of views on YouTube. And up until about a week ago, I was the CEO and co-founder at a company called Human Layer, the multiplayer coding agent workspace. And for those of you who are blessed to not be quite as terminally online as some of us may be, we are now a part of Factory, which I'm very excited about and I will be touching on during this talk. But I want to get right into it. Last summer was all about this, like, you know, three months ago. It feels like forever. Factories were all the hype. And I gave an intuition-based talk</p></div></details>

<details><summary>00:57　Slop Code Bench: the best model scores 16</summary><div><p><a href="https://www.youtube.com/watch?v=-NFMsM2y0Vk&#x26;t=30s">00:30</a> back in June of, like, we should probably still read the code. And here's how RL and</p><p><a href="https://www.youtube.com/watch?v=-NFMsM2y0Vk&#x26;t=60s">01:00</a> verifiers are working. And exactly as our friends at Google were saying, you know, models really like just solving the tests, just getting them to pass. I now have some data beyond just that intuition. There's a benchmark called Slop Code Bench, which we just released actually today a bunch of new data on from the lab at University of Wisconsin. But very unsaturated benchmark. You know, GPT 5.5. Got a 15%. Astra, I think, scored 16.3. So, like, we are getting better at this, but there's</p><p><a href="https://www.youtube.com/watch?v=-NFMsM2y0Vk&#x26;t=90s">01:30</a> a lot of ways to go. I'll talk all about that data in a sec. We, of course, have the study from Pharos of, you know, 30% of PRs merging without review, longer comments, more comments, more incidents per PR, more bugs per developer. And I titled this talk, I don't think it was</p></div></details>

<details><summary>01:42　Software factories are just good engineering</summary><div><p><a href="https://www.youtube.com/watch?v=-NFMsM2y0Vk&#x26;t=90s">01:30</a> quite correct. I said, "Why software factories fail?" And everyone said, "Oh, Dex is the anti-software factory guy. Dex hates software factories." I actually love software factories. I'm a huge fan. The title was probably more along the lines of, you know, there are certain</p><p><a href="https://www.youtube.com/watch?v=-NFMsM2y0Vk&#x26;t=120s">02:00</a> things you could do in your software factory that would cause it to fail. And here's what those things, what I think those things might be. And, you know, please don't do them. Maybe the dark factory thing. But I think the main takeaway here, and I think we've heard this from a lot of folks, is software factories is just good engineering. Friend of the pod, friend of the conference, Lauren was talking about this yesterday, of, like, a lot of this is just stuff we've been doing for a long time. Actually, Eno from Factory had a really -- the post is much longer, but it's like the factory mindset is about how do we standardize our process, not just the output. And there's a whole</p><p><a href="https://www.youtube.com/watch?v=-NFMsM2y0Vk&#x26;t=150s">02:30</a> bunch of stuff we'll dig into there on, like, how we're thinking about that. But I try to kind of make the same point, right, is, like, your standard software factory is going to look something like you have some engineers, some product managers, maybe a CEO or someone to drive the vision. And those people are going to come up with stuff that we want to build, and they're going to put it in a tracker. This is, again, this is pre-AI. A lot of the things we hear about software factories today were around for 30 years, right? You take stuff off the tracker, you build it,</p><p><a href="https://www.youtube.com/watch?v=-NFMsM2y0Vk&#x26;t=180s">03:00</a> you run some unit tests, automated tests, maybe you poke it locally. When you're ready, you make a pull request. At that point, someone might pull it down, interact with it, test it. Your CI is going to run a bunch of checks and static linters. And, like, none of this is, like, that new. And if anything is wrong with it, you send it back, you go fix the problems. And when it's actually ready to go to prod, we do some canaries and roll outs and feature flags and all kinds of fun stuff there. And eventually, it makes contact with our users. And I love our users. I</p><p><a href="https://www.youtube.com/watch?v=-NFMsM2y0Vk&#x26;t=210s">03:30</a> love customers. But they do like to complain about things that are broken and ask for stuff that we haven't built yet. And so that goes back to the team. And at some point, something breaks at 3:00 in the morning, and the customers are the first one to figure it out. So we add monitoring so we can wake people up at 3:00 in the morning and solve it before anybody notices. This is your pre-AI software factory. And the basic point is, like, all you need to do to make this agentic is replace</p><p><a href="https://www.youtube.com/watch?v=-NFMsM2y0Vk&#x26;t=240s">04:00</a> someone builds the thing with an agent builds the thing. So you have orchestration. I'm not going to</p></div></details>

<details><summary>04:01　Forward pressure and back pressure</summary><div><p><a href="https://www.youtube.com/watch?v=-NFMsM2y0Vk&#x26;t=240s">04:00</a> go into the details of the sandbox and the model and all this stuff. But you can incrementally build this up by adding what I'll call forward pressure. What causes work to start? Can we take all of the feature requests and just route them straight to our factory? Can we take all of the incidents that happen so that when I get paged at 3:00 in the morning, I'm looking at a pull request that we think is going to solve it, not just a stack trace about what went wrong. So the forward pressure, what causes new work to start? And back pressure, which is sort of like, okay, cool, now we can build things in minutes or hours, but the review and testing still takes hours or days if we're doing it in the old way. So we bring in agentic code review, agentic testing. Anyone doing agents code reviewing their pull requests? Okay. I thought it would be a little bit more, but that's pretty good. Y'all are catching up. And then we invest heavily into our CI/CD and our linters and our -- anyone doing, like, linting?</p><p><a href="https://www.youtube.com/watch?v=-NFMsM2y0Vk&#x26;t=270s">04:30</a> Any of you doing, like, lean checks on their code, like formal verification? All right. Hardcore. I like it. Through the back pressure, how do we let agents hill climb to a better outcome without needing to involve humans? How do we just overall increase the quality of what is coming out of our build step? And agents help here, but a lot of what makes software factories good is stuff we've kind of had for decades. And just like context engineering, which was the thing that I was talking about last summer in, like, June of 2025, there was all these ideas of, like, rag and memory and state and history.</p><p><a href="https://www.youtube.com/watch?v=-NFMsM2y0Vk&#x26;t=300s">05:00</a> All this stuff. And we tried to, like, distill out what are the timeless things that go into building agents. And so I want to distill out now some of, like, what I think are the timeless things that go into building and designing a software factory. Because there's a lot of noise and hype. Like I said, Terminally Online, Twitter is going to break your brain if you spend too much time wondering what everyone else is doing. I'm also going to talk about slop because I have a very fun project that I've been working on with Swix and a couple -- a handful of other speakers here. But we'll get to that later. We're going to do 12 different things.</p></div></details>

<details><summary>05:31　12 practices for software factories</summary><div><p><a href="https://www.youtube.com/watch?v=-NFMsM2y0Vk&#x26;t=330s">05:30</a> We're going to do 12 great practices for software factories. And I think the first time I started talking about this, it was only, like, 9. But we are at 12 now. So I'm very excited about this. I touched on this. But loops was this concept that was very in vogue. I think this is much more useful if you think about the interplay of forward pressure and back pressure. So, you know, again, very hyped up. But the actual tactical thing is, like, how do you start work automatically? And how do you make sure that whatever comes out and is touched by a human by the end, all the low hanging stuff is already fixed. The outcome is as good as it can be.</p></div></details>

<details><summary>06:16　Know your enemy: models don't maintain code</summary><div><p><a href="https://www.youtube.com/watch?v=-NFMsM2y0Vk&#x26;t=360s">06:00</a> Number two, I will call know your enemy. I will still posit that unattended models don't do a great job of maintaining and improving code base quality over time. So we care about having a system that's going to be still maintainable in three or six months. I mean, again, I gave this talk and said please read the code because a lot of it is slop. Agents got really good at solving one-off problems and making video games and blender slop and all this stuff. I don't think -- you know, if you steer a model to fix your code base, it can go fix anything.</p><p><a href="https://www.youtube.com/watch?v=-NFMsM2y0Vk&#x26;t=390s">06:30</a> It can go fix your code base. But then you have to know what is there and what you want. So if you are just hands off pushing features into the machine, you may not find that it autonomously will make things better over time.</p><p><a href="https://www.youtube.com/watch?v=-NFMsM2y0Vk&#x26;t=420s">07:00</a> Back then I didn't have a benchmark. Now I have a benchmark that basically has the model solve problems in checkpoints. Like a model can clone all of Excel or Redis in a couple days. Maybe even a couple hours now with agent swarms. But that requires knowing the entire problem in advance. And most of us don't write software that way. Most of us ship a feature. And then ship another feature. And then ship another feature. And if you're building by hand without AI, along the way you say, oh, that's a bad abstraction. We need to centralize this. We need to remove this.</p><p><a href="https://www.youtube.com/watch?v=-NFMsM2y0Vk&#x26;t=450s">07:30</a> And so this is a benchmark that measures a model's ability to evolve a code base over time. And so Astra, again, is 16% very unsaturated. There's a bunch of data here. I probably don't have time to look at all of it. But we can look at code quality metrics like cyclomatic complexity, lines per symbol, the percentage of lines per symbol. The percentage of functions that have high complexity. There's more. There's 200 custom rules. 50 of them are based on things we've been doing for a while. And a lot of them are custom based on looking at code that models right, comparing it to pre-AI repos. I wrote a long article about that. I wrote a bunch. Gabe Orlansky, who runs the lab that does this benchmark, just put up this paper today based on some of the research we did with them. There's a bunch of stuff in here. I probably don't have time to go through all of it. But they also test the model's ability to design good libraries and interfaces. The craziest thing about this is that it's not just about the code itself.</p><p><a href="https://www.youtube.com/watch?v=-NFMsM2y0Vk&#x26;t=480s">08:00</a> The craziest one here is models did learn to use exceptions instead of returning tuples in Python. There was a lot of patterns that were identified as probably not great that were way less present in the six months ago models than they are in today's models. So it almost feels like the slop is amplifying over time. And Cloud and GLM are now writing Python 3 in Python 2 style. So we have percent S format strings are back. And they will not use F strings by default anymore.</p><p><a href="https://www.youtube.com/watch?v=-NFMsM2y0Vk&#x26;t=510s">08:30</a> Things to be aware of. You may not care about this. I care about this. The jury's still out on Fable 5.2. I love reading the anthropic blog post about how to prompt the new models.</p><p><a href="https://www.youtube.com/watch?v=-NFMsM2y0Vk&#x26;t=540s">09:00</a> And so allegedly if you tell Fable it owns the code base, it should keep it clean. I haven't tested this yet. We're running the benchmark in the background right now. But for those of us not building FBS games, shouts out to Ben. Built a cool game. You should go watch this video. It's insane. You should know your enemy. You should understand that, like, work with this in mind that if you need your code base to last a long time or your code base has been</p></div></details>

<details><summary>09:20　Plan before you build</summary><div><p><a href="https://www.youtube.com/watch?v=-NFMsM2y0Vk&#x26;t=540s">09:00</a> around for a long time, we should probably maintain understanding of the system and the code. To do this, we like to plan before we build. I highly encourage this.</p><p><a href="https://www.youtube.com/watch?v=-NFMsM2y0Vk&#x26;t=570s">09:30</a> You should do this. We used to do this before in this old software factory. People realize, especially when building things took hours or days, and when testing and reviewing things took hours or days. Even if this part is faster, this part is probably still slow if you're doing it properly. We would have architecture review. And we would have sprint planning. And we would talk as a team and we would align in the hopes that we might decrease the percent chance that we'd have to rework something later. We wanted to be rather sure that we're building the right thing in the right way before we actually go and spend time building it, time and tokens, and then get to review and have to rework it.</p><p><a href="https://www.youtube.com/watch?v=-NFMsM2y0Vk&#x26;t=600s">10:00</a> A lot of people overdo this as well. I've overdone this for sure where you spend six hours working on a spec and you're like, I feel like I could have just YOLOed this. Because sometimes you can just YOLO a two-sentence prompt and if it's small or you don't care, there's maybe a 50% chance you send a couple more prompts and then it's good. You could spend five hours handwriting a detailed spec and maybe there's a 10% of it you have to change afterwards. Or you could write all the code by hand in 20 hours and then there's like a 0% chance -- well, the 0% chance you have to rework it because of something the agent did.</p><p><a href="https://www.youtube.com/watch?v=-NFMsM2y0Vk&#x26;t=630s">10:30</a> You know, people still make mistakes, too. But I think about this in terms of expected pain. Like, how likely will this have to change later times how hard will it be to change? I don't argue with the model during planning about what color the button is going to be. But I do want to make sure we get, like, our database schemas right.</p></div></details>

<details><summary>10:50　Align visually and let agents test</summary><div><p><a href="https://www.youtube.com/watch?v=-NFMsM2y0Vk&#x26;t=630s">10:30</a> And stuff like that. Because it's really hard to change later. So based on your problem and what you're doing and your code base, you should probably decide where on the spectrum you want to land.</p><p><a href="https://www.youtube.com/watch?v=-NFMsM2y0Vk&#x26;t=660s">11:00</a> Aligned visually, I published a skill called Show Me, which is optimized for instead of reading walls of text, you get HTML mockups, you get tables, you get charts, you get all this stuff that is optimized for the human brain, which is very visual. We've been -- I think Coda said, you know, we've been running away from predators and eating fruit for millions of years. And we've been reading text for about 5,000. Anyways, you can get this. We've got about 40,000 installs. You should help agents test their work. Screenshots, browsers, videos, curl, whatever you can do to help the agent.</p><p><a href="https://www.youtube.com/watch?v=-NFMsM2y0Vk&#x26;t=690s">11:30</a> Again, he'll climb against an outcome. If you're building an iOS app, make sure it can build, run, and test that app in whatever environment it's running.</p></div></details>

<details><summary>11:35　Fight slop with lint rules</summary><div><p><a href="https://www.youtube.com/watch?v=-NFMsM2y0Vk&#x26;t=690s">11:30</a> You should fight slop with -- anyone here writing in TypeScript? Okay. Some people are feeling lazy. I feel like it should be more than that. But this is a repo from Dylan Mulroy, who's a principal engineer at CloudFlare. If you're not using this, you should go check it out. It's 100-ish rules on, like, stopping agents from building slop. Factory also has an ESLint plug-in that I should probably mention.</p><p><a href="https://www.youtube.com/watch?v=-NFMsM2y0Vk&#x26;t=720s">12:00</a> And also, again, you can go slop fork all of the Python code quality rules out of slop code bench. This exists for your language. You should use it. Slop is a tool. Not all slop is bad. Vibe coding, prototypes, side projects. If you have something behind a feature flag and you just need to figure out if people even want it before you go put in the time, I think it's great.</p></div></details>

<details><summary>12:20　Feature flags, evals and a unified forge</summary><div><p><a href="https://www.youtube.com/watch?v=-NFMsM2y0Vk&#x26;t=720s">12:00</a> I don't think there's, like, always, always, always, always every line of code has to be perfect. You should give models a feature flagging system. Post hog or stat sig or launch darkly or whatever it is so they can try stuff and see if it performs better and then make decisions about what the right thing to be in your tool.</p><p><a href="https://www.youtube.com/watch?v=-NFMsM2y0Vk&#x26;t=750s">12:30</a> You should compound over time, eval everything, learn from past sessions. And you should unify your forge. What I mean by this is, you know, we used to send Git patches around on mailing lists. I think Linus and the Linux people still do this. But most people keep all their code in GitHub. And so before the AI Native Forge, we have centralized patches. But we still have people pasting, like, clawed answers back and forth in Slack and hopefully, like, not doing too many rounds of that because it's, like, I copy out of mine and send it to my coworker.</p></div></details>

<details><summary>13:05　What you can't buy</summary><div><p><a href="https://www.youtube.com/watch?v=-NFMsM2y0Vk&#x26;t=780s">13:00</a> You paste it into his agent and then they send it back to me and then I paste it into my agent and maybe we get an answer. So, like, centralizing all of your designs and decisions and, like, whatever you have in, like, Notion and Google Docs and whatever it is should, like, you should try to bring those things as close as possible together. So you can understand not just the code about what something was built but all the decisions that went into it. You can't buy everything. I think there's things in this space that just cannot be productized.</p><p><a href="https://www.youtube.com/watch?v=-NFMsM2y0Vk&#x26;t=810s">13:30</a> Obviously, you can buy VMs or you can bring your own. Dev environment, I think, is very personal to most teams. The harness, of course, you can go get a frontier harness or you can use something minimal like OpenCode or Pi and customize the heck out of it. And then you have this control plane picture of, like, how do you collaborate on sessions and plans? How do you do automations and scheduling? How do you respond to events? All this stuff. Part of the reason I'm really excited to be working with Factory on all this stuff is, like, they have a much bigger view of this picture and have a lot more stuff solved here. But there are parts, especially at the top here, is, like, I don't think anyone can sell you verification of your code because only you know.</p><p><a href="https://www.youtube.com/watch?v=-NFMsM2y0Vk&#x26;t=840s">14:00</a> If you have hundreds of engineers and hundreds of repos, you have those opinions and you know how to test your code. Not just a black box you can buy. There are building blocks that are undifferentiated. But the idea of Software Factory, I think, is it's a way of thinking about our work. That's Software Factories. I also want to talk about slop. Factories are about how do we increase human leverage, right? How do we get the best return on our time? And I've talked a little bit about why humans should be involved and, like, what it means to be a diligent steward of what we're building and what we're doing.</p><p><a href="https://www.youtube.com/watch?v=-NFMsM2y0Vk&#x26;t=870s">14:30</a> But I think it's bigger than just software. So I'm very excited to announce the anti-slop manifesto.</p></div></details>

<details><summary>14:39　The Anti-Slop Manifesto</summary><div><p><a href="https://www.youtube.com/watch?v=-NFMsM2y0Vk&#x26;t=870s">14:30</a> Which you can go -- if you go to slopmanifesto.com, you can read it. I'll put the URL up later. But we built this in collaboration with a lot of people. A lot of people here. Both attendees and speakers. Special shout out to Swix and Philip. It has signers from Zoom info and I think XAI and OpenAI.</p><p><a href="https://www.youtube.com/watch?v=-NFMsM2y0Vk&#x26;t=900s">15:00</a> And, like, there's a lot of cool people on there. I encourage you to go read it and check it out. And be a part of, you know. But I'll tell you what's in it. We value outcomes over outputs. We value understanding over speed. We value our own thinking over whatever the model came up with as a first draft. We value better work over easier work. We value improving the system over just patching outputs. And the things we believe are that AI is the most useful tool most of us have ever worked with.</p><p><a href="https://www.youtube.com/watch?v=-NFMsM2y0Vk&#x26;t=930s">15:30</a> But it can create a -- like, a swarm of agents can produce more work in a single day than a human can review in their entire career. Look at some of the math stuff coming out of OpenAI. Slop is when we put less effort into producing something than we ask their consumer on the other end to spend understanding it. And using AI doesn't necessarily make something slop. But it happens when we pass off AI output without taking responsibility for its quality or for the reader's experience. I believe strongly, I've been saying this for a year now, AI cannot replace human judgment.</p><p><a href="https://www.youtube.com/watch?v=-NFMsM2y0Vk&#x26;t=960s">16:00</a> It can only amplify our judgment or maybe perhaps our lack of judgment in certain cases. And the slop is asymmetric. The cost of producing a thousand-line PR or a ten-page doc is approaching zero. But the cost of reviewing it is still fairly constant. And slop proliferates when we repeatedly work around problems instead of solving them correctly. It comes from tools that love to add and are not biased towards subtracting.</p><p><a href="https://www.youtube.com/watch?v=-NFMsM2y0Vk&#x26;t=990s">16:30</a> I'm not going to name names. But I think a lot of slop comes from pressure. Companies are pushing their people to redefine what is humanly possible. And I think slop compounds. So the more slop sits in our knowledge base, in chat, in code, the more the next agent reads and copies. And the more slop flying around our team, the more we lose the will to fight it. And everything gets worse over time. Communication and quality and all of this. So as we, the undersigned of the anti-slop manifesto...</p><p><a href="https://www.youtube.com/watch?v=-NFMsM2y0Vk&#x26;t=1020s">17:00</a> Oh, guys, is it... It's a little hot in here. I might just have to pop off the jack. There we go. They couldn't give me one of these with the factory logo on it yet. But I'm sure it's coming soon. Thus, we, the anti-slop undersigned, resolve that human time and attention is incredibly valuable. So we optimize for using it wisely. We fight slop because AI should make our work better.</p><p><a href="https://www.youtube.com/watch?v=-NFMsM2y0Vk&#x26;t=1050s">17:30</a> Not just easier. We optimize our systems and tools and products for the efficient elicitation of human intent and for efficient human understanding. And we do our own thinking when working with a model. We explore resources, code, prior art. We really want to understand the problem before we actually get to work. We want to understand the intent and the taste and the consequences of what we ship. However much AI helps us to make it, we own it. And when an agent wrote something that we're sending somebody, we make that clear. And we actually make sure it's good before we drop it</p><p><a href="https://www.youtube.com/watch?v=-NFMsM2y0Vk&#x26;t=1080s">18:00</a> in Slack or email or whatever it is. And when someone sends us slop, this is also, like, we have to push back. We have to tell people, you know, kindly, empathetically. And ask them to, like, review it first. And most of us, it's a journey. I've been on both sides of this one. So I've had to have that note. I believe there will always be alpha in reviewing something. As models get better, we may stop reading most of the code.</p></div></details>

<details><summary>18:24　Why reviewing still matters</summary><div><p><a href="https://www.youtube.com/watch?v=-NFMsM2y0Vk&#x26;t=1080s">18:00</a> We may still review a plan or a design or a result. But if you don't review anything, if you bring nothing to the table,</p><p><a href="https://www.youtube.com/watch?v=-NFMsM2y0Vk&#x26;t=1110s">18:30</a> no thinking, then you're just going to get the same AI output as everybody else. Agent reviewers, linters, verifiers, they're very useful. But they are not -- excuse me. They are not sufficient. So for now, we'll still review some subset of the outputs. What subset, of course, depends on the stakes. But what shift, who's using it, and how it's helping them matters far more than lines of code or PRs merged or, God forbid, the number of agents we're running in parallel. It's cool if it gets you to the outcome.</p><p><a href="https://www.youtube.com/watch?v=-NFMsM2y0Vk&#x26;t=1140s">19:00</a> But unreviewed output isn't always necessarily bad. You know, slop is a cool one-shot prompt. Vibe coding -- these are all, like, high-leverage things that are in the right place. Slop is bad when it undermines our outcome. If we want to make a good product, a maintainable system, we want to save people time and energy. If slop undermines that, then it's bad. And I guess finally, like, none of us has this figured out. We're each relearning what we will and won't accept. And there's no single right answer here. You've got to calibrate yourself.</p><p><a href="https://www.youtube.com/watch?v=-NFMsM2y0Vk&#x26;t=1170s">19:30</a> The world moves fast. My goal here is these are principles that we can use to embrace our important human role in harnessing AI safely, responsibly, in a way that creates value for everyone for many years to come. So you can read and sign the manifesto at slopmanifesto.com. T-L-D-R. You know, give a shit. Care about what you're doing. I'm going to stick around for Tariq's talk, but then -- what is that slide? All right. I'll be hanging in the hallway afterwards.</p><p><a href="https://www.youtube.com/watch?v=-NFMsM2y0Vk&#x26;t=1200s">20:00</a> So come say hi. Keep learning. Keep giving a shit. I'm excited to keep building with you all. Thank you so much. Thank you.</p></div></details>
