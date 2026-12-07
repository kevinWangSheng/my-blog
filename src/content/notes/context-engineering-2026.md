---
title: "Context Engineering 2026 实况"
summary: "上下文窗口里放什么、怎么压、何时隔离、谁在管：每个技术、框架和做法给出「已过时 / 正在被替代 / 当前主流 / 新苗头」四档判定。"
publishedAt: "2026-09-19T12:00:00-08:00"
category: "长文"
tags: ["agents","context-engineering","research"]
---

<div class="callout"><b>一句话结论</b>：compaction 已被 Anthropic 与 OpenAI 收编为服务端 API 原语；最硬的共识是「别丢原件」，可恢复外置优于有损摘要；压缩是成本策略不是精度策略；厂商上下文技巧不可跨模型移植。</div>

给已经在造 agent 的人看：2026 年 9 月，上下文窗口里放什么、怎么压、何时隔离、谁在管，各家实际怎么做；哪些做法已经过时、哪些正在被替代、哪些是新苗头。每条判定附一手证据。

<div class="tags"><span>渠道 7 路 + 补证 4 份</span><span>证据笔记 13 份 · 约 5,600 行</span><span>X 帖 189 条逐条核验</span><span>论文 40+ 篇</span><span>开源实现 16 个源码实读</span><span>对抗核验 4 轮</span><span>2026-09-19 时间线复核轮</span></div>

## 0 · 读法与边界

**定义**。本报告里的 context engineering 指：agent 每一步推理时，决定上下文窗口里放什么、以什么顺序放、何时删除、压缩或隔离，以及这些决定如何受缓存与定价约束。它是 harness 工程的一部分，不是 prompt 写法。

**与旧报告的边界**。记忆系统整体设计见 [Agent Memory 调研](https://claude.ai/code/artifact/af15f354-ccc7-4965-b9af-d598a0bce6c1)（2026-08-31），prompt 写法与工具描述见 [造 agent 的 prompt engineering 2026](https://claude.ai/code/artifact/23309135-5f10-489a-9aa9-5687597ac64a)（2026-09-11），multi-agent 编排见 [Multi-Agent 2026](https://claude.ai/code/artifact/036b7afc-f4fb-416f-a9df-152116e346de)（2026-09-12）。这三处只写与"窗口内容管理"直接相关的新变化。

**判定四档**。每个技术、框架或做法都给显式判定，档位定义如下，证据门槛逐档不同。拿不准的一律标"未确认"，不编。

<div class="row"><span class="pill" data-tone="red">已过时</span><span>有官方弃用、关停、归档级证据，或被提出者本人撤回</span></div>

<div class="row"><span class="pill" data-tone="amber">正在被替代</span><span>官方转向、维护停滞或大厂弃用信号已现，但仍在广泛使用</span></div>

<div class="row"><span class="pill" data-tone="green">当前主流</span><span>2026 年 9 月多家默认做法。<b>档位说的是"今天仍是默认选择"，不是"今年才出现"</b>——出现时间见 §0.1</span></div>

<div class="row"><span class="pill" data-tone="blue">新苗头</span><span>少数实现、有数据或大厂背书，可能改写当前主流</span></div>

**证据等级**。\[已核实] 指本轮打开一手页面读到原文；\[推断] 指一手材料支持但细节需交叉；\[未确认] 指打不开或仅二手。正文里凡是没有标注的数字，都是已核实。

**方法**。6 路渠道子代理并行取证（Anthropic/OpenAI、Google/微软/编码 agent 厂商、中国厂商与 Manus、框架与企业博客、学术、社区），grok 跑 X 搜索后由核验员用 twitter-cli 和 oEmbed 逐条复核（189 条全部真实，编造率 0%），再由 4 个独立核验员对每份笔记重开一手来源做对抗核验。核验改动了 40 余条档位或措辞，本文采用的是核验后的版本。文档站取证走 `/llms.txt` 与 URL 加 `.md` 直出原始 Markdown，源码走 GitHub API。

### 0.1 时间锚点：本报告里的对象不是同一时间出现的

原版报告只给"2026 年 9 月的状态"，不给"它从什么时候开始存在"，于是"当前主流"这个档位容易被读成"今年才出的"。下表补上时间维度：判定说的是**今天仍然是默认选择**，不是**今年才出现**。日期为 2026-09-19 从包仓库与规范仓库实测，口径见脚注。

| 对象 | 最早公开版本 | 1.0 / GA | 最近一次功能版本 | 来源 |
| - | - | - | - | - |
| LangChain（`langchain`） | 2022-10-25 | 2025-10-17 | 1.4.0 · 2026-09-03 | PyPI JSON |
| LangGraph（`langgraph`） | 2024-01-08 | 2025-10-17 | 1.2.0 · 2026-05-12 | PyPI JSON |
| Deep Agents（`deepagents`） | 2025-07-29 | 未到 1.0 | 0.7.0 · 2026-07-24 | PyPI JSON |
| MCP 规范 | 2024-11-05 | — | 2026-07-28 | 规范仓库 docs/specification/ |
| AGENTS.md（`agentsmd/agents.md`） | 2025-08-19 建仓 | — | — | gh api |
| Agent Skills（`anthropics/skills`） | 2025-09-22 建仓 | — | — | gh api |
| Claude Agent SDK（Python） | 2025-09-28 | 未到 1.0 | 0.2.157 · 2026-09-18 | PyPI JSON |
| OpenAI Agents SDK（Python） | 2025-03-04 | 未到 1.0 | 0.22.3 · 2026-09-17 | PyPI JSON |
| Anthropic 服务端 compaction | beta 头 `compact-2026-01-12` | 仍 beta | — | compaction 文档 |
| Microsoft Agent Framework | 2025-10-01（beta） | 2026-04-02 | 1.19.0 · 2026-09-18 | PyPI JSON · 官方 |
| AutoGen（`autogen-agentchat`） | 2024-08-16 | — | 0.7.5 · 2025-09-30（末版） | PyPI JSON |

口径：最早公开版本取该包名在 PyPI / npm 上的首个发行文件时间（项目本身可能更早，包改名不回溯）；"最近一次功能版本"取最新的 minor 及以上版本，后续 patch 不计。规范类取仓库里的版本目录。

## 1 · 一页结论

1. **compaction 在 2026 年被两家头部厂商收编成服务端 API 原语**。Anthropic 的 `compact_20260112`（默认 150K 触发）与 OpenAI 的 `context_management` 加独立 compact 端点同期上线。客户端自写摘要进入"正在被替代"，两家文档都有自我贬低原话。产物形态相反：Anthropic 明文可改摘要 prompt，OpenAI 加密不透明但携带 reasoning。
2. **压缩已分裂成三种机制，混谈即错**。可逆 prune/外置（旧 tool 输出换占位符或磁盘指针）、不可逆 LLM 摘要、不摘要直接开新窗口。Codex 源码注释直写第三种。开源实现普遍同时跑两到三种，把 prune 算进 compaction 会低估节省。
3. **compaction 是成本策略，不是精度策略**。JetBrains 在 SWE-bench Verified 五个配置上的对照：observation masking 与 LLM 摘要的解题率差异在配对 bootstrap 检验下几乎全部不显著，成本都砍一半以上。唯一显著变化是负向，出现在 reasoning 模型上（Gemini 2.5 Flash thinking：摘要 −9.0pp，p=0.0000）。
4. **行业最硬的共识是"别丢原件"：可恢复外置优于有损摘要**。阿里 Scroll 消融把有损摘要替换原件时 BEAM_10M 从 73.1 掉到 19.9；DeerFlow 在 LongMemEval-S 预选子集（n=40）上摘要 22.5% 对摘要加关键词回查 90.0%；Amp 的 `read_thread` 子代理 prompt 直接写"摘要只用于定位，精确内容要回读原始消息"。跨会话历史只给地址、按需检索，Manus API、Scroll、DeerFlow、kimi-code 四家同构。
5. **但 Scroll 的事件日志相对纯 code-as-harness 只多赢 1.4 分**。同一张表里，只用 programmatic tool calling 的 CodeAct agent 在 LOCA 256K 拿到 85.3，Scroll 86.7。LOCA-bench 上 programmatic tool calling 是三个模型全正且同时缩短轨迹的唯一策略。值钱的是"让代码消费工具输出、只回投影"，事件日志是锦上添花。
6. **厂商上下文技巧不可跨模型移植，有硬数据**。同一个 context awareness 技巧在 Gemini-3-Flash 上 21.3→33.3，在 DeepSeek-V3.2 上 10.7→4.0。现成的 Claude Agent scaffold 在 128K 压力点得 26.7，低于裸 Claude-4.5-Opus 的 34.0。每一条 harness 技巧都编码了"某代模型做不到什么"的假设，Anthropic 自己在 Opus 4.5 上删掉了 context reset、在 4.6 上删掉了 sprint 拆分。
7. **工具定义延迟加载成两家共同默认，但 85% 的节省有前提**。Anthropic 给出 5 个 MCP server 常驻约 55K token、tool search 削减 85% 以上、工具超过 30–50 个后选择准确率退化。OpenAI 同构功能一个数字都不给，并点破：单个函数 defer 时名称与描述仍常驻，省下的只有参数 schema。两家都是省模型上下文、不省网络传输。学术侧把 202-skill 库的 21% 掉点分解后，上下文膨胀效应与零不可区分，主因是选错（skill shadowing）。
8. **长上下文定价三家三样**。Anthropic 4.6 起取消溢价，1M 默认标准价；OpenAI GPT-6 Astra 超过 272K 后 2× 输入 1.5× 输出；Google Gemini 3.1 Pro 超过 200K 输入、输出、缓存命中价全部翻倍。价格信号与工程建议在 Anthropic 内部相反：纲领文仍说"所有尺寸的窗口都会被污染"。
9. **"框架已死"不成立，但 LangChain 的社区迁离叙事已经从集体讨论退化成个体轶事**。大规模迁离发生在 2024-06（Octomind，HN 480 分）与 2025 年；2026 年 HN 全年零框架迁移讨论串，Reddit 最高迁离帖 41 赞。真正死掉的是 AutoGen（maintenance mode，90 天 0 commit）、langchain-community（已归档）、OpenAI Assistants API（2026-08-26 关停）。LangChain v1 把 context engineering 手法收编为可插拔中间件，deepagents 是同栈增长最快的一层。但"月下载 2.4 亿"这个数字要拆开看：按版本拆，2026-08 只有 35.4% 落在 1.x，近三分之二仍是本报告判为已过时的 0.x（详见 §12.5）。claude-agent-sdk 3,200 万，4 到 8 月翻了 3 倍。
10. **上下文管理正在从 scaffold 下沉为训练目标**。CompactionRL 明写已部署进 GLM-5.2 的 RL pipeline；Kimi K2.5 把 100 子 agent 的 swarm 训成模型能力；Anthropic 的 Sonnet 5 与 Haiku 4.5 收到注入式预算标签而 Opus 4.7 以后不再收到，改用只对模型可见的 task budgets。scaffold 层对应实现面临被吸收。

## 2 · 上下文管理的七层

把 2026 年各家的做法按"上下文进出窗口的路径"拆成七层，每层给出现状与本轮最重要的一条证据。后面的章节按层展开。

<div class="rows"><div class="row"><div><b>写入</b><br><span>system prompt · 项目文件 · skills</span></div><div>主线是做减法与分层。Claude Code 为 Claude 5 代模型删掉 system prompt 80% 以上、编码评测无可见损失；Meta 用 59 个 context 文件合计占窗口不到 0.1%。Agent Skills 已有 46 家客户端，AGENTS.md 迁到中立组织。→ <a href="#10--写入层项目文件与-skills">§10</a></div></div><div class="row"><div><b>选择</b><br><span>检索 · 工具搜索 · 记忆读取</span></div><div>coding agent 的检索阵营分裂：Claude Code、Manus 不建索引，Cursor 文档已不再展示 embedding 索引页，但 Copilot 仍为每个 workspace 自动建语义索引。学术侧"没有单一检索家族占优"。工具定义延迟加载成默认。→ <a href="#6--工具定义与上下文">§6</a> <a href="#7--检索grep-与向量">§7</a></div></div><div class="row"><div><b>压缩</b><br><span>prune · 摘要 · reset</span></div><div>三种机制并行，摘要 schema 化，触发阈值从窗口百分比迁向绝对 token 加保留缓冲。服务端 compaction API 化。→ <a href="#4--压缩三种机制阈值与摘要形态">§4</a></div></div><div class="row"><div><b>外置</b><br><span>文件系统 · 事件日志 · 按需回读</span></div><div>最强共识：别丢原件。旧 tool 输出落盘留指针、跨会话历史只给地址。→ <a href="#5--外置与可恢复别丢原件">§5</a></div></div><div class="row"><div><b>隔离</b><br><span>sub-agent · 只回传摘要</span></div><div>当前主流，但收益依赖底座强度且与缓存命中率硬冲突。Cognition 2026-04 更新立场：读放开、写不放开；验证 agent 必须与写代码 agent 不共享上下文。→ <a href="#8--隔离sub-agent-的收益条件">§8</a></div></div><div class="row"><div><b>缓存与定价</b><br><span>prompt cache · KV · 长上下文溢价</span></div><div>KV-cache 命中率被反复称为成本第一变量。命中价/输入价从 DeepSeek 的 2% 到中国市场默认档 25%。三家长上下文定价路线相反。→ <a href="#9--缓存与定价">§9</a></div></div><div class="row"><div><b>运行时与训练</b><br><span>harness · context anxiety · RL</span></div><div>reset 与 compaction 的取舍随模型换代过期；上下文管理正被写进 RL 奖励。→ <a href="#11--harness-与训练下沉">§11</a></div></div></div>

## 3 · 淘汰判定总表

本报告的核心交付。全部条目经核验员重开一手来源后定档；核验中被降级或改写的条目已按核验结论呈现。每条给替代者与一句话证据，来源列指向可打开的页面或仓库。

### <span class="pill" data-tone="red">已过时</span>　有官方关停、归档或提出者撤回

| 对象 | 替代者 | 证据 | 来源 |
| - | - | - | - |
| OpenAI Assistants API（含 Threads 托管上下文） | Responses API + Conversations | 官方原话：已于 2026-08-26 正式关停，不再可用 | [migration](https://developers.openai.com/api/docs/assistants/migration) |
| Microsoft AutoGen | Microsoft Agent Framework（1.0 GA 2026-04-02） | README 挂 Maintenance Mode；近 90 天 0 commit；最后发版 2025-09-30。继任者 13,509 stars 仅为 AutoGen 的 22%，社区势能未继承 | [autogen](https://github.com/microsoft/autogen) |
| langchain-community | 各 provider 独立包 | 仓库 archived=true，最后推送 2026-06-19；v1 把 LCEL 移进 langchain-classic | gh api |
| MCP 协议级 session（`Mcp-Session-Id`） | 无状态 + 客户端会话 | 2026-07-28 规范 SEP-2567 移除协议级 session 与该 header | [changelog](https://github.com/modelcontextprotocol/modelcontextprotocol/blob/main/docs/specification/2026-07-28/changelog.mdx) |
| 长上下文溢价定价（Anthropic 侧） | 全窗口标准价 | "A 900k-token request is billed at the same per-token rate as a 9k-token request"；1M 不再需要 beta header | [pricing](https://platform.claude.com/docs/en/about-claude/pricing) |
| naive 累积、不做任何上下文管理 | 任意管理手段 | LOCA-bench：Claude-4.5-Opus 8K 96.0 → 256K 14.7；BrowseComp 上 ReAct 的 premature termination 率 53.4%（Qwen3.5）/ 58.2%（GLM-4.7） | arXiv 2602.07962 · 2606.29718 |
| 朴素滑动窗口 / 硬截断作为唯一手段 | 结构感知 compaction + 分层外置 | Qwen-Agent `DEFAULT_MAX_INPUT_TOKENS=58000`、trae-agent 16k 字符截断，两仓均已停更（Qwen-Agent release 停 2025-05-29；trae-agent 2026 年 1 commit、0 release） | gh api |
| agent 自维护 `todo.md` 作为规划载体 | planner 子 agent 返回结构化 Plan；计划落盘 + hook 每轮重注入 | Peak Ji 2025-10："maybe one third of the action is about updating the to-do list… we are no longer using that"；Amp 2026-01-12 官方删除 TODO 功能；planning-with-files 8 个月 26,876 stars。限定：Peak Ji 同句说 todo.md 仍能出好结果，弃用理由是 token 成本 | 06 §4 · 03 §1 |
| Copilot `@workspace` | VS Code 侧 `#codebase` 等七个内置检索工具 + AGENTS.md / copilot-instructions.md / \*.instructions.md 三层 | VS Code 文档 workspace-context（2026-09-09）已改为 #codebase 与 #githubRepo；GitHub cheat sheet 的 participants 表也无此条（该表自称只列常见项，单独不足为证） | 02b §4 |
| Moonshot 手动 context cache 对象 API（创建/存储/TTL 计费） | 全自动前缀缓存 | 官方文档三处"无需"：无需创建、无需引用 ID、无需管理 TTL | 03 §4 |
| 火山 Context API | Ark Responses API | 文档标题带"（待下线）"，归入历史文档，仅剩 3 个即将下线型号 | 03 §3 |
| 百度隐式 prompt cache（40%，仅 ERNIE-4.0-Turbo-8K） | — | 文档停在 2025-04-11，单一老模型；ERNIE-5.0/5.1 价格表上没有缓存命中行 | 03 §5 |
| 多轮中剥离 thinking / reasoning | 全量保留 | Kimi Preserved Thinking 强制；MiniMax "Do not remove \<think>"；DeepSeek V4 跨 user 边界保留；Anthropic Opus 4.5+/Sonnet 4.6+ 默认全保留 thinking | 03 §4 · 01 §1.2 |
| 推理引擎"有请求排队就驱逐已完成请求的 KV cache"（对 agentic 负载） | TTL pin（Continuum）、执行语义预取（CacheScout） | Continuum 原文：该策略 "breaks for agentic workloads"；改进后作业完成时间提升 8× 以上 | arXiv 2511.02230 · 2608.14624 |
| NIAH 类单步长上下文基准代表 agent 上下文能力 | LOCA-bench、LongMemEval-V2、Agent Retrieval Bench、SWE-EVO；厂商侧改用 Terminal Bench 等长程 agentic 榜 | NoLiMa：13 个模型在 32K 处 11 个跌破短文本基线的 50%；Qwen3.8 model card 全文零 RULER/LongBench/NIAH 分数；腾讯混元 EvolveScaler（arXiv 2609.08435）把问题重定义为信息演化，very_long 档最强模型 avg\@5 仅 59.3%、六个模型低于 10% | arXiv 2502.05167 · 03 §2 |
| 不读代码、只读 spec/plan 的"lights-off 软件工厂" | 读代码；program design 层前置 | 提出者 Dex Horthy 2026-03 撤回："I was wrong… We tried not reading the code for like 6 months. It did not end well." | 06 §2 |
| 用 context 文件写"仓库概览"来提升任务成功率（无论 LLM 生成还是人手写） | 只写非标准编码约定的指令；上线前做 ablation | arXiv 2602.11988（v2 2026-06-23）摘要原话："providing context files does not generally improve task success rates, while increasing inference cost by over 20%… for both LLM-generated and developer-committed context files… repository overviews… are not helpful"。HN 转述的"人手写有边际增益"与论文摘要不符 | [arXiv 2602.11988](https://arxiv.org/abs/2602.11988) |
| Cognition "Don't Build Multi-Agents" 作为一般指导 | 写单线程 + 只读/评审 agent | 作者 2026-04-22 更新："A lot has changed since then"；结论 "multi-agent systems work best today when writes stay single-threaded and the additional agents contribute intelligence rather than actions" | [cognition.ai](https://cognition.ai/blog/multi-agents-working) |
| 稠密全注意力作为长上下文路线（模型侧） | 原生稀疏注意力（DSA/QSA/MSA 等） | MiniMax 7 个月内从 M2 全注意力转 M3；DeepSeek-V4-Pro 1M 设置下只需 V3.2 的 27% FLOPs 与 10% KV cache | 03 §4 · arXiv 2606.19348 |
| `bytedance/trae-agent`、`coze-dev/coze-studio`、`QwenLM/Qwen-Agent`（作为 context 参考实现） | DeerFlow 2.x、AgentScope 2.x、闭源产品 | 2026 年提交数分别 1 / 17（15 个安全补丁）/ 0；Qwen-Agent 最后推送 2026-03-04 | gh api |

### <span class="pill" data-tone="amber">正在被替代</span>　官方转向或迁移信号已现，仍在广泛使用

| 对象 | 替代者 | 证据 | 来源 |
| - | - | - | - |
| 客户端自写 conversation summarization（直连 API 场景） | 服务端 compaction（Anthropic `compact_20260112`；OpenAI `context_management`） | Anthropic："Server-side compaction is the recommended strategy"；OpenAI 把客户端摘要称作 "a weaker version… previously possible with ad-hoc scaffolding"（出自 GPT-5.3-Codex 指南，非 compaction 指南；2026-09-19 复核，compaction 指南全文无此句） | [compaction](https://platform.claude.com/docs/en/build-with-claude/compaction) · [openai compaction](https://developers.openai.com/api/docs/guides/compaction) |
| Anthropic context editing（`clear_tool_uses` / `clear_thinking`） | 服务端 compaction 承担主路径；本项降为细粒度补充 | 文档顶部 Note 改写为"多数场景用服务端 compaction，本页适用于需要细粒度控制的特定场景" | [context-editing](https://platform.claude.com/docs/en/build-with-claude/context-editing) |
| 自由文本 summarization 作为唯一压缩手段 | 先可逆 prune/外置 → schema 化摘要 → 压缩后自校验 | goose StructuredSummary 九字段 + 无损回落；OpenHands 十分节 prompt；opencode 固定 Markdown 模板；Gemini CLI 两遍 Probe 自校验；JetBrains 对照：masking 与摘要精度差异不显著 | 06 §1 · arXiv 2508.21433 |
| "窗口百分比"单一阈值触发压缩 | 绝对 token + 保留缓冲的多层梯子 | qwen-code PR #4345（2026-05-25 合入）：DEFAULT_PCT=0.85 加 SUMMARY_RESERVE=20,000 / AUTOCOMPACT_BUFFER=13,000 / WARN_BUFFER=20,000 / HARD_BUFFER=3,000 取 min，设计文档明写 1M 模型 70% 触发时剩余 300K 远超摘要与输出所需的约 33K；Codex 两级水位 90% 触发 95% 硬顶 | 06 §1 · 01b |
| 固定阈值触发（到 token 数就压） | 模型自决 + rubric（SelfCompact）、语义触发 | SelfCompact 以低 30–70% 成本追平或超过固定间隔摘要；固定间隔"有推导中途丢掉部分结果的风险" | arXiv 2606.23525 |
| 不可逆压缩（丢弃即永久丢失） | 保留原件 + 地址索引 | Scroll 单变量消融 BEAM_10M 73.1 → 19.9；VISTA 归档件全保真可恢复；Pydantic AI 文档自陈 "once a prefix is replaced by a summary, the originals are gone" | arXiv 2608.21690 · 2606.30005 |
| 跨会话历史整段塞进上下文 | 只给地址 + 按需检索 | 四家同构：Manus API `task_references`（"reads them on demand… rather than receiving their full content upfront"）、Scroll `ms.search/ms.expand`、DeerFlow `history_search/history_read`、kimi-code event log 回查 | 03 §1–§4 |
| 工具定义全量前置加载 | tool search / `defer_loading` | Claude Code 默认 defer（MCP 描述超窗口 10% 自动触发）；Anthropic 30–50 工具准确率拐点；OpenAI gpt-5.4+ 同构 | [tool-search](https://platform.claude.com/docs/en/agents-and-tools/tool-use/tool-search-tool) |
| 每次把全部 MCP 工具定义塞进上下文 | 代码执行式按需读取 | 150,000 → 2,000 token，节省 98.7%；社区实测 400 个定义占 100K token | [code-execution-with-mcp](https://www.anthropic.com/engineering/code-execution-with-mcp) |
| Manus "Mask, Don't Remove" 的"增"半边 | 工具定义追加在 messages 尾部 / 前缀外 | Kimi K3："工具声明只会追加在 messages 尾部…不会破坏已建立的前缀缓存"；OpenAI "injected at the end of the context window"；Anthropic 排除出 system-prompt 前缀后 inline 追加 `tool_reference`。"删/改"半边仍是三家共同反对（改动点之后缓存失效；Anthropic 要求每次仍全量下发 tools） | 03 §1 · v02 §2 |
| Manus "Keep the Wrong Stuff In" 的强形式 | 保留失败的结论与 error text，丢弃中间尝试 | kimi-code 压缩指令同一 bullet：高保真保留"whether each succeeded or failed"与 error text，只丢 intermediate attempts 与 already-resolved errors。是作用域收窄，不是反对 | 03 §4 · v02 §2.3 |
| 把全部规则塞进 system prompt / CLAUDE.md | 按后果不可逆性分层；索引/路由式文件；定期 ablation | Anthropic 2026-07-24 逐条 Then/Now 否定；Boris Cherny 删 80% system prompt 并建议"every 6 months delete your CLAUDE.md"；Meta "compass, not encyclopedia" | [claude.com](https://claude.com/blog/the-new-rules-of-context-engineering-for-claude-5-generation-models) |
| 给模型示例来教它用工具 | 描述清楚，不给示例 | Anthropic："给示例反而会把它们限制在某个探索空间里" | 同上 |
| 项目规则一律常驻 | 三档加载：always / glob 自动挂载 / 仅 description 让模型自决 | Cursor rules 的 alwaysApply + globs + description 组合；与 Agent Skills 渐进披露同构 | 02b §1 |
| 注入式 context awareness 标签（`<budget:token_budget>`） | task budgets（只对模型可见的倒计时） | Opus 4.7+/Fable/Mythos 不再收到注入标签；Sonnet 5/4.6/4.5 与 Haiku 4.5 仍收到 | [context-windows](https://platform.claude.com/docs/en/build-with-claude/context-windows) |
| Cursor codebase embedding 索引作为主检索 | Instant Grep + Explore subagent | 老文档 URL HTTP 308 到 agent/tools/search（archive 显示 2026-01-10 仍 200、04-26 已 308），新页零提 embedding；llms.txt 无索引条目；cursor.com/data-use 在 2026-09-03 更新中定点删除 embedding 披露段落（08-25 快照仍在）。仍无下线公告，产品内部状态未确认。反例：Copilot 仍为每个 workspace 自动建语义索引 | 02b §1 |
| 裸 RAG（一次性前置检索） | agent loop 里的 search tool；文件系统 | Sierra："最弱的 agent 把检索当成一次性前置步骤"；Vercel 换文件系统后 token −37%、成功率 80%→100%；r/LangChain 最高赞："agentic rag can be a single search tool in an agent loop" | [vercel](https://vercel.com/blog/we-removed-80-percent-of-our-agents-tools) |
| 向量库 / 图库作为 agent 工作记忆 | 文件 / SQLite / append-only log | MemBench 复现：Mem0/Zep 比直接塞全量历史贵 14–77×、召回低约 30%；Scroll BEAM_10M 73.1 对 Mem0 48.6；DeerFlow 向量回查比关键词差 5 个点并公开放弃 | 06 §4 · 03 §8 |
| coder 与 reviewer 共享上下文 | reviewer 干净上下文 | Cognition："we found this technique to work best when the coding and review agents do not share any context beforehand"；Devin Review 平均 2 bug/PR、约 58% 严重级 | [cognition.ai](https://cognition.ai/blog/multi-agents-working) |
| subagent 回传自由文本摘要（有争议，未定档） | 结构化返回（文件 + 行范围） | Cognition SWE-grep 论证：快模型摘要会误导主模型且无法做 RL reward；但 Cursor 官方文档至今仍写 subagent "summarizing results"，一对一，不能定档 | 02b §2 |
| 单 agent 自判"做完了" | 独立 validator 先造验收标准 + orchestrator | Factory ProgramBench 24 题：gdal 36%→90%、7-Zip 54%→95%、DuckDB 34%→80%（三组头条数字为 Fable 5 单模型 run），代价 14× credits / 13× wall time | 02b §5 |
| 中心化 orchestrator + 只回传摘要（可共享进度的工程任务） | 共享已验证上下文 + 任务队列 | DeLM：SWE-bench Verified +10.5pp 且成本约 −50% | arXiv 2606.10662 |
| subagent 作为默认开发模式 | 长上下文单 agent；subagent 退回窄用途 | r/ClaudeCode 759 赞帖："It ends up believing the reports from the subagents completely uncritically"；"With Opus 4.8… single agent workflow is starting to beat out splitting it into subagents" | 06 §4 |
| 显式 context cache 对象（Google） | 隐式缓存 + Interactions API | 官方："Explicit caching… is not supported in the Interactions API" | 02b §3 |
| 火山显式缓存（Responses） | 隐式缓存 | 隐式对 Seed 2.0+ 默认开且不可关；与 json_schema 互斥；低优档只支持隐式 | 03 §3 |
| 外部 memory store 的 ingestion 抽取范式（Mem0/Zep 式） | 查询时构造 + 分层 | Mem0 自陈 LoCoMo 类基准已不具挑战；两家 2025 年"90% token 节省"数字已被自家 2026 结果覆盖。详见 Agent Memory 调研 | 04 §5 |
| Semantic Kernel | Microsoft Agent Framework | README 顶部 "Semantic Kernel is now Microsoft Agent Framework"；devblogs 2025-10-07 原话：支持 SK "for a least one year after Microsoft Agent Framework leaves Preview and is Generally Available"，GA 为 2026-04-02，故底线约 2027-04；AutoGen 无此一年承诺 | gh api |
| LlamaIndex（作为 agent 框架） | 其自身转向 document infrastructure | README："我们的主要重心已转向 LlamaParse" | gh api |
| smolagents | — | 维护者 2026-05-13 自述进入 low-maintenance mode；90 天 7 commit 无功能提交 | [issue](https://github.com/huggingface/smolagents/issues/2267) |
| Inngest AgentKit | — | 90 天 0 commit、最后发版 2025-11-13、49 open issues；但无弃用声明、未归档 | gh api |
| OpenAI Agent Builder、可复用 prompt 对象 | Agents SDK / 代码内版本化 prompt | 2026-06-03 公告，2026-11-30 关停，今天仍可用（与 Assistants 的已执行关停区分） | [deprecations](https://developers.openai.com/api/docs/deprecations) |
| MCP Roots / Sampling / Logging | — | 2026-07-28 规范 SEP-2577 正式弃用，弃用窗口至少 12 个月 | MCP changelog |
| Alibaba IterResearch / ReSum / AgentFold；Tongyi DeepResearch | LongSeeker、Scroll | 仓库 6.5 个月零提交；LongSeeker BrowseComp 61.5 对 43.2 | 03 §2 |
| Tencent Youtu-Agent | CodeBuddy Code | 停更 6 个月；`compactify_memory` 体为 `raise NotImplementedError` | 03 §5 |
| "工具多 → 上下文撑大 → 变笨"这一归因 | 归因为选择失败（分场景） | 202-skill 库 21% 掉点分解后 context overhead 效应"与 0 不可区分"；但 RAG-MCP 摘要写的是 prompt bloat 与 selection complexity 并列，Anthropic 30–50 拐点也是选择准确率口径，不构成对立 | arXiv 2605.24050 · v02 §3 |

### <span class="pill" data-tone="green">当前主流</span>　2026-09 多家默认做法

| 对象 | 状态与限定 | 证据 | 来源 |
| - | - | - | - |
| compaction 作为长程首选杠杆 | 两家已 API 化 | Anthropic 纲领文称其为 "the first lever"；Claude Code 先清旧 tool 输出再摘要，两级而非一级 | [how-claude-code-works](https://code.claude.com/docs/en/how-claude-code-works) |
| prune / 外置：旧 tool 输出换占位符或磁盘指针 | 与 compaction 独立通道 | opencode PRUNE_PROTECT=40,000 / PRUNE_MINIMUM=20,000；Kilo 40K recency；Gemini CLI 超 50,000 预算截尾 30 行 + 落盘；Cline TOOL_RESULT_CHAR_LIMIT=2,000；LangChain ClearToolUsesEdit trigger=100,000 / keep=3 | 06 §1（源码） |
| context offloading 到文件系统 + 只回传引用 | 最强共识 | Manus "no information is truly lost, it's just externalized"；Claude Code / Amp / opencode / DeerFlow / qwen-code 全都这么做 | 06 §4 · 03 §7 |
| Recitation：每轮把目标/计划/状态复述到上下文末尾 | 形态从模型自写变为 harness 强制注入 | AgentScope `_inject_runtime_state` + HintBlock（"so that prompt caching still works"）；planning-with-files 的 UserPromptSubmit hook；Manus Plan Mode "that plan becomes the source of truth" | 03 §2 · 06 §1 |
| sub-agent 上下文隔离（不为角色扮演） | 收益随底座强度变化，见 §8 | Claude Code 文档示例：子 agent 读 6,100 token 回传 420；Dex Horthy："Sub agents are not for anthropomorphizing roles. They are for controlling context" | [context-window](https://code.claude.com/docs/en/context-window) |
| built-in 检索/执行 subagent | — | Cursor 三个内置、Windsurf Fast Context、Amp Librarian、Claude Code Explore | 02b §1 |
| grep/glob 直接搜文件系统，不建索引 | 被持续挑战，卡点是模型的 RL 先验 | Manus 与 Claude Code 均不建索引；Cursor 转向 Instant Grep；HN "models are so heavily RL'd with grep that they do not trust results in other forms" | 06 §4 |
| 可插拔 compaction / 独立压缩模型 | 核验后从新苗头上调 | 核验员亲自坐实两家：Microsoft（ADR-0019 已落地为 .NET 8 个 CompactionStrategy 类 + Python \_compaction.py，IChatReducer 是桥接适配器不算独立一家）与 Google（Gemini CLI PreCompress hook）；Amp 2025-06-27 上线独立压缩模型（"6x faster and 30x cheaper"）；Cline SDK hook、Kilo 独立 compaction agent、OpenHands condenser、LangChain middleware 来自源码实读笔记，未二次复核 | 06 §4 · 02b §4 |
| KV-cache 友好布局（稳定前缀、动态内容后置、不删改已注入工具） | 门槛高 | Codex `AutoCompactTokenLimitScope::BodyAfterPrefix`；SWE-agent CacheControlHistoryProcessor；百炼把"工具定义字段顺序一致"写进文档；MCP 规范要求 tools/list 确定性排序 | 06 §1 · 04 §1.4 |
| prompt caching 显式断点 | 在扩散 | Anthropic 4 断点 / 写 1.25× / 读 0.1×；OpenAI GPT-5.6 起逐项对齐并新增 cache write 费用；Anthropic 反向新增自动断点 | 01 §4.4 |
| 隐式 / 自动前缀缓存 | 八家全默认开启 | 折扣 2%–25%，见 §9 表 | 03 §8 |
| progressive disclosure / Agent Skills | 跨厂商落地最彻底的上下文规范 | agentskills.io Client Showcase 46 家；anthropics/skills 176,204 stars（建仓一年）；Level 1 约 100 token/skill 常驻，SKILL.md body 建议 <5K token | [clients](https://agentskills.io/clients) |
| AGENTS.md | — | 自称 6 万+ 开源项目使用；从 openai/ 迁到 agentsmd/；Copilot 官方列第一；Gemini CLI 可配；Shopify CEO 公开表示考虑禁用 Claude Code 直到支持 AGENTS.md，Claude Code 团队回应"在做" | [agents.md](https://agents.md) · 07 §2 |
| harness 层 context reset（清空 + 结构化交接） | 正在被模型能力吃掉 | Anthropic 2026-03：Sonnet 4.5 需要 reset；Opus 4.5 上 context anxiety 消失、reset 被删；Opus 4.6 上 sprint 拆分也被删 | [harness-design](https://www.anthropic.com/engineering/harness-design-long-running-apps) |
| Anthropic 客户端 memory tool | 与服务端 memory stores 分工并存 | memory tool 文档仍在更新并给出 multisession 模式 | 01 §1.2 |
| tool 输出超预算落盘换文件指针 | — | Gemini CLI `truncateHistoryToBudget` 完整实现（反向 token 预算、占位符自身计入） | 02b §3 |
| 长上下文溢价定价（OpenAI、Google 侧） | 与 Anthropic 相反 | GPT-6 Astra >272K 时 2× 输入 1.5× 输出；Gemini 3.1 Pro >200K 输入 $2→$4、输出 $12→$18、缓存 $0.20→$0.40 | 01 §2 · 02b §3 |
| Anthropic context editing、memory tool、context awareness（作为技巧） | 模型依赖性被低估 | LOCA Table 2：context awareness 在 Gemini-3-Flash 21.3→33.3，在 DeepSeek-V3.2 10.7→4.0；memory tool 在 GPT-5.2 38.7→44.0，在 DeepSeek 10.7→8.0 | arXiv 2602.07962 |
| Manus "KV-cache 优先"、"Wide Research 任务分解" | 被强化 | 三家 2026 文档把保住缓存写成延迟加载的设计约束；Wide Research 自陈边界（<10 项、强顺序依赖不适用） | 03 §1 |
| LangChain 体系（langgraph runtime / langchain framework / deepagents harness 三层，向下硬依赖） | 见 §12，核验后从"正在被替代"上调。判定是"今天仍是默认选择"，不是"今年才出现"：langgraph 首发 2024-01-08、langchain 首发 2022-10-25，两者 1.0 同在 2025-10-17 | 官方 products 页平列 runtime/framework/harness，全文零弃用措辞；90 天 commit 502 / 121 / 1,545（2026-09-19 实测）；PyPI 月下载 2.43 亿但 1.x 只占 35.4% | [products](https://docs.langchain.com/oss/python/concepts/products) · §12 |
| OpenAI Agents SDK / Claude Agent SDK / Pydantic AI / Mastra / CrewAI / Google ADK / Haystack 3.x / Microsoft Agent Framework | — | 90 天 commit 分别 661 / 201 / 815 / 3,497 / 335 / 1,309 / 766 / 790；CrewAI 上下文能力偏弱（仅 respect_context_window 被动兜底） | gh api |

### <span class="pill" data-tone="blue">新苗头</span>　少数实现、有数据或大厂背书

| 对象 | 谁在做 | 证据与限定 | 来源 |
| - | - | - | - |
| programmatic tool calling / code-as-harness（代码消费工具输出，只回投影） | Anthropic PTC、Scroll 的 Python kernel、RLM 的 REPL | LOCA-bench 三模型全正且轨迹变短：DeepSeek 10.7→24.0 且 191K→103K；Gemini 101K→76K；GPT-5.2 49.3。Scroll 表里纯 CodeAct 在 256K 得 85.3，仅比 Scroll 低 1.4。核验员判为"最被看好" | arXiv 2602.07962 · 2608.21690 |
| session 作为可回溯 context object（append-only 事件日志 + 位置切片） | Anthropic Managed Agents；Scroll；kimi-code | "The session is not Claude's context window"；brain/hands 解耦后 p50 TTFT −60%、p95 −90%。Scroll 已成 QwenPaw 默认策略且 Console 不再暴露切换；但对 CodeAct 增量仅 +1.4 | [managed-agents](https://www.anthropic.com/engineering/managed-agents) |
| 不摘要的压缩：token-budget reset 写进 CLI 内核 | Codex；planning-with-files | 源码注释："skips model/server summarization and installs a fresh context window instead"；Dex Horthy："we don't use the built-in compaction because everything that matters is going into static assets" | openai/codex compact_token_budget.rs |
| 压缩后自校验（critique-and-regenerate） | Gemini CLI 独一家 | `chatCompressionService.ts` 第二遍让模型批判自己的 state_snapshot 并重生成；其余 13 个项目源码均无此步 | 06 §1 |
| 摘要退化为索引、原文才是真相 | Amp read_thread；OpenAI Astra notes + new_context（experimental、默认关）；Deep Agents 大 tool result 落盘留 preview | Amp 官方 prompt："Use compactions for orientation, but inspect original messages when exact requirements… matter"；最长线程被压缩 68 次以上，原文超 2,100 万 token | v03 §6 · 07 §2 |
| task budgets（模型自我配速） | Anthropic `task-budgets-2026-03-13` | 倒计时只对模型可见；文档警告客户端重发历史时若同时递减 remaining 会让模型过早收尾 | [task-budgets](https://platform.claude.com/docs/en/build-with-claude/task-budgets) |
| 服务端 memory stores + dreaming | Anthropic `agent-memory-2026-07-22`；Gemini CLI Auto Memory（实验、默认关） | 版本化审计、单 store 10,000 条上限；dreaming session 把碎片整合进新 store | 01 §1.2 · 02b §3 |
| 上下文管理写进 RL 训练目标 | CompactionRL（GLM-5.2 生产）、FoldGRPO、ECHO、AdaCoM；Kimi PARL swarm | CompactionRL：SWE-bench Verified 59.8→66.8（GLM-4.5-Air）；K2.5 最多 100 子 agent / 1,500 工具调用、耗时 −80% | arXiv 2607.05378 · 03 §4 |
| gisting（训练出来的 prompt 压缩） | Shopify | 生产 6,000→1,500 gist token（4:1）、TTFT −19%、端到端 −38%、GPU −14%；配套文写明前沿模型服务该流量约 $27M/年，微调模型接近 $1M | [gisting](https://shopify.engineering/gisting) · [continual-learning-loop](https://shopify.engineering/sidekicks-continual-learning-loop) |
| skills / MCP loadout 体检（谁在占上下文、谁从没被调用） | Claude Code /skill-doctor；Breunig drskill | 触发条件是某企业 agent 默认加载 600+ skills；正在成为主流 | 06 §4 |
| 用 hook / 工具反馈代替静态 prompt 规则 | planning-with-files；HN 高赞 | "an instruction like 'You must use tool ABC before calling tool XYZ' is best implemented as a pretooluse hook" | 06 §4 |
| strict / grammar-constrained tool calling | Armin Ronacher 实测；Manus L1 | 开启后 20% 续接失败率归零，"this bug moved my priors significantly" | 06 §4 |
| structural folding：tree-sitter 定义替代整文件 | Roo Code foldedFileContext（已归档）；aider repo map（停滞 3.8 个月） | 两个实现都不在活跃维护中 | v03 §6 |
| AgentScope Offloader 卸载协议 | 阿里 | 重框架里唯一的显式卸载协议 | 04 §1 |
| CodeBuddy Defer/NoDefer 工具暴露语法 | 腾讯 | 中文厂商里唯一的完整规范 | 03 §5 |
| QwenPaw Visual Compression | 阿里 | 输入 −82\~88% 但准确率 27/27→25\~26/27；官方自列 cache prefix 失效风险，高风险 | 03 §2 |
| 项目上下文文件 JIT 加载（不开场全读） | Gemini CLI 独一家 | 工具碰到哪个目录才扫该目录及祖先的 GEMINI.md；源码 jit-context.ts 把新发现的上下文追加到工具返回值末尾（"--- Newly Discovered Project Context ---"），不进 system prompt，所以不破前缀缓存 | 02b §3 · v04 |
| subagent 级 per-model 上下文窗口配置 | Cursor `claude-opus-5[context=300k]` | 仅一家 | 02b §1 |
| Scaffold 无关性作为模型指标 | DeepSeek V4.1 六家 scaffold 交叉评测；MiniMax 五类扰动 | 模型厂商开始为"换 harness 不掉点"负责 | 03 §4 |
| generator / evaluator 上下文分工 | Anthropic 2026-03 harness；Factory validator | 分离"做"与"判"比同一 agent 自评可控；Opus 4.6 上 evaluator 边际价值已下降 | 01 §1.1 |
| Letta Harness（letta-code） | Letta | v0.32.8 发布于 2026-09-14，日更；主仓 letta-ai/letta 已退居历史源码位 | gh api |
| "理解度"做成可执行闸门（quiz） | Geoffrey Litt explaindiff | 2026-07-10 开源 | 06 §4 |

## 4 · 压缩：三种机制、阈值与摘要形态

### 4.1 三种机制，不是一种

<div class="rows"><div class="row"><div>①</div><div><b>prune / 可逆外置</b>：把旧 tool 输出换成占位符或磁盘路径，信息可重建。<br><small>opencode / Kilo 保护最近 40K；Gemini CLI 超 50K 预算截尾 30 行 + 全文落盘；Cline 单个 tool result 2,000 字符；Anthropic <code>clear_tool_uses</code> 默认 100K 触发、保留 3 组；LangChain ClearToolUsesEdit 镜像同一常量。</small></div></div><div class="row"><div>②</div><div><b>compaction / LLM 摘要</b>：不可逆，调一次模型。<br><small>Anthropic 服务端 150K 触发；Codex 90% 触发 95% 硬顶；Claude Code 1M 模型约 967K；goose 80%；Gemini CLI 50%；kimi-code 85% 或剩余 &#x3C;50K；AgentScope 0.8 触发 0.1 保留 0.6 预警。</small></div></div><div class="row"><div>③</div><div><b>fresh context window / reset</b>：不摘要，开新窗口，靠磁盘文件与交接产物恢复。<br><small>Codex token-budget compaction；Anthropic 2026-03 harness 的 context reset；OpenAI Astra 的 notes + new_context（experimental，默认关）；Amp 在 300K 前直接开新线程。</small></div></div></div>

开源实现普遍同时跑 ① 和 ②，Claude Code 文档明写先清旧 tool 输出、再摘要。DeerFlow 更细，四档：沙箱工具自截断（bash 20K 字符）→ tool 结果外置落盘（>12K 字符）→ tool 参数消除（被覆盖的 write_file 内容换一行指针）→ 会话级 LLM 摘要。只有最后一档调模型。

### 4.2 触发阈值：差 20 倍，且口径正在迁移

| 实现 | 触发点 | 策略 | 保留 | 出处（源码实读） |
| - | - | - | - | - |
| Gemini CLI | 窗口 50% | 摘要 + 第二遍自校验；超预算 tool 输出落盘 | — | chatCompressionService.ts |
| goose | 80% | StructuredSummary 九字段，解析失败无损回落 | tool-pair 粒度 | goose 源码 |
| qwen-code | min(85%, 绝对梯子) | warn / auto / hard 三层：SUMMARY_RESERVE 20,000、AUTOCOMPACT_BUFFER 13,000、WARN_BUFFER 20,000、HARD_BUFFER 3,000 | — | PR #4345（2026-05-25 合入） |
| kimi-code | 85% 或剩余 <50K | XML 标签摘要 + event log 回查 | — | 03 §4 |
| Cline | 90% | 可插拔 compaction hook；Focus Chain | tool result 2,000 字符 | cline 源码 |
| Codex | 90% 触发，95% 硬顶 | 本地摘要 / 服务端 compact / token-budget reset 三条路径并存；用户配置只能往下压 | 阈值口径可选只算 prefix 之后 | openai_models.rs · context_window.rs |
| Claude Code（1M 模型） | 约 967K | 先清旧 tool 输出再摘要；compaction 后重注入 CLAUDE.md、最多 5 个最近文件、skill body 每个 ≤5,000 合计 ≤25,000 | — | [context-window](https://code.claude.com/docs/en/context-window) |
| opencode / Kilo | 溢出前 20K（1M 模型约 98%） | prune 与 compact 两条独立通道；固定 Markdown 摘要模板 | 最近 40K 不 prune；skill 永不清 | opencode 源码 · Kilo 文档 |
| AgentScope 2.x | 0.8 | schema 摘要，强制记录 important_discoveries | 0.1 | 03 §2 |
| OpenHands | condenser pipeline | 强制十分节摘要 | — | 06 §1 |
| mini-swe-agent | 无 compaction | bash 输出超 10,000 字符截成头 5,000 + 尾 5,000，并提示模型改用更精确命令 | — | 7,528 stars，2026-09-07 在推 |
| Uber 内部 agent 车队（2026-08） | 400K，1M 模型亦然 | 原话："This threshold balances model performance against cache bursts and repeated input token costs"；reasoning effort 默认 Medium | — | [uber](https://www.uber.com/blog/efficient-software-factory/) |
| Anthropic 服务端 compaction | 150K（最小 50K） | 明文 compaction block，instructions 可替换摘要 prompt | — | compaction 文档 |
| OpenAI Responses compaction | compact_threshold | 加密 opaque item，携带 reasoning | — | 01 §2 |
| deepagents（`create_deep_agent` 默认） | model profile 的 85% | 先 offload（tool 输入/结果 >20,000 token 落盘换引用，结果留前 10 行预览）；无可 offload 的再摘要，摘要同时把原文写进文件系统作 canonical record；模型抛 `ContextOverflowError` 立即转摘要重试 | 最近 10% token；无 profile 时回落"170,000 触发 / 保留 6 条" | [deepagents context-engineering](https://docs.langchain.com/oss/python/deepagents/context-engineering) |
| LangChain `ClearToolUsesEdit` | 100,000 | 清旧 tool 结果换 `[cleared]` 占位符，可选连 tool 入参一起清 | 最近 3 组 tool use | [middleware/built-in](https://docs.langchain.com/oss/python/langchain/middleware/built-in) |

早压换稳定性，晚压换缓存命中与信息完整，双方都没有公开对照实验。口径上，qwen-code 的设计文档写明 1M 模型用 70% 触发时剩余 300K 远超摘要与输出实际所需的约 33K，并声明数值沿用 Claude Code 实测值；Dex Horthy 从 2025-11 的"前 40%"改成 2026-07 的"100K 小模型 / 200K Codex 与 Opus 4.8"。Codex 用户社区的行为是把默认约 245K 往上拉到 400K–900K，方向是要更长窗口、更少压缩；Uber 则反向，给 1M 模型统一设 400K 触发，理由是缓存突发与重复输入成本，并观测到全车队每请求输入 token 明显下降。

### 4.3 摘要从自由文本变 schema 填空

这是跨项目最一致的收敛。goose 定义九字段 Rust struct 含 FileActivity{path, summary, key_code}；OpenHands 强制 USER_CONTEXT / TASK_TRACKING / CODE_STATE / TESTS / DEPS / VERSION_CONTROL_STATUS 分节；opencode 要求"Output exactly the Markdown structure shown inside template"；kimi-code 用 XML 标签。Peak Ji 2025-10 的原话是"do not use a free form prompt… define a kind of a schema"。只有 Gemini CLI 做了压缩后自校验。

### 4.4 学术对照：压缩省钱不省精度

| 模型 | 策略 | Solve Rate % | Instance Cost $ |
| - | - | - | - |
| Qwen3-Coder 480B | Raw / Masking / LLM-Summary | 53.4 / 54.8 / 53.8 | 1.29 / 0.61† / 0.64† |
| Gemini 2.5 Flash | Raw / Masking / LLM-Summary | 32.8 / 35.6 / 36.0 | 0.41 / 0.18† / 0.24† |
| Gemini 2.5 Flash (thinking) | Raw / Masking / LLM-Summary | 40.4 / 36.4† / 31.4† | 0.56 / 0.24† / 0.25† |
| Qwen3-32B | Raw / Masking / LLM-Summary | 17.0 / 15.0 / 16.0 | 1.12 / 0.55† / 0.50† |

† 配对 bootstrap（B=10,000）显著。来源：JetBrains《The Complexity Trap》arXiv 2508.21433 v3 Table 1/4，SWE-agent × SWE-bench Verified。

三条一起读：成本降幅几乎全部显著，解题率差异几乎全部不显著；唯一显著的解题率变化是负向，出现在 reasoning 模型上；masking 之所以比摘要更省，主要是省掉了那 0.65–7.20% 的摘要调用，外加 13–15% 的轨迹延长效应。论文原话：减去摘要成本后 "the efficiency difference between llm-Summary and Observation Masking largely disappears"。

deep search 侧的对照（arXiv 2606.29718 Table 3）补了另一面：摘要把 BrowseComp 上的 premature termination 率从 53.4% 压到 0.2–4.6%，代价是把"无答案"率从 0% 抬到 37–49%。它是把"瞎答"换成"不答"。

### 4.5 服务端 compaction：两家产物形态相反

<div class="cards"><div class="card"><h4>Anthropic <code>compact_20260112</code></h4><p>beta header <code>compact-2026-01-12</code>。默认 150K input 触发，最小 50K。返回明文 compaction block，可打 cache_control，<code>instructions</code> 可完全替换默认摘要 prompt，默认 prompt 公开。缺陷自陈：带 tools 时模型有概率在摘要环节改去调工具。支持 Fable/Mythos 5.x、Opus 5/4.8/4.7/4.6、Sonnet 5/4.6。</p></div><div class="card"><h4>OpenAI <code>context_management</code> + <code>/responses/compact</code></h4><p>compaction item "is opaque and not intended to be human-interpretable"，无自定义 prompt 参数，但 "carries forward key prior state and reasoning"。要跨窗口保住推理连续性、接受黑盒选它；要可审计、可按业务调摘要口径选 Anthropic。</p></div></div>

SDK 层也在动：OpenAI Agents SDK 新增 opt-in 的 `nest_handoff_history`，handoff 时把可摘要历史压成 `<CONVERSATION HISTORY>` 段并保留无损消息原位；`input_filter` 仍在。LangChain 的 SummarizationMiddleware 挂在 before_model，tool loop 每轮模型调用前都能触发；deepagents 是唯一削减持久且原始日志落盘到 /conversation_history/ 的设计。Microsoft ADR-0019 说自家 ChatMiddleware"无法在 tool loop 内压缩"，核验后确认是 MAF 中间件只拿副本的架构差异，真正做不到的是让削减持久化，不是路线分歧。

## 5 · 外置与可恢复：别丢原件

这是本轮证据最一致的一条。Manus 2025-07 六原则里的"文件系统即上下文、压缩必须可恢复"，在 2026 年被多家独立实现并有两组对照实验支撑。

| 实现 | 机制 | 数据 |
| - | - | - |
| 阿里 Scroll（arXiv 2608.21690，QwenPaw 默认策略） | append-only Event Log + 持久 Python kernel，只有 print 出来的投影进工作视图；eviction 只改视图，`ms.search/ms.expand` 回读 | LOCA 128K→256K 只掉 2.6 分，Summarization Agent 掉 21.4；有损摘要替换原件时 BEAM_10M 73.1→19.9；对 Mem0 48.6 领先 24.5 |
| 字节 DeerFlow task_continuity | 压缩后原文进 SQLite FTS5 供关键词回查；`history_search/history_read` | LongMemEval-S 预选 42 例取 40 例：仅摘要 22.5% → 摘要 + 关键词回查 90.0%；向量混合回查 85.0% 反而更差，作者放弃向量方案；执行测试差距较小（17/24→24/24），作者自陈"更合理的定位是补强" |
| Manus API v2 `task_references` | 最多 20 个历史 task ID，agent "reads them on demand… rather than receiving their full content upfront"；唯一做成公开 API 参数的 | 整套 v2 API 不暴露任何窗口、compaction、缓存参数：只暴露"放什么"，不暴露"怎么压" |
| Amp read_thread 子代理 | 官方 prompt："Use compactions for orientation, but inspect original messages when exact requirements, wording, code, commands, chronology, edits, or verification matter" | 最长线程压缩 68 次以上，原文超 2,100 万 token |
| kimi-code | event log + output_path，摘要后可回查 | — |
| Anthropic Managed Agents | "The session is not Claude's context window"；session 是 append-only 事件日志，`getEvents()` 按位置切片 | brain/hands 解耦后 p50 TTFT −60%、p95 −90% |
| 火山 Ark Memory Store | 沙箱目录，2,000 × 25K token | 与 `context_management.edits` beta 协同 |

<div class="callout"><b>要带上的限定。</b>Scroll 论文自己的 Table 3 里，只用 programmatic tool calling、没有事件日志与可恢复驱逐的纯 CodeAct agent 拿到 89.3 / 85.3，Scroll 是 89.3 / 86.7：128K 打平，256K 只赢 1.4 分，拿掉 eviction index 也只掉 1.8 分。真正值钱的是"让代码消费工具输出、别丢原件、有 REPL"，事件日志本身是增量。这反过来加固了 §3 里把 programmatic tool calling 列为最被看好的新苗头。</div>

推理侧同向：Continuum 指出主流引擎"有请求排队就驱逐已完成请求的 KV"对 agentic 负载失效，改 TTL pin 后作业完成时间提升 8× 以上；CacheScout 用执行语义预取把命中率提高 10–18 个百分点。

## 6 · 工具定义与上下文

### 6.1 延迟加载成两家默认，但数字有前提

| 做法 | 前 | 后 | 削减 | 出处 |
| - | - | - | - | - |
| Tool Search Tool（整体上下文占用） | \~77K | \~8.7K | 85% | advanced-tool-use |
| Tool Search（5 个 MCP server 定义） | \~55K | 3–5 个工具 | >85% | tool-search-tool 文档 |
| Code execution with MCP（文件系统式发现） | 150,000 | 2,000 | 98.7% | code-execution-with-mcp |
| Programmatic Tool Calling（复杂研究任务均值） | 43,588 | 27,297 | 37% | advanced-tool-use |
| Claude Code 内建 claude-api skill | \~200K+ | \~25K | 约 8× | claude-code CHANGELOG |
| Uber 100+ 工具预加载 → 工具搜索 + CLI 投影（2026-08） | 50K–70K/轮 | 近零 | — | [uber](https://www.uber.com/blog/efficient-software-factory/) |
| Uber code-mode 收拢多轮 MCP 调用 | — | — | >50%，叠加 >90% | 同上 |
| Amp chrome-devtools MCP 懒加载 | 26 工具 17K | 4 工具 1.5K | 91% | 06 §4 |
| Opus 4.5 MCP 评测 + Tool Search（准确率） | 79.5% | 88.1% | +8.6pp | advanced-tool-use |

- **85% 的成立条件是按 namespace / MCP server 整体延迟**。OpenAI 文档点破："For an individual deferred function, the model still sees the function name and description, so in practice tool search is mostly deferring the parameter schema."并建议每个 namespace 控制在 10 个函数以内。
- **省模型上下文，不省网络传输**。Anthropic："You still send every tool's full definition in the tools array on every request, including the deferred ones."
- **两家独立把延迟加载设计成不破坏 prompt cache**。Anthropic 把 deferred 工具排除在 system-prompt 前缀外（"The prefix is untouched, so prompt caching is preserved"）；OpenAI 把新发现的工具注入上下文末尾；Kimi K3 文档逐字"工具声明只会追加在 messages 尾部…可以与上下文缓存叠加使用"。MCP 2026-07-28 规范同向要求 tools/list 确定性排序。这三条把"延迟加载"和"缓存"两个子领域咬合在一起。
- **OpenAI 对 tool search 与 PTC 全程不给数字**，只说 "may help reduce overall token usage"，并建议先用直接工具调用做基线。是风格差异还是收益不显著，无一手证据可判。
- **Claude Code 官方推荐启用顺序**：先开 prompt caching；工具超约 20 个再加 tool search；单次会话变长再加 context editing；出现重复小工具链再考虑 PTC。

### 6.2 工具过载的病因

《More Skills, Worse Agents?》（arXiv 2605.24050）把 202-skill 库导致的最多 21% 掉点拆成 skill shadowing 与 context overhead 两项，结论是 context overhead 效应"small and indistinguishable from zero"，瓶颈是选错。这意味着"把工具描述写短"对准确率是无效优化，对成本仍有效。Anthropic 的 30–50 工具拐点写的正是"pick the right tool"的准确率口径，与该论文机理一致；真正的对立面只有 RAG-MCP 系，而它自己也是 prompt bloat 与 selection complexity 并列。核验员把原笔记的"归因已过时"降为"正在被修正（分场景）"。自适应短列表的下游验证：Claude Sonnet 4.6 选对率 87.1%→93.1%。

### 6.3 协议层

MCP 2026-07-28 规范本身没有 tool search 或 lazy loading 条款，延迟加载由模型厂商 API 与框架中间件解决。规范层新增的是 CacheableResult（ttlMs/cacheScope）与 tools/list 确定性排序；协议级 session 被移除；Roots/Sampling/Logging 进入至少 12 个月的弃用窗口。社区把"所有工具描述塞 system prompt"判死最彻底（Adam Jones 实测 20 server × 20 工具 = 400 定义 = 100K token），但反方论据是安全边界而非 token 效率：MCP 让凭据不经过 LLM，这条没被驳倒。

## 7 · 检索：grep 与向量

**厂商侧**。Claude Code 与 Manus 明确不建索引；Cursor 曾是索引派代表，但 2026-09 其文档已把 codebase-indexing 页重定向到 agent/tools/search，新页只讲自研 Instant Grep（"outperforms ripgrep on large codebases"）与 Explore subagent，llms.txt 全量 443 行无索引与 memories 条目。更硬的一条是 cursor.com/data-use 在 2026-09-03 更新里定点删掉了 embedding 披露段落。即便如此仍无下线公告，产品内部状态未确认。反向证据同样一手：VS Code 文档（2026-09-09）写明 Copilot "builds and maintains a semantic index for any workspace automatically"，`#codebase` 是七个内置检索工具之一，`#githubRepo` 做远程仓库语义检索；文档通篇只说 semantic index，从未出现 embedding 一词。装机量最大的编码 agent 仍把语义索引当默认件，所以"向量检索作 coding agent 主检索已过时"不成立，正确表述是阵营分裂。Cognition 的 SWE-grep 走 RL 训练的并行 grep subagent。

<div class="callout"><b>独立收敛的一个形状。</b>Amp 公布 Librarian 提速方法：每轮约 8 个并行工具调用（原 3）、约 5 轮收尾（原 15）；Cognition SWE-grep 独立设计成 4 轮 × 每轮 8 并行。两家互不引用、路径完全不同（一家 RL 训小模型，一家换模型改 prompt 加 websocket），收敛到同一形状：检索 subagent 的经验最优形状约为每轮 8 路并行 × 4–5 轮。</div>

**学术侧**。《Is Grep All You Need?》在 LongMemEval 上 grep 普遍优于向量；《Better Call Grep》（ISSTA 2026）显示裸 ripgrep 追平 graph-based RAG；embedding 从 code search 换到 agentic 设定后"急剧下滑"。但 Agent Retrieval Bench 的结论是没有单一检索家族占优：Qwen3-Embedding-4B 的 MRR 最好、8B 的 Recall\@20 最好、RepoMap 在 8K token 预算下产出最好。另一篇摘要逐字："file-based delivery and provider CLI shells able to invert or erase the lexical advantage without any change to the corpus"，检索效果强依赖 harness。

**社区的机制解释**。HN："models are so heavily RL'd with grep that they do not trust results in other forms… all token savings are lost"。索引工具宣称省 98% token（HN 445 分帖）、搜索阶段 51K→1.3K（r/ClaudeAI 909 赞帖，总成本 −27.5%），但收益在真实 loop 里被模型重试吃掉。Peak Ji 的例外：企业知识库与长期记忆的尺度仍要外部向量索引，他只否定 sandbox 与代码库尺度的即时检索。

**企业侧**。Vercel 去掉 80% 工具后 token −37%、成功率 80%→100%；另一篇向量栈换文件系统成本 −75%，前提自陈："If your data layer is a mess… giving Claude raw file access won't save you." Sierra 自陈直接喂文档、去掉检索难度后 Pass^1 天花板仍只有约 40%，检索不是唯一瓶颈。

## 8 · 隔离：sub-agent 的收益条件

**当前主流的形态**。parent 只读子 agent 的输出或摘要，不整段吞子上下文。Anthropic 纲领文给回传 1,000–2,000 token；Claude Code 文档示例 6,100→420；Claude Code 支持 `context: fork` 与嵌套深度 5；LangChain Deep Agents 区分 isolated 与 fork 子 agent；Cursor 有 /in-cloud 与 side chats。Dex Horthy 和 Peak Ji 一致：子 agent 是上下文隔离手段，不是角色扮演。

**收益依赖底座强度，且两类隔离方向相反**。核验员调和了两篇看似矛盾的论文：

- 多文档混淆型隔离（per-document）：弱模型受益大。7B–9B 模型最高 +50pp；强基线下 "unnecessary but harmless"（arXiv 2606.25191）。
- sub-agent 委派型隔离：强 agentic 底座才受益。FoldAgent 在 Qwen3.5 上 Overall 54.4→64.9 排第一，在 GLM-4.7 上 51.8→57.5 在所有有管理方法里垫底，输给最朴素的 Summary(Length) 60.4（arXiv 2606.29718）。论文原句："the best method is model-dependent: for backbone models with strong agentic ability, context isolation using sub-agent calls can outperform other methods; whereas for models with weaker agentic ability, combining context compaction and context trimming achieves the best balance."

厂商推的全是第二类。Anthropic 内部研究评测 +90.2%（Opus 4 + Sonnet 4，token 15×），OpenAI 自己写 "subagent workflows consume more tokens than comparable single-agent runs"，Anthropic 三 agent harness 贵 20×（单 agent 20 分钟 $9 对三 agent 6 小时 $200）。两家都不主张默认多 agent。

**Cognition 的 2026 更新**。2025-06 的 "Don't Build Multi-Agents" 在 2026-04-22 被作者更新：读放开、写不放开，"writes stay single-threaded and the additional agents contribute intelligence rather than actions"。更反直觉的一条：coding agent 与 review agent 必须不共享上下文，机制引 Chroma Context Rot，Devin Review 在 Devin 自己写的 PR 上平均抓 2 个 bug、约 58% 严重级。这给 2025 年的第一原则"Share context"加了作用域：协作做同一件事要共享，独立验证同一件事要隔离。Cursor（数百并行写 agent 一周写出超 100 万行浏览器）、Cognition（swarm 是 distraction）、Factory（单 agent 的问题不是并行度而是它自己判定做完了）三组一手数据不互斥，Cognition 那句"they all share a property most real software doesn't: a simple, verifiable success criterion"同时适用于另外两家的实验场景。

<div class="callout"><b>隔离与缓存硬冲突，厂商文档集体回避。</b>隔离会开新 session、打断前缀连续性、压低 KV cache 命中率。一篇有完整账单的中文社区实测靠不用 subagent 与 MCP 才拿到 98.07% 命中率，单日 8,900 万 token 花 4.39 元（博主自述，未独立复现）。DeerFlow 的 context_snapshot 对照给了唯一的定量答案：共享快照比隔离 token −15.5%、耗时 −40.3%，但自包含任务隔离反而 +47.9%，结论是任务相关。社区反例：r/ClaudeCode 759 赞帖"Subagents are straight up awful… believing the reports completely uncritically"；r/ClaudeAI 1,765 赞帖指出 subagent 报告成为注入面。</div>

## 9 · 缓存与定价

### 9.1 KV-cache 命中率是成本第一变量

Manus 的"KV-cache 命中率是唯一最重要指标"（cached $0.30/M 对 uncached $3，10 倍价差；输入输出比 100:1）在 2026 年被多方强化：Qwen 官方 90% prefix-cache 命中给 8.6× prefill 吞吐；Claude Fable 5.1 / Mythos 5.1 的 cache read 降到 0.025×，是其他模型 0.1× 的四分之一；Cursor 直言输入 token 已是成本大头；真实账单里多轮对话 Cache Read 占比约 97%。Anthropic C 编译器项目：20 亿 input 对 1.4 亿 output，约 14:1，$20,000。

| 项 | Anthropic | OpenAI（GPT-5.6+） | OpenAI（≤5.5） | Google Gemini |
| - | - | - | - | - |
| 显式断点 | 最多 4 个，新增自动断点占 1 槽 | 最多 4 次 write/请求，逐项对齐 Anthropic | 不支持，隐式固定间隔 | 显式 cache 对象；Interactions API 只支持隐式 |
| cache write | 5m 1.25× · 1h 2× | 1.25× | 无额外费用 | 按存储计费 |
| cache read | 0.1×（Fable/Mythos 5.1 为 0.025×） | 0.1× | 按模型 | 3.1 Pro ≤200K $0.20 · >200K $0.40 |
| TTL | 5 分钟默认，1 小时可选 | 30m | 5–10 分钟或 24h | 可设 |
| 最小可缓存长度 | 512（Fable/Mythos/Opus 5）、1,024（Sonnet 5/4.6/4.5、Opus 4.8）、2,048（Opus 4.7）、4,096（Opus 4.6/4.5、Haiku 4.5） | — | — | ADK ContextCache：Gemini 2.5 需 2,048 / Gemini 3 需 4,096 前缀 |

### 9.2 中国市场：命中价 / 输入价

| 厂商 · 模型 | 输入 | 缓存命中 | 命中/输入 | 单位 |
| - | - | - | - | - |
| DeepSeek deepseek-flash（V4.1-Flash） | 0.15（off-peak） | 0.003 | 2.0% | USD/1M |
| DeepSeek deepseek-v4-pro（继续提供服务，计费不变） | 0.66（off-peak） | 0.022 | 3.3% | USD/1M |
| 腾讯 TokenHub Hy4 preview | 6 | 0.3 | 5.0% | 元/1M |
| Moonshot kimi-k3 | 20 | 2 | 10% | 元/1M |
| 阿里百炼显式缓存 | 100% | 10%（创建 125%） | 10% | 比例 |
| MiniMax M2 系 | 0.3 | 0.03（write 0.375） | 10% | USD/1M |
| 阿里百炼隐式缓存 / 火山 doubao-seed-2.x | — | — | 20% | 比例 |
| 智谱 GLM-5.3 / 腾讯 Hy3 / 百度 ERNIE-4.5-Turbo | — | — | 25% | 元/1M |
| 百度 ERNIE-5.0 / 5.1 | 4–6 | 无此行 | 不提供 | 元/1M |

### 9.3 长上下文定价：三家三样

- **Anthropic**：4.6 及以后取消溢价，1M 默认标准价。但纲领文同时说 "context windows of all sizes will be subject to context pollution"，价格信号与工程建议方向相反。Amp 本人先追 432K→1M 后弃，改为压缩 + handoff + 子 agent 读线程；bcherny 说 "Context rot isn't a thing with 4.8"（个人观点，非基准声明）；同一批人另有"1M 窗口 probably a mistake"的引用。
- **OpenAI**：GPT-6 Astra 1,050,000 窗口，超过 272K 后全请求 2× 输入 1.5× 输出。
- **Google**：Gemini 3.1 Pro Preview 窗口 1,048,576（不是 2M），超过 200K 输入 $2→$4、输出 $12→$18、缓存命中 $0.20→$0.40；2027-01-01 起某 Flash 档促销到期，输入、输出、缓存命中、缓存存储四项同步翻倍，缓存对输入的折扣比不变，对缓存策略零信号。Gemini CLI 的 token caching 对 OAuth 用户不可用，只有 API key / Vertex 有。

"压缩派 vs 长上下文派"不是零和：DeepSeek-V4-Pro 在 1M 设置下只需 V3.2 的 27% FLOPs 与 10% KV cache，单位 token 越便宜，"直塞 + 少管"的经济区间越大，而 context rot 限制它的质量上限。Shopify 的反方："prefix caching doesn't eliminate the decode cost. Every time the model generates a token, that token attends over every key in the sequence, cached or not." 所以他们同时上 gisting 与 prefix caching。

## 10 · 写入层：项目文件与 Skills

**做减法**。Claude Code 团队为 Claude 5 代模型删掉 system prompt 80% 以上，coding evals 无可见损失；Boris Cherny 建议"every 6 months delete your CLAUDE.md"，Claude Code 提供 `prompt-audit` 审计"为旧模型写的模式"。steipete 对 OpenAI Astra 的观察相同："needs fewer text in AGENTS md and skills to do the same"，他把设置里的文字"mostly just deleted"。Anthropic 2026-07-24 那篇"Claude 5 代模型的 context engineering 新规则"逐条 Then/Now 否定了"塞满规则"与"给示例教工具"。侵蚀目前只发生在 system prompt 与 AGENTS.md 的文本量层面，harness 的机制（compaction、sub-agent、tool 设计）没有被模型自己接管的证据。trq212 反驳"unhobble = 删光一切"：Claude Code 的 harness 实际比去年更复杂。

**指令有用，概览无用**。《Evaluating AGENTS.md》（arXiv 2602.11988）在 SWE-bench 与真实仓库两组设定上发现：给 context 文件不普遍提高任务成功率，推理成本平均 +20% 以上，LLM 生成与开发者手写都如此；agent 能很好地遵循文件里的指令，但"仓库概览"这种厂商推荐的写法没有帮助。结论是 context 文件适合写非标准编码约定，任何为提升性能而加的内容都应先做评测。这与 Meta "指南针不是百科全书"和 Boris Cherny 删 80% 同向。

**常驻的要瘦，一次性的可以胖**。Meta 用 59 个 context 文件合计占窗口不到 0.1%（"compass, not encyclopedia"，25–35 行/文件，"Context that decays is worse than no context at all"），工具调用与 token −40%；Airbnb 的一次性批处理迁移则给 40K–100K token、50 个文件，并说"the main success driver was choosing the right related files"。两者不冲突：常驻上下文每次会话都读，一次性任务每个文件读一次。这个区分是本报告的推论 \[推断]。

**硬约束**。Codex AGENTS.md 硬上限 32 KiB，超了不加载后续文件；skill catalog 预算窗口 2%、显式值封顶 10,000 token。Claude Code 无固定字节上限，改为"CLAUDE.md is too long"警告阈值随窗口缩放。Anthropic Skills：Level 1 metadata 约 100 token/skill 常驻，SKILL.md body 建议 <5K token、<500 行，compaction 后重注入每个 ≤5,000 合计 ≤25,000，截断保留文件开头，所以重要指令要写在顶部。Claude Code 把内建 claude-api skill 从 200K+ 压到 25K 靠的是 reference 文档按需加载。

**规范落地**。Agent Skills 是 2025–2026 唯一跨厂商真正落地的上下文规范：agentskills.io 列 46 家客户端（OpenAI ChatGPT 与 Codex、Gemini CLI、GitHub Copilot、VS Code、Cursor、Kiro、Databricks、Snowflake、Mistral、JetBrains Junie、goose、Letta、Spring AI），anthropics/skills 建仓一年 176,204 stars。AGENTS.md 自称 6 万+ 项目使用，已从 openai/ 迁到中立的 agentsmd/ 组织，OpenAI 把它捐给 Linux Foundation 下的 Agentic AI Foundation。Copilot 官方把 AGENTS.md 列第一，Gemini CLI 的 context.fileName 可直配 AGENTS.md。Shopify CEO 公开表示正在考虑禁用 Claude Code 直到它读 AGENTS.md 与 .agents/skills，Claude Code 团队回应"在做，但模型族不可互换、system prompt 对性能影响大"，短期变通是 CLAUDE.md 里 @AGENTS.md；Shopify 已用自动化绕过，并未禁用。这是本轮唯一一条有具名大厂客户公开施压的判定信号。

**Cursor rules 的三档加载**（alwaysApply / glob 自动挂载 / 仅 description 让模型自决要不要加载）就是 Agent Skills 的渐进披露长在 rules 上。Gemini CLI 是唯一做项目文件 JIT 加载的：GEMINI.md 不开场全读，工具碰到哪个目录才扫那个目录及祖先。

**规则改成 hook**。HN 高赞："an instruction like 'You must use tool ABC before calling tool XYZ' is best implemented as a pretooluse hook"；planning-with-files 的全部机制是文件 + hook；Ronacher 实测 strict tool calling 开启后 20% 续接失败率归零。Notion 是唯一双向测量记忆的：149 组配对场景，无记忆通过 82、有记忆通过 102，lift 27 / harm 7，McNemar p=0.0008，只看无记忆从未成功的任务时记忆挽回 45.76%；试点 vault 约 13% 毫无价值，"can also harm if it's vague, redundant, stale"。Lore 已开源（MIT）。

## 11 · Harness 与训练下沉

### 11.1 reset、compaction 与 context anxiety

> "Some models also exhibit 'context anxiety,' in which they begin wrapping up work prematurely as they approach what they believe is their context limit. … While compaction preserves continuity, it doesn't give the agent a clean slate, which means context anxiety can still persist."\
> — Anthropic, Harness design for long-running application development, 2026-03-24

Sonnet 4.5 的 context anxiety 强到 compaction 不够用，context reset 成为 harness 必需；Opus 4.5 上该行为消失、reset 被删；Opus 4.6 长上下文检索改善后 sprint 拆分也被删。作者结论：每个 harness 组件都编码了一条"模型做不到什么"的假设，这些假设会随模型变强而过期。"context anxiety"这个词不在 Sonnet 4.5 系统卡里（PDF 全文零命中），系统卡只记录了评测 harness "200k 窗口、用到 180k 即自动摘要并 reset，最多 10 次"；该词首见于这篇 2026-03 文章。学术侧给了同一现象的量化命名：premature termination（arXiv 2606.29718），模型远未用尽窗口就放弃或给不确定错答，该率与上下文长度正相关。用户侧的反向体验：习惯 1M 后 256K 反而带来 context anxiety，约 170K 以上就头疼。

成本表（同一篇文章）：单 agent 20 分钟 $9；三 agent harness 6 小时 $200；V2 harness 3 小时 50 分 $124.70。generator/evaluator 分离比同一 agent 自评可控，但 Opus 4.6 上 evaluator 的边际价值已下降，"worth the cost when the task sits beyond what the current model does reliably solo"。

### 11.2 模型侧接管：预算、训练、swarm

- **context awareness 从注入标签变成 task budgets**。Sonnet 5 / 4.6 / 4.5 与 Haiku 4.5 仍收到 `<budget:token_budget>` 与每次工具调用后的 `<system_warning>`，Opus 4.7+ / Fable / Mythos 不再收到，改用 `output_config.task_budget`，倒计时只对模型可见。文档警告：客户端重发全量历史时若同时递减 remaining，模型会看到被低估的预算而过早收尾。
- **上下文管理写进 RL 奖励**。CompactionRL 明写已部署进开源 GLM-5.2（750B-A40B）的 RL pipeline，GLM-4.5-Air 上 SWE-bench Verified 59.8→66.8；FoldGRPO 让 Context-Folding 的 active context 小 10×，BrowseComp-Plus 0.478→0.620；SelfCompact 让模型自决何时压，成本 −30\~70%；Kimi K2.5 把 100 子 agent / 1,500 工具调用的 swarm 训成模型能力，耗时 −80%。
- **scaffold 无关性成为模型指标**。DeepSeek V4.1 做六家 scaffold 交叉评测，MiniMax 做五类扰动。反过来 LOCA-bench 显示现成 Claude Agent scaffold 在 128K 压力点低于裸模型，同一技巧在不同模型上正负相反。
- **thinking 一律保留**。Anthropic Opus 4.5+/Sonnet 4.6+/Fable/Mythos 默认全保留 thinking，更早的 Opus/Sonnet 与全部 Haiku 只留最后一轮；Kimi Preserved Thinking 强制、MiniMax "Do not remove \<think>"、DeepSeek V4 跨 user 边界保留。

### 11.3 "harness 会消失"目前只是预测

thorstenball 预测 2026 年底杠杆转移到并行与 IO，原话是"infra around the Artist Formerly Known As Harness"，指改名或被上层吞掉，不是机制消失。Stanford 课程扔掉 85% 旧材料改讲 advanced context engineering 与 agent skills；OpenAI Agents API 公开 beta 的定位是开发者"without implementing their own compaction logic"。mitsuhiko 公开反对服务端 compaction，理由是破坏 session 可移植性；社区留用框架的理由已从"省时间"变成"主权与成本"（"If the provider owns the agent loop, it owns your checkpoints and traces"）。产业方向与个体从业者意见相反，阻力真实存在。

## 12 · 框架与 SDK 判定

本节在 2026-09-19 单独重做了一轮：commit、下载量、首发与最新版本全部当日实测，并补上原版缺失的两样东西——**时间线**与**版本级渗透率**。原版把 LangChain 体系压成矩阵里的一行，读起来像"2026 年 9 月的新主流"；实际它是这份报告里资历最老的对象之一。

### 12.1 决策矩阵

| 框架 / SDK | 判定 | 包首发 | 最新版本 · 日期 | 90 天 commit | PyPI 月下载（2026-08） | 上下文能力 |
| - | - | - | - | - | - | - |
| AutoGen（autogen-agentchat） | <span class="pill" data-tone="red">已过时</span> | 2024-08-16 | 0.7.5 · 2025-09-30 | 0 | 95 万 | Maintenance Mode；继任者 MAF 13,600 stars 为其 22% |
| Semantic Kernel | <span class="pill" data-tone="amber">正在被替代</span> | 2023-03-17 | 1.44.1 · 2026-08-06 | 61 | 约 100 万 | README "SK is now MAF"；支持承诺底线约 2027-04 |
| LlamaIndex（作为 agent 框架） | <span class="pill" data-tone="amber">正在被替代</span> | 2023-02-16 | 0.14.24 · 2026-08-19 | — | 未取到 | README 主重心转向 LlamaParse / document infrastructure |
| smolagents | <span class="pill" data-tone="amber">正在被替代</span> | 2024-12-27 | 1.26.0 · 2026-05-29 | 6 | 46 万 | 维护者自述 low-maintenance mode |
| Inngest AgentKit | <span class="pill" data-tone="amber">正在被替代</span> | 2024-11-22 | 0.13.2 · 2025-11-13 | 0 | npm | 停更 10 个月，无弃用声明、未归档 |
| LangGraph（runtime 层） | <span class="pill" data-tone="green">当前主流</span>（稳定维护） | 2024-01-08 | 1.2.11 · 2026-08-11 | 121 | 6,580 万 | durable execution、checkpoint、HITL、DeltaChannel 增量 checkpoint；v1 自述 "stability-focused" |
| LangChain（framework 层） | <span class="pill" data-tone="green">当前主流</span> | 2022-10-25 | 1.4.2 · 2026-09-18 | 502 | 2.45 亿（pypistats）/ 2.43 亿（ClickHouse），其中 1.x 仅 35.4% | 中间件：Summarization、ContextEditing、LLMToolSelector、ProviderToolSearch、Filesystem、Subagent |
| deepagents（harness 层） | <span class="pill" data-tone="blue">新苗头</span>（同栈增长最快） | 2025-07-29 | 0.7.15 · 2026-09-16 | 1,545 | 564 万 | offload 20K + 85% 摘要 + 原文落盘 + prompt caching + subagent 全部默认开 |
| Claude Agent SDK | <span class="pill" data-tone="green">当前主流</span> | 2025-09-28 | 0.2.157 · 2026-09-18 | 205 | 3,162 万 | subagent 只回最终消息；compaction 由 Claude Code 内核承担；`context_management` 在仓库里命中数为 0 |
| OpenAI Agents SDK | <span class="pill" data-tone="green">当前主流</span> | 2025-03-04 | 0.22.3 · 2026-09-17 | 669 | 3,580 万 | sessions、input_filter、nest_handoff_history（beta） |
| Pydantic AI | <span class="pill" data-tone="green">当前主流</span> | 2024-05-20 | 2.46.0 · 2026-09-19（v2.0 于 2026-06-23） | 894 | 1,179 万 | history processors；文档自陈摘要后原件即丢 |
| Mastra / Vercel AI SDK | <span class="pill" data-tone="green">当前主流</span> | 2024-10-02 / 未确认 | @mastra/core 1.67.0 · 2026-09-15；ai 7.0.107 · 2026-09-18 | 3,497 / — | npm 未测 | Vercel 自家 v0："We were doing the model's thinking for it" |
| Google ADK | <span class="pill" data-tone="green">当前主流</span> | 2025-03-17 | 2.9.2 · 2026-09-18 | 1,298 | 2,035 万 | compaction 模块 + ContextCacheConfig + rewind；offload 自建 |
| Microsoft Agent Framework | <span class="pill" data-tone="green">当前主流</span>（厂商侧） | 2025-10-01 | 1.19.0 · 2026-09-18 | 860 | 67 万 | ADR-0019 独立 CompactionStrategy；.NET IChatReducer |
| CrewAI | <span class="pill" data-tone="green">当前主流</span>（上下文能力弱） | 2023-11-14 | 1.15.22 · 2026-09-16 | 340 | 2,851 万 | 仅 respect_context_window 被动兜底 |
| Haystack | <span class="pill" data-tone="green">当前主流</span> | 2023-11-24 | 3.1.1 · 2026-09-03（v3.0 于 2026-07-20） | 733 | — | hooks/compaction/ 三种可插拔 Compactor |
| AgentScope | <span class="pill" data-tone="green">当前主流</span>（国内） | 2024-02-26 | 2.0.8 · 2026-09-08（v2.0 于 2026-05-25） | — | 57 万 | ContextConfig、Offloader 卸载协议、HintBlock 运行时注入 |
| Letta（letta-code） | <span class="pill" data-tone="blue">新苗头</span> | 2025-10-24（npm） | 0.32.13 · 2026-09-17 | 911 | — | core memory blocks、Context Constitution、MemFS |

commit 为 `gh api` 取 2026-06-21 起至 2026-09-19 的提交数；首发与最新版本取 PyPI / npm 元数据；下载量取 pypistats 2026-08 整月（without_mirrors），含 CI 噪声，只看量级与走势。AutoGen、LlamaIndex 因 pypistats 限流未取到月度值。Letta 的 PyPI 包名 `letta` 现由 letta-code 发布（Source 指向 letta-ai/letta-code）；老主仓 letta-ai/letta 最后一次 release 是 0.16.8（2026-05-14），90 天 10 commit——"退居历史源码位"这条复核后成立且更硬。

### 12.2 时间锚点：LangGraph 不是 2026 年的新东西

把三层的出生年月摊开，原版矩阵里"当前主流"这个词的歧义就没了：

<div class="rows"><div class="row"><div>LG</div><div><b>LangGraph</b>：仓库 2023-08-09 建，首个 PyPI 版本 <code>0.0.8</code> 在 <b>2024-01-08</b>，1.0 GA <b>2025-10-17</b>。到今天已经两年八个月、276 个发行版。<br><small>官方 v1 发布说明自述："LangGraph v1 is a stability-focused release for the agent runtime. It keeps the core graph APIs and execution model unchanged."</small></div></div><div class="row"><div>LC</div><div><b>LangChain</b>：首个 PyPI 版本 <code>0.0.1</code> 在 <b>2022-10-25</b>，四年，519 个发行版；1.0 与 LangGraph 同日 GA（2025-10-17）。</div></div><div class="row"><div>DA</div><div><b>Deep Agents</b>：仓库 2025-07-27 建，首发 <b>2025-07-29</b>，一年零两个月，至今仍是 0.x（最新 0.7.15）。三层里唯一真正年轻的一层。</div></div></div>

所以"LangChain 体系是 2026-09 的当前主流"这句判定的正确读法是：**四年前和两年前出现的东西，今天仍然是默认选择**。它既不是新物，也不是遗产——把它和 deepagents 放进同一行、只标一个"当前主流"，是原版最容易误导人的地方。

### 12.3 三层是依赖关系，不是并列关系

官方 products 页把 runtime / framework / harness 三档平列，容易被读成三个可选项。包元数据给的是另一幅图：

```
langchain 1.4.2   requires  langgraph>=1.2.11,<1.3.0 · langchain-core>=1.6.3
deepagents 0.7.15 requires  langchain>=1.4.1 · langchain-core>=1.6.3 · langchain-anthropic>=1.7.2
```

- **向下是硬依赖**。装 `deepagents` 会把三层全部装上；用 `create_agent` 就已经在跑 LangGraph。官方原话也是这个意思："While LangChain is built on top of LangGraph, you don't need to know LangGraph to use LangChain."
- **向上在倒灌**。LangChain 文档里两个和上下文最相关的中间件——`FilesystemMiddleware` 与 `SubAgentMiddleware`——示例里写的是 `from deepagents.middleware...`。harness 层做出来的上下文能力正在反向进入框架层文档。
- **栈内已经淘汰了一件东西**。LangGraph 的 `create_react_agent` prebuilt 已弃用，官方指向 LangChain 的 `create_agent`，理由是"middleware 带来的定制空间"。这是这套栈内部最明确的一条"已过时"，原版没写。

选型含义：问"用 LangGraph 还是 LangChain"是伪问题，真问题是**你从哪一层进入**——直接写图（runtime）、用 `create_agent` 加中间件（framework）、还是开箱吃 deepagents 的默认上下文策略（harness）。

### 12.4 三层的节奏差一个数量级，但"慢"不等于"停"

| 仓库 | 90 天 commit | 其中 feat | 其中 fix | 其中 chore | 最近一次 minor |
| - | - | - | - | - | - |
| langchain-ai/langgraph | 121 | 9 | 13 | 83 | 1.2.0 · 2026-05-12 |
| langchain-ai/langchain | 502 | 38 | 132 | 231 | 1.4.0 · 2026-09-03 |
| langchain-ai/deepagents | 1,545 | 319 | 529 | 306 | 0.7.0 · 2026-07-24 |

LangGraph 近 90 天的提交里 69% 是 chore（绝大多数是依赖升级机器人），功能提交 9 个，四个月没发过 minor，最新版本 1.2.11 停在 2026-08-11。同期 LangChain 发到 1.4.2（2026-09-18），deepagents 发到 0.7.15（2026-09-16）。

<div class="callout"><b>怎么定这个档。</b>把 LangGraph 判成"停更"是错的：仓库 2026-09-18 仍有推送，fix 与 release 在持续，1.2.x 补丁跟着 langchain 的依赖区间走。正确表述是<b>runtime 层进入稳定维护期</b>——这恰恰和它 v1 自称的 "stability-focused"、"execution model unchanged" 一致。运行时该稳，harness 该快，这个分工本身不是衰退信号。要盯的是另一件事：<b>如果 runtime 层连续两个季度没有功能版本，而上层在快速加上下文能力，能力就会全部沉淀在上层</b>，"换掉 LangGraph 换成 Temporal/Inngest"的成本会越来越低——官方自己就把这三家平列。</div>

### 12.5 "月下载 2.4 亿"里有多少是 v1

这是原版最该有而没有的一刀。PyPI 总量不区分版本，而 LangChain 的 v0 与 v1 在本报告里是两个相反的判定（前者"已过时"，后者"当前主流"）。用 ClickHouse 的 PyPI 公共数据集按版本拆（2026-08 总量 2.434 亿，与 pypistats 的 2.446 亿对得上，差异是镜像口径）：

| 包 | 0.x（2026-08） | 1.x（2026-08） | 1.x 占比 |
| - | - | - | - |
| `langchain` | 1.571 亿 | 8,628 万 | 35.4% |
| `langgraph` | 833 万 | 5,730 万 | 87.3% |
| `langchain-core` | 9,481 万 | 7,443 万 | 44.0% |

`langchain` 1.x 月度占比走势：2026-01 **23.7%** → 03 19.9% → 05 27.1% → 07 33.5% → 08 **35.4%**。

- **v1 GA 已满 11 个月，仍有近三分之二的 `langchain` 下载落在 0.x**，也就是本报告判为"已过时"的 chains / LCEL 那一代。把"2.4 亿"当作"v1 是主流"的证据是错的；能当证据的是 8,628 万，而且它在涨。
- **LangGraph 内部的 v1 迁移基本完成**（87.3%），因为 `langchain` 1.x 硬依赖 `langgraph` 1.2.x，v1 用户被自动带过去。
- 推论 \[推断]：社区讨论里"LangChain 太重"的那个 LangChain，多数说的是 0.x；而工程决策要评的是 v1 + 中间件。两边在讨论不同的东西，这也解释了 §12.8 里"迁离叙事退化为个体轶事"和"仍是当前主流"为什么能同时成立。

口径：ClickHouse `pypi.pypi_downloads_per_day_by_version` 公共表，按 `splitByChar('.', version)[1]` 聚合 2026-08-01–08-31；含 CI 与镜像噪声，只看结构比例，不做绝对值结论。

### 12.6 这一层实际给了什么上下文能力

原版只写了四个中间件名。完整清单（2026-09-19 从官方文档实读）：

#### deepagents：`create_deep_agent` 开箱默认

- **offload**。tool 调用的**入参**或**结果**超过 **20,000 token** 即落盘，结果换成文件路径加前 10 行预览；会话跨过窗口 85% 时，把旧 write/edit 的完整文件内容参数替换成磁盘指针。
- **summarization**。触发点是 model profile 里 `max_input_tokens` 的 **85%**，保留最近 **10%** token；拿不到 profile 时回落"170,000 触发 / 保留 6 条消息"；任一次模型调用抛 `ContextOverflowError` 就立即转摘要并重试。
- **别丢原件**。摘要的同时把原始对话渲染成文本写入文件系统作为 canonical record——和 §5 里 Scroll / DeerFlow / Amp 那条最硬的共识同构，是框架层里唯一把它做成默认的。
- **v0.7.0（2026-07-24）把 `TodoListMiddleware` 从默认里摘掉**（破坏性变更），默认 agent 一轮输入 token 从 5,395 降到 1,895（−65%），工具描述 token 从 4,005 降到 2,302（−43%），官方称在自家评测集上无质量回退。这是 §3a"agent 自维护 todo 作为规划载体已过时"之外的第三个独立数据点（前两个是 Peak Ji 与 Amp）。
- **v0.6.0（2026-05-12）加 `CodeInterpreterMiddleware`**（QuickJS 沙箱里做 code execution 与 programmatic tool calling，experimental）与 `DeltaChannel`（checkpoint 只写增量，长线程不再每步全量序列化）。前者正是 §3d 里判为"最被看好"的那条路。

#### langchain：与上下文直接相关的内置中间件

| 中间件 | 作用 | 默认值 / 限定 |
| - | - | - |
| `SummarizationMiddleware` | 接近上限时摘要旧消息 | trigger / keep 支持 `fraction`，靠 model profile 折算（需 langchain≥1.1）；明说不压缩图像音视频，多模态要自己落盘 |
| `ContextEditingMiddleware` + `ClearToolUsesEdit` | 清旧 tool 结果 | trigger **100,000**、keep **3**、占位符 `[cleared]`、可选连入参一起清——与 Anthropic 服务端 `clear_tool_uses` 的默认值逐项相同 |
| `LLMToolSelectorMiddleware` | 小模型先从工具池里挑 ≤N 个再交给主模型 | 官方适用线："10+ 工具且多数与当轮无关" |
| `ProviderToolSearchMiddleware` | 把工具交给厂商服务端 tool search 延迟加载 | 只支持 Anthropic（Claude Sonnet 4+/Opus 4+/Haiku 4.5+）与 OpenAI（gpt-5.5+），其他 provider 抛 ValueError |
| `FilesystemMiddleware` / `FilesystemFileSearchMiddleware` | ls / read / write / edit 与 glob+grep | 来自 deepagents；file search 可走 ripgrep |
| `SubAgentMiddleware` | 以 `task` 工具形式派子 agent 隔离上下文 | 来自 deepagents |
| `TodoListMiddleware` | write_todos 规划 | 仍在目录里，但已不是 deepagents 默认 |

#### 厂商服务端能力的透传情况

`langchain-anthropic` 把 Anthropic 的三件套直接透传：`context_management`（`clear_tool_uses` 与自动 compaction，文档写明 Opus 4.6 及以后支持，且 compaction block 必须回传进后续 messages）、tool search（`defer_loading`）、programmatic tool calling（需 `langchain-anthropic>=1.3.0`）。对照组：`anthropics/claude-agent-sdk-python` 全仓搜索 `context_management` 命中数为 **0**——服务端开关至今没对自家 SDK 开放。这是本轮复核里一个反直觉的结果：**在"接住服务端 compaction"这件事上，第三方框架比模型厂商自己的 SDK 更靠前**。

### 12.7 落后没有：按本报告的十条主线逐条对

| §1 的主线 | LangChain 体系的状态 | 证据 |
| - | - | - |
| 服务端 compaction 收编 | 已接 | ChatAnthropic 透传 `context_management`；OpenAI 侧靠 Responses 集成 |
| 压缩分三种机制 | 三种齐 | prune（ClearToolUsesEdit）、摘要（Summarization）、外置（Filesystem/offload） |
| 别丢原件（可恢复外置） | 默认 | deepagents 摘要时把原文落盘作 canonical record |
| programmatic tool calling | 已有 | CodeInterpreterMiddleware（QuickJS，experimental）+ Anthropic PTC 透传 |
| 工具定义延迟加载 | 两条路 | ProviderToolSearch（服务端）/ LLMToolSelector（客户端小模型选） |
| sub-agent 隔离 | 已有 | SubAgentMiddleware；async 子 agent 需 LangSmith Deployment |
| 摘要 schema 化 | 部分 | in-context summary 固定三段（session intent / artifacts / next steps），但不是 goose 那种九字段强 schema，也没有压缩后自校验 |
| 阈值从百分比迁向绝对 token + 缓冲 | 反向 | 主路径是 model profile 的 85% 百分比，绝对值（170K/6 条）只在拿不到 profile 时回落——与 §4.2 的行业迁移方向相反 |
| todo.md 作为规划载体退场 | 已跟进 | 0.7.0 把 TodoListMiddleware 改成 opt-in |
| 上下文管理下沉进 RL 训练 | 不适用 | 框架层无从参与，这条只属于模型厂 |

**判定：把"LangChain 落后"当成 2026-09 的技术判断，证据不支持**。机制主线上它一条不缺，两项（ClearToolUsesEdit 的默认值、服务端 compaction 的接入）还跑在模型厂自家 SDK 前面。真正能成立的三条弱点是：**①** 存量在 0.x（近三分之二下载），迁移成本与社区印象都停留在旧世代；**②** 压缩阈值仍是单一百分比口径，没跟上"绝对 token + 保留缓冲"的迁移；**③** runtime 层功能停在 5 月，上下文能力全部长在上面两层，长期看会削弱选它做 runtime 的理由。

### 12.8 LangChain 到底还能不能用

核验员把三个不同命题拆开，本报告采用这个表述（2026-09-19 复核后维持，新增第 5 条）：

- **LangChain 经典厚抽象（chains、LCEL**）：已过时。v1 把 LCEL 移进 langchain-classic，官方自己不再防守；langchain-community 已归档（archived=true，最后推送 2026-06-19）。
- **LangChain/LangGraph 作为 2026-09 起新 agent 的基础**：当前主流之一，仍合理，但官方三层里真正在长的是 deepagents（harness 层）。LangChain 自己把 Temporal、Inngest 与 LangGraph 平列为 runtime，把 Claude Agent SDK、Manus 与 Deep Agents 平列为 harness。
- **社区是否在迁离**：集体讨论峰值在 2024-06（Octomind，HN 480 分 297 评论；原文原话 "its high-level abstractions soon made our code more difficult to understand and frustrating to maintain"、"Perhaps you don't need a framework at all"，替代物是 LLM client + tools + 向量库 + 可观测平台而非另一个框架）与 2025（Reddit 177 赞、198 赞两帖）；2026 年 HN 全年零框架迁移讨论串（8 组迁移短语独立复扫），Reddit 最高迁离帖 41 赞，触发点是 langchain-community 归档而非"太重"。同期个体迁移轶事仍在 X 上持续，但互动量个位数。准确说法：迁离叙事从集体讨论退化为个体轶事。
- **留用理由已质变**：2026-08 一条 98 赞辩论里最高赞的四条理由全是主权类（成本、数据与基础设施控制、供应商可用性、定价可变），第二高赞是"how do you run an agentic setup on an air gapped or on premise setup"。没有人再说"框架让我写得快"。
- **栈内迁移成本是真的**\[本轮新增]：`create_react_agent` 已弃用、`langchain-mcp-adapters` 被 1.4.0 内建的 `langchain.mcp` 取代（`MultiServerMCPClient` → `MCPAdapter`）、deepagents 0.7 有三处破坏性变更（todos 默认关、backend 工厂移除、tool 输出格式变）。"还能不能用"与"升不升得动"是两个问题，后者每个季度都要付一次。
- **自己写仍是多数答案**："there's absolute 0 framework out there that's good enough for serious work"；理由不是框架差，是"这个领域还没有公认的正确架构，从高层框架起步等于继承了你没理解的决策"。同时，"每个 agent harness 核心都一样：LLM 跑在 loop 里调工具"这句话 LangChain 官方（sydneyrunkle）自己也承认，并把最小实现命名为 create_agent。

值得警惕的两份材料已剔除：2026-07-23 那篇"LangGraph vs 8 框架"横评数字不可用（发帖者 14 天新号、无代码、跨版面引流）；2026-04-16 咨询帖为软广。

## 13 · 厂商速览

<div class="cards"><div class="card"><h4>Anthropic</h4><p>服务端 compaction、context editing、memory tool、tool search、task budgets、Managed Agents session 事件日志、memory stores + dreaming。1M 标准价。Claude Code：先清 tool 输出再摘要，1M 模型约 967K 触发，MCP 描述超窗口 10% 自动 defer，compaction 后重注入预算明确。最重要的自我修正：Opus 4.5 删 reset、4.6 删 sprint 拆分。</p></div><div class="card"><h4>OpenAI</h4><p>Responses compaction（加密、带 reasoning）、tool_search（gpt-5.4+，不给数字）、GPT-5.6 起显式缓存断点与 write 费用、GPT-6 Astra >272K 溢价。Codex：三条压缩路径并存，90%/95% 两级水位，AGENTS.md 32 KiB 硬上限，skill catalog 2%。Astra 的 notes + new_context 是 reset 派的产品化尝试（experimental）。Assistants API 已关停；Agent Builder 11-30 关停。</p></div><div class="card"><h4>Google</h4><p>唯一维持长上下文溢价且缓存同涨的大厂。Gemini CLI：50% 触发、压缩后自校验、tool 输出落盘换指针、GEMINI.md JIT 加载、Auto Memory 实验。ADK 2.x 有 compaction 模块与 ContextCacheConfig。Interactions API 只支持隐式缓存。</p></div><div class="card"><h4>Microsoft / GitHub</h4><p>AutoGen 进 maintenance、SK 并入 MAF（1.0 GA 2026-04-02）；ADR-0019 把 compaction 做成独立策略对象并已落地（.NET 8 个策略类 + Python 实现），自陈中间件拿副本。Copilot @workspace 退场改 #codebase，且仍为每个 workspace 自动建语义索引；AGENTS.md 列首位。</p></div><div class="card"><h4>Cursor</h4><p>文档已不展示 embedding 索引（data-use 页 2026-09-03 删除 embedding 段），转 Instant Grep + Explore subagent；rules 三档加载；per-model 上下文窗口配置；数百并行写 agent 一周写出超 100 万行浏览器（有仓库佐证），2026-09-10 Projects 博文口径升到 "thousands of subagents"。持久知识是 Project 级同步文件，不是 memories 条目也不是索引。</p></div><div class="card"><h4>Cognition / Factory / Amp / Cline</h4><p>Cognition：读放开写不放开，reviewer 不共享上下文，SWE-grep 结构化返回。Factory：validator 先造验收标准（ProgramBench 36%→90%），AGENTS.md 创始支持者。Amp：2025-06 独立压缩模型，300K 前开新线程，read_thread 回读原文，2026-01 删 TODO。Cline：90% 触发、可插拔 compaction、tool result 2,000 字符。</p></div><div class="card"><h4>ByteDance</h4><p>DeerFlow 2.x：四档分级压缩、task_continuity FTS5 回查、DeferredToolFilter、context_snapshot 对照实验。Seed 的 Context-Folding/FoldGRPO 在研究侧但没有开源 harness 实现。trae-agent 与 coze-studio 作为参考实现已过时。火山 Ark：context_management.edits beta、Memory Store、旧 Context API 待下线。</p></div><div class="card"><h4>Alibaba</h4><p>Scroll（Context as an Environment）已是 QwenPaw 默认策略；AgentScope 2.x Offloader 与 HintBlock；百炼显式 10% / 隐式 20% 缓存并把工具字段顺序一致写进文档；Qwen3.8 model card 不再报 RULER/NIAH。Qwen-Agent、IterResearch 系停更。</p></div><div class="card"><h4>Moonshot / DeepSeek / MiniMax / 腾讯 / 智谱</h4><p>Kimi K3 工具追加尾部不破缓存、Preserved Thinking、kimi-code 85% 或剩余 &#x3C;50K；K2.5 swarm 训进模型；手动 cache 对象 API 已过时。DeepSeek 命中价 2–3.3%、V4-Pro 1M 只需 10% KV cache、V4.1 做 scaffold 无关性评测。MiniMax 7 个月内转稀疏注意力、M2.7 dynamic tool search。腾讯 CodeBuddy Defer/NoDefer、Hy4 命中价 5%、Youtu-Agent compaction 未实现。智谱 GLM-5.2 主张"真正可用的 1M"、CompactionRL 进 RL pipeline。百度 ERNIE-5 无缓存命中价。</p></div><div class="card"><h4>Manus</h4><p>六原则无官方续集（Peak Ji 最新长文仍是 2025-07-18）。2026 判定：KV-cache 优先、文件系统即上下文、recitation、Wide Research 被产品化并强化；"Mask, Don't Remove"的增半边被绕开、删改半边仍是共识；"Keep the Wrong Stuff In"作用域收窄；"Don't Get Few-Shotted"无人复核。API v2 只暴露 skills / project / task_references，不暴露任何压缩参数，全站不公布窗口数字。2025-12 并入 Meta，2026-09-01 恢复独立运营。</p></div><div class="card"><h4>企业工程博客</h4><p>Vercel：去 80% 工具 token −37%、成功率 80%→100%；文件系统换向量栈成本 −75%。Shopify：gisting 4:1、GPU −14%、"早期别上多 agent"。Meta：59 文件 &#x3C;0.1% 窗口、token −40%。Replit：主 agent 常到 80–100K 所以把测试拆出去。LinkedIn：sub-agent 建模成 tool。Netflix：结构化 prompt 最大化共享前缀。Sierra/Glean：主张平台层接管上下文。Notion：记忆 149 组配对 lift 27 / harm 7。Stripe：每周 1,300+ 个 PR 完全由无人值守 agent 产出，Toolshed 集中 400+ MCP 工具但每个 agent 只给"刻意小的子集"。Harvey：LAB 基准 all-pass 标准下前沿模型端到端完成不到 10%（Opus 4.7 7.1%，约 $50.90/任务）；Law Firm Knowledge 基准 266 个 matter、9,288 文件、108M token，"no keywords to grep for… too large to exhaustively search"，需要枚举大量原子事实的任务上 GPT-5.6-sol 与 Opus-4.8 都退到 0% all-pass，而核心信息总能找到、约一半判据能满足。Augment：harness 重建后 SWE-bench Pro 同通过率下每任务 $1.27 对 Claude Code $2.70。Uber（2026-08-27 软件工厂一文）：100+ 工具预加载占初始 prompt 50K–70K token 且每轮重发，改工具搜索 + CLI 投影后近零；1,000+ MCP server 走统一网关；1M 模型也在 400K 触发自动压缩、reasoning effort 默认 Medium；空闲超 5 分钟的会话把 cache TTL 改为 1 小时；code-mode 最小结果集也省 50% 以上、叠加超 90%，已部署 25+ code-mode skill；AI Context Graph 2,400 万节点供 agent 查询。</p></div></div>

## 14 · 分歧清单

每组给双方原话或数据，不裁决的写明为什么不能裁决。

1. **上下文该由谁管**。平台层接管：Glean "the burden of managing context falls on engineers, rather than being solved at the platform layer"，Sierra 同侧；交还模型：Vercel "We were doing the model's thinking for it… Every tool is a choice you're making for the model"；交给 agent 自管：Letta "agents learn by actively managing their own context"。三者互斥且都有生产数据。产业方向是托管（OpenAI Agents API、Anthropic Managed Agents），个体从业者（mitsuhiko）反对。
2. **长上下文平价 vs 仍要压缩**。Anthropic 取消溢价、bcherny "Context rot isn't a thing with 4.8"；同一批人另有"1M probably a mistake"、中途换模型是"full uncached re-read"；Amp 追过 1M 又弃；Manus "AI 的未来不在越来越大的上下文窗口"对智谱"真正可用的 1M"。判定：长窗口与压缩是互补关系。
3. **压缩产物明文 vs 加密**。Anthropic 可读可改；OpenAI 不可读但带 reasoning。取舍是可审计对推理连续性。
4. **reset vs compaction**。reset 给白板但要交接产物够完整，compaction 保连续但 anxiety 仍在；同一篇文章说这个取舍随模型换代过期；Codex 三条路并存不选边。
5. **grep vs 语义索引**。Claude Code、Manus、Cursor（文档口径）站 grep；Copilot 仍默认建语义索引。双方都有硬数据，卡点在模型 RL 先验而非检索质量；"没有单一检索家族占优"。
6. **隔离 vs 缓存**。厂商全推 sub-agent 隔离，没有一家文档讨论它对 KV 命中率的代价（这条"没有一家"是无界否定，标 \[未确认]）；DeerFlow 对照说任务相关。
7. **多 agent 行不行**。Cursor 数百并行写可行；Cognition 写必须单线程；Factory 问题在单 agent 自判完成；学术侧收益依赖底座强度且两类隔离方向相反。口径打架：Cognition 引 Cursor 浏览器为 200K LOC，Cursor 原文写 >1M lines。
8. **tool search 效果**。Anthropic 85% / 49%→74%；OpenAI 不给数字并建议先做直连基线。无一手数据可判定原因。
9. **工具过载归因**。skill shadowing（选错）对 prompt bloat（撑大）；Anthropic 拐点是选择口径，与前者一致；RAG-MCP 两者并列。
10. **prefix caching 够不够**。Netflix/MCP 规范：够；Shopify：不够，decode 仍对每个 key 做 attention，所以叠 gisting。
11. **记忆是不是净收益**。Notion 149 组配对 lift 27 / harm 7（p=0.0008）；Mem0 与 Zep 自贬旧基准；MemBench 复现 Mem0/Zep 贵 14–77× 召回低 30%。
12. **删 harness 还是加流程**。Boris Cherny 删 80%、Peak Ji "build less and understand more"、mini-swe-agent 无 compaction 仍活跃；Dex Horthy 加七步流程。前提不同：前者是 Opus 5 + 自家 harness，后者是客户的 brownfield 库。
13. **AGENTS.md 标准化 vs 按模型写 system prompt**。Shopify 施压、OpenAI 捐标准；Claude Code 团队："模型族不可互换、system prompt 对性能影响大"。
14. **Manus "Keep the Wrong Stuff In"**。保留失败的结论与 error text，丢弃中间尝试，是收窄不是反对。

## 15 · 选型路径

给正在造 agent 的人。这是本报告基于上述证据的推荐，不是任何一家的原话；条件变了结论会变。

1. **先开 prompt caching，再做别的**。稳定前缀、动态内容后置、工具只追加不删改。看真实账单里 cache read 占比，目标 90% 以上。Fable/Mythos 5.1 的 0.025× 读价改变了"该不该省输入 token"的算术。
2. **压缩先做可逆的**。旧 tool 输出换占位符或落盘留路径（阈值参考 opencode 40K 保护窗口、Gemini CLI 50K 落盘），再考虑 LLM 摘要。摘要用 schema 不用自由文本，保留失败的结论与 error text。直连 API 时优先服务端 compaction；要审计选 Anthropic，要保 reasoning 选 OpenAI。
3. **别丢原件**。摘要只当索引，原文进事件日志或 SQLite FTS5，给 agent 一个按需回读工具。跨会话历史只传地址。
4. **让代码消费工具输出**。programmatic tool calling 是唯一三模型全正且缩短轨迹的策略；MCP 多时走代码执行式发现。tool search 按 namespace 整体延迟，单函数 defer 只省 schema。
5. **阈值用绝对 token 加保留缓冲，别用单一百分比**。1M 模型按 70% 触发会浪费 300K；给摘要与输出留约 33K。
6. **sub-agent 只为隔离上下文，不为角色**。强底座才用委派型隔离；弱底座用 compaction + trimming。写保持单线程；reviewer 不共享 coder 的上下文。算一下隔离对缓存命中率的代价。
7. **项目文件当指南针，不当百科**。常驻文件合计 <0.1% 窗口的量级是有人做到的；Codex 有 32 KiB 硬上限。每半年重新审计一次为旧模型写的规则；能做成 hook 的规则别写成文字。
8. **每条 harness 技巧都要在你的模型上实测**。同一技巧在不同模型上正负相反；换代后先删再加。reasoning 模型上做 compaction 有实测伤害。
9. **框架：能自己写 loop 就自己写；要现成 harness 选 deepagents / Claude Agent SDK / OpenAI Agents SDK；要企业级主权（离线、可携带 checkpoint）时 LangGraph 与 Pydantic AI 仍是合理选择**。别再从 AutoGen、Semantic Kernel、LlamaIndex agent、Assistants API 起步。选 LangChain 体系时问题不是"用不用"而是"从哪一层进入、v0 还是 v1"：三层是硬依赖不是并列，v1 的中间件才是这份报告讨论的那个 LangChain（§12.3、§12.5）。
10. **评测别用 NIAH**。用 LOCA-bench 类的长程 agentic 任务，看 premature termination 率与无答案率的此消彼长，而不是只看准确率。

## 16 · 未确认与方法教训

### 16.1 未确认清单（本轮无法核到一手）

- Cursor 产品内部是否仍在跑 embedding 索引（文档口径已无、data-use 页删段，但无下线公告）；VS Code 文档只说 semantic index，说"微软仍在用 embedding"是推断。
- OpenAI tool search / PTC 不给数字的原因。
- Factory 的 context engineering 专题文不存在。
- "没有一家厂商文档讨论隔离对缓存的代价"是无界否定；中文社区 98.07% 命中率为博主自述。
- Manus "Don't Get Few-Shotted" 无人复核；Manus 2.0 是否发布（agent_profile 别名不能作证据）。
- Reddit 7 条关键帖第三轮经 grok 走 safereddit 复核数字一致，但仍是镜像而非官方；LlamaIndex、anthropic 包的 PyPI recent 仍被限流。
- Claude Code 自身 compaction 常量只有第三方逆向（200K 窗口约 147K / 167K / 177K 三档）。

### 16.2 方法教训

- 文档站先试 `/llms.txt`，再试 URL 加 `.md`：platform.claude.com、code.claude.com、developers.openai.com、learn.chatgpt.com、agentskills.io、Manus 等 Mintlify 站都直出原始 Markdown，比 WebFetch 快且无摘要损失。sierra.ai / glean.com / harvey.ai 须直连不能走 jina；netflixtechblog / uber.com 需 jina 加 x-engine: browser。
- jina 对 arxiv.org/html 会返回无关缓存内容；全文表格用 `curl -A "Mozilla/5.0" https://arxiv.org/html/<id>` 直取；abs 页走 jina 可靠；export.arxiv.org API 本机全程 429。
- grok 的 X 搜索本轮 189/189 真实，零编造；但 twitter-cli 的 `tweet <id>` 对约 29% 的 ID 返回同作者的另一条帖子，须用 `publish.twitter.com/oembed` 交叉；X Article 长文用 `twitter article <id> --markdown`。
- 本 session 的 WebSearch 配额耗尽后，grok（自带 web 搜索）7 路并行把剩余 7 项全部找到，且 URL 与数字经 curl 复核 7/7 一致；grok 的运行环境还能打开本机 429 的 Wayback。codex exec 需 `--enable web_search`、`--skip-git-repo-check`（非 git 目录）并把 stdin 关掉，5 项交叉核对与 grok 全部一致。
- 429 / 404 的回填靠 sitemap.xml 定位文章比搜索更稳：Shopify、Stripe、Notion、Harvey、Augment、Zep 六家的目标文全部从 sitemap 里 grep 出来；DoH 查 DNS 能区分"站点已死"与"沙箱黑洞"（Octomind 是前者）。
- 只读 pushed_at 会漏掉 archived：Roo Code、get-shit-done、langchain-community 都是归档而非"停滞"。
- 并行子代理共享 scratchpad 会静默覆盖同名脚本，脚本名要加渠道前缀；WebSearch 配额 200 次在取证中途耗尽，后续渠道只能靠 curl / gh api。
- \[2026-09-19 新增] 按版本拆 PyPI 下载量要用 ClickHouse 的公共表 `pypi.pypi_downloads_per_day_by_version`（`sql-clickhouse.clickhouse.com?user=demo`，POST 裸 SQL），pypistats 只给总量；两者总量对得上（2026-08 langchain 2.434 亿对 2.446 亿，差异是镜像口径）。判"框架 A 和 B 是并列还是依赖"最便宜的一手证据是包的 `requires_dist`，比读文档快一个量级。
- \[2026-09-19 新增] 活跃度不能只数 commit：`gh api commits?since=` 取回后只留每条 message 的首行、按 conventional commit 前缀分类，才能把依赖升级机器人和真实开发分开（LangGraph 121 条里 83 条是 chore）。文档站的 changelog 页（`/releases/changelog.md`）带 `<Update label="...">` 日期标签，是补时间线最省事的来源。
- 核验员发现的错误类型：编造引文 1 条（意思对、话是编的）、方向读反 1 条（Codex 用户上调阈值被写成下调）、把营销号自撰当官方原话 1 条、两篇符号相反的论文被当成复现 1 条、日期错 1 条、表号错 1 条。数字层面 100+ 项抽查零错误；02b 一轮另抓出 Gemini 2027 涨价误读、Factory 档位标签误读、引文拼接 1 条。判定档位被核验改动约 40 条，全部按核验结论呈现。

### 16.3 2026-09-19 复核轮（本次 eval 做了什么、改了什么）

起因是两条读者反馈：一是时间线读不出来（"LangGraph 像是刚出的"），二是 LangChain 那一层写得太上层。这一轮只做两件事：**把所有会过期的事实重开一手来源核一遍**，**给框架层补上时间与版本两个维度**。本轮不新增渠道、不新增子代理，全部用 curl / gh api / 包仓库元数据直取。

#### A. 重开一手来源、结论未变（12 组）

| 复核项 | 今天读到的原文 / 数值 | 与原版 |
| - | - | - |
| Anthropic 服务端 compaction | trigger 默认 `{"type":"input_tokens","value":150000}`、最小 50,000；"Server-side compaction is the recommended strategy"；支持 fable-5-1 / mythos-5-1 / fable-5 / mythos-5 / mythos-preview / opus-5 / 4.8 / 4.7 / 4.6 / sonnet-5 / 4.6 | 一致 |
| Anthropic context editing | 顶部 Note 仍是"多数场景用服务端 compaction，本页适用于需要细粒度控制的场景"；`clear_tool_uses` 默认 trigger 100,000 / keep 3 tool uses / placeholder 由 API 写入；thinking 保留 Opus 4.5+ 与 Sonnet 4.6+ 全保留、更早 Opus/Sonnet 与全部 Haiku 只留最后一轮 | 一致 |
| context awareness 分档 | Sonnet 5 / 4.6 / 4.5 与 Haiku 4.5 收到注入标签；"Claude Opus 4.7 and later Opus models, Claude Fable 5.1, Claude Mythos 5.1, Claude Fable 5, and Claude Mythos 5 don't receive these injected tags" | 一致 |
| Anthropic 长上下文定价 | "A 900k-token request is billed at the same per-token rate as a 9k-token request"，4.6 及以后含 1M 标准价 | 一致 |
| Tool Search Tool | 五个 MCP server 约 55k token；"reduces this by over 85 percent"；"degrades once you exceed 30–50 available tools" | 一致 |
| OpenAI 弃用表 | Assistants API 2026-08-26 已关停；Agent Builder 与可复用 prompt 对象 2026-11-30 关停（另：Evals 平台同日、Videos API 2026-09-24，与本报告无关） | 一致 |
| OpenAI compaction | `context_management` + `compact_threshold`；"It is opaque and not intended to be human-interpretable"；"carries forward key prior state and reasoning"；独立 `/responses/compact` 端点仍在 | 一致 |
| Gemini 3.1 Pro 长上下文 | 输入 $2.00→$4.00、输出 $12.00→$18.00、缓存命中 $0.20→$0.40（均以 200k 为界） | 一致 |
| MCP 2026-07-28 规范 | SEP-2567 移除协议级 session 与 `Mcp-Session-Id`；SEP-2577 弃用 Roots / Sampling / Logging，最短 12 个月弃用窗口 | 一致 |
| 15 篇 arXiv 编号 | 全部可解析，标题与本文用法一致（2508.21433 / 2602.07962 / 2608.21690 / 2606.29718 / 2607.05378 / 2606.23525 / 2605.24050 / 2602.11988 / 2606.10662 / 2606.30005 / 2511.02230 / 2608.14624 / 2606.19348 / 2609.08435 / 2502.05167） | 一致 |
| 停更/归档类判定 | autogen 90 天 0 commit（最后推送 2026-04-15）；langchain-community `archived=true`；Qwen-Agent 最后推送 2026-03-04；trae-agent 2026-02-05；smolagents 90 天 6 commit；AgentKit 末版 2025-11-13 | 一致 |
| 13 个框架 90 天 commit | 与 09-14 的差异全部落在窗口右移 5 天可解释的范围内（例：langchain 550→502、langgraph 128→121、deepagents 1,542→1,545） | 一致 |

#### B. 改写（原版不算错，但缺维度或会误导）

- **全报告缺时间维度** → 新增 §0.1 时间锚点表；"当前主流"档位的定义补一句"说的是今天仍是默认选择，不是今年才出现"。
- **"PyPI 月下载约 2.4 亿"被当成 LangChain 是主流的证据** → 按版本拆开：2026-08 只有 35.4% 落在 1.x（§12.5）。§1 结论 9 与 §3c 同步改写。
- **"三层共存"读起来像三个并列可选项** → 用包元数据改成硬依赖链（`deepagents→langchain→langgraph`），并补上栈内已弃用件 `create_react_agent`（§12.3）。
- **§12 原本只有一张矩阵加五条要点** → 扩成八小节：矩阵加了"包首发 / 最新版本"两列，新增时间锚点、依赖关系、三层节奏（按 feat/fix/chore 拆 commit）、v1 渗透率、上下文能力完整清单、按本报告十条主线逐条对照的"落后没有"判定。
- **§4.2 阈值表把框架层漏在表外** → 补 deepagents（85% + 20K offload + 170K/6 条回落 + ContextOverflowError 兜底）与 LangChain `ClearToolUsesEdit`（100,000 / keep 3）两行。

#### C. 订正

- **出处标错 1 处**：OpenAI "a weaker version… ad-hoc scaffolding" 原版挂在 compaction 文档下，实际出自 GPT-5.3-Codex 指南；今天的 compaction 指南全文无此句。已在 §3b 注明。
- **Letta 条目证据补强**：PyPI 的 `letta` 包 Source 现已指向 `letta-ai/letta-code`，老主仓 letta-ai/letta 最后一次 release 是 0.16.8（2026-05-14）、90 天 10 commit。原判定成立，证据比原版硬。

#### D. 本轮新增的未确认项

- LangGraph 连续四个月无 minor（1.2.0 之后只有补丁）的原因：官方无说明，"稳定维护"是从 commit 构成（69% chore、9 个 feat）推断的，不是官方口径。
- Vercel AI SDK 的包首发日期无法从 npm 判定（`ai` 这个包名 2014 年就存在，与现在的 SDK 不是同一项目），矩阵里标"未确认"。
- 下载量不能做跨包推断：同一窗口里 `langchain`（1.94 亿）高于它必然依赖的 `langchain-core`（1.55 亿），说明这类计数不是依赖闭包（含解析器探测、缓存命中不计等）。本报告的版本占比结论只在同一个包内部比较，不跨包推断使用率。

#### E. 结论：这份报告今天落后了吗

没有。本轮重开的 12 组一手来源全部与 2026-09-14 的记录一致，没有出现"厂商已改、报告未改"的情况；四档判定一条未改档。需要修的是**呈现**而不是**结论**：缺时间线让读者把"当前主流"误读成"今年新出"，缺版本拆分让一个总量数字站在了它撑不起的结论上。框架层单独回答一次："LangChain 落后了吗"——机制主线十条里它缺 0 条、部分 2 条、反向 1 条（阈值口径），真正的弱点在存量（近三分之二下载仍是 0.x）与 runtime 层的节奏，不在能力（§12.7）。

## 附 · 证据笔记索引

全部笔记在 `report/context-engineering/notes/`，每条事实附一手 URL 与证据等级。

| 文件 | 覆盖 | 行数 |
| - | - | - |
| 01-anthropic-openai.md · 01b-supplement-gaps.md | 两家文档、engineering blog、Claude Code CHANGELOG、Codex 源码；Codex 阈值、Agents SDK、context anxiety、中间件语义补证 | 453 + 70 |
| 02b-google-msft-coding-agents.md | Gemini CLI/API、ADK、Copilot、MAF ADR-0019、Cursor、Cognition、Factory、Amp、AGENTS.md | 473 |
| 03-china-manus.md | Manus 六原则复核与 API、阿里、字节、Moonshot、DeepSeek、MiniMax、腾讯、智谱、百度、中文社区、缓存定价表 | 619 |
| 04-frameworks-enterprise.md · 04-src-octomind-hn.md | 框架/协议决策矩阵、MCP 规范、企业博客 20 家；Octomind HN 串 | 656 |
| 05-academic.md | 40+ 篇论文、18 条判定、4 张数据表、6 组分歧 | 471 |
| 06-community.md · 06b-framework-migration-community.md | 16 个开源实现源码、23 个视频字幕、28 个 HN 串、9 个 subreddit、32 篇博客；LangChain 迁离/留用时间序列 | 581 + 253 |
| 07-x-posts.md · grok-x-\*.md | 189 条 X 帖逐条核验、9 主题分组、共识与分歧、淘汰信号表 | 900+ |
| 08-pypi-downloads.md · 09-gap-fill.md · 10-grok-codex-gapfill.md | PyPI 序列；13 项 429/404/配额缺口的回填；grok 补齐的 7 项（Harvey 108M、Augment $1.27、EvolveScaler、Octomind 原文、SK 承诺、Uber 8 篇、Reddit 复核） | 80 + 30 + 20 |
| v01 … v04-verify-\*.md | 四轮对抗核验：逐条档位复核、100+ 数字抽查、跨笔记矛盾裁决、必须改写清单 | 1,000+ |

<div class="note-foot">调研日期 2026-09-14，时间线与证据复核 2026-09-19（复核记录见 §16.3）。所有价格、阈值、star、commit 与下载量为实测当日数值；厂商随时会改。引用本报告的判定时请连同日期一起引用。</div>
