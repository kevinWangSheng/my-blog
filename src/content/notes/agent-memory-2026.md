---
title: "Agent Memory 深度调研：2026 年 8 月的真实格局"
summary: "记忆范式在最近 6–9 个月换代：从「抽事实存向量库」转向「agent 用普通工具读写的文件与结构化状态，后台再整理」。"
publishedAt: "2026-08-31T12:00:00-08:00"
category: "长文"
tags: ["agent-memory","agents","research"]
---
> 数据快照:2026-08-30/31(GitHub / PyPI / npm 指标为当日 API 实测)。
> **v2(2026-08-31)修订**:补入 Chroma Foundation / Context-1 / Fission 协议与 Cloudflare Agent Memory;
> 修正 §4.6 关于多 agent 并发写的错误结论;新增 §4.9 与 §9 方法论缺陷说明。修订点在正文标注 `[v2]`。
> 范围:顶层框架与产品图谱 → 底层实现技术。按用户要求剔除「已过时」项目(无维护 / 使用萎缩 / 技术落后 / 已被更优方案替代)。
> 证据分级:① 官方文档与仓库实测数据(最高)② arXiv 论文(作者自报,未复现)③ 厂商博客(利益相关,降权)④ SEO 聚合文(仅作线索,不作论据)。

---

## 0. 一页结论

**范式已经换代了,而且是在最近 6–9 个月内换的。**

2024–2025 年的主流答案是「**把对话抽成事实,存进向量库,检索时塞回去**」(Mem0 范式)。2026 年的主流答案变成了「**记忆是 agent 用普通工具自己读写的文件/结构化状态,后台再做整理**」(MemFS / 文件式记忆范式)。

七条可以拿证据支撑的判断:

1. **文件 > 向量。** Anthropic 的 memory tool 是文件 CRUD;Letta 把 MemGPT 式的 memory block 全部推倒,换成 git 版本化的 Markdown 文件树(MemFS / Context Repositories);EverOS 把「Markdown 是唯一真相源」写进 README 的对比表第一行。向量检索没有消失,但从「记忆的载体」退化为「文件的索引」。
   **[v2] 但「文件+git」不是终点**:Chroma 公开说他们早期 Foundation 原型正是用 git 做的,结果失败了(见 §4.6)。
2. **MemGPT 那条线自己终结了自己。** `letta-ai/letta`(24.5k★)README 现在写着这是 landing page,V1 server 源码移到 `archive` 分支,「不受支持、不再修复、不应用于生产」。最后一个 release 停在 2026-05-14,近 90 天仅 8 次提交且全是 chore。取代它的是 TypeScript 的 `letta-code`。
3. **编码 agent 记忆是当前最热的子赛道,而且和通用记忆分叉了。** `thedotmack/claude-mem` 92.7k★、`rohitg00/agentmemory` 27.8k★、`gastownhall/beads`(Steve Yegge)26.7k★、腾讯云 `TencentDB-Agent-Memory` 25.3k★(2026-04 建库)。它们解决的不是「记住用户爱喝拿铁」,而是「别再重读一遍代码库」。
4. **记忆的第一性问题不是存储,是「什么时候写、写多少、怎么改」。** 各家真正的技术差异都在写入路径(抽取/去重/冲突消解/后台整理),不在存储引擎。
5. **benchmark 基本不可信。** LoCoMo 被 Zep 实证指出「全上下文基线 73% > Mem0 最佳 68%」——即这个 benchmark 根本没压到记忆能力,且 Mem0 论文里的 Zep 实现有三处错误。目前的高分几乎都是厂商自报。**[v2]** 更直接的证据:Hindsight、Cognee、Chroma Foundation **三家都声称 BEAM SOTA**,而三份榜单互不包含对方(§5)。
6. **记忆是一个新的、持久的攻击面。** Memory & Context Poisoning 已被列为 OWASP Agentic AI Top 10 的 ASI06(2026)。它和 prompt injection 的区别是**时间解耦**:今天写入,几个月后才发作。
7. **省 token 的收益比「更聪明」的收益更确定。** 渐进式披露(progressive disclosure)几乎是所有活跃项目的共同设计:claude-mem 的三层 MCP 工作流自报 ~10x token 节省,MemOS 自报 35.24%。而「记忆让 agent 更聪明」缺乏独立验证。

---

## 1. 三代范式:从哪来,到哪去

| 代际 | 时间 | 代表 | 核心机制 | 现状 |
|---|---|---|---|---|
| **第一代:缓冲区** | 2023 | LangChain `ConversationBufferMemory` / `ConversationSummaryMemory`、Motorhead | 把历史对话截断或摘要,拼进 prompt | **已淘汰**,v0.3.1 起弃用,1.0 移除 |
| **第二代:抽取式向量记忆** | 2024–2025 | Mem0、Zep、MemoryOS、A-Mem | LLM 抽事实 → 向量/图存储 → 检索注入 | **仍是主力,但不再是前沿**;Mem0 仍是下载量之王 |
| **第三代:agent 自管理的结构化状态** | 2026 | Anthropic memory tool、Letta MemFS、Hindsight、beads、claude-mem | 记忆是文件/图/任务表,agent 用通用工具(bash/编辑器)读写,后台 consolidate | **当前前沿** |

第三代的思想源头是一个很朴素的观察:**你不需要发明一套记忆 API,因为 agent 已经会用文件系统和 git 了。** Letta 的原话是,记忆从「编辑数据库的专用 memory 工具」转向「对投影成 git 文件的记忆做通用计算机操作(bash)」。

---

## 2. 全景图谱(四层)

### L0 · 模型/平台原生能力层

这一层在 2025 年底之前基本是空的,现在是**大多数团队应该先用完再考虑第三方**的一层。

| 提供方 | 能力 | 关键机制 | 证据 |
|---|---|---|---|
| **Anthropic** | `memory_20250818` 工具 + context editing + compaction | 客户端执行的文件 CRUD(view/create/str_replace/insert/delete/rename);服务端自动清理陈旧 tool result | 官方文档;Anthropic 自报 context editing 单独 +29%,叠加 memory tool +39% |
| **OpenAI** | Agents SDK Sessions + Conversations API | 客户端会话存储(SQLite 等)+ 服务端持久 conversation 对象;`OpenAIResponsesCompactionSession` 做历史压缩 | 官方文档 |
| **Google** | Vertex AI Agent Engine:Sessions(短期)+ Memory Bank(长期) | 事件计费($0.25/1k events,检索并入同一计量) | 官方文档 |
| **AWS** | Bedrock AgentCore Memory | 短期(按 1k events)/长期(按 1k memories/月 + 检索费)分开计费,三层策略可配 | 官方文档 |
| **Cloudflare** `[v2]` | Agent Memory | 跑在边缘的 Durable Objects 上;2026-04 Agents Week 发布,**私有 beta,闭源,未公布定价** | 二手报道,未确认 |

**技术要点(Anthropic 这套最值得细看,因为它定义了范式):**

- **memory tool 是 client-side 的。** 模型只发出操作请求,存储完全在你的基础设施里。`/memories` 是个前缀,你可以映射到磁盘、数据库、对象存储、按用户隔离的目录。这意味着**它不是一个产品,是一个协议**。
- **API 会自动注入一段系统提示**,核心是:`ASSUME INTERRUPTION: Your context window might be reset at any moment, so you risk losing any progress that is not recorded in your memory directory.` ——把记忆定义成**崩溃恢复机制**,而不是个性化机制。这是和 Mem0 系最根本的世界观差异。
- **context editing 的参数是有工程含义的**:`trigger`(默认 100k input tokens)、`keep`(默认保留最近 3 次 tool use)、`clear_at_least`、`exclude_tools`、`clear_tool_inputs`。其中 **`clear_at_least` 存在的唯一理由是 prompt cache**:清理会让缓存前缀失效并产生 cache write 成本,所以必须清得够多才划算。这是全行业最容易被忽略的成本项(见 §4.7)。
- **安全责任在你身上**:官方明确警告 `/memories/../../secrets.env` 这类路径穿越,要求做规范化校验。

### L1 · 通用记忆服务 / 框架层

记「用户是谁」。竞争最充分,也最同质化。

按实测活跃度与使用量排列(数据见 §3 表)。

| 项目 | ★ | 定位 | 技术底色 | 判断 |
|---|---|---|---|---|
| **Mem0** | 64.4k | 事实上的默认选项 | 抽取 + ADD/UPDATE/DELETE/NOOP + 向量(+图,Pro 门槛) | **仍推荐**:PyPI 3.67M/月,近 90 天 395 提交。生态最厚,但技术上已非前沿 |
| **Graphiti (Zep)** | 30.4k | 时序知识图谱 | 双时间 + 边失效 + 混合检索(向量+BM25+图遍历,无 LLM rerank) | **推荐**:处理「事实会变」的场景最强;注意自托管 CE 已退役 |
| **Cognee** | 30.4k | 自托管图+向量记忆 | ECL 管线,三存储(关系/向量/图),多检索模式 | **推荐**:Apache-2.0 不设付费门槛,近 90 天 1942 提交(最活跃) |
| **Hindsight** (Vectorize) | 21.9k | 学习型记忆(不止回忆) | retain/recall/reflect;4 路并行检索+RRF+cross-encoder;observations 带证据计数;mental models 预计算 | **技术最完整**,且有第三方复现声称 |
| **MemOS** (MemTensor) | 11.1k | 记忆操作系统 | 混合检索 + 跨任务技能复用,自报省 35.24% token | 活跃(311 提交/90天),但自报数据待验 |
| **supermemory** | 29.1k | 记忆 API / 基础设施 | 托管为主 | 活跃(232 提交/90天),npm 331k/月 |
| **Memori** (MemoriLabs) | 16.3k | 企业级、贴合已有数据设施 | 结构化持久状态,不做 rip-and-replace | 活跃度中等(19 提交/90天),定位偏企业销售 |
| **Honcho** (Plastic Labs) | 7.0k | 用户表征/心智模型 | AGPL-3.0 | 活跃(134 提交/90天) |
| **Letta** | 24.5k(旧)/ 3.2k(letta-code) | 有状态 agent 运行时 | **MemFS + git + dreaming** | **主仓库已废,认 `letta-code`** |
| **LangMem** | 1.6k | LangGraph 生态内的长期记忆 | 依附 LangGraph BaseStore | **谨慎**:PyPI 690k/月但最后 release 停在 0.0.30(2025-10-27),近 10 个月无发版 |

### L2 · 编码 agent 记忆层(2026 年的新战场)

这一层和 L1 是**不同的问题**。L1 记「用户是谁」,L2 记「这个代码库怎么回事、上次干到哪、哪些坑踩过」。

| 项目 | ★ | 机制 | 值得注意的点 |
|---|---|---|---|
| **Chroma Foundation** `[v2]` | 闭源 | 从 Claude Code / Codex / Cursor / Slack / 任意 MCP agent 的会话里持续抽取,构建**自改进的 wiki**;底座 = ChromaDB + Context-1 检索引擎 + **Fission 并发协议** | **本层唯一的闭源商业产品**($30/user/月,SOC 2 Type 2)。声称 BEAM SOTA 但不公布数字。技术深度最高(见 §4.6 / §4.9) |
| **claude-mem** | **92.7k** | 5 个生命周期 hook 捕获 → Worker(Bun)→ SQLite + FTS5 + Chroma 混合检索 → 3 层 MCP 渐进式检索 | 全领域星标最高。三层工作流 `search`(50–100 tok/条)→`timeline`→`get_observations`(500–1000 tok/条),自报 ~10x token 节省 |
| **agentmemory** | 27.8k | hooks/MCP/REST 捕获 → 压缩 observations → BM25+向量+图 | 跨 agent(Claude Code/Cursor/Codex/Copilot 等),自报 95.2% recall |
| **beads** (Steve Yegge) | 26.7k | **Dolt** 版本化 SQL 数据库,依赖感知的任务图 | **范式外的一支**:记忆 = 结构化工作状态,不是事实向量。cell-level merge、hash ID 防冲突、语义「记忆衰减」压缩旧任务 |
| **TencentDB Agent Memory** | 25.3k | 四类资产:Chat Memory(L0对话→L1原子→L2场景→L3画像)、Skill、LLM-Wiki、Code-Graph;Proxy 零改造接入 | **团队级记忆 + ACL 治理**(private/team/restricted)。2026-04 建库,2026-08-03 发 v2.0 |
| **Letta Code / MemFS** | 3.2k | Markdown + frontmatter + 目录层级 + git commit;`system/` 目录常驻 system prompt;subagent 各自 worktree 并发写入后 git 合并 | 概念最干净的第三代实现 |
| **EverOS** | 12.6k | Markdown 为真相源 + SQLite/LanceDB 索引;可直接手改 .md,watcher 级联同步 | local-first、用户自有 |
| **basic-memory** | 3.8k | 本地 Markdown 知识库 + MCP | 478 提交/90天,非常活跃 |
| **context-mode** | 20.3k | 工具输出沙箱化(自报 98% 削减)+ 会话记忆 + 跨 17 平台路由 | 偏上下文治理而非记忆 |

### L3 · 存储与检索底座

没有哪一层比这层更「不重要」——**各家的差异不在这里**。实际在用的:

- **关系型/文档**:Postgres(+pgvector)、SQLite(+FTS5,本地方案的绝对主力)
- **图**:Neo4j、FalkorDB、Kuzu(Graphiti/Cognee 可插拔)
- **向量**:Chroma(claude-mem)、LanceDB(EverOS)、pgvector、Pinecone(托管)
- **版本化**:git(Letta MemFS)、**Dolt**(beads,cell-level merge 是真正的差异化)

---

## 3. 淘汰名单(硬证据)

按你的四条标准判定。所有日期与计数为 2026-08-30/31 GitHub API 实测。

| 项目 | 硬证据 | 淘汰理由 | 判定 |
|---|---|---|---|
| **LangChain 老 memory 类**<br>(`ConversationBufferMemory` 等) | v0.3.1 起 deprecated,计划 1.0 移除 | 已被更好方案替代(LangGraph checkpointer + BaseStore) | ⛔ 淘汰 |
| **Motorhead** (getmetal) | 最后 release `v3.0.2` @ **2023-12-19**;最后 commit 2025-06-10;近 90 天 **0** 提交 | 无维护 | ⛔ 淘汰 |
| **GPTCache** (zilliztech) | 最后 release `0.1.44` @ **2024-08-01**;最后 commit 2025-07-11;近 90 天 **0** 提交 | 无维护(且语义缓存 ≠ 记忆,概念已被上下文管理吸收) | ⛔ 淘汰 |
| **MemGPT / Letta V1 Python server** | 官方 README:本仓库仅作 landing page,V1 源码移至 `archive` 分支,「unsupported, receives no fixes or security updates, should not be used in production」;最后 release **2026-05-14** | 官方退役,继任者是 `letta-code` | ⛔ 淘汰(项目转型,非公司消亡) |
| **memobase** | 最后 commit **2026-01-11**;近 90 天 **0** 提交;PyPI **3,085**/月 | 无维护 + 几乎无使用 | ⛔ 淘汰 |
| **A-Mem** (agiresearch) | 最后 commit **2025-12-12**;近 90 天 **0** 提交 | 论文原型,停更 | ⛔ 淘汰(仅作论文引用价值) |
| **MemoryOS** (BAI-LAB) | 近 90 天 **2** 提交;最后 release `V1.2` @ 2025-07-18;`memoryos-pro` PyPI **56**/月 | 使用量趋近于零 | ⛔ 淘汰(注意:与活跃的 MemTensor/MemOS **不是同一个项目**,别搞混) |
| **embedchain** | 仓库 404 | 已并入 mem0 | ⛔ 已合并 |
| **Zep 自托管 Community Edition** | 官方退役,Graphiti 保持开源 | 自托管路线关闭 | ⚠️ 部分淘汰——**用 Graphiti,别找 Zep CE** |
| **memvid** | 最后 commit 2026-07-14(约 1.5 个月);release v2.0.140 @ 2026-05-27 | 尚未停更但明显放缓 | 🔶 观察区,不建议新项目押注 |
| **cipher / byterover-cli** | 近 90 天 **2** 提交 | 明显放缓 | 🔶 观察区 |
| **LangMem** | 近 90 天 20 提交但**最后 PyPI release 0.0.30 @ 2025-10-27**(近 10 个月无发版) | 半停滞;且与 LangGraph 强耦合 | 🔶 谨慎:只在已重度使用 LangGraph 时考虑 |

---

## 4. 底层技术拆解

这是本报告的核心。各家的营销词不同,但底层只有六个问题。

### 4.1 记忆分类:CoALA 四型仍是共识

来自 CoALA(Princeton, 2023),2026 年仍是主流框架:

- **Working memory** — 当前上下文窗口。管理手段是 compaction / context editing,不是「存储」。
- **Episodic memory** — 发生过什么:会话日志、决策记录、调试轨迹。**典型失败模式不是遗忘,而是无纪律的累积**——它随交互线性增长,累积噪声,并可能泄露隐私内容。
- **Semantic memory** — 事实:代码库结构、领域知识、用户偏好。
- **Procedural memory** — 怎么做:可复用技能、执行策略。**这是 2026 年工具化最薄弱的一环**,但也是变化最快的(Anthropic Skills、TencentDB 的 Skill 资产、MemOS 的跨任务技能复用都在补这块)。

值得注意的**落地与理论的落差**:Mem0 文档里三种类型只有 `procedural_memory` 是真正可用的值,semantic/episodic 定义了但会抛校验错误——实际走的是**不分类型的统一管线**。也就是说,分类学在营销层比在代码层更常见。

Hindsight 用了另一套**仿生学**分类,更实用:
- **World facts**(「炉子是烫的」)
- **Experiences**(「我碰了炉子,很疼」)
- **Observations**(从多条记忆归纳、带证据的信念)
- **Mental models**(从 observations 合成的世界理解)

这个区分的价值在于:**事实和经验的可信度衰减方式不同**,混在一张表里就没法分别处理。

### 4.2 写入路径:真正的战场

**这是各家唯一的实质差异。** 四种范式:

#### (a) 抽取-判决式(Mem0 范式)
```
新消息 → 取该 scope 近期消息 → embed 并向量检索已有候选
       → 单次 LLM 调用,对每条事实判决:ADD / UPDATE / DELETE / NOOP
```
- Scope 由 `user_id` / `agent_id` / `run_id` / `app_id` 四个标识符界定,可组合收窄。
- **优点**:简单、可控、延迟低。
- **致命弱点**:判决由单次 LLM 调用完成,**错判会静默污染**,且没有证据链可回溯。

#### (b) 时序图失效式(Graphiti 范式)
```
数据以 episode 形式摄入(保留 provenance)
  → 增量抽取实体与关系,事实表示为三元组(节点-边-节点)
  → 新事实与旧事实矛盾时,不删除,而是给旧边打上失效时间
```
- **双时间模型**:边携带时间元数据,记录关系的生命周期,支持时间点查询(point-in-time query)。
- **与 GraphRAG 的根本差异**:GraphRAG 面向静态文档做批处理和 LLM 摘要判断;Graphiti 面向持续变化的信息做增量更新,用**时序边失效**而非 LLM 摘要来解决矛盾,延迟 <200ms。
- **优点**:「事实变了」这件事被建模了,历史可查,不会丢。
- **代价**:抽取成本高,图维护复杂。

#### (c) 证据累积式(Hindsight 范式)
```
retain → LLM 抽取事实/时间/实体/关系 → 规范化成 canonical 实体、时间序列、检索索引
       → 后台把相关事实合并成 observation(去重的信念)
```
- **关键设计**:observation 保留支持证据的**原文引用和 proof count**,新证据到来时是**refine 而非 overwrite**——新信息可以**加强、削弱或扩展**已有信念,而不是静默替换它。
- 这是对 (a) 范式最直接的修补:**冲突不再是二元的覆盖决策,而是置信度的连续更新。**

#### (d) 文件/版本化式(MemFS、beads、claude-mem 范式)
```
agent 用普通工具(bash/编辑器)直接读写 Markdown 文件
  → 每次修改自动生成带说明的 git commit
  → 多 subagent 各自 worktree 并发写,git 合并解决冲突
```
- Letta 的实现:Markdown + frontmatter 元数据,目录层级本身是导航信号,`system/` 目录下的文件**始终全量载入 system prompt**。
- beads 走得更远:用 **Dolt**(版本化 SQL,cell-level merge、原生分支)存**依赖图**,hash 型 ID(`bd-a1b2`)从设计上避免多 agent/多分支的合并冲突。
- **优点**:可审计、可 diff、可回滚、人能直接改。**这是前三种范式都没有的运维属性。**
- **代价**:没有语义检索时,规模一大就退化成 grep;需要主动做「碎片整理」(Letta 有 defrag skill,维持 15–25 个聚焦文件的层级)。

### 4.3 检索路径:混合检索已是标配,渐进式披露是新共识

**混合检索**几乎人人都做,配方高度趋同:

| 系统 | 检索通道 | 融合方式 |
|---|---|---|
| Graphiti | 向量 + BM25 + 图遍历 | 单次排序,**明确不用 LLM rerank**;可按与中心节点的距离重排 |
| Hindsight | 语义 + BM25 + 图(实体/时序/因果) + 时间范围过滤,**4 路并行** | RRF(倒数排名融合)+ cross-encoder rerank + token 预算裁剪 |
| claude-mem | SQLite FTS5 + Chroma 向量 | 混合 |
| agentmemory | BM25 + 向量 + 图 | 混合 |

真正的新东西是**渐进式披露(progressive disclosure)**——检索不再一次性返回全文:

- **claude-mem 的三层**:`search` 返回紧凑索引(50–100 tok/条)→ `timeline` 看时间上下文 → `get_observations` 只对筛过的 ID 取全文(500–1000 tok/条)。自报 ~10x token 节省。
- **Anthropic 的 JIT**:不预先加载,agent 按需 `view` 文件;`view_range` 支持分页读长文件。
- **Letta 的目录层级**:文件夹结构本身就是给 agent 的导航信号,不用读全部文件就知道去哪找。
- **Hindsight 的 mental models**:把「这个用户的偏好是什么」这类常问问题的答案**预先算好存起来**,读取时是**一次数据库读,零检索零 LLM 调用**。

> **这是本次调研里最值得直接抄的设计**:大部分记忆系统的成本不在存储,在每次都把一堆全文塞进上下文。先给索引、再按需取全文,是确定性的收益。

### 4.4 后台计算:sleep-time / dreaming / consolidation

第三代范式的共同组件:**记忆整理不在主循环里做**。

- **Letta 的 dreaming**:后台 subagent 复盘近期对话,固化经验、更新记忆,不打断当前工作。可配置为「每 N 条用户消息后」或「上下文压缩时」触发。Letta 明确说这套工作流正在**移到客户端**,以便用上和主 agent 相同的计算机、工具和上下文。
- **Hindsight 的 observations**:后台把散落事实合并成带证据的信念。
- **claude-mem**:Worker 服务异步压缩 observations,不阻塞会话。
- **letta-ai/claude-subconscious**(2.9k★,demo 性质):一个后台 agent 观察 Claude Code 的会话转录、读代码库、积累记忆,在下一个 prompt 前「耳语」提示回来,**不写 CLAUDE.md**。

**工程含义**:主循环延迟和记忆质量解耦了。你可以用便宜模型做实时写入、贵模型做夜间整理。

### 4.5 遗忘:被普遍低估的一环

「为什么 agent 记忆系统需要先学会遗忘」不是修辞。episodic 存储线性增长,不主动删就会:噪声淹没信号、隐私长期滞留、陈旧偏好被复用。

实际在用的机制:
- **TTL / 访问时间过期**:Anthropic 官方建议「定期删除长期未访问的记忆文件」。
- **语义衰减压缩**:beads 把旧的已关闭任务摘要化(它自己叫 "memory decay")。
- **时序失效而非删除**:Graphiti 的边失效——历史保留但不再参与当前推理。这是**最优雅的做法**,因为「删掉」和「不再有效」是两件事。
- **碎片整理**:Letta 的 defrag skill 主动维持文件数量在 15–25 个。
- **容量上限**:Anthropic 建议对文件大小设上限、对 `view` 返回字符数设上限。

### 4.6 多 agent 并发写入 `[v2 重写]`

一个 2026 年才真正出现的问题:多个 subagent 同时写记忆怎么办。

> **v1 的错误更正。** 本报告 v1 写的是「两个真实解法都来自版本控制而非数据库,向量库派对这个问题基本没有答案」。
> 这是错的。Chroma 在 *Agent Swarms are a Distributed Systems Problem* 中给出了目前这个领域最深的分析,
> **而且他们明确说自己用 git 试过并且失败了**。下面按正确版本重写。

**三种解法:**

**(1) git worktree 隔离 + 合并(Letta)** — 每个 subagent 一个隔离 worktree,并发处理各自的记忆切片,再通过 git 冲突解决合并回来。

**(2) Dolt cell-level merge + hash ID(beads)** — 单元格级合并,hash 型 ID(`bd-a1b2`)天然不碰撞,支持在机器和 agent 间 push/pull 同步。

**(3) Fission 协议(Chroma Foundation)** — 这一支值得单独讲,因为它把问题的性质讲清楚了:

- **核心洞察:传统事务假设「重试很便宜」(毫秒级重跑代码),但 agent 推理「重试很贵」**——一次事务跑几分钟、烧掉大量 token,而且回滚后 agent 必须**通过搜索和推理重新发现自己的读集**,不是简单重执行代码。
- 因此教科书式并发控制在这里失效:**OCC 不行**(长事务在 commit 时才验证 = 完美的重试风暴);**提前加锁也不行**(读集是在搜索和推理过程中增量发现的,可能成环并死锁)。
- **git 也不行,而且他们实测过**:早期 Foundation 原型用 git,结果 agent 为了躲开 merge conflict 会**直接跳过更新页面**——宁可丢弃有效编辑,也不去解决争用。
- **Fission 的做法是显式打破原子性**:abort 不回滚,而是当作「提前提交」,保留已完成的编辑。配合 wound-wait 死锁预防(首次读页时拿排它锁,被 wound 的事务立刻释放锁并用原时间戳重试,但**先前的工作留存**),每页原子性由 Chroma Cloud 事务保证,一致性交给推理模型来维持。
- **它优化的指标不是全局原子性,而是 goodput——付费推理中「存活下来、没被丢弃重做」的比例。**

> **这是整份调研里最值得记住的一个概念转换。** 一旦你把 agent 的推理当作「昂贵且不可重放的工作」,数据库那套借来的正确性模型就不再适用了。这个洞察对任何多 agent 系统都成立,不只是记忆。

### 4.7 上下文工程侧:记忆与 KV cache 的隐藏代价

**这是最容易被忽略、但最影响账单的一点。**

- 清理/改写上下文会**使 prompt cache 前缀失效**,并产生 cache write 成本。Anthropic 因此专门设计了 `clear_at_least` 参数:**只有当能清掉足够多的 token 时才值得触发一次清理**。
- 同理,**把记忆注入在 prompt 的哪个位置至关重要**:注入点之后的所有内容都无法复用缓存。频繁变化的记忆应该放在**尽可能靠后**的位置;稳定的记忆(如 Letta 的 `system/` 目录)才适合常驻 system prompt。
- context editing 与 compaction 的分工:**context editing 是客户端定向清理特定 tool result;compaction 是服务端在接近上限时摘要整个对话**。官方建议长跑 agent 两者都用——compaction 控制体积,memory 保住必须活过摘要的信息。

### 4.8 一条容易被忽略的思路:记忆即工作状态

beads 和 TencentDB 的 Code-Graph 代表了一个和「对话记忆」正交的方向:

- 对编码 agent 来说,最有价值的持久状态不是「我们聊过什么」,而是**依赖图、调用关系、影响路径、未完成任务的阻塞关系**。
- beads 的 README 明确要求 agent:「用 `bd remember` 做持久项目记忆;**不要创建 MEMORY.md 文件**;不要用 markdown TODO 列表做任务跟踪。」——它认为非结构化的 markdown 记忆本身就是问题。
- TencentDB 的 CodeGraph 索引代码符号、文件、调用关系和影响路径,「不只告诉 agent 代码在哪,还告诉它改这里会影响哪些地方」。

**这与文件式记忆是有张力的两派**,值得留意后续怎么收敛。

### 4.9 检索引擎本身也在被专门训练 `[v2 新增]`

v1 把检索当成了「拼装组件」(向量 + BM25 + 图 + rerank)。这漏掉了一个方向:**把检索器做成一个专门训练的模型。**

**Chroma Context-1**(技术报告 2026-03-26,权重与数据生成代码 Apache-2.0 开源):

- **20B 参数**,从 gpt-oss-20B 衍生。它是**检索子 agent**,不直接回答问题,而是把排好序的文档交给下游推理模型。
- **「自编辑」的含义是它自己管理上下文窗口**:检索途中可以调用 `prune_chunks()` 主动丢掉噪声,腾出空间继续探索——直接对抗 context rot(Chroma 正是 context rot 研究的提出方)。
- 配套的 harness 给它持续压力:每轮显示 token 用量(`[Token usage: 14,203/32,768]`),约 24k 处软阈值提示「该剪枝或收尾了」,超过硬上限则只允许剪枝或终止。
- **训练**:SFT(用 Kimi K2.5 生成轨迹,按 recall 过滤,**成功和失败的 rollout 都保留**)+ RL(CISPO,GRPO 变体),8000+ 条合成多约束问题,覆盖 web / 金融 / 法律 / 邮件四域、1–4 跳。奖励函数里 **recall 权重是 precision 的 16 倍**(反映检索器的定位),再用课程学习从 16:1 退火到 4:1。
- **结果**:BrowseComp-Plus 0.87(单次)/ 0.96(4 次并行);FRAMES 0.87 / 0.96;Seal-0 0.32 / 0.52。声称逼近 Claude Opus 4.6、GPT-5.4 等前沿模型,而 **并行跑 4 次仍比调一次前沿模型便宜**,B200 上 400–500 tok/s。

**为什么这条线重要:** 前面所有系统的检索质量都受限于「通用 embedding + 通用 reranker」。如果检索器可以被专门训练、并且自己会剪上下文,那么记忆系统的上限就不再由存储结构决定,而由这个检索器决定。**这是唯一一条能绕过「向量 vs 图 vs 文件」之争的技术路径。**

---

## 5. 评测:目前基本不可信

### LoCoMo 已被实证证伪为有效基准

Zep 的公开质证(厂商博客,但**论据可验证**):

1. **压力不足**:LoCoMo 对话平均 16k–26k tokens,现代模型上下文窗口轻松容纳。**全上下文基线达到 ~73%,而 Mem0 最佳成绩 ~68%**——即「什么记忆系统都不用」反而更好。这一条足以否定该 benchmark 对记忆能力的区分度。
2. **缺失关键能力**:不测知识更新(事实随时间改变),而这恰是真实场景的核心。
3. **数据质量问题**:Category 5 缺 ground truth;BLIP 生成的多模态描述有误;部分问题说话人归属错误;存在多个合法答案的歧义题。
4. **对手实现有误**:Mem0 论文中的 Zep 实现有三处错误——两个参与者都设成 user 角色、把时间戳附加到消息文本而非用 `created_at` 字段、串行而非并行搜索(人为抬高延迟)。修正后 Zep 得 **75.14%**(±0.17)而非论文中的 65.99%,p95 检索延迟 0.632s 而非 0.778s。

### 现在该看什么

- **LongMemEval**:对话平均 ~115k tokens,显式测试时序推理和知识更新,人工校准。
- **BEAM**(多档:100K/500K/1M/10M)、**PersonaMem**、**LifeBench**:2026 年新出的更长程基准。
- **LoCoMo-Plus**:针对「超越事实」的认知记忆(隐式约束、线索-触发语义脱节)。

### `[v2]` BEAM 上出现了三家互不包含的 SOTA 声称

BEAM(*Beyond a Million Tokens*)是为「上下文塞不下」的规模设计的,分 100K / 500K / 1M / 10M 四档。它现在是比 LoCoMo 好得多的基准——但**围绕它的分数已经开始不可比了**:

| 声称方 | 日期 | 声称 | 榜单里有谁 |
|---|---|---|---|
| **Hindsight** | 2026-04-02 | 10M 档 **64.1%**;100K 73.4% / 500K 71.1% / 1M 73.9% | Honcho 40.6%、LIGHT 26.6%、RAG 24.9%(**无 Chroma、无 Cognee**) |
| **Cognee** | 2026-06-26 | 100K **0.79**(超"reported SOTA" 0.735 达 6.5%)、10M **0.67**(超 0.641) | **不点名任何对手**,只对比「reported SOTA」数字 |
| **Chroma Foundation** | 2026-08 | 「SOTA on the BEAM memory benchmark」 | **完全不公布数字** |

三份声称时间错开、方法不统一、互不包含对方,且 Cognee 自己坦承 10M 那次「参数探索比我们希望的多」、是「单次运行,要打个折扣」。

**结论不变,而且更强了:榜单排名反映的是谁最近跑了一次评测并发了博客,不是谁的系统更好。**

### 但当前分数仍然要打问号

Hindsight 自报榜单(LongMemEvalS 94.6%、LoComo10 92%、PersonaMem32K 86.6%、BEAM100K 75%、BEAM10M 64.1%)。其论文(arXiv 2512.12818)报 LongMemEval 91.4%(基线 GPT-4o 全上下文 39%)、LoCoMo 89.61%。README 声称结果被 Virginia Tech Sanghani Center 和 The Washington Post 的研究合作者独立复现,**并明确注明「其他系统的分数是厂商自报」**——这个坦白本身是加分项,但也说明**横向对比数据整体不可比**。

> **实操建议:不要根据任何公开榜单选型。** 用你自己的 20–50 条真实多会话样本跑一遍,重点测三件事:①事实更新后能否用新值 ②矛盾信息如何处理 ③无关记忆是否被错误召回。

---

## 6. 反面证据与风险

### 6.1 记忆投毒(已是正式威胁分类)

- **OWASP Agentic AI Top 10 (2026) 的 ASI06** 正式收录 Memory & Context Poisoning。
- **与 prompt injection 的本质区别是时间解耦**:prompt injection 会话结束即失效;记忆投毒写入长期存储后,**影响每一个未来会话,直到被发现并清除**。攻击者今天写,agent 几个月后才犯错。
- 研究报告的攻击成功率在 **80%、95%、甚至 99.8%** 量级(不同实现与设定,未在本机复现)。
- 现有防护里比较实的一条:Hindsight 的 **Memory Defense**——每次 retain 按 45 种模式扫描密钥和 PII,命中则脱敏(`[REDACTED:github_token]`)或直接拦截。

### 6.2 非对抗性风险同样严重

- **状态混淆**:跨会话状态不一致或损坏导致出错。
- **弱推理被固化成稳定事实**:某条记忆可能与更新的证据冲突,或把一个脆弱的推断保存成看似确定的结论。这正是 Hindsight「refine 而非 overwrite」和 Graphiti「失效而非删除」要解决的问题。
- **无纪律累积**:episodic 存储的典型失败不是遗忘,是长成一个噪声堆。

### 6.3 成本与复杂度

- 抽取式记忆的每条写入都是 LLM 调用。高频写入的账单可能超过你省下的上下文成本。
- 记忆改写破坏 prompt cache(§4.7)。
- 引入一个记忆服务 = 引入一个有状态依赖、一套备份策略、一个新攻击面。

### 6.4 需要保持怀疑的市场信号

- 本次调研中大量出现的「2026 最佳记忆框架 Top N」文章,多数由记忆厂商自己或 SEO 站发布,排名与作者利益高度相关(如 Cognee 的博客把 Cognee 排第一,Vectorize 的博客推 Hindsight)。本报告已全部降权为线索。
- 部分 2026 年新库在数月内冲到 2 万+ star。fork 数与 contributor 数看起来正常,但**星标增速与实际生产采用不能画等号**。PyPI/npm 下载量是更硬的指标(见附录)。

---

## 7. 选型建议

| 场景 | 推荐 | 理由 |
|---|---|---|
| **给 Claude Code / Codex 加项目记忆(你的场景)** | 先用 **CLAUDE.md + Anthropic memory tool 模式**;需要自动化再上 **claude-mem** 或 **basic-memory** | 零依赖、可 diff、可 git 管。claude-mem 的三层渐进式检索是当前最成熟的省 token 设计 |
| **事实会随时间变化**(用户状态、企业实体) | **Graphiti** | 双时间 + 边失效是唯一正经建模了「事实变更」的方案 |
| **要自托管、要图、不想付费墙** | **Cognee** | Apache-2.0 不设付费门槛,90 天 1942 提交 |
| **快速给聊天产品加个性化** | **Mem0** | 生态最厚、文档最全、时间成本最低。接受它技术上不是最前沿 |
| **要「学习」而不只是「回忆」** | **Hindsight** | observations + mental models + reflect 是架构上最完整的一套 |
| **长跑有状态 agent** | **letta-code**(不是 `letta`) | MemFS + dreaming + git 并发写 |
| **团队共享记忆、要权限治理** | **TencentDB Agent Memory** | ACL(private/team/restricted)+ 四类资产 + 零改造 Proxy 接入 |
| **多 agent 长程任务编排** | **beads** | 记忆 = 依赖图,Dolt cell-level merge |
| **团队跨 agent 会话知识沉淀,且愿意付费买闭源** `[v2]` | **Chroma Foundation** | 唯一同时解决了并发写(Fission)、专用检索器(Context-1)与访问控制的产品。代价:闭源、$30/user/月、benchmark 不公开 |
| **自建检索层想要更高上限** `[v2]` | **Context-1**(Apache-2.0 权重) | 专门训练的检索子 agent,可自剪上下文;绕开「向量 vs 图 vs 文件」之争 |
| **已重度使用 LangGraph** | LangGraph checkpointer + BaseStore(**不要**用老 memory 类) | LangMem 半停滞,谨慎 |

### 如果只给一条建议

**先别装框架。** 按 Anthropic 那套做:一个 `/memories` 目录、Markdown 文件、agent 自己 CRUD、外加渐进式检索。跑两周,看你的记忆里到底沉淀了什么。**大概率你会发现真正有价值的记忆只有几十条,而且是决策和踩坑,不是对话。** 到那时你才知道该不该上向量库,以及该存什么。

---

## 8. 未确认 / 待验证清单

- ⚠️ **未确认**:Hindsight 声称的 Virginia Tech / Washington Post 独立复现,未见到复现方发布的一手材料。
- ⚠️ **未确认**:MemOS 的「35.24% token 节省」、agentmemory 的「95.2% recall」、context-mode 的「98% 削减」均为自报,未复现。
- ⚠️ **未确认**:Anthropic 的 +29% / +39% 提升为官方博客数据,未见完整实验细节。
- ⚠️ **未确认**:记忆投毒 80–99.8% 攻击成功率的具体实验条件未逐一核查。
- ⚠️ **未确认**:claude-mem 92.7k★ / TencentDB 25.3k★ 等高星新项目的**真实生产采用率**未验证(星标≠采用)。
- ⚠️ **未读**:多篇 2026 年 arXiv 综述(Always-On Agents 2606.30306、Anatomy of Agentic Memory 2602.19320、Rethinking Memory Mechanisms 2602.06052)仅读了摘要级信息,未精读。
- ⚠️ **未确认 `[v2]`**:Chroma Foundation 的 BEAM「SOTA」无任何公开数字,无法核验;其 Fission 协议的效果(goodput 提升幅度)也未给出量化结果。
- ⚠️ **未确认 `[v2]`**:Cloudflare Agent Memory 仅有二手报道(2026-04 Agents Week 发布、Durable Objects、私有 beta),未读到官方文档。
- ⚠️ **未验证 `[v2]`**:Context-1 的 benchmark 数字为 Chroma 自报;但其权重与数据生成代码已 Apache-2.0 开源(`chroma-core/context-1-data-gen`),**是本报告中唯一可被独立复现的性能声称**。
- 📌 **建议下一步**:选 2–3 个候选(建议 claude-mem / Graphiti / 纯文件方案),用你自己的真实会话数据做一次 A/B,重点测「事实更新」和「错误召回」两项。

---

## 9. 本次调研的方法论缺陷 `[v2 新增]`

v1 漏掉了 Chroma Foundation。这不是一次偶然的疏漏,而是方法本身的系统性偏差,值得写下来:

**缺陷:我用 GitHub 仓库扫描作为发现候选的主轴。** 具体做法是按 `agent memory` 关键词搜仓库、按 star 排序、再用提交频率和下载量做淘汰。这套方法对开源项目非常有效——本报告的淘汰名单因此站得住脚——但它有一个结构性盲区:

> **闭源产品没有可扫描的源码仓库,因此在这套方法里是不可见的。**

Chroma Foundation 的公开仓库 `chroma-core/foundation-releases` 只有 0 star,描述写着「CLI + Mac app binaries;**source is closed**」。按 star 排序,它永远不会出现在结果里——尽管它是这个领域技术深度最高的方案之一,而且**就装在本机 `/Applications/Foundation.app`(v0.5.22,构建于 2026-08-25)**。

**同类被漏掉的还有:** Cloudflare Agent Memory(私有 beta)。而 Cursor、Windsurf 等编辑器的内置 memories 同理不可扫描。

**修正后的做法应该是三条腿:** ① GitHub 扫描(找开源项目、做淘汰判定)② 厂商产品页与定价页(找闭源商业产品)③ **本机已安装的东西**——最容易被忽略,但对「什么真的在被用」是最直接的证据。

**这个缺陷不影响淘汰名单**(淘汰的都是开源项目,证据是提交与下载数据),**但影响图谱的完整性**:L1/L2 层的商业闭源一侧,本报告的覆盖仍然是不完整的。

---

## 附录:实测指标表(2026-08-30/31)

| 项目 | ★ | fork | 近90天提交 | 最后提交 | PyPI/月 | npm/月 | License |
|---|---|---|---|---|---|---|---|
| claude-mem | 92,680 | 8,157 | — | 2026-08-31 | — | — | Apache-2.0 |
| mem0 | 64,386 | — | 395 | 2026-08-28 | 3,667,458 | 451,591 | Apache-2.0 |
| chroma-core/chroma `[v2]` | 29,192 | 2,473 | 185 | 2026-08-30 | **11,643,986** | — | Apache-2.0 |
| chroma-core/context-1-data-gen `[v2]` | 439 | — | — | 2026-04-01 | — | — | Apache-2.0 |
| Chroma Foundation `[v2]` | 闭源(release mirror 0★) | — | — | app v0.5.22 @ 2026-08-25 | — | — | 商业,$30/user/月 |
| graphiti | 30,439 | — | 125 | 2026-08-30 | 1,121,689 | — | Apache-2.0 |
| cognee | 30,361 | — | **1,942** | 2026-08-30 | — | — | Apache-2.0 |
| supermemory | 29,146 | — | 232 | 2026-08-29 | — | 331,528 | MIT |
| agentmemory | 27,814 | 2,402 | — | 2026-08-24 | — | — | Apache-2.0 |
| beads | 26,745 | 1,806 | — | 2026-08-31 | — | — | MIT |
| TencentDB Agent Memory | 25,304 | 2,359 | — | 2026-08-27 | — | — | NOASSERTION |
| letta(旧主仓库) | 24,499 | — | **8** | 2026-08-23 | 203,244 | 325,926 | Apache-2.0 |
| hindsight | 21,897 | 1,678 | — | 2026-08-31 | — | — | MIT |
| context-mode | 20,261 | 1,474 | — | 2026-08-30 | — | — | NOASSERTION |
| Memori | 16,288 | 3,279 | 19 | 2026-08-21 | — | — | NOASSERTION |
| memvid | 16,455 | 1,414 | — | 2026-07-14 | — | — | Apache-2.0 |
| memU | 14,363 | 1,063 | — | 2026-08-31 | — | — | NOASSERTION |
| EverOS | 12,570 | 909 | — | 2026-08-28 | — | — | Apache-2.0 |
| MemOS (MemTensor) | 11,100 | 1,015 | 311 | 2026-08-28 | — | — | Apache-2.0 |
| honcho | 6,952 | — | 134 | 2026-08-29 | 1,201,031 | 229 | AGPL-3.0 |
| zep | 4,879 | — | 56 | 2026-08-28 | 339,871 | 477,351 | Apache-2.0 |
| basic-memory | 3,809 | — | 478 | 2026-08-31 | 51,052 | — | AGPL-3.0 |
| letta-code | 3,158 | — | — | 2026-08-31 | — | — | — |
| langmem | 1,631 | — | 20 | 2026-08-11 | 690,250 | — | MIT |
| **MemoryOS (BAI-LAB)** | 1,567 | — | **2** | 2026-07-07 | 56 | — | Apache-2.0 |
| **A-mem** | 1,160 | — | **0** | 2025-12-12 | — | — | MIT |
| **memobase** | 2,871 | — | **0** | 2026-01-11 | 3,085 | — | Apache-2.0 |
| **GPTCache** | 8,171 | — | **0** | 2025-07-11 | 302,850 | — | MIT |
| **motorhead** | 917 | — | **0** | 2025-06-10 | — | — | Apache-2.0 |

> 加粗行为淘汰/观察对象。PyPI 数字含 CI 与镜像流量,仅作数量级参考。「—」为未采集,非零值。

## 主要来源

**官方文档与仓库(一手)**
- [Anthropic Memory tool](https://platform.claude.com/docs/en/agents-and-tools/tool-use/memory-tool) · [Context editing](https://platform.claude.com/docs/en/build-with-claude/context-editing) · [Managing context](https://www.anthropic.com/news/context-management)
- [letta-ai/letta README](https://github.com/letta-ai/letta) · [Letta Context Repositories](https://www.letta.com/blog/context-repositories/) · [Letta Memory & dreaming](https://docs.letta.com/letta-agent/memory)
- [Graphiti overview](https://help.getzep.com/graphiti/graphiti/overview) · [Mem0 memory types](https://docs.mem0.ai/core-concepts/memory-types) · [Cognee architecture](https://docs.cognee.ai/core-concepts/architecture)
- [vectorize-io/hindsight](https://github.com/vectorize-io/hindsight) · [thedotmack/claude-mem](https://github.com/thedotmack/claude-mem) · [gastownhall/beads](https://github.com/gastownhall/beads) · [TencentCloud/TencentDB-Agent-Memory](https://github.com/TencentCloud/TencentDB-Agent-Memory)
- `[v2]` [Chroma Foundation](https://www.trychroma.com/foundation) · [Agent Swarms are a Distributed Systems Problem(Fission)](https://www.trychroma.com/engineering/transactions) · [Context-1 研究报告](https://www.trychroma.com/research/context-1)
- `[v2]` [Hindsight: BEAM SOTA 榜单](https://hindsight.vectorize.io/blog/2026/04/02/beam-sota) · [Cognee on BEAM](https://www.cognee.ai/blog/deep-dives/benchmarking-cognee-on-beam)
- [OpenAI Agents SDK Sessions](https://openai.github.io/openai-agents-python/sessions/) · [AWS AgentCore Memory](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/memory.html)

**质证与批评**
- [Zep: Is Mem0 Really SOTA in Agent Memory?](https://blog.getzep.com/lies-damn-lies-statistics-is-mem0-really-sota-in-agent-memory/)
- [Forcepoint: Persistent Memory Poisoning](https://www.forcepoint.com/blog/x-labs/persistent-memory-poisoning-ai-agents) · [WorkOS: Memory and context poisoning](https://workos.com/blog/ai-agent-memory-poisoning)

**论文(作者自报,未复现)**
- [Hindsight (arXiv 2512.12818)](https://arxiv.org/abs/2512.12818) · [Memory OS of AI Agent (2506.06326)](https://arxiv.org/pdf/2506.06326) · [Anatomy of Agentic Memory (2602.19320)](https://arxiv.org/html/2602.19320v1) · [Always-On Agents survey (2606.30306)](https://arxiv.org/pdf/2606.30306) · [LoCoMo-Plus (2602.10715)](https://arxiv.org/html/2602.10715v1) · [Forged Reasoning Attacks on LLM Agent Memory (2607.05029)](https://arxiv.org/html/2607.05029v1)

<p class="note-foot">指标为 2026-08-30/31 通过 GitHub / PyPI / npm API 实测,非二手引用。论文与厂商 benchmark 结果均为作者/厂商自报,未在本机复现。</p>

<p class="note-foot">「2026 最佳记忆框架 Top N」类 SEO 文章与厂商博客已降权,仅作线索。领域变化极快,注意时效。</p>
