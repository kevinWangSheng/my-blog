---
title: "Agent Infra 生态全景：逐级展开"
summary: "从 Agent ≈ Model + Harness 出发，四个大方向、十个功能领域、31 个子系统，按需逐级展开的一手资料生态地图。"
publishedAt: "2026-11-10T12:00:00-08:00"
category: "长文"
tags: ["agents","infra","research"]
interactive: "/notes/interactive/agent-ecosystem/agent-ecosystem-map.html"
---

把 Agent Infra 拆成四个大方向（构建与决策 / 信息与能力连接 / 环境与运行支撑 / 控制、质量与交互）、十个功能领域和 31 个子系统，85 个组件、70 条来源记录。点任意节点打开详情抽屉，支持搜索与深浅主题。四方向是本文的研究归纳，不是行业标准。

从 **Agent ≈ Model + Harness** 出发，先认识基础设施的四个大方向，再看十个功能领域；了解这一层后，再决定是否继续深入。

<div class="tags"><span><b>4</b>大方向</span><span><b>10</b>功能域</span><span><b>31</b>下一层分支</span><span>具体实现按需查看</span></div>

<div class="tags"><span>一手文档与官方仓库</span><span>分类是本文的研究归纳</span><span>功能存在 ≠ 效果与成熟度已验证</span></div>

## 一张逐级展开的生态地图

连线表示“包含哪些分支”；层级表示认识的粒度。

应用产品 —使用→ Agent：Model + Harness —依托→ **可复用的基础能力**（[怎样理解 Infra？](#功能归属--交付形态)）

<div class="callout"><span>第 1 级 · 总体</span><h3>Agent Infra</h3><p>支撑 Agent 构建、运行、交互和改进的基础设施生态</p></div>

### 第 2 级 / 01 · 构建与决策

**Agent 的执行体从哪里来**？

模型服务提供生成能力；Harness 和编排把它组织成可持续行动的执行体。

- **[模型接入与推理](#01-模型接入与推理)**（第 3 级）：生成能力如何被提供给 Agent。往下 3 个子系统：[服务与模型适配](#服务与模型适配)、[输出与解码](#输出与解码)、[推理计算缓存](#推理计算缓存)
- **[Harness 与任务编排](#02-harness-与任务编排)**（第 3 级）：把模型变成能持续行动的执行体。往下 3 个子系统：[Loop 与预组装框架](#loop-与预组装框架)、[流程与委派](#流程与委派)、[状态与恢复](#状态与恢复)

### 第 2 级 / 02 · 信息与能力连接

**它知道什么、能接入什么**？

Context/Data 组织信息与记忆；工具协议与连接器接通外部能力。

- **[Context 与记忆](#03-context-与记忆)**（第 3 级）：决定模型现在看到什么、以后记得什么。往下 4 个子系统：[摄取与知识加工](#摄取与知识加工)、[检索与排序](#检索与排序)、[上下文装配](#上下文装配)、[长期记忆生命周期](#长期记忆生命周期)
- **[能力接入与互操作](#04-能力接入与互操作)**（第 3 级）：把系统能力、方法和 Agent 接起来。往下 3 个子系统：[连接器与工具网关](#连接器与工具网关)、[协议与发现](#协议与发现)、[可复用能力资产](#可复用能力资产)

### 第 2 级 / 03 · 环境与运行支撑

**它在哪里工作，怎样持续运行**？

文件工作区保存内容，隔离环境执行动作，托管与调度负责生命周期。

- **[工作空间与文件](#05-工作空间与文件)**（第 3 级）：文件、状态、产物究竟放在哪里。往下 3 个子系统：[文件接口与工作区](#文件接口与工作区)、[持久状态与版本](#持久状态与版本)、[输出制品](#输出制品)
- **[隔离与环境执行](#06-隔离与环境执行)**（第 3 级）：Agent 的动作在哪里真正发生。往下 3 个子系统：[隔离原语](#隔离原语)、[浏览器与桌面](#浏览器与桌面)、[托管沙箱与生命周期](#托管沙箱与生命周期)
- **[运行服务与调度](#07-运行服务与调度)**（第 3 级）：让大量 Agent 作为服务持续运行。往下 3 个子系统：[任务调度](#任务调度)、[状态化运行实体](#状态化运行实体)、[托管运行与 Harness](#托管运行与-harness)

### 第 2 级 / 04 · 控制、质量与交互

**谁约束它、验证它、使用它**？

身份和策略控制权限，观测与评测提供证据，界面把过程与结果交回人。

- **[身份、权限与网关](#08-身份权限与网关)**（第 3 级）：谁在行动、可以访问什么、花多少。往下 3 个子系统：[身份与委托](#身份与委托)、[网关与资源控制](#网关与资源控制)、[策略与语义防护](#策略与语义防护)
- **[观测、评测与改进](#09-观测评测与改进)**（第 3 级）：知道发生了什么，检验结果并改进。往下 3 个子系统：[遥测与轨迹平台](#遥测与轨迹平台)、[评测与验证](#评测与验证)、[资产与优化](#资产与优化)
- **[人机界面与交付](#10-人机界面与交付)**（第 3 级）：把 Agent 过程接回人和业务界面。往下 3 个子系统：[前端协议与界面](#前端协议与界面)、[人工控制](#人工控制)、[实时多模态](#实时多模态)

<div class="callout">先了解这些领域各自负责什么，再选一个继续看子系统。此分组是本文的学习地图，不是行业统一标准。</div>

**交付方式是另一条轴**：社区 / 开源组件 · 协议 / 可移植资产 · 专项托管服务 · [跨域云平台 →](#云端平台如何封装这些能力)

#### 功能归属 × 交付形态

功能回答“负责什么”；交付形态回答“拿什么来用、由谁运行”。两者正交。Context、Sandbox 或评测均可由开源软件、自托管组件或云端服务提供。

- **功能轴** → Context / Execution / Control …
- **交付轴** → 库 / 协议 / 服务 / 套件

广义 Agent Infra 包含可复用的 Harness、Context、执行、连接、控制和质量能力。狭义叫法有时只指部署与控制面，本报告不采用那个缩窄定义。

<div class="cards"><article class="card"><div>定位一项技术</div><h3>“Memory 属于 Context，也属于 Infra”可以同时成立</h3><p>前者按功能分组，后者按基础设施角色分组。不要把功能、存储形式和交付方式排成互斥的层。</p><div><a href="#03-context-与记忆">Agent Infra</a><span>⊃</span><a href="#03-context-与记忆">Context / Data</a><span>⊃</span><a href="#长期记忆生命周期">Memory</a></div><p>它可以用文件、SQL、向量或图实现，也可以包装成本地库或云服务。</p></article><article class="card"><div>看关系，而不是产品堆叠</div><h3>一个产品跨多个领域很正常</h3><p>Harness 可以内置上下文管理；云平台可以同时卖运行服务、Memory、网关和浏览器。产品边界不决定知识分类。</p><div><a href="#02-harness-与任务编排">框架 / Harness</a><span>连接</span><a href="#03-context-与记忆">Context</a><a href="#04-能力接入与互操作">Tools</a><a href="#06-隔离与环境执行">Execution</a></div><p>“提供了这个组件”与“组件独有、优于其它实现”是两种证据要求。</p></article></div>

<p class="callout">范围：以软件 Agent 为中心，覆盖模型服务到运行、交互、评测及开发时改进。GPU/芯片、基础模型预训练、机器人控制与行业专用业务系统只标出相邻边界；这是一份代表性全景采样，不是全市场穷举清单。</p>

## 从功能领域往下看

每个领域先展示分支；细节和项目实现都可在同一个弹窗里继续展开。

### 01 模型接入与推理

<span class="pill" data-tone="gray">构建与决策 / 01</span> <span class="pill" data-tone="gray">Model &#x26; inference</span>

**生成能力如何被提供给 Agent**

模型 API 适配、推理引擎、结构化输出、计算缓存。属于通用 AI Infra 与 Agent 的交界。

<div class="callout"><strong>分类边界：</strong>不是持久会话，也不负责业务工具的实际执行。</div>

**和相邻领域的关系**：运行与编排 ↔ [Harness 与任务编排](#02-harness-与任务编排)；权限与资源 ↔ [身份、权限与网关](#08-身份权限与网关)

模型接入与推理 · 5 个组件，分为 3 个子系统：

#### 服务与模型适配

*API / serving / provider adapter* · 2 个具体组件

**模型推理服务 / Serving engine** <span class="pill" data-tone="gray">开源软件</span>

把模型权重变成可调用的推理服务。

- **具体机制**：处理模型加载、请求调度、GPU并行与生成；Agent harness 是它的调用方。
- **代表实现与说明性例子**：SGLang；vLLM
- **交付形态与作用范围**：开源软件 · 推理基础设施，可独立于 Agent 使用
- **不要混同**：模型 serving runtime 与 Agent session runtime 不是同一个运行时。
- **一手依据**：[rt02 · SGLang — Serving framework](https://docs.sglang.io/)；[rt01 · vLLM — Automatic Prefix Caching](https://docs.vllm.ai/en/stable/features/automatic_prefix_caching/)

**模型客户端与 Provider 适配** <span class="pill" data-tone="gray">开发库 / SDK</span>

把模型调用接口接入应用或 Harness。

- **具体机制**：组织消息、工具定义、输出数据类型和流式结果；在不同接口之间做适配。
- **代表实现与说明性例子**：Agents SDK / Pydantic AI 的模型接入；SGLang 的兼容接口。
- **交付形态与作用范围**：SDK / 框架中的通用能力 · 多个实现的功能归纳
- **不要混同**：兼容同一种请求格式不代表各模型的工具、推理、上下文行为完全相同。
- **一手依据**：[ex01 · OpenAI Agents SDK](https://developers.openai.com/api/docs/guides/agents/sdk)；[cq19 · Pydantic AI Overview](https://pydantic.dev/docs/ai/overview/)；[rt02 · SGLang — Serving framework](https://docs.sglang.io/)

#### 输出与解码

*schema / grammar / tool-call parser* · 1 个具体组件

**结构化输出 / 约束解码** <span class="pill" data-tone="gray">开发库 / SDK</span>

让输出遵守指定结构。

- **具体机制**：JSON schema、grammar、regex 等限制可生成 token；应用再检查业务语义。
- **代表实现与说明性例子**：vLLM + XGrammar / Guidance
- **交付形态与作用范围**：开发库 / SDK · 模型输出边界
- **不要混同**：格式合法不能保证参数正确、授权有效或任务完成。
- **一手依据**：[rt03 · vLLM — Structured Outputs](https://docs.vllm.ai/en/stable/features/structured_outputs/)

#### 推理计算缓存

*prefix / KV cache* · 2 个具体组件

**前缀与 KV 缓存** <span class="pill" data-tone="gray">开源软件</span>

复用相同前缀的推理计算。

- **具体机制**：相同 token 前缀复用缓存的 key/value 状态，减少重复 prefill。
- **代表实现与说明性例子**：vLLM APC；SGLang prefix caching
- **交付形态与作用范围**：开源软件 · 模型服务内部
- **不要混同**：不产生新事实，不做长期记忆；输入摘要也不等于 KV cache。
- **一手依据**：[rt01 · vLLM — Automatic Prefix Caching](https://docs.vllm.ai/en/stable/features/automatic_prefix_caching/)；[rt02 · SGLang — Serving framework](https://docs.sglang.io/)

**平台 Prompt cache 接口** <span class="pill" data-tone="gray">托管服务</span>

避免重复计算稳定上下文

- **具体机制**：相同 prompt prefix 命中缓存；自动或显式 cache breakpoints
- **代表实现与说明性例子**：Claude prompt caching
- **交付形态与作用范围**：模型平台能力 / 推理优化 · 短期计算复用；可跨相邻请求
- **不要混同**：既不新增事实，也不做语义召回；缓存命中不扩大上下文容量。
- **一手依据**：[cx07 · Claude Platform — Prompt caching](https://platform.claude.com/docs/en/build-with-claude/prompt-caching)

### 02 Harness 与任务编排

<span class="pill" data-tone="gray">构建与决策 / 02</span> <span class="pill" data-tone="gray">Harness &#x26; orchestration</span>

**把模型变成能持续行动的执行体**

loop、工具分发、上下文装配接口、状态图、中断与委派。一个框架通常跨越多个域。

<div class="callout"><strong>分类边界：</strong>“运行时”可能指进程内 loop，也可能指云托管，需看具体责任。</div>

**和相邻领域的关系**：调用与输出 ↔ [模型接入与推理](#01-模型接入与推理)；信息装配 ↔ [Context 与记忆](#03-context-与记忆)；能力接口 ↔ [能力接入与互操作](#04-能力接入与互操作)；部署与调度 ↔ [运行服务与调度](#07-运行服务与调度)

Harness 与任务编排 · 8 个组件，分为 3 个子系统：

#### Loop 与预组装框架

*runner / hooks / agents SDK* · 4 个具体组件

**应用内 Agent loop SDK** <span class="pill" data-tone="gray">开发库 / SDK</span>

承担模型调用与工具结果之间的持续回路。

- **具体机制**：在用户应用里执行循环，并把工具、会话续接与批准接到应用代码。
- **代表实现与说明性例子**：OpenAI Agents SDK：客服 Agent 查订单后继续判断是否需要人工。
- **交付形态与作用范围**：开发库 / SDK · 运行与编排 / SDK / 模型与工具回路
- **不要混同**：不代管整个服务；部署、工具副作用和存储仍由应用负责。
- **一手依据**：[ex01 · OpenAI Agents SDK](https://developers.openai.com/api/docs/guides/agents/sdk)

**预组装 Agent harness** <span class="pill" data-tone="gray">开发库 / SDK</span>

把工具、上下文、权限和子任务机制打包成可用执行体。

- **具体机制**：嵌入已有 agent binary 或在图 runtime 上组合 planning、filesystem、subagents。
- **代表实现与说明性例子**：Claude Agent SDK；Deep Agents：收到修复请求后能读文件、编辑并调用测试。
- **交付形态与作用范围**：开发库 / SDK · 运行与编排 / Harness / 预组装能力
- **不要混同**：不是协议；Claude SDK 是运行 Claude Code binary 的库，不是单纯 Messages API client。
- **一手依据**：[ex02 · Claude Agent SDK overview](https://code.claude.com/docs/en/agent-sdk/overview)；[ex03 · LangGraph overview](https://docs.langchain.com/oss/python/langgraph/overview)

**类型化 Agent 开发框架 · Pydantic AI** <span class="pill" data-tone="gray">开源软件</span>

把模型、工具、依赖和输出约束组织成可编程 Agent。

- **具体机制**：类型化 dependencies/tools/output 与可组合 Capability，配合运行循环、图工作流及遥测集成。
- **代表实现与说明性例子**：客服 Agent 通过注入的数据库接口查订单，返回符合 RefundDecision 结构的结果。
- **交付形态与作用范围**：开源 Python 框架及配套库 · Agent 开发与 harness 组合；可接多个模型和外部基础设施
- **不要混同**：类型与 schema 校验限制数据形状；内容事实、工具权限和业务正确性仍须分别验证。这里展示一种框架取向，不做框架排名。
- **一手依据**：[cq19 · Pydantic AI Overview](https://pydantic.dev/docs/ai/overview/)

**Hook 与 Middleware 扩展点** <span class="pill" data-tone="gray">开发库 / SDK</span>

在生命周期边界接入自定义行为。

- **具体机制**：在调用前后、状态更新或模型步骤周围运行钩子，处理日志、规则或上下文。
- **代表实现与说明性例子**：Claude Agent SDK hooks；Microsoft Agent Framework middleware。
- **交付形态与作用范围**：SDK / 框架中的通用能力 · 多个实现的功能归纳
- **不要混同**：钩子是扩展机制；是否能阻断调用、修改数据需看具体事件的契约。
- **一手依据**：[ex02 · Claude Agent SDK overview](https://code.claude.com/docs/en/agent-sdk/overview)；[cq20 · Microsoft Agent Framework Overview](https://learn.microsoft.com/en-us/agent-framework/overview/)

#### 流程与委派

*graph / handoff / subagents* · 3 个具体组件

**图与状态机编排** <span class="pill" data-tone="gray">开源软件</span>

显式控制条件分支、循环、并行节点与共享状态。

- **具体机制**：State + nodes + edges 混合确定性代码与 LLM 节点。
- **代表实现与说明性例子**：LangGraph：资料搜集未达条件就回到检索，否则进入审查。
- **交付形态与作用范围**：开源软件 · 运行与编排 / Workflow / 图控制流
- **不要混同**：图不会保证模型判断正确，也不要求每个节点都是 Agent。
- **一手依据**：[ex03 · LangGraph overview](https://docs.langchain.com/oss/python/langgraph/overview)

**Agent 与工作流框架 · Microsoft Agent Framework** <span class="pill" data-tone="gray">开源软件</span>

组织单 Agent、多步骤 harness 和显式工作流。

- **具体机制**：Agents、Harness Agent、Workflows、Integrations 四组能力，连接 sessions、context providers、middleware 和 MCP clients。
- **代表实现与说明性例子**：分析 Agent 输出交给审批函数，再由显式工作流决定是否继续。
- **交付形态与作用范围**：开源开发框架及语言 SDK · 跨模型与集成的 Agent 开发；同时覆盖编排和运行时
- **不要混同**：框架、云端 Agent 服务与模型服务是不同对象；各语言及 provider 的功能并不完全相同，不能由总览推定全部对等。
- **一手依据**：[cq20 · Microsoft Agent Framework Overview](https://learn.microsoft.com/en-us/agent-framework/overview/)

**子 Agent、Handoff 与委派** <span class="pill" data-tone="gray">开发库 / SDK</span>

让一个执行体调用或移交任务给另一个执行体。

- **具体机制**：子任务可以保留自己的上下文；handoff 改变当前控制方；编排器再汇总结果或续接。
- **代表实现与说明性例子**：Agents SDK handoff；Deep Agents subagents。
- **交付形态与作用范围**：SDK / 框架中的通用能力 · 多个实现的功能归纳
- **不要混同**：委派策略与 A2A 互操作是两个维度；本地子 Agent 不必使用 A2A。
- **一手依据**：[ex01 · OpenAI Agents SDK](https://developers.openai.com/api/docs/guides/agents/sdk)；[ex03 · LangGraph overview](https://docs.langchain.com/oss/python/langgraph/overview)

#### 状态与恢复

*checkpoint / interrupt / replay* · 1 个具体组件

**检查点与中断恢复** <span class="pill" data-tone="gray">开发库 / SDK</span>

把运行现场保存下来，支持失败后恢复和人工介入。

- **具体机制**：持久化图状态，interrupt 暂停，补充输入后继续。
- **代表实现与说明性例子**：LangGraph persistence/interrupt：审批暂停一天后恢复同一个任务。
- **交付形态与作用范围**：开发库 / SDK · 运行与编排 / Durable execution / Checkpoint
- **不要混同**：恢复 state 不等于外部支付、邮件或数据库写入具有 exactly-once 语义。
- **一手依据**：[ex03 · LangGraph overview](https://docs.langchain.com/oss/python/langgraph/overview)；[cx13 · LangGraph — Persistence](https://docs.langchain.com/oss/python/langgraph/persistence)

### 03 Context 与记忆

<span class="pill" data-tone="gray">信息与能力连接 / 03</span> <span class="pill" data-tone="gray">Context &#x26; data</span>

**决定模型现在看到什么、以后记得什么**

从文档摄取、索引和检索，到上下文组装、压缩、跨会话记忆及其维护。

<div class="callout"><strong>分类边界：</strong>Memory 是功能类别；本地库、自建服务和托管 API 都可提供 Memory 基础能力。</div>

**和相邻领域的关系**：运行与编排 ↔ [Harness 与任务编排](#02-harness-与任务编排)；状态载体 ↔ [工作空间与文件](#05-工作空间与文件)；权限与资源 ↔ [身份、权限与网关](#08-身份权限与网关)；验证与反馈 ↔ [观测、评测与改进](#09-观测评测与改进)

Context 与记忆 · 17 个组件，分为 4 个子系统：

#### 摄取与知识加工

*parse / chunk / metadata / index* · 4 个具体组件

**数据源连接器与摄取流水线** <span class="pill" data-tone="gray">多种交付形态</span>

把外部材料持续送入知识系统

- **具体机制**：reader/connector → 标准文档 → transformations
- **代表实现与说明性例子**：LlamaIndex readers + IngestionPipeline
- **交付形态与作用范围**：库 / 托管数据服务 · 数据与知识接入；批次或增量处理
- **不要混同**：连接器解决可访问性；来源授权、变更同步和删除传播仍需单独设计。
- **一手依据**：[cx01 · LlamaIndex — Ingestion Pipeline](https://developers.llamaindex.ai/python/framework/module_guides/loading/ingestion_pipeline/)

**文档解析、版面理解与 OCR** <span class="pill" data-tone="gray">多种交付形态</span>

把文件内容变成可用语义元素

- **具体机制**：文档分区；文本/OCR/布局及表格策略
- **代表实现与说明性例子**：Unstructured partition_pdf / partition_image
- **交付形态与作用范围**：库 / 解析服务 · 知识加工；多种文件格式
- **不要混同**：解析不等于检索；扫描噪声、表格和阅读顺序会影响下游事实。
- **一手依据**：[cx02 · Unstructured — Partitioning](https://docs.unstructured.io/open-source/core-functionality/partitioning)

**切块与元数据加工** <span class="pill" data-tone="gray">系统能力 / 策略</span>

确定检索的最小信息单元

- **具体机制**：句子或结构切分、overlap、标题等元数据抽取
- **代表实现与说明性例子**：LlamaIndex SentenceSplitter + TitleExtractor
- **交付形态与作用范围**：流水线组件 · 知识加工；document → nodes
- **不要混同**：chunk 大小是任务取舍；过细会断开限定条件，过粗会占满上下文。
- **一手依据**：[cx01 · LlamaIndex — Ingestion Pipeline](https://developers.llamaindex.ai/python/framework/module_guides/loading/ingestion_pipeline/)

**Embedding、索引与增量更新** <span class="pill" data-tone="gray">托管服务</span>

让加工后的资料可快速定位

- **具体机制**：embedding + 向量写入；doc ID/hash 去重；转换缓存
- **代表实现与说明性例子**：LlamaIndex ingestion cache + vector store
- **交付形态与作用范围**：库 / 数据库 / 托管索引 · 知识持久化与索引维护
- **不要混同**：索引是派生表示；索引更新与源文档版本必须匹配，embedding 不是记忆策略。
- **一手依据**：[cx01 · LlamaIndex — Ingestion Pipeline](https://developers.llamaindex.ai/python/framework/module_guides/loading/ingestion_pipeline/)

#### 检索与排序

*BM25 / dense / hybrid / rerank / graph* · 5 个具体组件

**关键词 / 稀疏检索** <span class="pill" data-tone="gray">系统能力 / 策略</span>

召回字面精确的实体和标识符

- **具体机制**：倒排索引及 BM25/BM25F 排序
- **代表实现与说明性例子**：Weaviate BM25F 搜错误码、订单号
- **交付形态与作用范围**：检索能力 · 知识或记忆读取
- **不要混同**：适合精确词；改写或隐含语义可能漏召回。
- **一手依据**：[cx03 · Weaviate — Query and search](https://docs.weaviate.io/weaviate/search)

**向量 / 稠密检索** <span class="pill" data-tone="gray">系统能力 / 策略</span>

召回表达不同但语义相近的内容

- **具体机制**：query embedding 与对象向量相似度
- **代表实现与说明性例子**：Weaviate vector search 找近义描述
- **交付形态与作用范围**：检索能力 / 向量数据库 · 文本及多模态知识读取
- **不要混同**：相似不等于真实、适用或已授权。
- **一手依据**：[cx03 · Weaviate — Query and search](https://docs.weaviate.io/weaviate/search)

**混合检索** <span class="pill" data-tone="gray">系统能力 / 策略</span>

组合精确词与语义信号

- **具体机制**：keyword/vector 候选或分数融合
- **代表实现与说明性例子**：Weaviate hybrid search
- **交付形态与作用范围**：检索策略 · 首阶段召回与融合
- **不要混同**：融合需要权重和任务评估；并非一种新的 memory 内容类型。
- **一手依据**：[cx03 · Weaviate — Query and search](https://docs.weaviate.io/weaviate/search)

**Reranker 与相关性后处理** <span class="pill" data-tone="gray">系统能力 / 策略</span>

改善候选列表顶部的命中质量

- **具体机制**：模型重排、去重、多样性或规则重打分
- **代表实现与说明性例子**：Weaviate reranking / boost
- **交付形态与作用范围**：模型 / 检索组件 · 首阶段召回之后
- **不要混同**：重排无法补回未被召回的资料；会增加延迟或模型成本。
- **一手依据**：[cx03 · Weaviate — Query and search](https://docs.weaviate.io/weaviate/search)

**实体图、关系图与时态检索** <span class="pill" data-tone="gray">多种交付形态</span>

回答关系、多跳与过去/现在状态问题

- **具体机制**：episodes → 实体/边；图遍历结合时间、词法、向量
- **代表实现与说明性例子**：Graphiti；Zep Context Graph
- **交付形态与作用范围**：开源框架 / 托管上下文服务 · 知识与记忆的结构化表示
- **不要混同**：Graphiti 与 Zep 不是同一部署产品；图构建引入抽取成本与错误。
- **一手依据**：[cx04 · Graphiti — Overview and Graphiti vs Zep](https://help.getzep.com/graphiti/getting-started/overview)；[cx05 · Zep — v4 Overview](https://help.getzep.com/overview)

#### 上下文装配

*budget / compaction / disclosure* · 2 个具体组件

**Context assembly 与 token budget** <span class="pill" data-tone="gray">系统能力 / 策略</span>

决定本次模型调用真正看到什么

- **具体机制**：按目标选择指令、工具、历史、检索与文件；控制输入预算
- **代表实现与说明性例子**：harness 内 context assembler；Zep context 服务
- **交付形态与作用范围**：运行时模块 / 方法 / 服务 · 每次推理；连接知识、记忆与模型
- **不要混同**：数据库里存在不代表已进入 context；这是本报告对职责的归类，不是统一标准接口。
- **一手依据**：[cx06 · Anthropic — Effective context engineering for AI agents](https://www.anthropic.com/research/effective-context-engineering-for-ai-agents)；[cx05 · Zep — v4 Overview](https://help.getzep.com/overview)

**压缩、裁剪与渐进披露** <span class="pill" data-tone="gray">系统能力 / 策略</span>

让长任务在有限上下文内继续

- **具体机制**：trim、compaction、摘要、按需展开文件或参考资料
- **代表实现与说明性例子**：Anthropic compaction 策略；Skills 按需加载
- **交付形态与作用范围**：运行时策略 · 当前任务的工作上下文
- **不要混同**：压缩可能遗失约束；跨窗口续跑与跨任务长期 memory 应分开衡量。
- **一手依据**：[cx06 · Anthropic — Effective context engineering for AI agents](https://www.anthropic.com/research/effective-context-engineering-for-ai-agents)；[cx14 · Agent Skills — Specification](https://agentskills.io/specification)

#### 长期记忆生命周期

*extract / consolidate / conflict / delete* · 6 个具体组件

**跨会话记忆存储** <span class="pill" data-tone="gray">多种交付形态</span>

保存以后可重复使用的用户/任务信息

- **具体机制**：Store、profile/事实集合或文件；按需读取
- **代表实现与说明性例子**：LangGraph Store；Mem0；Letta MemFS
- **交付形态与作用范围**：库 / 数据存储 / 记忆服务 · 跨 thread 的事实、偏好、经验或程序性规则
- **不要混同**：semantic/episodic/procedural 是内容轴；向量/图/文件是介质轴，两者不能并排当同级产品分类。
- **一手依据**：[cx13 · LangGraph — Persistence](https://docs.langchain.com/oss/python/langgraph/persistence)；[cx10 · Mem0 — How it works](https://github.com/mem0ai/mem0/blob/main/docs/core-concepts/how-it-works.mdx)；[cx08 · Letta — MemFS](https://docs.letta.com/concepts/memfs)

**记忆写入、抽取与去重** <span class="pill" data-tone="gray">系统能力 / 策略</span>

从交互中选出值得保留的信息

- **具体机制**：LLM 抽取事实、关联既有记录、去重；显式写入 API
- **代表实现与说明性例子**：Mem0 add；当前 OSS 新算法为 ADD-only
- **交付形态与作用范围**：记忆生命周期组件 · 当前请求或后台写入
- **不要混同**：当前文档不再支持把 OSS 描述成自动 ADD/UPDATE/DELETE 决策器；更正/删除需显式操作。
- **一手依据**：[cx10 · Mem0 — How it works](https://github.com/mem0ai/mem0/blob/main/docs/core-concepts/how-it-works.mdx)；[cx11 · Mem0 — OSS v2 to v3 migration](https://github.com/mem0ai/mem0/blob/main/docs/migration/oss-v2-to-v3.mdx)

**Consolidation / dreaming** <span class="pill" data-tone="gray">研究 / 演进机制</span>

把多次经历整理为更可复用的记忆

- **具体机制**：后台回看日志；合并笔记、修正错误、构建表示、提升常用内容
- **代表实现与说明性例子**：Anthropic dreaming 研究；Letta memory subagents
- **交付形态与作用范围**：后台任务 / 研究与产品机制 · 跨 session 整理和记忆层级维护
- **不要混同**：整理不自动等于可靠学习；错误推广、覆盖写和摘要失真需要审阅与评估。
- **一手依据**：[cx12 · Anthropic — The components of agent memory](https://www.anthropic.com/research/components-of-agent-memory)；[cx08 · Letta — MemFS](https://docs.letta.com/concepts/memfs)

**冲突、事实有效期与历史保留** <span class="pill" data-tone="gray">系统能力 / 策略</span>

区分旧事实、当前事实和相互矛盾的记忆

- **具体机制**：有效时间/记录时间、fact invalidation、显式 update
- **代表实现与说明性例子**：Graphiti 双时态及事实失效；Mem0 update
- **交付形态与作用范围**：生命周期 / 数据模型 · 会变化的关系、用户状态与业务事实
- **不要混同**：时间更新解决历史状态，不保证自动裁定哪个来源可信；失效不等于物理删除。
- **一手依据**：[cx04 · Graphiti — Overview and Graphiti vs Zep](https://help.getzep.com/graphiti/getting-started/overview)；[cx10 · Mem0 — How it works](https://github.com/mem0ai/mem0/blob/main/docs/core-concepts/how-it-works.mdx)

**衰减、保留期与删除** <span class="pill" data-tone="gray">系统能力 / 策略</span>

控制过时内容影响与存储生命周期

- **具体机制**：recency 降权；TTL 过期过滤/后台删除；显式 delete
- **代表实现与说明性例子**：Weaviate boost + TTL；Mem0 delete
- **交付形态与作用范围**：检索策略 / 存储生命周期 · 知识、记忆、索引及 checkpoint 的保留
- **不要混同**：降权、不可检索和物理删除是三件事；Weaviate TTL 清理依赖后台调度。
- **一手依据**：[cx03 · Weaviate — Query and search](https://docs.weaviate.io/weaviate/search)；[cx16 · Weaviate — Time to live](https://docs.weaviate.io/weaviate/manage-collections/time-to-live)；[cx10 · Mem0 — How it works](https://github.com/mem0ai/mem0/blob/main/docs/core-concepts/how-it-works.mdx)

**知识作用域、来源与共享上下文** <span class="pill" data-tone="gray">多种交付形态</span>

在正确用户/组织/任务范围使用资料

- **具体机制**：user/agent/run filters；来源元数据；治理式 Context Graph
- **代表实现与说明性例子**：Mem0 scoped filters；Zep enterprise context
- **交付形态与作用范围**：跨层治理能力 / 托管服务 · Context 的读取边界；与 Control 交叉
- **不要混同**：metadata/namespace 不是完整鉴权；调用方仍需把身份绑定到授权范围。
- **一手依据**：[cx10 · Mem0 — How it works](https://github.com/mem0ai/mem0/blob/main/docs/core-concepts/how-it-works.mdx)；[cx05 · Zep — v4 Overview](https://help.getzep.com/overview)；[cx04 · Graphiti — Overview and Graphiti vs Zep](https://help.getzep.com/graphiti/getting-started/overview)

### 04 能力接入与互操作

<span class="pill" data-tone="gray">信息与能力连接 / 04</span> <span class="pill" data-tone="gray">Tools &#x26; interoperability</span>

**把系统能力、方法和 Agent 接起来**

连接器、工具注册发现、MCP、A2A、Skills。协议、技能包与服务不是同一类交付物。

<div class="callout"><strong>分类边界：</strong>MCP server 提供能力，不自动提供可靠业务判断；A2A 也不等于多 Agent 策略。</div>

**和相邻领域的关系**：运行与编排 ↔ [Harness 与任务编排](#02-harness-与任务编排)；信息装配 ↔ [Context 与记忆](#03-context-与记忆)；权限与资源 ↔ [身份、权限与网关](#08-身份权限与网关)；人机交互 ↔ [人机界面与交付](#10-人机界面与交付)

能力接入与互操作 · 7 个组件，分为 3 个子系统：

#### 连接器与工具网关

*API wrapping / tool search* · 3 个具体组件

**工具网关与 API 适配 · AgentCore Gateway** <span class="pill" data-tone="gray">托管服务</span>

把分散的业务能力集中成可访问的 Agent 工具入口。

- **具体机制**：将 OpenAPI/Smithy/Lambda 等目标映射为 MCP 工具，并在请求路径上处理认证及转发。
- **代表实现与说明性例子**：已有订单 API 被包装为查单和退款工具。
- **交付形态与作用范围**：托管服务 · 传统 API 网关能力的 Agent 适配
- **不要混同**：网关负责接入与转发；底层 API 的业务语义、数据权限和幂等仍由目标服务与应用共同决定。
- **一手依据**：[cq05 · Amazon Bedrock AgentCore Gateway](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/gateway.html)

**工具发现与检索 · Gateway semantic search** <span class="pill" data-tone="gray">托管服务</span>

在工具集合较大时选出与当前任务相关的候选工具。

- **具体机制**：网关提供对工具目录的上下文/语义搜索。
- **代表实现与说明性例子**：“查这个客户未支付的账单”先检索到账单工具。
- **交付形态与作用范围**：托管服务中的发现能力 · 工具集合检索，区别于业务文档 RAG
- **不要混同**：找出候选工具不保证模型一定正确调用，也不代替工具访问控制。
- **一手依据**：[cq05 · Amazon Bedrock AgentCore Gateway](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/gateway.html)

**可视化低代码集成平台 · Dify** <span class="pill" data-tone="gray">跨层应用平台</span>

把编排、知识、连接器和应用管理集中为一个产品工作区。

- **具体机制**：visual canvas 组合 workflow/chatflow，并连接数据、模型、工具与外部服务，提供发布和日志界面。
- **代表实现与说明性例子**：知识检索和工单工具作为同一客服应用内的步骤。
- **交付形态与作用范围**：跨层可视化应用与集成平台 · 跨 harness/context/tools/hosting/quality；此处按集成入口归 tools
- **不要混同**：低代码是构建交互形态，不是独立底层协议或一个单层组件；本报告描述生态位置，不讲如何搭建，也不把流程节点等同于自主 Agent。
- **一手依据**：[cq21 · Dify: Use Dify](https://docs.dify.ai/en/cloud/use-dify/getting-started/introduction)

#### 协议与发现

*MCP / A2A / registry / ACP* · 3 个具体组件

**工具与上下文协议 · MCP** <span class="pill" data-tone="gray">协议 / 规范</span>

统一 Agent 应用怎样发现和调用外部能力。

- **具体机制**：用 JSON-RPC 表达 tools、resources、prompts 等；2026-07-28 核心采用自包含请求和按请求能力协商。
- **代表实现与说明性例子**：同一个助手接入文档搜索 server 与工单 server。
- **交付形态与作用范围**：开放协议 · LLM 应用与工具/数据之间
- **不要混同**：协议约定接口；不提供业务工具实现、统一授权策略或任务正确性。不能把旧版 session/initialize 图当作当前规范。
- **一手依据**：[cq01 · MCP Specification 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28)

**工具目录与注册表 · MCP Registry** <span class="pill" data-tone="gray">系统能力 / 策略</span>

回答有哪些 server、从哪里安装或连接。

- **具体机制**：server.json 元数据、命名空间验证和发现 API 指向包或远程端点。
- **代表实现与说明性例子**：客户端从目录找到工单 server 的安装配置。
- **交付形态与作用范围**：元数据目录服务及目录接口 · 公开 server 发现；私有目录可采用同类接口
- **不要混同**：注册表不托管实际工具执行，不等于安全背书；官方目录页面仍标 preview。
- **一手依据**：[cq02 · The MCP Registry](https://modelcontextprotocol.io/registry/about)

**Agent 间任务协议 · A2A** <span class="pill" data-tone="gray">协议 / 规范</span>

连接独立、内部实现不透明的 Agent 服务。

- **具体机制**：Agent Card 发现能力，消息/任务/产物模型管理同步、流式及异步交互。
- **代表实现与说明性例子**：采购 Agent 委托供应商 Agent 形成报价，接收任务状态与报价产物。
- **交付形态与作用范围**：开放协议 · Agent 与 Agent 的远程互操作
- **不要混同**：不规定内部规划和记忆算法，也不保证合作方的结果可信；官方当前发布标记为 1.0.0。
- **一手依据**：[cq04 · A2A Protocol Specification 1.0.0](https://a2a-protocol.org/latest/specification/)

#### 可复用能力资产

*skills / prompts / resources* · 1 个具体组件

**Skill 包与渐进加载的程序资产** <span class="pill" data-tone="gray">协议 / 规范</span>

分发可重复执行的任务方法和配套资源

- **具体机制**：SKILL.md + scripts/references/assets；metadata → instructions → resources
- **代表实现与说明性例子**：Agent Skills 规范；MemFS agent-owned skills
- **交付形态与作用范围**：开放格式 / 内容包 · 能力资产为主；与 Context/程序性记忆交叉
- **不要混同**：Skill 不等于工具 API 或执行器；allowed-tools 的支持仍依客户端，不是通用权限证明。
- **一手依据**：[cx14 · Agent Skills — Specification](https://agentskills.io/specification)；[cx08 · Letta — MemFS](https://docs.letta.com/concepts/memfs)

### 05 工作空间与文件

<span class="pill" data-tone="gray">环境与运行支撑 / 05</span> <span class="pill" data-tone="gray">Workspace &#x26; artifacts</span>

**文件、状态、产物究竟放在哪里**

虚拟文件后端、文件型记忆、持久卷、版本化制品和可审计工作区。

<div class="callout"><strong>分类边界：</strong>持久文件不等于自动可见的记忆；文件快照不撤销外部系统副作用。</div>

**和相邻领域的关系**：信息装配 ↔ [Context 与记忆](#03-context-与记忆)；实际执行 ↔ [隔离与环境执行](#06-隔离与环境执行)；部署与调度 ↔ [运行服务与调度](#07-运行服务与调度)

工作空间与文件 · 6 个组件，分为 3 个子系统：

#### 文件接口与工作区

*read / edit / virtual filesystem* · 2 个具体组件

**文件系统抽象与后端路由** <span class="pill" data-tone="gray">开发库 / SDK</span>

给 Agent 统一的读写、搜索与目录接口。

- **具体机制**：同一文件工具映射到 thread state、本地目录、持久化 store 或 sandbox；可按路径选后端。
- **代表实现与说明性例子**：Deep Agents FilesystemBackend / StoreBackend / CompositeBackend
- **交付形态与作用范围**：开发库 / SDK · Harness 与数据/执行环境之间的适配层
- **不要混同**：文件接口不代表实际 OS 文件系统；可读写文件也不代表隔离执行。
- **一手依据**：[rt08 · Deep Agents — Filesystem backends](https://docs.langchain.com/oss/python/deepagents/backends)

**文件工作空间与 shell 工具** <span class="pill" data-tone="gray">开发库 / SDK</span>

让 Agent 操作项目文件及运行命令。

- **具体机制**：read/write/edit/search 和 shell 作为工具，受进程工作目录与权限约束。
- **代表实现与说明性例子**：Claude Agent SDK：读取代码、写补丁，再运行编译命令。
- **交付形态与作用范围**：开发库 / SDK · 工作空间与制品 / Workspace / 文件操作
- **不要混同**：有读写工具不代表工作目录隔离，也不代表重启后持久化。
- **一手依据**：[ex02 · Claude Agent SDK overview](https://code.claude.com/docs/en/agent-sdk/overview)

#### 持久状态与版本

*MemFS / mounts / audit store* · 3 个具体组件

**可审计 Agent 文件状态** <span class="pill" data-tone="gray">开源软件</span>

把工作区内容和状态组织成可携带的存储。

- **具体机制**：AgentFS 使用 SQLite 保存文件、KV 和工具调用记录，提供 SDK 与挂载接口。
- **代表实现与说明性例子**：Turso AgentFS（官方标注 Beta）
- **交付形态与作用范围**：开源软件 · 工作空间与状态存储
- **不要混同**：文件快照不自动撤销外部 SaaS/API 已完成的操作；Beta 不作成熟度背书。
- **一手依据**：[rt09 · AgentFS — Official repository](https://github.com/tursodatabase/agentfs)

**会话持久文件系统与共享挂载** <span class="pill" data-tone="gray">托管服务</span>

保留中间文件，并接入跨会话数据。

- **具体机制**：session storage 配合 EFS/S3 Files access point 挂载，支持标准文件读写。
- **代表实现与说明性例子**：AgentCore Runtime/Harness：分析数据时保留 CSV 和中间结果。
- **交付形态与作用范围**：托管服务 · 工作空间与制品 / Persistence / Session storage 与 mounts
- **不要混同**：文件持久化不是 LLM 长期记忆；共享挂载需另管权限、并发写和生命周期。
- **一手依据**：[ex12 · AgentCore harness vs. Runtime](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/harness-vs-runtime.html)；[ex18 · AgentCore release notes](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/release-notes.html)

**文件型记忆与版本化 context repository** <span class="pill" data-tone="gray">系统能力 / 策略</span>

让长期材料可被普通文件工具读取、编辑和回滚

- **具体机制**：Markdown + 索引；git checkout/commit/push；根层注入、深层按需
- **代表实现与说明性例子**：Letta 当前 MemFS
- **交付形态与作用范围**：文件后端 / 工作区能力 · Workspace 为主；承载 Context/Memory/Skills
- **不要混同**：MemFS 默认无向量索引；当前主文档与 V1 legacy memory blocks 分开；普通工作文件不自动成为记忆。
- **一手依据**：[cx08 · Letta — MemFS](https://docs.letta.com/concepts/memfs)；[cx09 · Letta — V1 SDK legacy memory blocks](https://docs.letta.com/v1-sdk/memory/memory-blocks)

#### 输出制品

*versioned artifacts / object storage* · 1 个具体组件

**版本化 Artifact 服务** <span class="pill" data-tone="gray">开发库 / SDK</span>

管理 Agent 生成的文件、图片和报告，而非把所有字节塞进对话。

- **具体机制**：按 filename、version、session/user scope 保存与读取，后端可为内存或对象存储。
- **代表实现与说明性例子**：ADK ArtifactService / GcsArtifactService：输出 report.pdf v0、v1 并保留版本。
- **交付形态与作用范围**：开发库 / SDK · 工作空间与制品 / Artifacts / 对象与版本
- **不要混同**：InMemory 服务不会跨进程持久化；artifact 文件不同于可执行 workspace。
- **一手依据**：[ex05 · ADK Artifacts](https://adk.dev/artifacts/)

### 06 隔离与环境执行

<span class="pill" data-tone="gray">环境与运行支撑 / 06</span> <span class="pill" data-tone="gray">Sandbox &#x26; environment</span>

**Agent 的动作在哪里真正发生**

容器、用户态内核、microVM、浏览器/桌面驱动、远程 sandbox 及快照生命周期。

<div class="callout"><strong>分类边界：</strong>BrowserContext、容器、microVM 是不同隔离边界；“sandbox”不是统一安全等级。</div>

**和相邻领域的关系**：状态载体 ↔ [工作空间与文件](#05-工作空间与文件)；能力接口 ↔ [能力接入与互操作](#04-能力接入与互操作)；权限与资源 ↔ [身份、权限与网关](#08-身份权限与网关)；部署与调度 ↔ [运行服务与调度](#07-运行服务与调度)

隔离与环境执行 · 9 个组件，分为 3 个子系统：

#### 隔离原语

*container / gVisor / microVM* · 3 个具体组件

**OS 容器隔离与资源配额** <span class="pill" data-tone="gray">开源软件</span>

隔开进程/网络视图并限制 CPU、内存和 I/O。

- **具体机制**：Linux namespaces、cgroups、capabilities 与安全配置。
- **代表实现与说明性例子**：Docker Engine：给一次代码分析分配容器和内存上限。
- **交付形态与作用范围**：开源软件 · 隔离与计算 / Container / Namespace 与 cgroup
- **不要混同**：容器仍依赖宿主内核；挂载宿主目录或开放 Docker daemon 会改变隔离边界。
- **一手依据**：[ex06 · Docker Engine security](https://docs.docker.com/engine/security/)

**用户态内核沙箱** <span class="pill" data-tone="gray">开源软件</span>

减少应用直接接触宿主内核接口的范围。

- **具体机制**：gVisor application kernel 在用户态实现 Linux-like API，runsc 对接 OCI。
- **代表实现与说明性例子**：gVisor runsc：在 Kubernetes 中为不可信代码执行增加隔离层。
- **交付形态与作用范围**：开源软件 · 隔离与计算 / Sandbox primitive / Application kernel
- **不要混同**：不是完整 VM，也不是简单 seccomp 过滤器；兼容性与性能需按负载验证。
- **一手依据**：[ex07 · What is gVisor?](https://gvisor.dev/docs/)

**MicroVM 隔离** <span class="pill" data-tone="gray">开源软件</span>

用虚拟机边界承载轻量工作负载。

- **具体机制**：KVM + 精简 VMM + guest kernel，配合 jailer 和资源限速。
- **代表实现与说明性例子**：Firecracker：为不同租户的代码执行创建 microVM。
- **交付形态与作用范围**：开源软件 · 隔离与计算 / Sandbox primitive / MicroVM
- **不要混同**：Firecracker 是基础构件；镜像、调度、网络、持久卷和运维需要自行建设或购买托管服务。
- **一手依据**：[ex08 · Firecracker](https://firecracker-microvm.github.io/)

#### 浏览器与桌面

*driver / screenshot / remote browser* · 3 个具体组件

**浏览器驱动与 Context** <span class="pill" data-tone="gray">开发库 / SDK</span>

执行网页动作并分隔登录态/本地存储。

- **具体机制**：创建 BrowserContext、Page，使用浏览器自动化 API。
- **代表实现与说明性例子**：Playwright：为两个用户分别创建 context 后操作同一系统。
- **交付形态与作用范围**：开发库 / SDK · 浏览器与计算机执行 / Browser driver / 会话上下文
- **不要混同**：BrowserContext 是浏览数据隔离，不是抵御恶意进程的 OS sandbox。
- **一手依据**：[ex09 · Playwright Isolation](https://playwright.dev/docs/browser-contexts)

**截图—动作桌面接口** <span class="pill" data-tone="gray">托管服务</span>

让模型通过画面操作没有业务 API 的桌面。

- **具体机制**：模型产生 screenshot/mouse/keyboard tool calls，由应用执行并反馈截图。
- **代表实现与说明性例子**：Claude computer toolset：读取屏幕并点击桌面软件按钮。
- **交付形态与作用范围**：托管服务 · 浏览器与计算机执行 / Computer use / Client action tools
- **不要混同**：模型接口不赠送桌面环境；当前文档明确这一 client toolset 不在 Claude Managed Agents 中提供。
- **一手依据**：[ex10 · Claude Computer use tool](https://platform.claude.com/docs/en/agents-and-tools/tool-use/computer-use-tool)

**托管浏览器会话** <span class="pill" data-tone="gray">托管服务</span>

提供远程浏览器、生命周期与可观察的人工接管入口。

- **具体机制**：容器化 session + automation WebSocket + Live View；可配置录制到对象存储。
- **代表实现与说明性例子**：AgentCore Browser：Agent 填表时用户实时查看或接管。
- **交付形态与作用范围**：托管服务 · 浏览器与计算机执行 / Browser cloud / Session hosting
- **不要混同**：不是模型或规划器；临时 browser session、持久 profile、录制文件需分别管理。
- **一手依据**：[ex17 · Amazon Bedrock AgentCore Browser](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/browser-tool.html)

#### 托管沙箱与生命周期

*image / snapshot / pause / volume* · 3 个具体组件

**可暂停恢复的托管 Sandbox** <span class="pill" data-tone="gray">托管服务</span>

把交互式代码执行现场留到下一轮，并控制运行/暂停/销毁生命周期。

- **具体机制**：E2B pause/connect 保存并恢复文件系统与内存；可显式改为 filesystem-only，恢复时重新启动进程。
- **代表实现与说明性例子**：E2B：暂停分析会话，稍后继续；只需要文件时使用 filesystem-only 模式。
- **交付形态与作用范围**：托管服务 · 沙箱与交互执行 / Sandbox service / Pause 与 resume
- **不要混同**：暂停保留、运行 timeout、连续运行时限不是同一件事；外部连接需重连，kill 后不能 resume。不要据此推断所有暂停都完整保住内存。
- **一手依据**：[ex19 · E2B Sandbox persistence](https://docs.e2b.dev/sandbox/persistence)

**持久开发环境与冷/热快照** <span class="pill" data-tone="gray">托管服务</span>

保存项目环境并克隆分支，同时区分文件现场与运行内存。

- **具体机制**：Daytona container stop/start 保留文件；VM pause/resume 与 hot snapshot 保存内存；cold snapshot 保存文件，volume 提供外部持久存储。
- **代表实现与说明性例子**：Daytona：以项目文件快照创建多个测试环境，或在 VM 上暂停后恢复执行现场。
- **交付形态与作用范围**：托管服务 · 沙箱与交互执行 / Sandbox service / Persistent workspace 与 snapshot
- **不要混同**：从 image/Dockerfile 构建初始环境不等于捕获正在运行的状态；container 不支持 pause/resume，GPU 默认生命周期又不同。
- **一手依据**：[ex20 · Daytona Persistence](https://www.daytona.io/docs/en/persistence/)

**镜像、快照与文件传输组合的 Sandbox** <span class="pill" data-tone="gray">托管服务</span>

将基础环境、当前文件/内存状态和沙箱外数据分开管理。

- **具体机制**：Modal Image 定义初始环境；filesystem/directory snapshot 保存文件状态；filesystem API 显式传文件，Volumes 另管持久化；memory snapshot 是独立 Alpha 能力。
- **代表实现与说明性例子**：Modal Sandboxes：从 Image 启动，上传项目，执行后导出结果；用文件快照创建下一次会话。
- **交付形态与作用范围**：托管服务 · 沙箱与交互执行 / Sandbox service / Image 与 snapshot 与 file I/O
- **不要混同**：root filesystem snapshot 不包含 mounted volumes；运行 timeout、idle timeout 和 snapshot TTL 分开；memory snapshot 有额外限制，不等同通用无损 pause/resume。
- **一手依据**：[ex21 · Modal Sandbox Snapshots](https://modal.com/docs/guide/sandbox-snapshots)；[ex22 · Modal Sandbox Filesystem Access](https://modal.com/docs/guide/sandbox-files)；[ex23 · Modal Sandboxes](https://modal.com/docs/guide/sandboxes)

### 07 运行服务与调度

<span class="pill" data-tone="gray">环境与运行支撑 / 07</span> <span class="pill" data-tone="gray">Hosting &#x26; operations</span>

**让大量 Agent 作为服务持续运行**

任务队列、定时唤醒、状态化执行实体、自带代码部署与托管 Harness。

<div class="callout"><strong>分类边界：</strong>托管你的进程与替你维护 Agent loop，是两个不同产品边界。</div>

**和相邻领域的关系**：运行与编排 ↔ [Harness 与任务编排](#02-harness-与任务编排)；状态载体 ↔ [工作空间与文件](#05-工作空间与文件)；权限与资源 ↔ [身份、权限与网关](#08-身份权限与网关)；验证与反馈 ↔ [观测、评测与改进](#09-观测评测与改进)

运行服务与调度 · 9 个组件，分为 3 个子系统：

#### 任务调度

*queue / worker / cron / event* · 2 个具体组件

**Worker 任务分派队列** <span class="pill" data-tone="gray">开源软件</span>

让执行者按容量领取后台任务，并分摊流量。

- **具体机制**：轮询 task queue、task routing、Activity dispatch 限速；已持久化任务等待 worker 恢复。
- **代表实现与说明性例子**：Temporal Task Queues：把报告计算交给有空闲容量的 worker。
- **交付形态与作用范围**：开源软件 · 调度与后台执行 / Queue / Worker dispatch
- **不要混同**：队列不是推理 planner；Temporal 明确 Nexus/Query task 与 Workflow/Activity task 的持久化语义不同。
- **一手依据**：[ex04 · Temporal Task Queues](https://docs.temporal.io/task-queue)

**定时唤醒与后台回调** <span class="pill" data-tone="gray">开发库 / SDK</span>

在指定日期、间隔或 cron 触发工作。

- **具体机制**：Scheduler 记录未来回调；Queue/Tasks 支持顺序后台或带 journal 的步骤。
- **代表实现与说明性例子**：Cloudflare Scheduler：每天 8 点触发 Agent；Queue 把同步任务排队。
- **交付形态与作用范围**：开发库 / SDK · 调度与后台执行 / Scheduler / Cron 与 background jobs
- **不要混同**：Cloudflare Scheduler 标 stable，但 Queue/Tasks 标 experimental；不能把二者状态混写。
- **一手依据**：[ex11 · Cloudflare Agents capabilities](https://developers.cloudflare.com/agents/runtime/capabilities/)

#### 状态化运行实体

*actor / durable object / sessions* · 1 个具体组件

**Durable Object 上的 Agent runtime** <span class="pill" data-tone="gray">开发库 / SDK</span>

提供有身份、有状态、可被事件唤醒的执行实体。

- **具体机制**：Cloudflare Agent 类组合 Durable Object、Lifecycle、State、WebSockets 与 Scheduler。
- **代表实现与说明性例子**：Cloudflare Agents：每个用户一个状态实体，收到事件时处理任务。
- **交付形态与作用范围**：开发库 / SDK · 云端运行平台 / Stateful actor / Cloudflare Agents
- **不要混同**：SDK 与 Cloudflare 托管底座应区分；能力按模块发布，不能说整套 runtime 都是相同稳定性。
- **一手依据**：[ex11 · Cloudflare Agents capabilities](https://developers.cloudflare.com/agents/runtime/capabilities/)

#### 托管运行与 Harness

*BYO code / managed loop / scaling* · 6 个具体组件

**自带代码的托管 Runtime** <span class="pill" data-tone="gray">托管服务</span>

托管开发者写好的 Agent 或工具服务。

- **具体机制**：用户带 agent code/framework；平台提供 isolation、scaling、sessions、auth 和 telemetry plumbing。
- **代表实现与说明性例子**：Amazon Bedrock AgentCore Runtime：部署自写 LangGraph 服务。
- **交付形态与作用范围**：托管服务 · 云端运行平台 / BYO code hosting / AWS Runtime
- **不要混同**：Runtime 不替你设计 agent loop；不能将它和 AgentCore harness 当同一个产品能力。
- **一手依据**：[ex12 · AgentCore harness vs. Runtime](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/harness-vs-runtime.html)

**声明式托管 Harness** <span class="pill" data-tone="gray">托管服务</span>

通过模型、提示、工具配置运行平台提供的 loop。

- **具体机制**：AgentCore harness 由 Strands 驱动，作为托管抽象运行在 Runtime 内。
- **代表实现与说明性例子**：Amazon Bedrock AgentCore harness：配置模型和工具后调用 InvokeHarness。
- **交付形态与作用范围**：托管服务 · 云端运行平台 / Managed harness / AWS Harness
- **不要混同**：官方发布记录为 GA；GA 仅是供应商发布状态，不是任务可靠性或效果证据。
- **一手依据**：[ex12 · AgentCore harness vs. Runtime](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/harness-vs-runtime.html)；[ex18 · AgentCore release notes](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/release-notes.html)

**Agent Runtime 与配套云服务** <span class="pill" data-tone="gray">托管服务</span>

托管 agent 部署，并配套会话、长期记忆及隔离执行。

- **具体机制**：Agent Runtime 负责部署运行；Sessions、Memory Bank、Code Execution/Computer Use 分为配套服务。
- **代表实现与说明性例子**：Gemini Enterprise Agent Platform：托管 ADK 或 LangGraph agent。
- **交付形态与作用范围**：托管服务 · 云端运行平台 / Agent hosting suite / Google Cloud
- **不要混同**：旧 Agent Engine overview 已重定向；报告使用当前品牌 Agent Platform 与服务名 Agent Runtime，不把全部服务当成一个 harness。
- **一手依据**：[ex13 · Google Cloud Scale your agents](https://docs.cloud.google.com/gemini-enterprise-agent-platform/scale)

**配置式与代码式 Agent Hosting** <span class="pill" data-tone="gray">托管服务</span>

用不同托管边界覆盖声明式 Agent 与自带代码服务。

- **具体机制**：prompt agents 由配置定义；hosted agents 接受容器/源码 zip，平台提供 endpoint、scaling、identity 和 session persistence。
- **代表实现与说明性例子**：Microsoft Foundry Agent Service：简单客服用 prompt agent；自定义逻辑用 hosted agent。
- **交付形态与作用范围**：托管服务 · 云端运行平台 / Prompt 与 hosted agents / Microsoft Foundry
- **不要混同**：voice-based prompt agents 和 Copilot harness 有各自 preview 标记；不能将整个平台标成统一 GA 或统一 preview。
- **一手依据**：[ex14 · Agents in Microsoft Foundry](https://learn.microsoft.com/en-us/azure/foundry/agents/overview)

**托管 Codex Harness API** <span class="pill" data-tone="gray">托管服务</span>

由平台管理跨轮工作及恢复，并让应用选择工具执行环境。

- **具体机制**：Agent/Environment/Session/Events，提供 orchestration、compaction、recovery 与 artifacts。
- **代表实现与说明性例子**：OpenAI Agents API：会话在沙箱中修改文件并返回制品。
- **交付形态与作用范围**：托管服务 · 云端运行平台 / Managed harness / OpenAI
- **不要混同**：与 Agents SDK、Responses API 不同；自托管 sandbox 只改变执行环境，不把托管 harness 迁到本地；不推断 GA。
- **一手依据**：[ex15 · OpenAI Agents API](https://developers.openai.com/api/docs/guides/agents-api/overview)

**托管 Claude Harness API** <span class="pill" data-tone="gray">托管服务</span>

以持久会话运行长任务，支持过程引导。

- **具体机制**：Agent/Environment/Session/Events；云或 self-hosted sandbox，持久事件和文件。
- **代表实现与说明性例子**：Claude Managed Agents：持续分析文件，接收新增用户输入后继续。
- **交付形态与作用范围**：托管服务 · 云端运行平台 / Managed harness / Anthropic
- **不要混同**：当前是 beta；cloud sandbox 和 self-hosted 均不改变服务端状态保留；不将其与本地 Claude Agent SDK 混同。
- **一手依据**：[ex16 · Claude Managed Agents overview](https://platform.claude.com/docs/en/managed-agents/overview)

### 08 身份、权限与网关

<span class="pill" data-tone="gray">控制、质量与交互 / 08</span> <span class="pill" data-tone="gray">Identity &#x26; control</span>

**谁在行动、可以访问什么、花多少**

工作负载身份、用户委托、凭据托管、模型网关、预算配额、确定性策略和语义防护。

<div class="callout"><strong>分类边界：</strong>提示词里的要求不等于实际授权；策略决策还需要执行点落实。</div>

**和相邻领域的关系**：调用与输出 ↔ [模型接入与推理](#01-模型接入与推理)；能力接口 ↔ [能力接入与互操作](#04-能力接入与互操作)；实际执行 ↔ [隔离与环境执行](#06-隔离与环境执行)；部署与调度 ↔ [运行服务与调度](#07-运行服务与调度)

身份、权限与网关 · 7 个组件，分为 3 个子系统：

#### 身份与委托

*OAuth / workload identity / token vault* · 3 个具体组件

**连接器授权协议 · MCP OAuth** <span class="pill" data-tone="gray">协议 / 规范</span>

让 MCP client 代表用户访问受保护 server。

- **具体机制**：HTTP 层 OAuth、授权服务器发现、resource server 与 access token 校验。
- **代表实现与说明性例子**：用户同意助手访问自己的企业文档账户。
- **交付形态与作用范围**：协议中的授权规范 · MCP HTTP 连接；不是所有工具传输的统一认证
- **不要混同**：STDIO 凭据走环境等机制；MCP 授权也不自动授予下游 SaaS 任意权限。
- **一手依据**：[cq03 · MCP Authorization 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization)

**Agent 身份目录 · AgentCore Identity** <span class="pill" data-tone="gray">托管服务</span>

标识是哪一个 Agent/workload 在发起请求。

- **具体机制**：集中管理带 ARN、元数据和访问控制的 workload identities。
- **代表实现与说明性例子**：研究 Agent 和财务 Agent 使用不同工作负载身份。
- **交付形态与作用范围**：托管身份服务 · 传统 workload identity 的 Agent 适配
- **不要混同**：Agent 身份不是用户身份；拥有身份不意味着获得用户的委托授权。
- **一手依据**：[cq06 · Features of AgentCore Identity](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/key-features-and-benefits.html)

**委托授权与凭据托管 · token vault** <span class="pill" data-tone="gray">托管服务</span>

管理 Agent 访问第三方服务所需的用户 token 和服务凭据。

- **具体机制**：存储 OAuth token/client credentials/API key，并支持机器授权与用户 authorization-code 授权流程。
- **代表实现与说明性例子**：助手代表已同意的用户读取其日历，token 保存在 vault。
- **交付形态与作用范围**：托管凭据服务 · 传统 OAuth/secret management 的 Agent 适配
- **不要混同**：凭据托管降低散落凭据的管理负担；实际 token scope 和业务授权仍须与目标服务一致。
- **一手依据**：[cq06 · Features of AgentCore Identity](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/key-features-and-benefits.html)

#### 网关与资源控制

*routing / fallback / budget / rate limit* · 2 个具体组件

**模型访问网关与路由 · LiteLLM** <span class="pill" data-tone="gray">开源软件</span>

统一应用访问多个模型提供商的入口。

- **具体机制**：兼容调用入口、负载均衡、失败回退和重试。
- **代表实现与说明性例子**：某个模型部署暂不可用时转发到预设替代部署。
- **交付形态与作用范围**：开源可自托管服务 · LLM/Agent 共用的模型访问基础设施
- **不要混同**：路由服务不等于 Agent planner；不同模型的语义与工具能力差异不能由统一 API 自动消除。
- **一手依据**：[cq07 · LiteLLM AI Gateway](https://docs.litellm.ai/docs/simple_proxy)

**预算、限流与消费归因 · virtual keys** <span class="pill" data-tone="gray">系统能力 / 策略</span>

按用户、团队或项目控制和解释模型消费。

- **具体机制**：虚拟 key 绑定模型允许列表、budget、rate limit，并记录 request 成本。
- **代表实现与说明性例子**：给试验项目单独额度，并按团队查看调用费用。
- **交付形态与作用范围**：网关中的计量与访问控制能力 · 传统 API key/rate limit 的模型调用适配
- **不要混同**：只覆盖经过该入口的流量；模型账单预算不等于整个 Agent 的工具、沙箱和人工作业总成本。
- **一手依据**：[cq07 · LiteLLM AI Gateway](https://docs.litellm.ai/docs/simple_proxy)

#### 策略与语义防护

*OPA / PEP / guardrails* · 2 个具体组件

**确定性策略决策 · OPA/Rego** <span class="pill" data-tone="gray">开源软件</span>

对工具名称、参数和上下文执行可审查的规则。

- **具体机制**：harness 在执行工具前把结构化请求交给 OPA；OPA 返回决定，harness 执行或拒绝。
- **代表实现与说明性例子**：禁止 Bash，或只允许 WebFetch 请求 HTTPS 域名。
- **交付形态与作用范围**：通用策略引擎的 Agent 适配 · 传统 policy-as-code 基础设施
- **不要混同**：OPA 是决策点，不是自动拦截一切调用的执行点；未经过 harness 检查的路径不会被规则覆盖。
- **一手依据**：[cq08 · Open Policy Agent: Agent Tool Calling](https://www.openpolicyagent.org/docs/agent-tool-calling)

**语义安全与行为检查 · NeMo Guardrails** <span class="pill" data-tone="gray">开源软件</span>

检查输入、检索内容、工具调用及模型输出是否符合规则。

- **具体机制**：多阶段 rails 组合配置、Colang 流程、检测模型和自定义动作。
- **代表实现与说明性例子**：遮蔽输出中的个人信息，并在工具执行前检查参数。
- **交付形态与作用范围**：开源库；另有微服务分发形态 · LLM/Agent 内容与交互行为控制
- **不要混同**：语义检测和工作负载身份授权是不同职责；检测能力的存在不构成无漏报保证。
- **一手依据**：[cq17 · NVIDIA NeMo Guardrails Library overview](https://docs.nvidia.com/nemo/guardrails/about-nemo-guardrails-library/overview)

### 09 观测、评测与改进

<span class="pill" data-tone="gray">控制、质量与交互 / 09</span> <span class="pill" data-tone="gray">Observe · evaluate · improve</span>

**知道发生了什么，检验结果并改进**

遥测约定、插桩、轨迹平台、数据集、评测 runner、grader、红队，以及开发时优化。

<div class="callout"><strong>分类边界：</strong>日志不等于评测；修改 prompt、整理 memory、训练权重是不同改进机制。</div>

**和相邻领域的关系**：运行与编排 ↔ [Harness 与任务编排](#02-harness-与任务编排)；信息装配 ↔ [Context 与记忆](#03-context-与记忆)；权限与资源 ↔ [身份、权限与网关](#08-身份权限与网关)；部署与调度 ↔ [运行服务与调度](#07-运行服务与调度)

观测、评测与改进 · 12 个组件，分为 3 个子系统：

#### 遥测与轨迹平台

*OTel / instrumentation / sessions* · 4 个具体组件

**遥测语义约定 · OTel GenAI** <span class="pill" data-tone="gray">协议 / 规范</span>

让不同组件对遥测字段和信号有共同表达。

- **具体机制**：为 GenAI、MCP 和提供商定义 span、metric、event 约定，扩展核心 OTel 语义。
- **代表实现与说明性例子**：把模型调用与 MCP 请求记录接入同一遥测链路。
- **交付形态与作用范围**：开放语义约定 · 传统可观测性标准的 AI 扩展
- **不要混同**：约定不是采集 SDK、数据库或可视化平台；本次未宣称所有 GenAI 字段均已稳定。
- **一手依据**：[cq09 · OpenTelemetry GenAI Semantic Conventions](https://github.com/open-telemetry/semantic-conventions-genai)

**框架插桩与导出 · OpenInference** <span class="pill" data-tone="gray">协议 / 规范</span>

从真实 SDK/框架调用中生成可分析的 trace 数据。

- **具体机制**：instrumentation 包包装模型、工具、框架调用，使用语义属性并导出到兼容 OTel 的 collector。
- **代表实现与说明性例子**：为 OpenAI Agents 或 Claude Agent SDK 调用自动生成 span。
- **交付形态与作用范围**：开源插桩库与语义约定 · AI 调用采集层
- **不要混同**：采集什么取决于集成覆盖和配置；能接 OTel collector 不代表各平台对所有字段的解释相同。
- **一手依据**：[cq10 · OpenInference official repository](https://github.com/Arize-ai/openinference)

**轨迹存储与分析 · Phoenix** <span class="pill" data-tone="gray">开源软件</span>

查看一次 Agent 运行的模型、检索、工具和自定义步骤。

- **具体机制**：接收 OTLP traces，呈现步骤及耗时，把评价和人工标注关联到 trace/span。
- **代表实现与说明性例子**：定位报告失败是检索未命中还是工具结果处理错误。
- **交付形态与作用范围**：开源观测与评测平台 · LLM/Agent 运行记录分析
- **不要混同**：可见记录依赖插桩；trace 说明发生了什么，正确性还需要评价标准或外部事实。
- **一手依据**：[cq11 · What is Arize Phoenix?](https://arize.com/docs/phoenix)

**会话与运营观测 · Langfuse** <span class="pill" data-tone="gray">多种交付形态</span>

跨运行查看会话、Agent 图、成本、延迟和评价结果。

- **具体机制**：基于 OTel/SDK 接入，把 observations 关联为 traces 和 sessions，提供查询与展示。
- **代表实现与说明性例子**：查看某个用户多轮研究任务的慢步骤和模型成本。
- **交付形态与作用范围**：开源可自托管平台及云服务 · LLM/Agent 观测与质量数据平台
- **不要混同**：观测平台与模型网关可在同一产品内，但运行记录本身不负责授权或执行工具。
- **一手依据**：[cq12 · Langfuse Overview](https://langfuse.com/docs)

#### 评测与验证

*dataset / runner / grader / red team* · 5 个具体组件

**环境型评测 Harness** <span class="pill" data-tone="gray">开源软件</span>

把任务、Agent、执行环境与验证器放在同一试验中。

- **具体机制**：任务包规定 instruction、environment、verifier、artifacts；runner 执行并收集结果。
- **代表实现与说明性例子**：Harbor
- **交付形态与作用范围**：开源软件 · 开发/评测阶段的基础设施
- **不要混同**：评测 harness 与生产 agent loop 不同；可复现执行不证明基准有效。
- **一手依据**：[rt04 · Harbor — Official documentation](https://docs.harborframework.com/)

**评测执行框架 · Inspect** <span class="pill" data-tone="gray">开源软件</span>

把任务、被测 Agent、评分与运行条件组合成可执行评测。

- **具体机制**：Task 组合 dataset、solver 和 scorer，并配置 sandbox、epochs、限额和错误策略。
- **代表实现与说明性例子**：对固定工单集运行两个 Agent 实现，记录每题结果。
- **交付形态与作用范围**：开源评测库与 CLI · 模型及 Agent 的离线实验运行
- **不要混同**：harness 提供执行机制；测试集代表性和实验结论有效性不是框架自动赋予的。
- **一手依据**：[cq13 · Inspect: Tasks](https://inspect.aisi.org.uk/tasks.html)

**数据集与实验管理** <span class="pill" data-tone="gray">系统能力 / 策略</span>

保存案例并在相同输入上比较不同方案。

- **具体机制**：将 traces/样本组成 datasets，运行版本化实验并汇总评价；代表为 Phoenix/Langfuse。
- **代表实现与说明性例子**：把线上失败的 20 条查询纳入后续回归集。
- **交付形态与作用范围**：平台中的数据与实验能力 · 离线评测与线上反馈之间
- **不要混同**：能保存数据集不等于它是独立 holdout；采样、泄漏和版本控制仍需研究设计。
- **一手依据**：[cq11 · What is Arize Phoenix?](https://arize.com/docs/phoenix)；[cq12 · Langfuse Overview](https://langfuse.com/docs)

**评分器与裁判 · scorer/grader** <span class="pill" data-tone="gray">系统能力 / 策略</span>

把输出或轨迹转成可比较的评价结果。

- **具体机制**：规则代码、模型裁判、人工标签作为可替换评分方式；Inspect scorer 与 Phoenix evaluator 是例子。
- **代表实现与说明性例子**：规则查金额，模型判解释完整度，人工复核争议。
- **交付形态与作用范围**：评测库接口与平台执行能力 · 评测的判定层
- **不要混同**：grader 自身也可能错；分数代表已定义标准，不直接等于业务价值。
- **一手依据**：[cq13 · Inspect: Tasks](https://inspect.aisi.org.uk/tasks.html)；[cq11 · What is Arize Phoenix?](https://arize.com/docs/phoenix)

**对抗评测与红队 · Promptfoo** <span class="pill" data-tone="gray">开源软件</span>

用恶意或边界输入探查系统失败面。

- **具体机制**：组织/生成对抗输入，调用真实目标应用并评价响应。
- **代表实现与说明性例子**：在检索资料中放入诱导指令，检查 Agent 是否违规调用外部工具。
- **交付形态与作用范围**：开源测试工具及服务生态 · AI 应用的安全测试
- **不要混同**：已执行探测集上的结果不能证明所有攻击都被防住；它不是运行时授权层。
- **一手依据**：[cq14 · Promptfoo LLM red teaming](https://www.promptfoo.dev/docs/red-team/)

#### 资产与优化

*prompt versions / DSPy / rollout training* · 3 个具体组件

**Prompt / Program 优化器** <span class="pill" data-tone="gray">开源软件</span>

根据评价反馈迭代模型程序的参数和提示。

- **具体机制**：将 LM 调用组合为模块，用数据与指标搜索更好的 prompt/示例或权重配置。
- **代表实现与说明性例子**：DSPy；GEPA 相关优化路线
- **交付形态与作用范围**：开源软件 · 开发时优化，不是每次线上必经步骤
- **不要混同**：训练样本上的提升需要独立验证集复核，不能直接当泛化能力。
- **一手依据**：[rt05 · DSPy — Official repository](https://github.com/stanfordnlp/dspy)

**Rollout 与强化学习后训练** <span class="pill" data-tone="gray">开源软件</span>

把交互轨迹和奖励用于改变模型参数。

- **具体机制**：协调 rollout/推理、奖励和训练计算；可连接 vLLM、SGLang 等推理引擎。
- **代表实现与说明性例子**：verl / HybridFlow
- **交付形态与作用范围**：开源软件 · 邻接的模型训练基础设施，本报告仅给入口
- **不要混同**：与保存偏好、整理 memory 或更新 skill 文件是不同的学习机制。
- **一手依据**：[rt06 · verl — Official repository](https://github.com/verl-project/verl)

**Prompt 资产与版本管理** <span class="pill" data-tone="gray">系统能力 / 策略</span>

管理运行时使用的提示模板及其版本关联。

- **具体机制**：版本、环境 label、模板变量与 trace 关联；代表实现为 Langfuse/Phoenix。
- **代表实现与说明性例子**：比较退款提示模板第 3 版与第 4 版的表现。
- **交付形态与作用范围**：平台能力及 SDK/API · LLM/Agent 行为配置资产
- **不要混同**：模板版本不是完整 Agent 版本；模型、工具、代码和数据变化仍影响行为。
- **一手依据**：[cq12 · Langfuse Overview](https://langfuse.com/docs)；[cq11 · What is Arize Phoenix?](https://arize.com/docs/phoenix)；[cx15 · Langfuse — Prompt Management](https://langfuse.com/docs/prompt-management/overview)

### 10 人机界面与交付

<span class="pill" data-tone="gray">控制、质量与交互 / 10</span> <span class="pill" data-tone="gray">Human interaction</span>

**把 Agent 过程接回人和业务界面**

运行事件、状态同步、对话内应用、人工介入、实时语音、编辑器及多模态交互。

<div class="callout"><strong>分类边界：</strong>界面协议不授予业务权限；人工确认也需要绑定真实工具参数和状态。</div>

**和相邻领域的关系**：能力接口 ↔ [能力接入与互操作](#04-能力接入与互操作)；运行与编排 ↔ [Harness 与任务编排](#02-harness-与任务编排)；权限与资源 ↔ [身份、权限与网关](#08-身份权限与网关)

人机界面与交付 · 5 个组件，分为 3 个子系统：

#### 前端协议与界面

*AG-UI / MCP Apps / client protocol* · 3 个具体组件

**前端事件协议 · AG-UI** <span class="pill" data-tone="gray">协议 / 规范</span>

让前端理解 Agent 当前在做什么，以及如何交互。

- **具体机制**：流式 run/text/tool/state/activity/subagent 事件及 interrupt/resume 表达。
- **代表实现与说明性例子**：同一界面显示工具进度、同步表单状态并收集补充输入。
- **交付形态与作用范围**：开放事件协议及实现生态 · Agent backend 与用户界面之间
- **不要混同**：不是 Agent-to-Agent 协议，也不是 UI 组件渲染器；文档单列 draft 事件，不把所有设想视为稳定能力。
- **一手依据**：[cq15 · AG-UI Events](https://docs.ag-ui.com/concepts/events)

**对话内嵌应用 · MCP Apps** <span class="pill" data-tone="gray">协议 / 规范</span>

在 Agent host 内提供可操作的图表、表单和工具界面。

- **具体机制**：MCP 工具声明 UI resource，host 获取 ui:// HTML 并在受限 iframe 中渲染，双方交换工具数据。
- **代表实现与说明性例子**：查到订单后直接在对话中显示可筛选、可选择的订单表。
- **交付形态与作用范围**：MCP 协议扩展及 SDK · MCP host 内的工具 UI
- **不要混同**：需要 host 支持；iframe/CSP 是 UI 边界，后端业务操作仍需认证和权限校验。
- **一手依据**：[cq16 · MCP Apps overview](https://modelcontextprotocol.io/extensions/apps/overview)

**编辑器与编码 Agent 协议 · ACP** <span class="pill" data-tone="gray">协议 / 规范</span>

降低每个编辑器与每个编码 Agent 两两适配的成本。

- **具体机制**：Agent Client Protocol 定义客户端与 coding agent 的消息交互；本地用 JSON-RPC/stdIO，并表达 diff 等编辑器交互内容。
- **代表实现与说明性例子**：支持 ACP 的 IDE 接入一个实现 ACP 的 coding agent。
- **交付形态与作用范围**：开放协议及 SDK 生态 · 编辑器/IDE 与编码 Agent 之间
- **不要混同**：此处 ACP 指 Agent Client Protocol，不是其他同名 Agent 协议；不取代 MCP 工具接入或 A2A 远程 Agent 协作。完整远程支持仍被官方标为进行中。
- **一手依据**：[cq22 · Agent Client Protocol Introduction](https://agentclientprotocol.com/get-started/introduction)

#### 人工控制

*approval / interrupt / resume* · 1 个具体组件

**人工介入与暂停恢复 · LangGraph interrupt** <span class="pill" data-tone="gray">系统能力 / 策略</span>

把等待人类判断表示为可保存的执行状态。

- **具体机制**：interrupt 发出 payload，checkpointer 保存线程状态，Command(resume=...) 带回人类输入。
- **代表实现与说明性例子**：生成退款方案后暂停，收到批准再继续。
- **交付形态与作用范围**：运行时库能力 · 人机流程与持久化执行的连接点
- **不要混同**：中断不自动提供审批 UI 或审批者身份认证；恢复时节点开头会重跑，需注意副作用。
- **一手依据**：[cq18 · LangGraph Interrupts](https://docs.langchain.com/oss/python/langgraph/interrupts)

#### 实时多模态

*WebRTC / STT / TTS / turn detection* · 1 个具体组件

**实时语音、轮次与打断** <span class="pill" data-tone="gray">开源软件</span>

把 Agent 接入实时音视频交互。

- **具体机制**：WebRTC 传输、STT/LLM/TTS 管线、轮次检测、用户打断和 agent session 配合。
- **代表实现与说明性例子**：LiveKit Agents / LiveKit Cloud
- **交付形态与作用范围**：开源软件 · 开源框架 + 可选托管服务
- **不要混同**：实时交互既含用户界面，也依赖模型、网络和任务分发，不是普通聊天 UI 的换皮。
- **一手依据**：[rt07 · LiveKit Agents — Introduction](https://docs.livekit.io/agents/)

本域拆分与关系是研究归纳；具体组件页提供官方文档支持。

功能事实来自上列资料；分类、相邻关系和解释性例子为本文归纳。未对该组件做本地效果测试。

<details><summary>可选：查看具体组件索引</summary><p>这是补充资料。理解上层分类不需要先读完这些条目。</p><table><thead><tr><th>组件</th><th>领域 / 子系统</th><th>交付形态</th><th>作用</th></tr></thead><tbody><tr><td>模型推理服务 / Serving engine</td><td>模型接入与推理 / 服务与模型适配</td><td>开源软件</td><td>把模型权重变成可调用的推理服务。</td></tr><tr><td>前缀与 KV 缓存</td><td>模型接入与推理 / 推理计算缓存</td><td>开源软件</td><td>复用相同前缀的推理计算。</td></tr><tr><td>结构化输出 / 约束解码</td><td>模型接入与推理 / 输出与解码</td><td>开发库 / SDK</td><td>让输出遵守指定结构。</td></tr><tr><td>文件系统抽象与后端路由</td><td>工作空间与文件 / 文件接口与工作区</td><td>开发库 / SDK</td><td>给 Agent 统一的读写、搜索与目录接口。</td></tr><tr><td>可审计 Agent 文件状态</td><td>工作空间与文件 / 持久状态与版本</td><td>开源软件</td><td>把工作区内容和状态组织成可携带的存储。</td></tr><tr><td>环境型评测 Harness</td><td>观测、评测与改进 / 评测与验证</td><td>开源软件</td><td>把任务、Agent、执行环境与验证器放在同一试验中。</td></tr><tr><td>Prompt / Program 优化器</td><td>观测、评测与改进 / 资产与优化</td><td>开源软件</td><td>根据评价反馈迭代模型程序的参数和提示。</td></tr><tr><td>Rollout 与强化学习后训练</td><td>观测、评测与改进 / 资产与优化</td><td>开源软件</td><td>把交互轨迹和奖励用于改变模型参数。</td></tr><tr><td>实时语音、轮次与打断</td><td>人机界面与交付 / 实时多模态</td><td>开源软件</td><td>把 Agent 接入实时音视频交互。</td></tr><tr><td>应用内 Agent loop SDK</td><td>Harness 与任务编排 / Loop 与预组装框架</td><td>开发库 / SDK</td><td>承担模型调用与工具结果之间的持续回路。</td></tr><tr><td>预组装 Agent harness</td><td>Harness 与任务编排 / Loop 与预组装框架</td><td>开发库 / SDK</td><td>把工具、上下文、权限和子任务机制打包成可用执行体。</td></tr><tr><td>图与状态机编排</td><td>Harness 与任务编排 / 流程与委派</td><td>开源软件</td><td>显式控制条件分支、循环、并行节点与共享状态。</td></tr><tr><td>检查点与中断恢复</td><td>Harness 与任务编排 / 状态与恢复</td><td>开发库 / SDK</td><td>把运行现场保存下来，支持失败后恢复和人工介入。</td></tr><tr><td>Worker 任务分派队列</td><td>运行服务与调度 / 任务调度</td><td>开源软件</td><td>让执行者按容量领取后台任务，并分摊流量。</td></tr><tr><td>定时唤醒与后台回调</td><td>运行服务与调度 / 任务调度</td><td>开发库 / SDK</td><td>在指定日期、间隔或 cron 触发工作。</td></tr><tr><td>文件工作空间与 shell 工具</td><td>工作空间与文件 / 文件接口与工作区</td><td>开发库 / SDK</td><td>让 Agent 操作项目文件及运行命令。</td></tr><tr><td>会话持久文件系统与共享挂载</td><td>工作空间与文件 / 持久状态与版本</td><td>托管服务</td><td>保留中间文件，并接入跨会话数据。</td></tr><tr><td>版本化 Artifact 服务</td><td>工作空间与文件 / 输出制品</td><td>开发库 / SDK</td><td>管理 Agent 生成的文件、图片和报告，而非把所有字节塞进对话。</td></tr><tr><td>OS 容器隔离与资源配额</td><td>隔离与环境执行 / 隔离原语</td><td>开源软件</td><td>隔开进程/网络视图并限制 CPU、内存和 I/O。</td></tr><tr><td>用户态内核沙箱</td><td>隔离与环境执行 / 隔离原语</td><td>开源软件</td><td>减少应用直接接触宿主内核接口的范围。</td></tr><tr><td>MicroVM 隔离</td><td>隔离与环境执行 / 隔离原语</td><td>开源软件</td><td>用虚拟机边界承载轻量工作负载。</td></tr><tr><td>浏览器驱动与 Context</td><td>隔离与环境执行 / 浏览器与桌面</td><td>开发库 / SDK</td><td>执行网页动作并分隔登录态/本地存储。</td></tr><tr><td>截图—动作桌面接口</td><td>隔离与环境执行 / 浏览器与桌面</td><td>托管服务</td><td>让模型通过画面操作没有业务 API 的桌面。</td></tr><tr><td>托管浏览器会话</td><td>隔离与环境执行 / 浏览器与桌面</td><td>托管服务</td><td>提供远程浏览器、生命周期与可观察的人工接管入口。</td></tr><tr><td>Durable Object 上的 Agent runtime</td><td>运行服务与调度 / 状态化运行实体</td><td>开发库 / SDK</td><td>提供有身份、有状态、可被事件唤醒的执行实体。</td></tr><tr><td>自带代码的托管 Runtime</td><td>运行服务与调度 / 托管运行与 Harness</td><td>托管服务</td><td>托管开发者写好的 Agent 或工具服务。</td></tr><tr><td>声明式托管 Harness</td><td>运行服务与调度 / 托管运行与 Harness</td><td>托管服务</td><td>通过模型、提示、工具配置运行平台提供的 loop。</td></tr><tr><td>Agent Runtime 与配套云服务</td><td>运行服务与调度 / 托管运行与 Harness</td><td>托管服务</td><td>托管 agent 部署，并配套会话、长期记忆及隔离执行。</td></tr><tr><td>配置式与代码式 Agent Hosting</td><td>运行服务与调度 / 托管运行与 Harness</td><td>托管服务</td><td>用不同托管边界覆盖声明式 Agent 与自带代码服务。</td></tr><tr><td>托管 Codex Harness API</td><td>运行服务与调度 / 托管运行与 Harness</td><td>托管服务</td><td>由平台管理跨轮工作及恢复，并让应用选择工具执行环境。</td></tr><tr><td>托管 Claude Harness API</td><td>运行服务与调度 / 托管运行与 Harness</td><td>托管服务</td><td>以持久会话运行长任务，支持过程引导。</td></tr><tr><td>可暂停恢复的托管 Sandbox</td><td>隔离与环境执行 / 托管沙箱与生命周期</td><td>托管服务</td><td>把交互式代码执行现场留到下一轮，并控制运行/暂停/销毁生命周期。</td></tr><tr><td>持久开发环境与冷/热快照</td><td>隔离与环境执行 / 托管沙箱与生命周期</td><td>托管服务</td><td>保存项目环境并克隆分支，同时区分文件现场与运行内存。</td></tr><tr><td>镜像、快照与文件传输组合的 Sandbox</td><td>隔离与环境执行 / 托管沙箱与生命周期</td><td>托管服务</td><td>将基础环境、当前文件/内存状态和沙箱外数据分开管理。</td></tr><tr><td>数据源连接器与摄取流水线</td><td>Context 与记忆 / 摄取与知识加工</td><td>多种交付形态</td><td>把外部材料持续送入知识系统</td></tr><tr><td>文档解析、版面理解与 OCR</td><td>Context 与记忆 / 摄取与知识加工</td><td>多种交付形态</td><td>把文件内容变成可用语义元素</td></tr><tr><td>切块与元数据加工</td><td>Context 与记忆 / 摄取与知识加工</td><td>系统能力 / 策略</td><td>确定检索的最小信息单元</td></tr><tr><td>Embedding、索引与增量更新</td><td>Context 与记忆 / 摄取与知识加工</td><td>托管服务</td><td>让加工后的资料可快速定位</td></tr><tr><td>关键词 / 稀疏检索</td><td>Context 与记忆 / 检索与排序</td><td>系统能力 / 策略</td><td>召回字面精确的实体和标识符</td></tr><tr><td>向量 / 稠密检索</td><td>Context 与记忆 / 检索与排序</td><td>系统能力 / 策略</td><td>召回表达不同但语义相近的内容</td></tr><tr><td>混合检索</td><td>Context 与记忆 / 检索与排序</td><td>系统能力 / 策略</td><td>组合精确词与语义信号</td></tr><tr><td>Reranker 与相关性后处理</td><td>Context 与记忆 / 检索与排序</td><td>系统能力 / 策略</td><td>改善候选列表顶部的命中质量</td></tr><tr><td>实体图、关系图与时态检索</td><td>Context 与记忆 / 检索与排序</td><td>多种交付形态</td><td>回答关系、多跳与过去/现在状态问题</td></tr><tr><td>Context assembly 与 token budget</td><td>Context 与记忆 / 上下文装配</td><td>系统能力 / 策略</td><td>决定本次模型调用真正看到什么</td></tr><tr><td>压缩、裁剪与渐进披露</td><td>Context 与记忆 / 上下文装配</td><td>系统能力 / 策略</td><td>让长任务在有限上下文内继续</td></tr><tr><td>平台 Prompt cache 接口</td><td>模型接入与推理 / 推理计算缓存</td><td>托管服务</td><td>避免重复计算稳定上下文</td></tr><tr><td>跨会话记忆存储</td><td>Context 与记忆 / 长期记忆生命周期</td><td>多种交付形态</td><td>保存以后可重复使用的用户/任务信息</td></tr><tr><td>记忆写入、抽取与去重</td><td>Context 与记忆 / 长期记忆生命周期</td><td>系统能力 / 策略</td><td>从交互中选出值得保留的信息</td></tr><tr><td>Consolidation / dreaming</td><td>Context 与记忆 / 长期记忆生命周期</td><td>研究 / 演进机制</td><td>把多次经历整理为更可复用的记忆</td></tr><tr><td>冲突、事实有效期与历史保留</td><td>Context 与记忆 / 长期记忆生命周期</td><td>系统能力 / 策略</td><td>区分旧事实、当前事实和相互矛盾的记忆</td></tr><tr><td>衰减、保留期与删除</td><td>Context 与记忆 / 长期记忆生命周期</td><td>系统能力 / 策略</td><td>控制过时内容影响与存储生命周期</td></tr><tr><td>知识作用域、来源与共享上下文</td><td>Context 与记忆 / 长期记忆生命周期</td><td>多种交付形态</td><td>在正确用户/组织/任务范围使用资料</td></tr><tr><td>文件型记忆与版本化 context repository</td><td>工作空间与文件 / 持久状态与版本</td><td>系统能力 / 策略</td><td>让长期材料可被普通文件工具读取、编辑和回滚</td></tr><tr><td>Skill 包与渐进加载的程序资产</td><td>能力接入与互操作 / 可复用能力资产</td><td>协议 / 规范</td><td>分发可重复执行的任务方法和配套资源</td></tr><tr><td>工具与上下文协议 · MCP</td><td>能力接入与互操作 / 协议与发现</td><td>协议 / 规范</td><td>统一 Agent 应用怎样发现和调用外部能力。</td></tr><tr><td>工具目录与注册表 · MCP Registry</td><td>能力接入与互操作 / 协议与发现</td><td>系统能力 / 策略</td><td>回答有哪些 server、从哪里安装或连接。</td></tr><tr><td>工具网关与 API 适配 · AgentCore Gateway</td><td>能力接入与互操作 / 连接器与工具网关</td><td>托管服务</td><td>把分散的业务能力集中成可访问的 Agent 工具入口。</td></tr><tr><td>工具发现与检索 · Gateway semantic search</td><td>能力接入与互操作 / 连接器与工具网关</td><td>托管服务</td><td>在工具集合较大时选出与当前任务相关的候选工具。</td></tr><tr><td>连接器授权协议 · MCP OAuth</td><td>身份、权限与网关 / 身份与委托</td><td>协议 / 规范</td><td>让 MCP client 代表用户访问受保护 server。</td></tr><tr><td>Agent 身份目录 · AgentCore Identity</td><td>身份、权限与网关 / 身份与委托</td><td>托管服务</td><td>标识是哪一个 Agent/workload 在发起请求。</td></tr><tr><td>委托授权与凭据托管 · token vault</td><td>身份、权限与网关 / 身份与委托</td><td>托管服务</td><td>管理 Agent 访问第三方服务所需的用户 token 和服务凭据。</td></tr><tr><td>Agent 间任务协议 · A2A</td><td>能力接入与互操作 / 协议与发现</td><td>协议 / 规范</td><td>连接独立、内部实现不透明的 Agent 服务。</td></tr><tr><td>模型访问网关与路由 · LiteLLM</td><td>身份、权限与网关 / 网关与资源控制</td><td>开源软件</td><td>统一应用访问多个模型提供商的入口。</td></tr><tr><td>预算、限流与消费归因 · virtual keys</td><td>身份、权限与网关 / 网关与资源控制</td><td>系统能力 / 策略</td><td>按用户、团队或项目控制和解释模型消费。</td></tr><tr><td>确定性策略决策 · OPA/Rego</td><td>身份、权限与网关 / 策略与语义防护</td><td>开源软件</td><td>对工具名称、参数和上下文执行可审查的规则。</td></tr><tr><td>语义安全与行为检查 · NeMo Guardrails</td><td>身份、权限与网关 / 策略与语义防护</td><td>开源软件</td><td>检查输入、检索内容、工具调用及模型输出是否符合规则。</td></tr><tr><td>遥测语义约定 · OTel GenAI</td><td>观测、评测与改进 / 遥测与轨迹平台</td><td>协议 / 规范</td><td>让不同组件对遥测字段和信号有共同表达。</td></tr><tr><td>框架插桩与导出 · OpenInference</td><td>观测、评测与改进 / 遥测与轨迹平台</td><td>协议 / 规范</td><td>从真实 SDK/框架调用中生成可分析的 trace 数据。</td></tr><tr><td>轨迹存储与分析 · Phoenix</td><td>观测、评测与改进 / 遥测与轨迹平台</td><td>开源软件</td><td>查看一次 Agent 运行的模型、检索、工具和自定义步骤。</td></tr><tr><td>会话与运营观测 · Langfuse</td><td>观测、评测与改进 / 遥测与轨迹平台</td><td>多种交付形态</td><td>跨运行查看会话、Agent 图、成本、延迟和评价结果。</td></tr><tr><td>Prompt 资产与版本管理</td><td>观测、评测与改进 / 资产与优化</td><td>系统能力 / 策略</td><td>管理运行时使用的提示模板及其版本关联。</td></tr><tr><td>评测执行框架 · Inspect</td><td>观测、评测与改进 / 评测与验证</td><td>开源软件</td><td>把任务、被测 Agent、评分与运行条件组合成可执行评测。</td></tr><tr><td>数据集与实验管理</td><td>观测、评测与改进 / 评测与验证</td><td>系统能力 / 策略</td><td>保存案例并在相同输入上比较不同方案。</td></tr><tr><td>评分器与裁判 · scorer/grader</td><td>观测、评测与改进 / 评测与验证</td><td>系统能力 / 策略</td><td>把输出或轨迹转成可比较的评价结果。</td></tr><tr><td>对抗评测与红队 · Promptfoo</td><td>观测、评测与改进 / 评测与验证</td><td>开源软件</td><td>用恶意或边界输入探查系统失败面。</td></tr><tr><td>人工介入与暂停恢复 · LangGraph interrupt</td><td>人机界面与交付 / 人工控制</td><td>系统能力 / 策略</td><td>把等待人类判断表示为可保存的执行状态。</td></tr><tr><td>前端事件协议 · AG-UI</td><td>人机界面与交付 / 前端协议与界面</td><td>协议 / 规范</td><td>让前端理解 Agent 当前在做什么，以及如何交互。</td></tr><tr><td>对话内嵌应用 · MCP Apps</td><td>人机界面与交付 / 前端协议与界面</td><td>协议 / 规范</td><td>在 Agent host 内提供可操作的图表、表单和工具界面。</td></tr><tr><td>类型化 Agent 开发框架 · Pydantic AI</td><td>Harness 与任务编排 / Loop 与预组装框架</td><td>开源软件</td><td>把模型、工具、依赖和输出约束组织成可编程 Agent。</td></tr><tr><td>Agent 与工作流框架 · Microsoft Agent Framework</td><td>Harness 与任务编排 / 流程与委派</td><td>开源软件</td><td>组织单 Agent、多步骤 harness 和显式工作流。</td></tr><tr><td>可视化低代码集成平台 · Dify</td><td>能力接入与互操作 / 连接器与工具网关</td><td>跨层应用平台</td><td>把编排、知识、连接器和应用管理集中为一个产品工作区。</td></tr><tr><td>编辑器与编码 Agent 协议 · ACP</td><td>人机界面与交付 / 前端协议与界面</td><td>协议 / 规范</td><td>降低每个编辑器与每个编码 Agent 两两适配的成本。</td></tr><tr><td>模型客户端与 Provider 适配</td><td>模型接入与推理 / 服务与模型适配</td><td>开发库 / SDK</td><td>把模型调用接口接入应用或 Harness。</td></tr><tr><td>子 Agent、Handoff 与委派</td><td>Harness 与任务编排 / 流程与委派</td><td>开发库 / SDK</td><td>让一个执行体调用或移交任务给另一个执行体。</td></tr><tr><td>Hook 与 Middleware 扩展点</td><td>Harness 与任务编排 / Loop 与预组装框架</td><td>开发库 / SDK</td><td>在生命周期边界接入自定义行为。</td></tr></tbody></table></details>

## 云端平台如何封装这些能力

按官方文档标出代表能力的封装方式，区分自带代码、平台托管、配套服务和接口接入。

<div class="cards"><article class="card"><div>形态 A</div><h3>你写 loop，云端负责运行</h3><p>平台接收代码或容器，负责运行、扩缩容和会话设施。应用的决策逻辑由你提供。</p></article><article class="card"><div>形态 B</div><h3>平台维护 Harness</h3><p>你提供模型、指令和工具配置；平台连循环、压缩与恢复等一起封装。</p></article><article class="card"><div>形态 C</div><h3>只提供一个专项能力</h3><p>Sandbox、Memory、Browser、网关、评测服务可以被任意框架调用，不等于完整 Agent。</p></article></div>

| 交付物 / 责任边界 | Harness | Context | 接入 | 文件 | 执行 | 托管 | 控制 | 观测评测 | 交互 |
| - | - | - | - | - | - | - | - | - | - |
| **AWS AgentCore Runtime** 自带代码托管 | 自带 | 另接 | 另接 | 内置 | 隔离 | 托管 | 入口 | 接入 | — |
| **AWS AgentCore Harness** 托管 Harness | 托管 | 配置 | 配置 | 内置 | 配套 | 托管 | 配置 | 内置 | — |
| **Google Agent Platform · Runtime 路线** 托管平台组合 | 自带 | 配套 | 接入 | — | 配套 | 托管 | 配套 | 配套 | — |
| **Microsoft Foundry Agent Service** 配置式 + 代码式 | 两种 | 会话 | 配套 | — | 配套 | 托管 | 内置 | 内置 | 发布 |
| **OpenAI Agents API** 托管 Harness | 托管 | 压缩 | — | 内置 | 环境 | 托管 | — | — | — |
| **Claude Managed Agents** 托管 Harness / Beta | 托管 | — | — | 内置 | 环境 | 托管 | — | — | — |
| **Cloudflare Agents** SDK + 状态化托管底座 | SDK | 状态 | 接入 | — | — | 托管 | — | — | — |
| **E2B / Daytona / Modal** 专项执行服务 | — | — | — | 文件 | 专项 | — | — | — | — |
| **LiveKit Agents + Cloud** 实时交互框架与托管 | SDK | — | — | — | — | 托管 | — | 观测 | 实时 |

**自带 / 另接**：调用方维护代码或接入；**托管 / 内置 / 配置**：平台提供运行或能力；**配套**：组合服务；其余文字标明具体范围。**—**：本轮未标注，不代表不支持。这里只对照文档中的封装关系，不统计覆盖率。

<div class="callout">功能可以组合，但不能把 <strong>自托管 Sandbox</strong> 等同于整个 Harness 本地运行，也不能把某个模块的 GA / Beta 状态推广到整个套件。点击平台名可在弹窗中看核查依据。</div>

### 各平台的托管边界与核查依据

**AWS AgentCore Runtime** <span class="pill" data-tone="gray">自带代码托管</span>

你提供 loop / framework；平台承接运行环境。

- **代表封装关系**：[Harness 与任务编排](#02-harness-与任务编排)（自带）、[Context 与记忆](#03-context-与记忆)（另接）、[能力接入与互操作](#04-能力接入与互操作)（另接）、[工作空间与文件](#05-工作空间与文件)（内置）、[隔离与环境执行](#06-隔离与环境执行)（隔离）、[运行服务与调度](#07-运行服务与调度)（托管）、[身份、权限与网关](#08-身份权限与网关)（入口）、[观测、评测与改进](#09-观测评测与改进)（接入）
- **托管边界**：AgentCore Runtime 与 Harness 要分开看。
- **核查依据**：[ex12 · AgentCore harness vs. Runtime](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/harness-vs-runtime.html):Runtime 托管自带代码；Harness 提供 Strands 驱动的 loop。Memory、Gateway、Browser、Code Interpreter、Identity、Observability 在 Harness 与 Runtime 中分别通过配置或用户代码接入；两者支持会话文件与挂载。

**AWS AgentCore Harness** <span class="pill" data-tone="gray">托管 Harness</span>

平台提供 Strands 驱动的 loop，运行在 Runtime 内。

- **代表封装关系**：[Harness 与任务编排](#02-harness-与任务编排)（托管）、[Context 与记忆](#03-context-与记忆)（配置）、[能力接入与互操作](#04-能力接入与互操作)（配置）、[工作空间与文件](#05-工作空间与文件)（内置）、[隔离与环境执行](#06-隔离与环境执行)（配套）、[运行服务与调度](#07-运行服务与调度)（托管）、[身份、权限与网关](#08-身份权限与网关)（配置）、[观测、评测与改进](#09-观测评测与改进)（内置）
- **托管边界**：发布记录标 GA；这只说明发布状态，不证明任务效果。
- **核查依据**：[ex12 · AgentCore harness vs. Runtime](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/harness-vs-runtime.html):Runtime 托管自带代码；Harness 提供 Strands 驱动的 loop。Memory、Gateway、Browser、Code Interpreter、Identity、Observability 在 Harness 与 Runtime 中分别通过配置或用户代码接入；两者支持会话文件与挂载。；[ex18 · AgentCore release notes](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/release-notes.html):记录 AgentCore Harness 已 Generally Available；还记录 session storage、交互 shell、BYO EFS/S3 Files 与 Step Functions 集成等发布事项。GA 标签不证明可靠性。

**Google Agent Platform · Runtime 路线** <span class="pill" data-tone="gray">托管平台组合</span>

Agent Runtime 配合 Sessions、Memory Bank、Code Execution 等服务。

- **代表封装关系**：[Harness 与任务编排](#02-harness-与任务编排)（自带）、[Context 与记忆](#03-context-与记忆)（配套）、[能力接入与互操作](#04-能力接入与互操作)（接入）、[隔离与环境执行](#06-隔离与环境执行)（配套）、[运行服务与调度](#07-运行服务与调度)（托管）、[身份、权限与网关](#08-身份权限与网关)（配套）、[观测、评测与改进](#09-观测评测与改进)（配套）
- **托管边界**：旧 Agent Engine 文档已迁移到当前平台；各服务独立确认可用性。
- **核查依据**：[ex13 · Google Cloud Scale your agents](https://docs.cloud.google.com/gemini-enterprise-agent-platform/scale):当前 Agent Platform 中，Agent Runtime 与 Sessions、Memory Bank、Code Execution/Computer Use、Evaluation、Trace/Logging/Monitoring 等服务组合，并提供 Agent Identity/Gateway 与框架接入说明。

**Microsoft Foundry Agent Service** <span class="pill" data-tone="gray">配置式 + 代码式</span>

Prompt agents 与 hosted agents 是不同托管边界。

- **代表封装关系**：[Harness 与任务编排](#02-harness-与任务编排)（两种）、[Context 与记忆](#03-context-与记忆)（会话）、[能力接入与互操作](#04-能力接入与互操作)（配套）、[隔离与环境执行](#06-隔离与环境执行)（配套）、[运行服务与调度](#07-运行服务与调度)（托管）、[身份、权限与网关](#08-身份权限与网关)（内置）、[观测、评测与改进](#09-观测评测与改进)（内置）、[人机界面与交付](#10-人机界面与交付)（发布）
- **托管边界**：模块发布状态各异，不能给整个平台贴统一 GA 标签。
- **核查依据**：[ex14 · Agents in Microsoft Foundry](https://learn.microsoft.com/en-us/azure/foundry/agents/overview):Foundry Agent Service 区分 prompt、voice-based prompt、hosted agent；同页列出 Runtime、Toolboxes、Models、Observability/Evaluation、Identity/Security、Publishing。托管类型决定应用与平台责任。

**OpenAI Agents API** <span class="pill" data-tone="gray">托管 Harness</span>

托管 Codex harness，管理会话与恢复，支持不同沙箱环境。

- **代表封装关系**：[Harness 与任务编排](#02-harness-与任务编排)（托管）、[Context 与记忆](#03-context-与记忆)（压缩）、[工作空间与文件](#05-工作空间与文件)（内置）、[隔离与环境执行](#06-隔离与环境执行)（环境）、[运行服务与调度](#07-运行服务与调度)（托管）
- **托管边界**：与应用内 Agents SDK 区分；自托管 sandbox 不等于本地 harness。
- **核查依据**：[ex15 · OpenAI Agents API](https://developers.openai.com/api/docs/guides/agents-api/overview):托管 Codex harness 管理 sessions/orchestration/compaction/recovery；环境可选 OpenAI hosted/self-hosted。当前仅美国 data residency，不支持 ZDR，自托管 sandbox 不改变此边界。

**Claude Managed Agents** <span class="pill" data-tone="gray">托管 Harness / Beta</span>

托管持久会话，提供环境与事件模型。

- **代表封装关系**：[Harness 与任务编排](#02-harness-与任务编排)（托管）、[工作空间与文件](#05-工作空间与文件)（内置）、[隔离与环境执行](#06-隔离与环境执行)（环境）、[运行服务与调度](#07-运行服务与调度)（托管）
- **托管边界**：当前标 beta；不能把客户端 computer toolset 自动算成内置功能。
- **核查依据**：[ex16 · Claude Managed Agents overview](https://platform.claude.com/docs/en/managed-agents/overview):托管 harness 的 Agent/Environment/Session/Events 模型；当前 beta header managed-agents-2026-04-01，支持云或自托管 sandbox，保留事件/文件状态，不支持 ZDR/HIPAA。

**Cloudflare Agents** <span class="pill" data-tone="gray">SDK + 状态化托管底座</span>

Agent SDK 基于 Durable Objects 组合状态、WebSockets、调度等。

- **代表封装关系**：[Harness 与任务编排](#02-harness-与任务编排)（SDK）、[能力接入与互操作](#04-能力接入与互操作)（接入）、[运行服务与调度](#07-运行服务与调度)（托管）、[Context 与记忆](#03-context-与记忆)（状态）
- **托管边界**：Scheduler 等 stable；Queue/Tasks/Browser 等有 experimental 标记。
- **核查依据**：[ex11 · Cloudflare Agents capabilities](https://developers.cloudflare.com/agents/runtime/capabilities/):Agent 类是 Durable Object + Lifecycle + capabilities 的 preset；Scheduler/State/WebSockets/MCPClientManager 标 stable，Queue/Tasks/Browser 等标 experimental。

**E2B / Daytona / Modal** <span class="pill" data-tone="gray">专项执行服务</span>

提供隔离环境与生命周期能力，Agent loop 由调用方提供或另行组合。

- **代表封装关系**：[隔离与环境执行](#06-隔离与环境执行)（专项）、[工作空间与文件](#05-工作空间与文件)（文件）
- **托管边界**：镜像、磁盘快照、内存快照、持久卷和 TTL 不能相互替代。
- **核查依据**：[ex19 · E2B Sandbox persistence](https://docs.e2b.dev/sandbox/persistence):Pause 默认保存内存与文件系统；filesystem-only 模式恢复时重启。paused retention、连续运行时限和 timeout 是不同约束；外部网络客户端需要重连。；[ex20 · Daytona Persistence](https://www.daytona.io/docs/en/persistence/):区分文件系统、内存和外部存储；container stop/start 保留文件但不支持 pause/resume；VM 可热快照/暂停恢复；snapshot/volume 独立于 sandbox 生命周期。；[ex21 · Modal Sandbox Snapshots](https://modal.com/docs/guide/sandbox-snapshots):filesystem、directory、memory 是三种 snapshot；前两者为 Image，默认 30 日可调整；memory snapshot 标 Alpha，7 日且有网络/进程/实例约束；root filesystem snapshot 不包含 mounted volumes。；[ex22 · Modal Sandbox Filesystem Access](https://modal.com/docs/guide/sandbox-files):Filesystem API 做显式上传、下载和读写；Volumes 与 CloudBucketMounts 的持久化/同步语义另行定义，不等同 snapshot。；[ex23 · Modal Sandboxes](https://modal.com/docs/guide/sandboxes):Sandbox 从 Image 创建，默认最大运行 5 分钟，可配置 timeout 到 24 小时；idle timeout 与 snapshot retention 分开。

**LiveKit Agents + Cloud** <span class="pill" data-tone="gray">实时交互框架与托管</span>

将实时媒体、Agent server/dispatch 与云端观测组合。

- **代表封装关系**：[Harness 与任务编排](#02-harness-与任务编排)（SDK）、[人机界面与交付](#10-人机界面与交付)（实时）、[运行服务与调度](#07-运行服务与调度)（托管）、[观测、评测与改进](#09-观测评测与改进)（观测）
- **托管边界**：跨多个功能域；属于实时 Agent 生态，不是通用 Harness 的同义词。
- **核查依据**：[rt07 · LiveKit Agents — Introduction](https://docs.livekit.io/agents/):实时音视频 Agent 框架：STT/LLM/TTS、turn detection、interruptions、WebRTC、agent dispatch；可自建或用云。

文字标注区分平台提供、配套服务和调用方接入。未标注的领域不代表不支持；同一领域不保证 API 或责任相同。

## 怎样读这张生态图

先建立功能位置，再对照产品与实现；避免把“层”“类型”“供应商”混成一个维度。

<div class="cards"><article class="card"><h3>01 · 分类边界是分析工具</h3><p>Model + Harness 是本报告的理解入口，不宣称是唯一行业定义。Harness 常常内置 Context、工具和状态；图中分开是为看清职责。</p><a href="#02-harness-与任务编排">展开 Harness 分支</a></article><article class="card"><h3>02 · 文件、记忆、缓存、检查点</h3><p>文件是载体，Memory 是跨任务信息策略，KV cache 复用计算，checkpoint 保存执行状态。四者能协作，不能互相替代。</p><a href="#四种状态不在同一维度">用关系图区分</a></article><article class="card"><h3>03 · 协议不是框架</h3><p>MCP 连接工具与资源；A2A 连接独立 Agent；AG-UI 连接前端事件；ACP 连接编辑器与 Agent。相邻协议可以共存。</p><a href="#04-能力接入与互操作">看协议、目录与连接器</a></article><article class="card"><h3>04 · Snapshot 不是一种东西</h3><p>镜像模板、文件快照、进程/内存快照、挂载卷、会话记录各自保存不同状态。不能用“支持快照”推断完整恢复。</p><a href="#托管沙箱与生命周期">看专项执行服务</a></article><article class="card"><h3>05 · 有实现，不等于已证明好用</h3><p>本轮验证“官方公开了什么能力与边界”。没有做部署复现、受控效果对比、市场份额统计或性能榜单。</p><a href="#09-观测评测与改进">看证据如何产生</a></article><article class="card"><h3>06 · 版本变化会改变位置判断</h3><p>已重新核查 MCP 当前规范、Letta 当前 MemFS 与 V1、Mem0 OSS/Platform、Zep/Graphiti，以及云端托管边界。旧研究页不作为当前事实直接复用。</p><a href="#本轮重新核查的边界">查看本轮版本纠正</a></article></div>

#### 四种状态，不在同一维度

“存下来了”并不能说明它是什么。持久化是共同机制，保存对象和读取目的才决定分类。

**状态 / 信息的不同用途**

- **[文件 / Artifact](#05-工作空间与文件)**：保存字节、目录和产物版本 → 工作空间
- **[Memory](#长期记忆生命周期)**：保存可供未来任务复用的信息 → Context
- **[KV / Prefix cache](#推理计算缓存)**：复用模型推理计算 → 模型服务
- **[Checkpoint](#状态与恢复)**：保存任务执行状态 → Harness / 编排

Memory 可以由文件承载，也可以由图或数据库承载；checkpoint 可以引用文件，但本身管理的是执行恢复。

#### 本轮重新核查的边界

这些是阅读旧资料时最容易混淆的版本线索，不能把旧产品示例无条件写成当前实现。

- **[当前 MCP 规范](#04-能力接入与互操作)**：2026-07-28；Registry 文档仍标 preview。
- **[Letta](#05-工作空间与文件)**：当前 MemFS 与 V1 memory blocks legacy 分开。
- **[Mem0](#03-context-与记忆)**：当前 OSS 与 Platform Graph Memory 的职责不同。
- **[Zep / Graphiti](#03-context-与记忆)**：当前托管 context 产品与开源 temporal graph 区分。
- **[云端运行](#07-运行服务与调度)**：AWS Runtime / Harness、Google 当前命名、各套件 Beta/GA 均按具体服务。

来源均可在相关组件页继续打开。

<div class="callout"><strong>证据标签：</strong>组件页的来源用于确认公开能力；“归属哪个领域”“应与什么区分”是本文对多个资料的工程归纳。示例用于解释职责，不是本次实测结果。文档为滚动页面，核查日期为 2026-11-10。</div>

## 来源目录

70 条核查记录 / 42 个来源站点（非独立厂商数）

| 编号 | 来源 | 站点 | 核查日期 | 本来源支持的内容 | 在报告中的组件 |
| - | - | - | - | - | - |
| rt01 | [vLLM — Automatic Prefix Caching](https://docs.vllm.ai/en/stable/features/automatic_prefix_caching/) | docs.vllm.ai | 2026-11-10 | 共享输入前缀可复用 KV cache，减少重复 prefill；这是推理缓存，不是语义记忆。 | 模型推理服务 / Serving engine、前缀与 KV 缓存 |
| rt02 | [SGLang — Serving framework](https://docs.sglang.io/) | docs.sglang.io | 2026-11-10 | 支持大语言/多模态模型推理服务、RadixAttention、prefix caching 和多GPU并行。 | 模型推理服务 / Serving engine、前缀与 KV 缓存、模型客户端与 Provider 适配 |
| rt03 | [vLLM — Structured Outputs](https://docs.vllm.ai/en/stable/features/structured_outputs/) | docs.vllm.ai | 2026-11-10 | 提供 JSON schema、regex、choice、grammar 等结构化生成约束，后端包括 XGrammar 与 Guidance。 | 结构化输出 / 约束解码 |
| rt04 | [Harbor — Official documentation](https://docs.harborframework.com/) | docs.harborframework.com | 2026-11-10 | 组合 agent、model、task、sandbox 执行评测，任务包含 verifier 和 artifacts。 | 环境型评测 Harness |
| rt05 | [DSPy — Official repository](https://github.com/stanfordnlp/dspy) | github.com | 2026-11-10 | 模块化 LM 程序以及 prompts/weights 优化；官方列出 GEPA 等优化研究。 | Prompt / Program 优化器 |
| rt06 | [verl — Official repository](https://github.com/verl-project/verl) | github.com | 2026-11-10 | RL post-training 框架，连接生成/rollout、训练及推理引擎；不等于应用侧长期记忆。 | Rollout 与强化学习后训练 |
| rt07 | [LiveKit Agents — Introduction](https://docs.livekit.io/agents/) | docs.livekit.io | 2026-11-10 | 实时音视频 Agent 框架：STT/LLM/TTS、turn detection、interruptions、WebRTC、agent dispatch；可自建或用云。 | 实时语音、轮次与打断 |
| rt08 | [Deep Agents — Filesystem backends](https://docs.langchain.com/oss/python/deepagents/backends) | docs.langchain.com | 2026-11-10 | 文件工具经可插拔 backend 实现；thread state、本地FS、跨thread store、sandbox 是不同后端。 | 文件系统抽象与后端路由 |
| rt09 | [AgentFS — Official repository](https://github.com/tursodatabase/agentfs) | github.com | 2026-11-10 | SQLite-based agent filesystem，保存文件/状态/工具调用；SDK及挂载接口；README明确 BETA。 | 可审计 Agent 文件状态 |
| ex01 | [OpenAI Agents SDK](https://developers.openai.com/api/docs/guides/agents/sdk) | developers.openai.com | 2026-11-10 | SDK 在应用进程内运行 agent loop；应用仍负责部署、工具实现、状态存储和批准。与 OpenAI 托管 Agents API 是两个执行选项。 | 应用内 Agent loop SDK、模型客户端与 Provider 适配、子 Agent、Handoff 与委派 |
| ex02 | [Claude Agent SDK overview](https://code.claude.com/docs/en/agent-sdk/overview) | code.claude.com | 2026-11-10 | Python/TypeScript 库封装 Claude Code binary，提供内建工具、agent loop、上下文、权限、session、hooks；开发者运营所在进程。 | 预组装 Agent harness、文件工作空间与 shell 工具、Hook 与 Middleware 扩展点 |
| ex03 | [LangGraph overview](https://docs.langchain.com/oss/python/langgraph/overview) | docs.langchain.com | 2026-11-10 | LangGraph 是 state/nodes/edges 的编排 runtime；支持 persistence、interrupt、streaming。Deep Agents 是其上的 planning/subagents/filesystem/context harness。 | 预组装 Agent harness、图与状态机编排、检查点与中断恢复、子 Agent、Handoff 与委派 |
| ex04 | [Temporal Task Queues](https://docs.temporal.io/task-queue) | docs.temporal.io | 2026-11-10 | Worker 通过轮询 Task Queue 领取任务；Workflow/Activity task 持久化，支持负载分派、路由和 Activity dispatch 限速；Nexus/Query task 不持久化。 | Worker 任务分派队列 |
| ex05 | [ADK Artifacts](https://adk.dev/artifacts/) | adk.dev | 2026-11-10 | ArtifactService 提供按名称、版本和 session/user scope 保存读取文件；GcsArtifactService 将不同版本持久化为 GCS 对象。 | 版本化 Artifact 服务 |
| ex06 | [Docker Engine security](https://docs.docker.com/engine/security/) | docs.docker.com | 2026-11-10 | namespaces 提供进程/网络等隔离，cgroups 做资源计量与限制；Docker daemon 和 host mount 是额外攻击面。 | OS 容器隔离与资源配额 |
| ex07 | [What is gVisor?](https://gvisor.dev/docs/) | gvisor.dev | 2026-11-10 | 用户态 application kernel 实现 Linux-like interface，OCI runtime runsc 可接 Docker/Kubernetes；不等于普通 syscall filter 或完整传统 VM。 | 用户态内核沙箱 |
| ex08 | [Firecracker](https://firecracker-microvm.github.io/) | firecracker-microvm.github.io | 2026-11-10 | 开源 VMM 使用 KVM 创建 microVM；提供 API、网络/磁盘 rate limits、jailer。开源 Firecracker 与托管 Lambda MicroVMs 是不同交付物。 | MicroVM 隔离 |
| ex09 | [Playwright Isolation](https://playwright.dev/docs/browser-contexts) | playwright.dev | 2026-11-10 | BrowserContext 是 incognito-like 的浏览会话，分开 cookies/local storage/session storage，多个 context 可共用一个 browser。 | 浏览器驱动与 Context |
| ex10 | [Claude Computer use tool](https://platform.claude.com/docs/en/agents-and-tools/tool-use/computer-use-tool) | platform.claude.com | 2026-11-10 | Computer use client toolset 生成截图/鼠标/键盘动作，由开发者提供环境并执行；当前页面明确 Managed Agents 不支持此 toolset。 | 截图—动作桌面接口 |
| ex11 | [Cloudflare Agents capabilities](https://developers.cloudflare.com/agents/runtime/capabilities/) | developers.cloudflare.com | 2026-11-10 | Agent 类是 Durable Object + Lifecycle + capabilities 的 preset；Scheduler/State/WebSockets/MCPClientManager 标 stable，Queue/Tasks/Browser 等标 experimental。 | 定时唤醒与后台回调、Durable Object 上的 Agent runtime |
| ex12 | [AgentCore harness vs. Runtime](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/harness-vs-runtime.html) | docs.aws.amazon.com | 2026-11-10 | Runtime 托管自带代码；Harness 提供 Strands 驱动的 loop。Memory、Gateway、Browser、Code Interpreter、Identity、Observability 在 Harness 与 Runtime 中分别通过配置或用户代码接入；两者支持会话文件与挂载。 | 会话持久文件系统与共享挂载、自带代码的托管 Runtime、声明式托管 Harness |
| ex13 | [Google Cloud Scale your agents](https://docs.cloud.google.com/gemini-enterprise-agent-platform/scale) | docs.cloud.google.com | 2026-11-10 | 当前 Agent Platform 中，Agent Runtime 与 Sessions、Memory Bank、Code Execution/Computer Use、Evaluation、Trace/Logging/Monitoring 等服务组合，并提供 Agent Identity/Gateway 与框架接入说明。 | Agent Runtime 与配套云服务 |
| ex14 | [Agents in Microsoft Foundry](https://learn.microsoft.com/en-us/azure/foundry/agents/overview) | learn.microsoft.com | 2026-11-10 | Foundry Agent Service 区分 prompt、voice-based prompt、hosted agent；同页列出 Runtime、Toolboxes、Models、Observability/Evaluation、Identity/Security、Publishing。托管类型决定应用与平台责任。 | 配置式与代码式 Agent Hosting |
| ex15 | [OpenAI Agents API](https://developers.openai.com/api/docs/guides/agents-api/overview) | developers.openai.com | 2026-11-10 | 托管 Codex harness 管理 sessions/orchestration/compaction/recovery；环境可选 OpenAI hosted/self-hosted。当前仅美国 data residency，不支持 ZDR，自托管 sandbox 不改变此边界。 | 托管 Codex Harness API |
| ex16 | [Claude Managed Agents overview](https://platform.claude.com/docs/en/managed-agents/overview) | platform.claude.com | 2026-11-10 | 托管 harness 的 Agent/Environment/Session/Events 模型；当前 beta header managed-agents-2026-04-01，支持云或自托管 sandbox，保留事件/文件状态，不支持 ZDR/HIPAA。 | 托管 Claude Harness API |
| ex17 | [Amazon Bedrock AgentCore Browser](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/browser-tool.html) | docs.aws.amazon.com | 2026-11-10 | 托管容器化 browser sessions 提供 automation endpoint、Live View、录制/回放；Playwright 等驱动可连接，session 结束清除临时状态。 | 托管浏览器会话 |
| ex18 | [AgentCore release notes](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/release-notes.html) | docs.aws.amazon.com | 2026-11-10 | 记录 AgentCore Harness 已 Generally Available；还记录 session storage、交互 shell、BYO EFS/S3 Files 与 Step Functions 集成等发布事项。GA 标签不证明可靠性。 | 会话持久文件系统与共享挂载、声明式托管 Harness |
| ex19 | [E2B Sandbox persistence](https://docs.e2b.dev/sandbox/persistence) | docs.e2b.dev | 2026-11-10 | Pause 默认保存内存与文件系统；filesystem-only 模式恢复时重启。paused retention、连续运行时限和 timeout 是不同约束；外部网络客户端需要重连。 | 可暂停恢复的托管 Sandbox |
| ex20 | [Daytona Persistence](https://www.daytona.io/docs/en/persistence/) | www\.daytona.io | 2026-11-10 | 区分文件系统、内存和外部存储；container stop/start 保留文件但不支持 pause/resume；VM 可热快照/暂停恢复；snapshot/volume 独立于 sandbox 生命周期。 | 持久开发环境与冷/热快照 |
| ex21 | [Modal Sandbox Snapshots](https://modal.com/docs/guide/sandbox-snapshots) | modal.com | 2026-11-10 | filesystem、directory、memory 是三种 snapshot；前两者为 Image，默认 30 日可调整；memory snapshot 标 Alpha，7 日且有网络/进程/实例约束；root filesystem snapshot 不包含 mounted volumes。 | 镜像、快照与文件传输组合的 Sandbox |
| ex22 | [Modal Sandbox Filesystem Access](https://modal.com/docs/guide/sandbox-files) | modal.com | 2026-11-10 | Filesystem API 做显式上传、下载和读写；Volumes 与 CloudBucketMounts 的持久化/同步语义另行定义，不等同 snapshot。 | 镜像、快照与文件传输组合的 Sandbox |
| ex23 | [Modal Sandboxes](https://modal.com/docs/guide/sandboxes) | modal.com | 2026-11-10 | Sandbox 从 Image 创建，默认最大运行 5 分钟，可配置 timeout 到 24 小时；idle timeout 与 snapshot retention 分开。 | 镜像、快照与文件传输组合的 Sandbox |
| cx01 | [LlamaIndex — Ingestion Pipeline](https://developers.llamaindex.ai/python/framework/module_guides/loading/ingestion_pipeline/) | developers.llamaindex.ai | 2026-11-10 | 输入经 transformations 变为 nodes；示例组合 SentenceSplitter、TitleExtractor、embedding；可写向量库、缓存转换并按文档 ID/hash 管理重复。 | 数据源连接器与摄取流水线、切块与元数据加工、Embedding、索引与增量更新 |
| cx02 | [Unstructured — Partitioning](https://docs.unstructured.io/open-source/core-functionality/partitioning) | docs.unstructured.io | 2026-11-10 | 分区把原始文档解析为标题、正文、列表等元素；PDF/图像支持布局、OCR 与表格相关策略。 | 文档解析、版面理解与 OCR |
| cx03 | [Weaviate — Query and search](https://docs.weaviate.io/weaviate/search) | docs.weaviate.io | 2026-11-10 | 区分 keyword、vector、hybrid、boost、rerank、filters；后两种重排不能补回首阶段漏召回的对象。 | 关键词 / 稀疏检索、向量 / 稠密检索、混合检索、Reranker 与相关性后处理、衰减、保留期与删除 |
| cx04 | [Graphiti — Overview and Graphiti vs Zep](https://help.getzep.com/graphiti/getting-started/overview) | help.getzep.com | 2026-11-10 | Graphiti 是开源 temporal knowledge graph framework，支持 episodes、实体关系、双时态/事实失效及混合检索；Zep 在其上提供管理式 ingestion/retrieval/governance。 | 实体图、关系图与时态检索、冲突、事实有效期与历史保留、知识作用域、来源与共享上下文 |
| cx05 | [Zep — v4 Overview](https://help.getzep.com/overview) | help.getzep.com | 2026-11-10 | 当前默认文档为 v4；产品定位 unified enterprise context layer，Context Lake 在 Konig 上管理 temporal Context Graphs；非等同开源 Graphiti。 | 实体图、关系图与时态检索、Context assembly 与 token budget、知识作用域、来源与共享上下文 |
| cx06 | [Anthropic — Effective context engineering for AI agents](https://www.anthropic.com/research/effective-context-engineering-for-ai-agents) | www\.anthropic.com | 2026-11-10 | 上下文管理涵盖指令、工具、外部数据、历史；介绍按需检索、压缩、结构化笔记及多 agent 的 context 分工。 | Context assembly 与 token budget、压缩、裁剪与渐进披露 |
| cx07 | [Claude Platform — Prompt caching](https://platform.claude.com/docs/en/build-with-claude/prompt-caching) | platform.claude.com | 2026-11-10 | 缓存相同 prompt prefix 的计算，支持自动缓存/显式断点及 5 分钟或 1 小时 TTL；属于推理成本/延迟优化。 | 平台 Prompt cache 接口 |
| cx08 | [Letta — MemFS](https://docs.letta.com/concepts/memfs) | docs.letta.com | 2026-11-10 | 当前 MemFS 是 agent 自有 git memory repository 的本地 checkout；根层常驻，带索引的目录按需加载；默认没有向量索引；commit/push 与本地未提交编辑分开。 | 跨会话记忆存储、Consolidation / dreaming、文件型记忆与版本化 context repository、Skill 包与渐进加载的程序资产 |
| cx09 | [Letta — V1 SDK legacy memory blocks](https://docs.letta.com/v1-sdk/memory/memory-blocks) | docs.letta.com | 2026-11-10 | 导航明确把 memory blocks 放在 V1 SDK (legacy)；blocks 是持续进入上下文的结构化记忆抽象，不能当作当前主产品的完整架构。 | 文件型记忆与版本化 context repository |
| cx10 | [Mem0 — How it works](https://github.com/mem0ai/mem0/blob/main/docs/core-concepts/how-it-works.mdx) | github.com | 2026-11-10 | add 抽取可复用事实，search 后由应用选择上下文；scope 使用 user/agent/run 等 filters；自动抽取为 additive；显式 update/delete；OSS 与 Platform 图能力不同。 | 跨会话记忆存储、记忆写入、抽取与去重、冲突、事实有效期与历史保留、衰减、保留期与删除、知识作用域、来源与共享上下文 |
| cx11 | [Mem0 — OSS v2 to v3 migration](https://github.com/mem0ai/mem0/blob/main/docs/migration/oss-v2-to-v3.mdx) | github.com | 2026-11-10 | 当前 main 迁移文档写明 OSS 新算法单次 ADD-only 抽取、semantic/BM25/entity 混合检索；外部 graph_store 移除，Graph Memory 在 Platform。未把 main 文档当安装版本。 | 记忆写入、抽取与去重 |
| cx12 | [Anthropic — The components of agent memory](https://www.anthropic.com/research/components-of-agent-memory) | www\.anthropic.com | 2026-11-10 | 2026-11-06 官方研究把 transcripts、notes、representations、injected context 分层；dreaming 做离线整理；指出错误提升与共享写覆盖风险。 | Consolidation / dreaming |
| cx13 | [LangGraph — Persistence](https://docs.langchain.com/oss/python/langgraph/persistence) | docs.langchain.com | 2026-11-10 | checkpointer 持久化 thread graph state；Store 持久化跨 thread 的应用数据；RAM saver 不跨进程重启持久，checkpoint 可需保留策略。 | 检查点与中断恢复、跨会话记忆存储 |
| cx14 | [Agent Skills — Specification](https://agentskills.io/specification) | agentskills.io | 2026-11-10 | Skill 是至少含 SKILL.md 的目录，可带 scripts/references/assets；metadata、instructions、resources 渐进加载；allowed-tools 仍为实验字段，支持依实现而异。 | 压缩、裁剪与渐进披露、Skill 包与渐进加载的程序资产 |
| cx15 | [Langfuse — Prompt Management](https://langfuse.com/docs/prompt-management/overview) | langfuse.com | 2026-11-10 | 提示资产集中存储、版本化、检索；版本/labels 可关联 traces；SDK 侧 prompt cache 与模型 prompt-prefix cache 是不同层。 | Prompt 资产与版本管理 |
| cx16 | [Weaviate — Time to live](https://docs.weaviate.io/weaviate/manage-collections/time-to-live) | docs.weaviate.io | 2026-11-10 | TTL 按 collection 配置，支持创建/更新/日期字段基准；后台清理过期对象，查询可先过滤过期项，删除调度须配置。 | 衰减、保留期与删除 |
| cq01 | [MCP Specification 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28) | modelcontextprotocol.io | 2026-11-10 | 当前 latest 入口重定向到 2026-07-28。规范定义 tools/resources/prompts、JSON-RPC 2.0、自包含无状态请求及按请求的能力协商；Apps、Tasks 等为可选扩展。 | 工具与上下文协议 · MCP |
| cq02 | [The MCP Registry](https://modelcontextprotocol.io/registry/about) | modelcontextprotocol.io | 2026-11-10 | 官方 Registry 是公开 MCP server 的元数据目录，提供命名空间、server.json 和发现 API；包仍由 npm/PyPI/镜像仓库等托管；页面明确标记 preview。 | 工具目录与注册表 · MCP Registry |
| cq03 | [MCP Authorization 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization) | modelcontextprotocol.io | 2026-11-10 | MCP HTTP 授权基于 OAuth；server 是资源服务器，client 代表资源所有者访问；授权服务器发现使用 Protected Resource Metadata。此流程不适用于 STDIO 凭据获取。 | 连接器授权协议 · MCP OAuth |
| cq04 | [A2A Protocol Specification 1.0.0](https://a2a-protocol.org/latest/specification/) | a2a-protocol.org | 2026-11-10 | 页面标记 latest released version 1.0.0；协议覆盖独立 Agent 的发现、消息、任务、产物、流式和异步更新，不要求共享内部状态、记忆或工具。 | Agent 间任务协议 · A2A |
| cq05 | [Amazon Bedrock AgentCore Gateway](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/gateway.html) | docs.aws.amazon.com | 2026-11-10 | 托管网关可把 OpenAPI/Smithy/Lambda 等接成 MCP 工具，提供工具语义搜索、入站及出站认证，也覆盖 passthrough 与模型路由；此处仅采纳功能描述。 | 工具网关与 API 适配 · AgentCore Gateway、工具发现与检索 · Gateway semantic search |
| cq06 | [Features of AgentCore Identity](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/key-features-and-benefits.html) | docs.aws.amazon.com | 2026-11-10 | 服务提供 Agent/workload identity 目录、token vault、API key/OAuth 凭据管理，以及 client credentials 和用户委托 authorization code 两类 OAuth 流程。 | Agent 身份目录 · AgentCore Identity、委托授权与凭据托管 · token vault |
| cq07 | [LiteLLM AI Gateway](https://docs.litellm.ai/docs/simple_proxy) | docs.litellm.ai | 2026-11-10 | 自托管网关提供统一模型调用入口、负载均衡/fallback/retry、虚拟 key、模型访问限制、budget/rate limit 和消费归因，也提供 MCP/A2A 入口。 | 模型访问网关与路由 · LiteLLM、预算、限流与消费归因 · virtual keys |
| cq08 | [Open Policy Agent: Agent Tool Calling](https://www.openpolicyagent.org/docs/agent-tool-calling) | www\.openpolicyagent.org | 2026-11-10 | OPA 对结构化工具调用和参数执行 Rego 策略决策；Agent harness 是执行点 PEP，OPA 是决策点 PDP；实际阻止调用由 harness 负责。 | 确定性策略决策 · OPA/Rego |
| cq09 | [OpenTelemetry GenAI Semantic Conventions](https://github.com/open-telemetry/semantic-conventions-genai) | github.com | 2026-11-10 | 官方 GenAI semantic conventions 已迁至独立仓库，覆盖 GenAI/MCP/provider-specific 的 spans、metrics、events，并扩展核心 OTel conventions；本次未逐字段核验稳定性等级。 | 遥测语义约定 · OTel GenAI |
| cq10 | [OpenInference official repository](https://github.com/Arize-ai/openinference) | github.com | 2026-11-10 | OpenInference 提供语义约定及面向模型 SDK、Agent 框架和 MCP 的 instrumentation 包；span 可发送给 Phoenix、Arize AX 或兼容 OTel 的 collector。 | 框架插桩与导出 · OpenInference |
| cq11 | [What is Arize Phoenix?](https://arize.com/docs/phoenix) | arize.com | 2026-11-10 | Phoenix 接收 OTLP traces，提供轨迹查看、span/trace 评估、人工标注、datasets/experiments、prompt versioning 和 replay；建立于 OTel/OpenInference。 | 轨迹存储与分析 · Phoenix、Prompt 资产与版本管理、数据集与实验管理、评分器与裁判 · scorer/grader |
| cq12 | [Langfuse Overview](https://langfuse.com/docs) | langfuse.com | 2026-11-10 | Langfuse 是可自托管的开源平台，支持 OTel 轨迹、sessions/agent graphs、成本延迟、prompt 版本、在线评估、数据集实验、人工反馈和标注队列。 | 会话与运营观测 · Langfuse、Prompt 资产与版本管理、数据集与实验管理 |
| cq13 | [Inspect: Tasks](https://inspect.aisi.org.uk/tasks.html) | inspect.aisi.org.uk | 2026-11-10 | Inspect Task 组合 dataset、solver、scorer；可配置 sandbox、重复运行、运行限额、错误处理和 grader model，scorer 可独立替换。 | 评测执行框架 · Inspect、评分器与裁判 · scorer/grader |
| cq14 | [Promptfoo LLM red teaming](https://www.promptfoo.dev/docs/red-team/) | www\.promptfoo.dev | 2026-11-10 | Promptfoo 的 red teaming 工作流生成/组织对抗输入、调用被测应用并评价响应；覆盖提示注入等攻击方法及 Agent 外部工具误用风险。 | 对抗评测与红队 · Promptfoo |
| cq15 | [AG-UI Events](https://docs.ag-ui.com/concepts/events) | docs.ag-ui.com | 2026-11-10 | AG-UI 以流式事件连接 Agent 与前端，定义 run/text/tool/state/activity/subagent 等事件；文档给出中断 outcome 与 resume 语义，并单列 draft events。 | 前端事件协议 · AG-UI |
| cq16 | [MCP Apps overview](https://modelcontextprotocol.io/extensions/apps/overview) | modelcontextprotocol.io | 2026-11-10 | MCP Apps 以工具中的 UI 资源引用和 ui:// HTML 资源，让 host 在受限 iframe 中呈现交互界面；支持工具结果与 UI 双向交互及 CSP/权限声明。 | 对话内嵌应用 · MCP Apps |
| cq17 | [NVIDIA NeMo Guardrails Library overview](https://docs.nvidia.com/nemo/guardrails/about-nemo-guardrails-library/overview) | docs.nvidia.com | 2026-11-10 | 开源 Python 库通过 YAML、Colang 与自定义动作实现 input/retrieval/dialog/execution/output rails，可接安全模型、PII 检测及工具输入输出检查；另有容器微服务形态。 | 语义安全与行为检查 · NeMo Guardrails |
| cq18 | [LangGraph Interrupts](https://docs.langchain.com/oss/python/langgraph/interrupts) | docs.langchain.com | 2026-11-10 | interrupt 与 checkpointer/thread_id 配合保存暂停状态，通过 Command(resume=...) 继续；恢复时所在节点从开头重跑，因此中断之前的副作用需正确处理。 | 人工介入与暂停恢复 · LangGraph interrupt |
| cq19 | [Pydantic AI Overview](https://pydantic.dev/docs/ai/overview/) | pydantic.dev | 2026-11-10 | Pydantic AI 提供类型化依赖注入、工具及结构化输出，Capability 可组合指令/工具/hooks，支持模型调用、图工作流和 OTel 插桩。类型校验约束数据结构，并不证明业务事实正确。 | 类型化 Agent 开发框架 · Pydantic AI、模型客户端与 Provider 适配 |
| cq20 | [Microsoft Agent Framework Overview](https://learn.microsoft.com/en-us/agent-framework/overview/) | learn.microsoft.com | 2026-11-10 | 官方分为 Agents、Harness Agent、Workflows 和 Integrations，并提供模型客户端、sessions、context providers、middleware 与 MCP clients；文档明确不同语言/集成的能力存在差异。 | Agent 与工作流框架 · Microsoft Agent Framework、Hook 与 Middleware 扩展点 |
| cq21 | [Dify: Use Dify](https://docs.dify.ai/en/cloud/use-dify/getting-started/introduction) | docs.dify.ai | 2026-11-10 | Dify 将可视化 workflow/chatflow、Agent、知识数据导入、模型/工具/外部服务集成、应用发布及日志监控集成在同一工作区。 | 可视化低代码集成平台 · Dify |
| cq22 | [Agent Client Protocol Introduction](https://agentclientprotocol.com/get-started/introduction) | agentclientprotocol.com | 2026-11-10 | ACP 统一编辑器/IDE 与 coding agent 的通信；本地模式采用子进程及 JSON-RPC/stdIO，并包含 diff 等编码交互类型；官方称完整远程支持仍在进行中，导航区分 v1 Latest 与 v2 Draft。 | 编辑器与编码 Agent 协议 · ACP |

<footer class="note-foot"><span>本地单文件 · 无运行依赖 · 资料核查 2026-11-10</span><a href="#研究方法与覆盖范围">研究方法 / 范围</a><span>正文、图表和数据都在当前 HTML 中；外部来源会另开标签页。</span></footer>

#### 研究方法与覆盖范围

先按功能职责拆解生态，再以当前官方文档、规范及官方仓库核对实现。报告数据与来源嵌在 HTML 内；研究笔记保存在同目录 research/。

**本轮产物**：10 功能域 / 85 组件记录 / 70 来源记录。分类为本文归纳；社区项目与云服务仅作代表实现。

<div class="callout">不把研究路线当作成熟产品，不把官方 GA 当作任务可靠性证明。基础模型预训练、硬件与机器人控制仅作相邻领域。</div>

“已核查”仅指文档支持这些能力和边界。未做源码全量审计、部署复现、供应商质量排名、价格比较或市场普查。
