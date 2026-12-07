---
title: "Claude Fable 5.1 与 GPT-6 Astra 使用报告"
summary: "任务适配、五档 effort、顾问与执行者分工、并发设置，以及强模型和多个较弱模型之间的取舍。"
publishedAt: "2026-09-09T12:00:00-08:00"
category: "长文"
tags: ["models","workflow","orchestration"]
interactive: "/notes/interactive/model-usage-guide/fable-astra-usage.html"
---
12 个分析章节、31 个独立来源，附任务选择器和同 token 轨迹费用计算器。官方事实、公开测量、用户自述与推断分开标注；配置是文档核对样例，没有付费实测。

任务适配、五档 effort、顾问与执行者分工、并发设置，以及强模型和多个较弱模型的取舍。

官方规格 ／ 有边界的实测 ／ 用户体验 ／ 明确标注的推断

## 01 · 先决定任务结构，再决定模型

<p class="callout">把 Fable 5.1 与 GPT-6 Astra 用在需要判断、纠错和持续执行的环节。日常工作先比较单个强模型的低／中 effort；只有任务能独立拆分，或少数决策明显拖累便宜执行者时，再加编排。</p>

**研究判断**：目前没有足够的同任务、同工具、同预算、多次重复证据，支持“Fable 永远当执行者、Astra 永远当 orchestrator”，也不支持“多开弱模型一定比一个强模型划算”。两者都应进入高难任务的候选池；最终按任务完成质量、人类返工时间和总成本选用。

| 任务形状 | 优先试的组织方式（建议） | 为什么／何时改变 |
| - | - | - |
| 小而明确，有现成测试 | 单 agent：Fable low／medium，或 Astra low／medium；与 Sonnet 5／Terra 比较 | 没有足够独立工作来抵消交接成本。若弱模型已稳定过验收，保留弱模型。 |
| 单条长链，只有少数难点 | Sonnet 5／Opus 5 执行＋Fable 顾问；Astra 顾问可在自建调度器实现 | 减少昂贵模型持续运行的轮次；若每步都需请教，直接让强模型执行。 |
| 多个独立文档、模块、案例 | Fable high 或 Astra medium／high 统筹，2–3 个 Sonnet 5／Terra workers | 并行阅读、局部分析；统筹者负责覆盖与跨模块结论。若合并频繁返工，收回并发。 |
| 稀有 bug、难证明、关键架构 | 一个强模型 high → xhigh；max 仅作升级候选 | 难点在持续推理，不在分摊文件。允许第二个强模型独立尝试不同假设。 |
| 流程与路由完全固定 | 普通代码调度；Luna／Haiku 做抽取，困难项转强模型 | 让便宜模型“发任务”可以，但不要让它单独决定模糊需求、验收和高风险取舍。 |

上表是可验证的起点，不是跑分结论。关键依据包括官方编排机制、厂商的条件性实验以及第三方 effort 观测。 [\[A6\]](https://platform.claude.com/docs/en/about-claude/models/optimizing-for-cost-and-intelligence) [\[O4\]](https://developers.openai.com/api/docs/guides/responses-multi-agent) [\[O5\]](https://learn.chatgpt.com/docs/agent-configuration/subagents) [\[B1\]](https://artificialanalysis.ai/articles/claude-fable-5-1)

### 按你的工作选择起点

- **日常功能／有测试的改动**

  **单 agent medium 起测**。Fable 与 Astra 使用同一任务、同一测试；明确小修改再降 low。需要调查调用点时，加 1 个 Terra／Sonnet worker。若弱模型已过验收，保留弱模型。

- **多来源研究／大量文档**

  **1 个强统筹＋2–3 个 medium workers**。按子问题划分证据面，主 agent 负责口径和反证。low worker 必须有检索验收；跨文档综合留给主 agent。若资料能在一个上下文处理，先比较单模型。

- **复杂 debug／架构抉择**

  **强模型 high → xhigh，单条主线**。额外 agent 只调查独立假设；max 作为有预算的升级实验。工具问题先修工具。连续依赖的调查不要强行分成多个写者。

- **批量抽取／重复任务**

  **普通程序调度，Luna／Haiku 执行**。schema 检查与随机抽查；困难项转 Terra／Sonnet 或旗舰。队列从 2 并发开始，按配额、失败率与 p95 扩容。

- **视觉页面／动画交付**

  **两模型 high 起，实物盲评**。先约束交互与风格，再浏览器验证。Fable xhigh／max 留足输出空间；Astra 要明确视觉细节验收。社区样例不支持固定赢家。

## 02 · 模型、客户端与 effort 的边界

报告对象是 `claude-fable-5-1` 与 `gpt-6-astra`。API 模型、Claude Code／Codex、聊天产品的 intelligence 选项，以及第三方网关是不同层。相同模型名称不保证相同系统提示、工具、effort、缓存、fallback 或额度。

| 核查项 | Claude Fable 5.1 | GPT-6 Astra |
| - | - | - |
| 原生 API effort | low / medium / high / xhigh / max [\[A3\]](https://platform.claude.com/docs/en/build-with-claude/effort) | low / medium / high / xhigh / max；不支持 none [\[O2\]](https://developers.openai.com/api/docs/models/gpt-6-astra) |
| 起始值 | API 与 Claude Code 默认 high；Claude.ai／Cowork 默认 medium（发布说明） [\[A1\]](https://www.anthropic.com/claude-fable-and-mythos-5-1) [\[A3\]](https://platform.claude.com/docs/en/build-with-claude/effort) | 本文建议显式 medium 起测；高难任务 high。此处是建议，不声称所有产品默认相同。 [\[O3\]](https://developers.openai.com/api/docs/guides/reasoning) |
| 上下文与输出 | 1M 上下文，128k 输出；全窗口标准 token 单价 [\[A2\]](https://platform.claude.com/docs/en/models/fable-5-1/whats-new-fable-5-1) | 1,050,000 总窗口；922,000 最大输入、128,000 最大输出；>272k 输入触发全请求长上下文价格 [\[O2\]](https://developers.openai.com/api/docs/models/gpt-6-astra) |
| “不思考” | adaptive thinking 始终开启；low 不等于关闭 [\[A2\]](https://platform.claude.com/docs/en/models/fable-5-1/whats-new-fable-5-1) | 原生 Astra API 没有 none；不可套用 Luna 的 none [\[O2\]](https://developers.openai.com/api/docs/models/gpt-6-astra) [\[O8\]](https://developers.openai.com/api/docs/models/gpt-5.6-luna) |
| 高于 max 的按钮 | ultracode 是 Claude Code 工作流设置，模型请求使用 xhigh；ultrathink 是提示触发，不改 API effort [\[A10\]](https://code.claude.com/docs/en/model-config) | 原生 API 的五档没有 ultra；ChatGPT Work 的 Ultra 会结合最大推理与主动委派，Codex 支持与否取决于模型／客户端 [\[O5\]](https://learn.chatgpt.com/docs/agent-configuration/subagents) |

不要把 Fable high = Astra high 当作等算力实验；这些标签没有统一 token 数、时长或推理深度。比较应同时报告质量、耗时和账单。客户端上下文保留策略也不能当作 API 的上下文规格。

## 03 · 逐档使用：十种组合的任务与升级条件

**已核实**：两家都提供五档。Fable 的 effort 影响整个输出，包括工具使用；Astra 的 reasoning effort 引导推理投入。两者都不是严格 token 预算。硬输出上限与任务总预算必须单独管理。 [\[A3\]](https://platform.claude.com/docs/en/build-with-claude/effort) [\[O3\]](https://developers.openai.com/api/docs/guides/reasoning)

**以下是本报告建议**：并发数是同时工作的 agent 数量起点，不是模型性能测试结果，也不是厂商配额。已有质量基线后逐档调整，每次只改一个变量。

### Claude Fable 5.1

| effort | 适合的任务／角色 | 使用与升降档条件 | 并发起点 |
| - | - | - | - |
| low | 明确抽取、局部修补、已知答案的对照；受约束 worker | 重点检查是否真正查了资料。最新事实任务必须验收检索证据；遇到遗漏约束，升 medium／high。 | 单 agent；有独立任务时 2–3 workers 起测 |
| medium | 日常交互、常规功能、初稿、边界清晰的执行者 | 目标是减少过度展开；若完整性／关键判断失分，升 high。不要因“便宜”把无验收的开放任务都降到这一档。 | 单 agent 或 2 个 workers |
| high | 复杂实现、根因分析、统筹、研究整合的基线 | 先用这一档建立质量基准，再向下扫描。长交付拆成文件或章节，检查截断与实际产物。 | 1 主＋2–3 子；同文件单写者 |
| xhigh | 困难 code review、跨模块推理、持续长任务 | 只有 high 留下可复现质量缺口时升级。别把排队、串行工具慢误判成推理不够。 | 1 个深度执行者；可另配 1 个独立调查者 |
| max | 少数 high／xhigh 解决不了且价值高的问题 | 需预留总输出空间。若只是篇幅更长、测试更多而缺陷不减少，应降档。 | 优先 1 个；多候选必须有选择器和预算 |

### GPT-6 Astra

| effort | 适合的任务／角色 | 使用与升降档条件 | 并发起点 |
| - | - | - | - |
| low | 明确实现、检索后的摘要、规则清楚的操作 | 先确认工具与验收均可用；适合作为“强模型低 effort”成本基线。失败先查缺资料或工具错误。 | 单 agent；独立 worker 2–3 起测 |
| medium | 日常 agentic coding、研究组织、普通 orchestrator | 建议的常用起点。对于拆任务本身简单的工作，没必要让主 agent 每次 max。 | 1 主＋2–3 个较便宜 workers |
| high | 复杂调试、深规划、跨文件因果链、最终关键评审 | 给完整失败证据、反例和成功判据；要求解决当前任务并验证。检查是否因指导文件冲突反复请示。 | 1 主＋有明确任务的辅助者 |
| xhigh | 异步难题、深入审计、难研究问题 | 测量是否改善接受率和漏错率；时延容忍度要足够，不因“后台运行”就自动升级。 | 1 个深度 worker；有限并行假设 |
| max | 最难问题的额外计算候选 | 同样需要验收；没有证据证明 max 对所有工作更优。与 xhigh 比较实际增益而不是回答长度。 | 1 个为起点；限额内独立复核 |

### 升级的原因要先分类

缺资料 → 补检索；工具报错 → 修工具；模型推理走不通 → 升 effort 或换强模型；调用等待很久 → 检查串行依赖、配额与网络；输出截断 → 检查总输出上限。只有第三类直接指向更多推理。重复同样失败却不带新证据地升到 max，通常只是在购买更长的重试。

建议流程：先记录 high 基线；可验证的重复工作尝试 medium，再尝试 low；无法通过明确验收的题回到 high。对特别困难的题比较 xhigh 与 max。升级重跑时固定题目和环境；修复重试时则保留失败日志。这两种实验回答的问题不同。

## 04 · 模型行为如何影响工作方式

### Fable 5.1：长链执行要同时照顾输出与工具节奏

**官方观察**：low 更可能少检索；xhigh／max 长交付可能重复起草；小改动可能整文件重写；隐含独立工具调用可能串行；主 agent 可以在子任务期间继续工作；进度更新需客户端正确接收。 [\[A4\]](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-fable-5-1)

**操作建议**：研究 worker 的完成条件写成“给原文证据及链接”，代码 worker 写成“给最小 patch 与检查结果”。将长篇内容先定结构再分段落盘；把工具等待和模型输出分别计时。对交互式使用，状态可见性也是验收项：用户需要知道它在查什么、卡在哪，而非仅观察终端是否安静。

**集成边界**：Fable 5.1 的 thinking blocks 不能作为旧模型的通用历史；2026-08-31 起创建账户的前缀绑定还会让改写旧消息的回放失效。保存原始历史、追加新消息；换模型时重新提供任务事实与产物摘要。API 返回 refusal、fallback 或截断时，应与正常完成分开记录。 [\[A2\]](https://platform.claude.com/docs/en/models/fable-5-1/whats-new-fable-5-1)

### Astra：边界意识强，需要把持续执行授权说清楚

**官方观察**：Astra 更容易针对歧义提问，对 skills／AGENTS.md 更敏感，委派可能少于预期，代码检查可能超出小改动需要。官方提供异步工具调用与中途 steering；工具仍由应用执行。 [\[O1\]](https://developers.openai.com/api/docs/guides/latest-model)

**操作建议**：明确哪些常规动作已授权、何时才要人类判断、验收通过后何时停止。复杂长任务让它维护目标、已完成项、剩余工作及失败证据；在需要并行时显式指定独立子任务。不要同时写“全程自主完成”和“每步确认”。如果问题是规则冲突，升级 effort 不会消除冲突。

### 两者都能做 orchestrator，也都值得亲自做难题

**推断**：统筹角色最需要的是把模糊目标变成可验证任务、发现子结果不一致、重新分配工作。这不意味着统筹一定最耗推理。一个复杂 bug 的执行者可能比整理三个搜索结果的主 agent 更需要 high／xhigh。分配 effort 应看当前决策难度，而不是职位高低。

对于前端／动画，应把布局、交互、物理或视觉约束写成验收，再让模型用浏览器检查实际产物。对于数据分析，应让代码计算而非让模型“心算”整表。对于研究，应保留反证与来源日期。没有工具反馈，较高 effort 也只是对不完整输入做更久的判断。

## 05 · 官方实测、独立测试与用户体验

证据分三层：**官方规格**能确认参数与产品机制；**实测／自测**只在其任务和环境内成立；**体验帖**用于发现待验证的行为。全文的“建议／推断”是从这些证据推导的使用起点，未冒充本机模型 A/B 测试。

### 当前同版本综合指数

| AA 当前页面，v4.3 | 展示分数（整数） | 每指数任务成本 | 输出速度 |
| - | - | - | - |
| Fable 5.1，max，default fallback | 53 | $7.63 | 67.6 tokens/s [\[B3\]](https://artificialanalysis.ai/models/claude-fable-5-1) |
| GPT-6 Astra，max | 53 | $3.26 | 53.6 tokens/s [\[B2\]](https://artificialanalysis.ai/models/gpt-6-astra) |

这是读取时的动态快照。显示整数相同，不等于潜在分数、置信区间或各子项相同。输出速度也不是任务完成速度；Astra 在这组任务的平均成本更低，不能据此推断所有 API 工作或订阅都更便宜。

Fable 的发布文章记录了旧版指数下 xhigh 为 65 分、$2.72／任务，max 为 66 分、$3.76／任务；五档总输出从 13.1M 到 143.7M，且约 4% 输出来自 fallback。它说明更高 effort 可能大量增加成本，而非证明今天仍是那组分数。不能拿发布时 66 与当前 Astra 53 相减。 [\[B1\]](https://artificialanalysis.ai/articles/claude-fable-5-1)

### 最接近编排决策的厂商实验

Anthropic 的内部超长语料实验包含 14 个 Python 包、21.6M tokens、130 个植入缺陷。Fable 5.1 统筹 25 个 Sonnet 5 workers，耗时约 2.3 小时，单模型约 15–20 小时；成本少 47%–55%，但准确性低 10–12 个百分点。另有内部编码实验中 Opus 5＋Fable 顾问比 Opus 单独高 3.5 个百分点；图表任务上顾问组合却以约 2.6 倍成本取得与 Fable medium 接近的成绩。**这些是条件性内部结果，不是普遍收益**。 [\[A6\]](https://platform.claude.com/docs/en/about-claude/models/optimizing-for-cost-and-intelligence)

这组证据改变了推荐顺序：先有单模型 effort 曲线，再判断混合模式是否值得。文中的 25 不能抄成个人代码库的最佳并发；超长语料与普通修复是不同工作负载。

### 可定位的使用体验与反证

| 来源与样本 | 原作者观察 | 能支持什么／不能支持什么 |
| - | - | - |
| Simon Willison：Fable，同一 SVG 提示，各档一次 | low 1,998 输出 tokens、23.8 秒；medium 1,977、23 秒；high 2,612、29.6 秒；xhigh 36,767、471 秒；max 65,927、834 秒。 [\[U1\]](https://simonwillison.net/2026/Sep/1/claude-fable-5-1/) | max 被作者认为更精致，但成本／时延跃升。单提示不是编码、写作或所有视觉任务的总体结论；无可见思考文本不证明内部完全没推理。 |
| Simon Willison：Astra，各 effort 的 SVG | 作者认为 Astra low 的成品优于其 GPT-5.6 Sol 各档成品；列出 low 成本 9.55 美分。 [\[U2\]](https://simonwillison.net/2026/Sep/4/astra-pelicans/) | 支持把“强模型低 effort”纳入候选。原文 Sol 价格与当前官方表不一致，本文不拿旧单价做当前预算。 |
| TECHSY：14 个 matched 短任务，low | 三模型都过 14/14；Fable 5.1 合计 $0.14693，Opus 5 $0.080725。 [\[U3\]](https://techsy.io/en/blog/claude-fable-5-1) | 短任务可能不需旗舰。OpenRouter 路由、计量及小样本限制了外推；报告未复现其账单或测试。 |
| Reddit / KrstABot：同视频重建 HTML | 作者报 Fable $22.70／9.4M tokens，Astra $23.41／7.6M；Astra 会在素材不全时提问。 [\[U4\]](https://www.reddit.com/r/hermesagent/comments/1w9y3q2/the_rematch_you_asked_for_gpt6_astra_vs_fable_51/) | 总 tokens 更少不必然更便宜。effort 与缓存明细不足；作者有平台利益关系，不当作独立机构基准。 |
| Reddit / shniydder：弹簧走扶梯，两者 max | Astra 较快但有穿模；Fable 视觉更真实，却耗完五小时窗口并遇输出上限。 [\[U5\]](https://www.reddit.com/r/ClaudeCode/comments/1w8m0ho/fable_51_vs_astra/) | 提醒同时验收效果、截断和额度；一个动画不能推出“Fable 所有前端更好”或固定速度倍数。 |
| Reddit / AironParsMan：迁移后的质量日志自述 | 每工作项 findings 从 1.16 到 4.22；作者承认任务更复杂、验证也变严。 [\[U6\]](https://www.reddit.com/r/Anthropic/comments/1wae3gh/fable_51_is_starting_to_look_like_opus_51_for_us/) | 反证“新模型必然更可靠”。相关性不能归因于模型退化，需相同任务回放。 |

证据不足的部分：两模型在相同 harness 下的完整五档×并发×角色对照，以及生产团队多周返工率。本报告不据社区热度填补这些空白，也不把厂商精选客户证言当作用户总体口碑。

## 06 · 四种组织方式：单执行者、顾问、统筹、廉价调度

### 01　强模型作为完整执行者

**建议**：当下一步取决于刚拿到的结果，或所有步骤共享一套复杂状态，让 Fable high／Astra high 直接完成调查、修改、验证。它看到连续证据，不必让便宜模型压缩关键线索。代价是每轮都用强模型；如果后半段变成清晰的机械工作，可在任务边界换 worker。

### 02　便宜模型执行，强模型做 advisor

**建议**：Sonnet 5 medium／high 或 Terra medium 执行日常循环；只在决定方案、重复失败、关键完成检查时请强模型。持续记录“需要帮助却没请求”的漏检和每任务咨询次数。弱模型不会可靠地知道自己不知道什么，因此测试失败、违反 schema、出现矛盾应由程序触发升级。

**产品事实**：Anthropic advisor 是服务端工具，顾问看到完整对话，自己没有工具；可设每请求调用上限。它不是有独立证据的审计员。Claude Code 的 advisor 与自定义 API 配置也不是同一套控制面。 [\[A7\]](https://platform.claude.com/docs/en/agents-and-tools/tool-use/advisor-tool) [\[A8\]](https://code.claude.com/docs/en/advisor)

### 03　强模型统筹，多个便宜 workers 执行

**建议**：主 agent 先写任务边界、输入材料与验收；workers 按模块或文档组独立调查。主 agent 同期做覆盖清单、跨模块接口检查与结果整合。每个 worker 返回“结论＋证据位置＋检查结果＋未解项”，避免把整段过程倾倒回主上下文。

写代码时要让“文件归属”与“接口契约”先明确。两个 agent 同时改同一组件，一方重命名另一方还在依赖的函数，增加的可能是合并时间。跨目录也不自动独立：共享 schema、lockfile、数据库或浏览器会话都可能构成串行边界。

### 04　较弱模型／普通代码驱动多个强模型

**有条件推荐**：若只是将已批准的三个固定任务入队、等待、收集文件，用普通程序或低成本路由器就够。若路由器还要决定需求解释、判断方案对错、把多个不一致结果融合成一个结论，它已经是实质 orchestrator，应使用更强模型或加独立判定器。

多个强模型可以独立尝试不同假设，再由测试选解；不必每个候选都继承第一位作者的解释。跨模型检查有助于发现不同错误，但“两个模型同意”不能代替验收。顾问继承全文与独立审查只看需求／产物是两种不同实验设计。

### 任务交接契约（建议模板）

```
目标：完成 [明确子任务]，用于 [上游目标]。
输入：固定版本／commit、证据文件、已确认约束。
边界：只读，或仅允许修改 [文件集合]；不要扩大范围。
接口：必须满足 [schema／函数契约／产物格式]。
验收：运行 [具体检查]；返回结果与可定位证据。
预算：至多 [轮次／时间／成本]，到点返回部分结果与原因。
升级：重复失败、证据矛盾、需要改共享接口时请求主 agent 判断。
交付：结论、产物路径、检查结果、失败尝试、尚未解决的问题。
```

## 07 · 并发：区分机制、数量和资源限制

| 机制 | 控制的是什么 | 实际约束 |
| - | - | - |
| 并行工具调用 | 一个 agent 一轮请求多个独立工具 | 不等于多个推理 agent；只在无依赖时合并工具。 |
| 异步工具调用 | 工具执行期间模型还能推进其他工作 | 应用要追踪 call ID 与 pending 状态；不应重复执行有副作用的工具。 [\[O1\]](https://developers.openai.com/api/docs/guides/latest-model) |
| OpenAI 原生 Multi-agent API | max_concurrent_subagents，默认 3；不含 root，含全部后代 | 文档说明原生子 agent 共享请求模型／工具；不要把此字段当作混合模型配置。 [\[O4\]](https://developers.openai.com/api/docs/guides/responses-multi-agent) |
| Codex 本地子 agent | agents.max_concurrent_threads_per_session；不含主线程 | 控制打开的子线程，不同于正在发 API 请求数；可为子 agent 配模型及 effort。 [\[O5\]](https://learn.chatgpt.com/docs/agent-configuration/subagents) |
| Claude Managed Agents | 文档上限 25 并发线程，advisor 咨询线程豁免 | 这是托管平台限制，不是 Messages API 或 Claude Code 的统一并发上限。 [\[A11\]](https://platform.claude.com/docs/en/managed-agents/multiagent-orchestration) |
| 自建队列／Claude 编排示例 | 队列、运行槽、总任务数分别限制 | 官方示例 MAX_CONCURRENT=10 是示例常量，不是 Fable 5.1 调优结果。 [\[A13\]](https://platform.claude.com/docs/en/build-with-claude/mid-conversation-effort-example) |

兼容性细节：Astra 模型指南列出支持 multi-agent，而通用 Multi-agent 页开头仍以 GPT-5.6 家族描述 beta 可用性；报告采用模型指南的支持声明，保留此文档不同步现象。实际账户权限与 beta 请求仍需运行确认。 [\[O1\]](https://developers.openai.com/api/docs/guides/latest-model) [\[O4\]](https://developers.openai.com/api/docs/guides/responses-multi-agent)

### 建议的并发阶梯

| 场景 | 起点 | 扩容条件 | 缩容信号 |
| - | - | - | - |
| 日常交互＋局部写代码 | 1 主＋0–1 子 | 出现有价值的独立读任务 | 用户等待主要在统筹；交接比实际工作长 |
| 独立研究、模块扫描 | 1 主＋2–3 子 | 按 2 → 3 → 4 扫描，每档记录质量和总时间 | 重复检索、引用互相复制、整合遗漏 |
| 跨模块实现 | 1 主＋2 个隔离 workers | 接口固定、各自检查通过，主 agent 能及时合并 | 共享文件冲突、环境互扰、返工增加 |
| 高难推理候选 | 1 个；另开最多 1 个不同假设候选起测 | 有程序或人类能选出更好的解 | 答案多了但无法区分对错 |
| 大批量固定输入 | 队列 2 起，逐渐 4／8；按配额定 | throughput 提升且 429、p95、失败率可接受 | 配额抖动、成本尾部扩大、重试堆积 |

**不要把 8 个终端当成 8 倍吞吐**。实际容量受账号 RPM／token 配额、子任务独立性、浏览器／数据库连接、CPU 和主 agent 整合速度限制。Claude 的限流分 RPM、ITPM、OTPM，缓存读取多数不计入 ITPM；OpenAI 要按组织／项目／模型池检查限制，不能搬用 Claude 的缓存计量规则。 [\[A12\]](https://platform.claude.com/docs/en/api/rate-limits) [\[O9\]](https://developers.openai.com/api/docs/guides/rate-limits)

### 可计算的初始容量（推导，不是服务保证）

```
稳态每分钟请求率 r ≈ 并发 API 请求数 C × 60 / 平均请求耗时 L（秒）
r ≤ min(RPM, ITPM / 每请求限流口径输入, OTPM / 每请求输出)
因此 C ≲ L/60 × min(以上三个上限)
模型池共享配额时先合计各角色消耗；还要留主 agent 与重试余量。
这是分开限制 I/O 时的估算；若平台使用合并 TPM，改用 TPM / 每请求限流 token 总量。
突发、动态限流与长尾输出仍可能导致 429。
```

例如，*假设*剩余输出配额 60k tokens/min，每次输出 10k、平均耗时 30 秒，输出维度稳态约支持 3 个 API 请求同时运行。预留 30% 余量后从 2 开始测试。此例不是任何模型的官方限额；agent 可能在等工具，此时活跃 agent 数与 API 并发数不同。

## 08 · 成本：旗舰低 effort 与多个弱模型如何比较

以下为标准、全球路由、USD／百万 tokens 的公开单价快照。未计搜索、运行容器、额外工具、税、区域或服务层费用；订阅额度不按这张表直接换算。

| 模型 | 新输入 | 缓存读 | 缓存写¹ | 输出（含推理计量） |
| - | - | - | - | - |
| Fable 5.1 | 10 | 0.25 | 12.50 | 50 |
| Opus 5 | 5 | 0.50 | 6.25 | 25 |
| Sonnet 5 | 2 | 0.20 | 2.50 | 10 |
| Haiku 4.5 | 1 | 0.10 | 1.25 | 5 |
| Astra，≤272k 输入 | 10 | 1 | 12.50 | 50 |
| Astra，>272k 输入 | 20 | 2 | 25 | 75 |
| Terra，≤272k 输入 | 2 | 0.20 | 2.50 | 12 |
| Luna，≤272k 输入 | 0.20 | 0.02 | 0.25 | 1.20 |

¹ Claude 为 5 分钟写缓存；1 小时写价是基础输入的 2 倍。OpenAI 栏为其标准写价。Sonnet 5 当前 $2／$10 已成为标准价，不应沿用原定涨价。 [\[A5\]](https://platform.claude.com/docs/en/about-claude/pricing) [\[O6\]](https://developers.openai.com/api/docs/pricing)

**推导**：若某次有效读取缓存为 200k，Fable 对这部分收 $0.05，Astra 短上下文收 $0.20；但多生成 10k 输出就要多 $0.50（两者短上下文）。缓存优势可以被额外起草、工具轮次或重试抵消。反过来，强模型即使每 token 贵，也可能通过少走弯路降低任务总成本。

初始缓存写入也要算进去。不要假定 4 个新 worker 会立即共享一个已命中的前缀；分支的提示、工具、角色和写入时序都可能不同。跨厂商切换时只迁移公开任务事实与产物，不能携带 provider 的不透明 reasoning 状态作为通用上下文。

### 比较相同 token 轨迹的单价差

单位：千 tokens。仅算一次请求；两种模型使用同样 token 数是假设，不是预测。完整窗口条件还包括系统及工具输入。

- 新输入 10 · 缓存读取 200 · 缓存写入 0 · 总输出 10
- Fable 5.1 **$0.650**
- Astra 短上下文 **$0.800**

输入合计 210k；不含额外工具费用。缓存读与写为不同 token 类别，勿重复计数。

### 应优化的分母是“被接受的任务”

```
有效任务成本 = 全部尝试、主 agent、workers、顾问、复核、工具成本之和
               / 最终通过验收的任务数

低成本执行＋按需升级：E[cost] = C_worker + p_escalate × C_frontier + C_verify
两个候选同时跑：       cost = C_candidate1 + C_candidate2 + C_select
并行节省的是等待时间，通常不会自动减少这两个候选的 token 账单。
```

建议再并列记录人类主动分钟数、p50／p95 完成时间、上线前后漏错率。多个 worker 的错误不一定独立；即使假设独立，n 个候选“至少一个正确”的概率也不能转化为交付成功率，除非选择器真能认出正确答案。

## 09 · 可直接参考的 API 与 CLI 配置

以下是按已读取文档编写的配置样例与起始值，**未发起付费推理验证**。没有更改本机模型配置。设置是否生效应看实际请求、响应元数据或客户端任务列表；组织上限、网关和老版本都可能改变有效值。

### Claude Code：单执行者／顾问模式

```
# 常规工作：先比较 medium 与 high
claude --model claude-fable-5-1 --effort medium

# 连续复杂任务基线
claude --model claude-fable-5-1 --effort high

# 弱一些的执行者 + Fable 顾问；可能额外消耗 usage credits
claude --model claude-sonnet-5 --effort medium --advisor claude-fable-5-1
```

`--advisor` 是官方记录的实验功能，Fable 5.1 顾问要求 Claude Code ≥2.1.255，另需账户访问和适用的 credits 同意。它不出现在普通 `--help` 中；后台不满足条件时可能不启用顾问。不要把“命令启动成功”当作顾问已运行。 [\[A8\]](https://code.claude.com/docs/en/advisor)

### Claude Code：明确 worker 的模型与 effort

```
# 示例文件：.claude/agents/scoped-worker.md
---
name: scoped-worker
description: 执行接口已明确、可独立验收的局部代码任务
model: claude-sonnet-5
effort: medium
isolation: worktree
maxTurns: 30
---
仅处理分配的文件与行为。先读附近实现，再作局部修改。
返回变更、测试结果、产物路径与未解决项；共享接口变化交回主 agent。
```

字段来自官方子 agent 文档；30 轮是建议上限，命中上限代表部分完成。需要独立任务与 Git 环境才适合 worktree；它不会隔离共享数据库或浏览器。 [\[A9\]](https://code.claude.com/docs/en/sub-agents)

### Codex：Astra 主 agent＋Terra workers

```
# 示例：项目 .codex/config.toml，不要覆盖现有文件
model = "gpt-6-astra"
model_reasoning_effort = "medium"

[agents]
enabled = true
max_concurrent_threads_per_session = 3
default_subagent_model = "gpt-5.6-terra"
default_subagent_reasoning_effort = "medium"
```

并发 3 不含主线程。显式 spawn 及自定义 agent 文件可能覆盖默认值，所以应同时检查各子任务的 model 与 effort。当前文档推荐明确请求委派，或在适用项目指导中授权；仅开启工具不会保证自动分工。 [\[O5\]](https://learn.chatgpt.com/docs/agent-configuration/subagents)

```
建议任务指令：
请用两个独立子 agent 检查模块 A 与模块 B，均使用 Terra medium。
主 agent 同期检查共享接口；子 agent 返回代码路径、证据和验证结果。
不要同时修改共享文件；只有独立任务才委派。最终由主 agent 整合并验收。
```

### 基础 API：显式 effort 和输出空间

```
# Python / Anthropic SDK；64k 是高难任务实验起点，不是固定消耗
response = anthropic.Anthropic().messages.create(
    model="claude-fable-5-1",
    max_tokens=64000,
    output_config={"effort": "high"},
    messages=[{"role": "user", "content": task}],
)

# Python / OpenAI SDK；工具调用使用 Responses
response = OpenAI().responses.create(
    model="gpt-6-astra",
    reasoning={"effort": "medium"},
    max_output_tokens=64000,
    input=task,
)
```

样例假定已导入 SDK、凭证由环境提供、`task` 已定义。工具定义和执行循环未包含。两者上限包括推理与可见回复；不能只按最终文字长度设置。Astra 不传 `temperature`／`top_p`；Fable 5.1 不支持强制 `tool_choice: any/tool`。 [\[A2\]](https://platform.claude.com/docs/en/models/fable-5-1/whats-new-fable-5-1) [\[A3\]](https://platform.claude.com/docs/en/build-with-claude/effort) [\[O1\]](https://developers.openai.com/api/docs/guides/latest-model) [\[O3\]](https://developers.openai.com/api/docs/guides/reasoning)

### OpenAI 原生同模型多 agent（与上面的 Codex 混合模型不同）

```
response = OpenAI().beta.responses.create(
    model="gpt-6-astra",
    reasoning={"effort": "medium"},
    input="用两个独立子 agent 分别检查需求与实现，再汇总证据。",
    multi_agent={"enabled": True, "max_concurrent_subagents": 2},
    betas=["responses_multi_agent=v1"],
)
```

这是 beta 文档形状，需支持该接口的 SDK 和账户权限；Astra 可用性以模型指南为依据，通用页版本差异见前节。此结构未提供“子模型=Terra”；混合模型应走 Codex 自定义角色或外部 orchestration。 [\[O1\]](https://developers.openai.com/api/docs/guides/latest-model) [\[O4\]](https://developers.openai.com/api/docs/guides/responses-multi-agent)

### Claude API advisor：调用成本要有边界

```
response = anthropic.Anthropic().beta.messages.create(
    model="claude-sonnet-5",
    max_tokens=32000,
    output_config={"effort": "medium"},
    betas=["advisor-tool-2026-03-01"],
    tools=[{
        "type": "advisor_20260301", "name": "advisor",
        "model": "claude-fable-5-1", "max_uses": 2,
        "max_tokens": 16000,
        "caching": {"type": "ephemeral", "ttl": "5m"}
    }],
    messages=[{"role": "user", "content": task}],
)
```

2 次与 16k 为保守实验值；`max_uses` 是每请求上限，应用还须管整任务预算。Fable 顾问结果可能以不透明形式返回，原样续传；不要假定能读取建议全文。上例没有给顾问自行添加未文档化的 effort 字段。 [\[A7\]](https://platform.claude.com/docs/en/agents-and-tools/tool-use/advisor-tool)

API 可显式开顾问缓存，上例已开启；Claude Code 当前 advisor 文档则说明顾问每次重新读取完整对话。API 的缓存／调用上限配置不能直接当作 Claude Code 已提供的设置。 [\[A7\]](https://platform.claude.com/docs/en/agents-and-tools/tool-use/advisor-tool) [\[A8\]](https://code.claude.com/docs/en/advisor)

### 同一会话中改 effort，避免重写旧前缀

```
# Fable：beta header mid-conversation-output-config-2026-07-01
# 保留原历史，追加到下一条 user 之前：
{"role": "system", "content": [], "output_config": {"effort": "low"}}

# Astra：保留 request-level reasoning.effort，向 input 追加：
{"type": "configuration_update", "reasoning": {"effort": "high"}}
```

Fable per-message effort 是 beta。Astra 的更新仅适用于 standard、single-agent；不能直接与原生 multi-agent、自动 compaction／truncation 组合，响应上的 request-level effort 也不代表更新后的值。需要记录更新事件。跨模型的切换不属于这两个机制。 [\[A3\]](https://platform.claude.com/docs/en/build-with-claude/effort) [\[O3\]](https://developers.openai.com/api/docs/guides/reasoning)

## 10 · 五个可执行的工作配方

以下均为推荐方案。模型不是强制绑定：已有某一方的高质量工作流时，先用同一任务测新方案，避免同时改模型、工具和流程。

| 工作 | 角色与 effort | 执行方式 | 验收与切换点 |
| - | - | - | - |
| 日常功能开发 | Fable medium 或 Astra medium；明确小改可 low | 一个主执行者；需要时 1 个便宜 agent 查调用点 | 针对行为的测试＋最小 diff。遗漏需求升 high；环境错误修环境。 |
| 复杂故障诊断 | Fable high／xhigh 或 Astra high／xhigh | 主 agent 复现；1 个辅助 agent 独立查另一条假设；单人落修复 | 必须解释触发链、给失败→通过证据。两次尝试无新证据，重建假设而非盲重试。 |
| 深度研究报告 | Fable high 或 Astra medium／high 统筹；Sonnet 5／Terra medium 取证 | 分配互不重叠来源／子问题；主 agent 找矛盾、确认口径；末尾复核引用 | 证据支持断言、年份一致、反证完整。low 只用于资料已给定的提取；不能省掉检索验收。 |
| 前端／动画／文档交付 | 两者 high 起，若确有质量增益用 xhigh | 先给设计与交互约束；小范围构建→浏览器或渲染→修正；长文分章保存 | 按屏宽、交互、视觉和内容四项验收。不要以动画 demo 单样本决定全局模型。 |
| 批量分类／提取 | Luna low／none 或 Haiku，边界任务 Terra／Sonnet；困难项转旗舰 | 程序分片、schema 验证、抽样盲审；小并发开始扫吞吐 | 字段正确率与漏报率达到阈值。低置信度不能是唯一升级信号，增加规则与随机复查。 |

### 一个跨两家的混合例子

**推断方案**：Astra high 梳理跨模块约束，Sonnet 5 medium 完成已明确的小任务，Fable high 只看最终需求、diff 和测试日志做独立复核。反向配置同样合理。该方案需要外部调用／桥接，不是填一个原生 multi-agent 字段就能跨厂商运行。

成本是多套认证、日志与工具协议、跨模型交接损失、额外评审轮次。只在盲测发现互补错误时保留；如果第二模型只重复第一模型结论，或人类处理争议的时间更多，回到单栈。

## 11 · 如何用小实验决定你的默认设置

**建议实验协议**：从真实工作选 20 个任务，分为局部修改、难调试、多源研究、视觉交付四类，每类 5 个；权重按实际工作占比调整。预先写验收，冻结输入和工具版本。研究题保留查阅时间与来源快照，代码题每次从同一干净提交启动，避免前一次解法污染下一次。

1. **先比较单模型**：两模型分别 low／medium／high，20×2×3=120 次候选运行。若预算有限，先用每类 2 题筛选；这只是筛选，不是最终接受结论。
2. **只在难题测试 xhigh／max**：用未解决及反复失分的子集，保留同预算的 high 对照。不要只报告升级成功的题。
3. **固定模型再扫并发**：在可拆任务上比较 0、1、2、3 个子 agent。报告总任务时间，包括拆分、等待、合并和返工。
4. **再比组织方式**：单强模型低 effort、单便宜模型、便宜执行＋强顾问、强统筹＋便宜 workers；总预算和验收必须一致。
5. **候选重复 3 次**：这是检查随机波动的起点，不足以证明细小优势。用配对比较、任务级 bootstrap 区间，未区分开的结果报告为未定。

| 记录 | 最少字段 |
| - | - |
| 运行身份 | 日期、model ID、请求与有效 effort、客户端版本、工具、fallback、上下文模式 |
| 费用 | 新输入、缓存写／读、输出／推理、工具、主／子／advisor 分项；失败尝试也算 |
| 质量 | 完整通过／部分／失败、漏错、引用错误、越界修改、截断 |
| 时间 | 端到端 p50／p95、工具等待、整合、人类主动分钟 |
| 编排 | 并发峰值、总子任务数、顾问咨询率、重复工作、合并冲突、升级原因 |

接受标准示例：关键错误不增加；同等质量下有效任务成本或人类时间下降至少 15%；p95 满足你的等待容忍度。**15% 是建议的实用阈值，不是统计显著性结论**。若最大价值在质量而非成本，应事先允许适当加价并写出上限。

代码与数据优先程序验证；文字／视觉可盲审，先用少量人工样本校准 LLM judge。最终 reviewer 不应看到作者自我评价；顾问读取原对话不算独立复核。没有合理选择器时，增加候选数很可能只是增加需要读的内容。

## 12 · 适用范围、未决问题与资料口径

核查截至 **2026-09-09，America/Los_Angeles**。主要面向个人开发者与小团队的 coding、研究、知识工作及 agent 编排；覆盖 API、自建 harness、Claude Code 和 Codex，聊天产品只讨论会改变实验口径的部分。

已读取官方页面和列出的原作者文章／帖子；Reddit 的索引绝对日期与正文相对时间显示不一致，保留索引日期而不推断精确发布时刻。社区帖子按原始任务去重，例如同一弹簧动画跨版转发只计一个案例。体验样本为目的性取样，不代表全部用户。

未执行这两个模型的付费 A/B、没有实测每档在你的代码库的成功率，也未对订阅账户的配额与 advisor credits 作认证核查。配置样例是文档核对，页面交互验证与模型运行验证必须区分。

仍需本地实测的关键问题：Astra 与 Fable 在你的高频任务上的 Pareto 曲线；Fable low 的检索完整性；弱执行者漏咨询比例；混合模型是否降低独立漏错；并发扩大后主 agent 是否成为瓶颈。任何一项结果都可能改变上文默认建议。

**推荐采用顺序**：显式模型／effort → 验收与费用日志 → 修缓存与工具反馈 → 单模型向下扫 effort → 再试顾问或少量并发 → 只有实测收益才扩大部署。

## 13 · 来源与参考

正文编号直接跳转原始来源。官方机制以对应 API／客户端文档为准；测量数字属于发布者的实验，不代表本报告已复现。

<div class="rows"><div class="row"><strong>A1</strong><span>Anthropic · <a href="https://www.anthropic.com/claude-fable-and-mythos-5-1">Introducing Claude Fable 5.1 and Claude Mythos 5.1</a><small>2026-09-01 · 官方发布／厂商测试与客户证言 · 访问：2026-09-09</small></span></div><div class="row"><strong>A2</strong><span>Anthropic · <a href="https://platform.claude.com/docs/en/models/fable-5-1/whats-new-fable-5-1">What’s new in Claude Fable 5.1</a><small>动态文档 · 规格、API 不兼容项 · 访问：2026-09-09</small></span></div><div class="row"><strong>A3</strong><span>Anthropic · <a href="https://platform.claude.com/docs/en/build-with-claude/effort">Effort</a><small>动态文档 · 五档 effort、per-message 配置 · 访问：2026-09-09</small></span></div><div class="row"><strong>A4</strong><span>Anthropic · <a href="https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-fable-5-1">Prompting Claude Fable 5.1</a><small>动态文档 · 模型行为与缓解方法 · 访问：2026-09-09</small></span></div><div class="row"><strong>A5</strong><span>Anthropic · <a href="https://platform.claude.com/docs/en/about-claude/pricing">Pricing</a><small>动态文档 · 标准 API 价格与缓存 · 访问：2026-09-09</small></span></div><div class="row"><strong>A6</strong><span>Anthropic · <a href="https://platform.claude.com/docs/en/about-claude/models/optimizing-for-cost-and-intelligence">Optimizing for cost and intelligence</a><small>动态文档 · 内部配对实验；非公开排行榜 · 访问：2026-09-09</small></span></div><div class="row"><strong>A7</strong><span>Anthropic · <a href="https://platform.claude.com/docs/en/agents-and-tools/tool-use/advisor-tool">Advisor tool</a><small>动态文档 · API advisor、调用上限、缓存 · 访问：2026-09-09</small></span></div><div class="row"><strong>A8</strong><span>Anthropic · <a href="https://code.claude.com/docs/en/advisor">Escalate hard decisions with the advisor tool</a><small>动态文档 · Claude Code advisor 与 API 的区别 · 访问：2026-09-09</small></span></div><div class="row"><strong>A9</strong><span>Anthropic · <a href="https://code.claude.com/docs/en/sub-agents">Create custom subagents</a><small>动态文档 · 子 agent model、effort、隔离 · 访问：2026-09-09</small></span></div><div class="row"><strong>A10</strong><span>Anthropic · <a href="https://code.claude.com/docs/en/model-config">Model configuration</a><small>动态文档 · CLI effort、ultracode、ultrathink · 访问：2026-09-09</small></span></div><div class="row"><strong>A11</strong><span>Anthropic · <a href="https://platform.claude.com/docs/en/managed-agents/multiagent-orchestration">Multiagent orchestration</a><small>动态文档 · Managed Agents 的线程限制 · 访问：2026-09-09</small></span></div><div class="row"><strong>A12</strong><span>Anthropic · <a href="https://platform.claude.com/docs/en/api/rate-limits">Rate limits</a><small>动态文档 · RPM／ITPM／OTPM 与缓存计量 · 访问：2026-09-09</small></span></div><div class="row"><strong>A13</strong><span>Anthropic · <a href="https://platform.claude.com/docs/en/build-with-claude/mid-conversation-effort-example">Build an orchestration mode</a><small>动态文档 · 示例并发值不是模型推荐值 · 访问：2026-09-09</small></span></div><div class="row"><strong>O1</strong><span>OpenAI · <a href="https://developers.openai.com/api/docs/guides/latest-model">Using GPT-6 Astra</a><small>动态文档 · Astra 专属行为、工具与提示 · 访问：2026-09-09</small></span></div><div class="row"><strong>O2</strong><span>OpenAI · <a href="https://developers.openai.com/api/docs/models/gpt-6-astra">GPT-6 Astra Model</a><small>动态文档 · effort、上下文、输出上限 · 访问：2026-09-09</small></span></div><div class="row"><strong>O3</strong><span>OpenAI · <a href="https://developers.openai.com/api/docs/guides/reasoning">Reasoning models</a><small>动态文档 · effort、configuration_update 兼容边界 · 访问：2026-09-09</small></span></div><div class="row"><strong>O4</strong><span>OpenAI · <a href="https://developers.openai.com/api/docs/guides/responses-multi-agent">Multi-agent</a><small>动态文档 · 原生多 agent API、默认并发、同模型 · 访问：2026-09-09</small></span></div><div class="row"><strong>O5</strong><span>OpenAI · <a href="https://learn.chatgpt.com/docs/agent-configuration/subagents">Subagents</a><small>动态文档 · Codex 配置、继承与 Ultra · 访问：2026-09-09</small></span></div><div class="row"><strong>O6</strong><span>OpenAI · <a href="https://developers.openai.com/api/docs/pricing">Pricing</a><small>动态文档 · 短／长上下文与其他模型价格 · 访问：2026-09-09</small></span></div><div class="row"><strong>O7</strong><span>OpenAI · <a href="https://developers.openai.com/api/docs/models/gpt-5.6-terra">GPT-5.6 Terra Model</a><small>动态文档 · 低成本执行模型定位 · 访问：2026-09-09</small></span></div><div class="row"><strong>O8</strong><span>OpenAI · <a href="https://developers.openai.com/api/docs/models/gpt-5.6-luna">GPT-5.6 Luna Model</a><small>动态文档 · 高吞吐、窄任务模型定位 · 访问：2026-09-09</small></span></div><div class="row"><strong>O9</strong><span>OpenAI · <a href="https://developers.openai.com/api/docs/guides/rate-limits">Rate limits</a><small>动态文档 · 按项目及模型核查配额 · 访问：2026-09-09</small></span></div><div class="row"><strong>B1</strong><span>Artificial Analysis · <a href="https://artificialanalysis.ai/articles/claude-fable-5-1">Claude Fable 5.1 tops the Intelligence Index</a><small>2026-09-01 · 发布时跨 effort 实测，含 fallback · 访问：2026-09-09</small></span></div><div class="row"><strong>B2</strong><span>Artificial Analysis · <a href="https://artificialanalysis.ai/models/gpt-6-astra">GPT-6 Astra (max) model analysis</a><small>动态页面／v4.3 · 当前综合指数、成本和速度快照 · 访问：2026-09-09</small></span></div><div class="row"><strong>B3</strong><span>Artificial Analysis · <a href="https://artificialanalysis.ai/models/claude-fable-5-1">Claude Fable 5.1 (max with fallback) model analysis</a><small>动态页面／v4.3 · 当前综合指数、成本和速度快照 · 访问：2026-09-09</small></span></div><div class="row"><strong>U1</strong><span>Simon Willison · <a href="https://simonwillison.net/2026/Sep/1/claude-fable-5-1/">Claude Fable 5.1 made me a really nice animated pelican</a><small>2026-09-01 · 本人实验；同一 SVG 提示五档结果 · 访问：2026-09-09</small></span></div><div class="row"><strong>U2</strong><span>Simon Willison · <a href="https://simonwillison.net/2026/Sep/4/astra-pelicans/">The Pelican comparison grid for Astra is pretty interesting</a><small>2026-09-04 · 本人实验；SVG 审美判断 · 访问：2026-09-09</small></span></div><div class="row"><strong>U3</strong><span>Mert Batur / TECHSY · <a href="https://techsy.io/en/blog/claude-fable-5-1">Claude Fable 5.1 Review: We Metered It Against Fable 5 and Opus 5</a><small>2026-09-02 · 作者自测 14 个短任务，OpenRouter 计量 · 访问：2026-09-09</small></span></div><div class="row"><strong>U4</strong><span>u/KrstABot / Reddit · <a href="https://www.reddit.com/r/hermesagent/comments/1w9y3q2/the_rematch_you_asked_for_gpt6_astra_vs_fable_51/">GPT-6 Astra vs Fable 5.1 in Hermes</a><small>索引标记 2026-09-07 · 单任务自述；作者披露在 Atomicbot 任职 · 访问：2026-09-09</small></span></div><div class="row"><strong>U5</strong><span>u/shniydder / Reddit · <a href="https://www.reddit.com/r/ClaudeCode/comments/1w8m0ho/fable_51_vs_astra/">Fable 5.1 vs Astra</a><small>索引标记 2026-09-06 · 同一 HTML 动画任务，两者 max · 访问：2026-09-09</small></span></div><div class="row"><strong>U6</strong><span>u/AironParsMan / Reddit · <a href="https://www.reddit.com/r/Anthropic/comments/1wae3gh/fable_51_is_starting_to_look_like_opus_51_for_us/">Fable 5.1 … Our Logs Show a Sharp Rise in Error Rates</a><small>索引标记 2026-09-08 · 负面自述；工作难度与检查标准同时变化 · 访问：2026-09-09</small></span></div></div>
