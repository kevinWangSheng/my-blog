---
title: "Agent self-improvement：观点、长文、博客、X、视频与播客资料笔记"
summary: "截至 2026-08-26，最可信的 agent self-improvement 不是基础模型偷偷训练自己，而是从真实运行到评测门控再到发布的外循环。"
publishedAt: "2026-08-26T12:00:00-08:00"
category: "长文"
tags: ["agents","self-improvement","eval"]
parent: agent-self-improvement-2026
---
- 核验日期：2026-08-26
- 重点时间窗：2026-02-26 至 2026-08-26
- 补充时间窗：2024-12 至 2026-02，以及少量仍未过期的 2025 基础材料
- 范围：agent 从运行轨迹、专家反馈、评测、记忆、skills、tools、代码和环境中持续改善；也覆盖 self-evolving / recursive self-improvement 的实证与边界
- 来源原则：优先作者本人、研究团队/产品团队、官方项目仓库、创作者本人视频/播客。X 抓不到正文时不复述未经核验的内容，只保留 URL，并用作者仓库、博客或访谈交叉核验。

## 先给结论

截至 2026-08-26，最可信的 agent self-improvement 不是“部署中的基础模型偷偷训练自己”，而是以下外循环：

`真实运行 → 保存 trace / 修正 /结果 → 归因与聚类 → 形成 eval → agent 修改 prompt / tool / skill / harness / code → 目标与回归评测 → 人工或策略门控 → 发布 → 新的真实运行`

从本批媒体材料可稳定提炼出八点：

1. **“会循环”不等于“会学习**”。 只有当运行产生的经验被选择、持久化并改变后续行为，且改变经过回归验证时，才构成可操作的持续改进。
2. **当前改进对象主要是 agent scaffold，而不是基础模型权重**。 最常见的是工具描述、prompt、skills、memory、context 策略、规划/评审结构、路由和产品代码。
3. **生产轨迹的价值取决于能否区分信号和噪声**。 单个用户修正可能是模型错、映射错、grader 错、产品不支持或用户偏好；不能直接自动变成训练样本或代码修改。
4. **评测器是系统真正的瓶颈**。 目标越客观、自动验证越强，AlphaEvolve / AutoResearch 一类循环越有效；主观质量需要独立 evaluator、可执行 rubric 和人工校准。
5. **同一个 agent 不适合同时当作者和最终裁判**。 Anthropic 的长任务实验明确观察到 self-evaluation 偏向夸奖自己；分离 generator 与 evaluator 是比“再提示它反思”更可靠的工程杠杆。
6. **memory / skills 的价值在“外部化、版本化、按需加载**”。 它们本身不是自我改进；只有进入“失败 → 更新 → 验证 → 发布”的闭环才是。
7. **开放式搜索比只保留当前冠军更可能留下有用垫脚石，但成本、过拟合与 Goodhart 风险更大**。 DGM 的 archive 与 AlphaEvolve 的 population 是这条路线的代表。
8. **吞吐量会放大优点，也会放大熵**。 自动 agent 军团能更快修复，也能更快制造认知债、重复抽象和不可审查改动，因此架构约束、回归集、预算、停止条件和人类责任不能后补。

## 证据等级

- **A｜生产证据**：真实系统、明确方法与量化结果；仍可能是团队第一方自报，不能自动视为独立复现。
- **B｜实验/开源证据**：公开代码、基准、对照或可执行实验；外部有效性和过拟合仍需判断。
- **C｜一线经验**：作者本人长期使用、案例或现场演示；有实践价值，但缺少受控比较。
- **D｜观点/路线图**：有解释力的框架、产品方向或研究议程，尚非结果证据。
- **E｜社区主张**：X/个人项目自报，缺少足够代码、评测或独立核验；只作为线索和观点样本。

## 最值得看的 8 个与阅读顺序

1. **OpenAI Tax AI（条目 1**）：先看最接近生产闭环的完整案例，理解什么才叫“可测的自我改进”。
2. **Anthropic agent evals（条目 3**）：补齐 trace、trial、grader、eval set 与生产反馈的基础语言。
3. **OpenAI harness engineering（条目 9**）：看如何把人的判断编码成 repo、lint、结构测试和持续清理。
4. **Anthropic 长应用 harness（条目 2**）：看 planner / generator / evaluator，以及为何不能让作者自评。
5. **Karpathy AutoResearch 仓库（条目 6**）：看最小可运行的“改代码—跑实验—看指标—保留/回滚”棘轮。
6. **Google DeepMind AlphaEvolve（条目 5**）：看客观 evaluator + population search 如何跨到真实基础设施和科学问题。
7. **Darwin Gödel Machine（条目 14**）：理解 archive、开放式探索、垫脚石与“改 scaffold，不等于改基础模型”的边界。
8. **Mario Zechner 反方长文（条目 20**）：最后看吞吐量、复杂度与认知债的代价，避免把上面七篇读成无条件自动化宣言。

---

## 近期重点材料（2026-02-26 至 2026-08-26）

### 1. ★ Building self-improving tax agents with Codex

- **日期 / 作者 / 类型**：2026-05-27；OpenAI 与 Thrive Holdings 工程团队；官方生产案例长文。
- **原始 URL**：[OpenAI 原文](https://openai.com/index/building-self-improving-tax-agents-with-codex/)
- **可核查观点**：Tax AI 把会计师修正、完整产品 trace 和 tailored eval 接成三段循环。重复修正先被审查、分组为 actionable finding，才成为 Codex 的有界任务；Codex 同时查看 trace、eval、repo、skills，运行目标与回归评测，模糊案例回到产品团队。文中自报 pilot 处理 7,000 份报税表，达到 75% 字段正确完成度的 return 占比从上线时约 25% 提升到六周后的 86%；系统用于受限的 extraction / mapping 层，工程师仍负责架构、产品决策和发布。
- **证据级别**：**A（第一方生产证据**）。有真实工作流、明确指标、失败归因和人工边界，但数据由合作方自行报告，未见独立审计。
- **为何值得看**：它是本批资料里最完整的“production correction → structured evidence → eval → bounded change → regression → review”模板，也明确否定“每个纠正自动触发自改”。
- **仍有效判断**：在需要专家判断的垂直领域，人类反馈必须先结构化和归因；可写 worktree 与只读生产证据分离；目标 eval 与广泛回归必须同时存在。
- **可能过期/不可外推**：单个税季和字段完成度不能直接外推到其他行业、端到端税务正确性或无人监督 RSI；具体百分比会随数据分布、产品版本和评分口径变化。

### 2. ★ Harness design for long-running application development

- **日期 / 作者 / 类型**：2026-03-24；Prithvi Rajasekaran（Anthropic Labs）；官方工程实验长文。
- **原始 URL**：[Anthropic 原文](https://www.anthropic.com/engineering/harness-design-long-running-apps)
- **可核查观点**：作者把长应用开发拆成 planner、generator、evaluator。结构化 sprint contract 与跨 context handoff 保持连续性；context reset 缓解模型临近上下文极限时提前收尾；独立 evaluator 用 rubric 和 Playwright 逐项验收。作者明确报告 agent 评自己作品时会偏向肯定，分离生成与评估是强杠杆。示例中完整 harness 运行约 6 小时、成本约 200 美元，solo 约 20 分钟、9 美元，质量提升伴随 20 倍以上成本。
- **证据级别**：**B/C**。有具体架构、运行记录与对照案例，但样本少，主观质量部分经过作者校准而非盲评大样本。
- **为何值得看**：它把“reflection”从一句 prompt 变成角色隔离、可执行 rubric、浏览器验收和缺陷回流，并公开成本代价。
- **仍有效判断**：作者与裁判分离；状态用结构化 artifact 交接；主观指标先变成可观察 criteria；复杂 harness 必须做消融与成本评估。
- **可能过期/不可外推**：Opus 4.5 的 context anxiety、提示方式和美元成本高度版本相关；模型变强后某些 harness 组件可能从帮助变成负担。

### 3. ★ Demystifying evals for AI agents

- **日期 / 作者 / 类型**：2026-01-09；Anthropic；官方工程方法长文（略早于半年窗口，但仍是近期基础）。
- **原始 URL**：[Anthropic 原文](https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents)
- **可核查观点**：定义 trial 为一次任务尝试，transcript/trace/trajectory 为包含输出、tool calls、中间结果的完整记录；建议混合确定性 grader、模型 grader 和人工评估，并随着生产问题积累扩展 eval 覆盖。Claude Code 的例子是先从员工/外部用户快速反馈迭代，再为简洁性、文件编辑和过度工程等行为增加 eval。
- **证据级别**：**A/C**。是大型 agent 团队的一线方法总结，包含具体实践，但不是一篇用统一实验量化所有建议的论文。
- **为何值得看**：没有这套语言，“从 trace 学习”很容易退化成抓日志、看 demo 或让模型随意总结失败。
- **仍有效判断**：评测集应来自真实失败；结果评分与过程诊断分开；不同 grader 互补；eval 随生命周期复利。
- **可能过期/不可外推**：具体 grader 模型和 Claude Code eval 实现会迭代；模型评分器必须持续做人工校准，不能因为文章来自厂商就视为客观真值。

### 4. Introducing LangChain Labs

- **日期 / 作者 / 类型**：2026-05-14；Harrison Chase / LangChain；官方研究计划与早期工作公告。
- **原始 URL**：[LangChain 原文](https://www.langchain.com/blog/introducing-langchain-labs)
- **可核查观点**：研究议程直接把 agent traces、feedback、eval results 和 production behavior 作为 continual learning 原料，改进面包括 harness、model routing、prompt 和 fine-tuning；早期方向包括大规模 trace mining、成本/延迟/性能 Pareto、端到端 eval/simulation environment、跨模型 prompt optimization，并列出 Harvey、NVIDIA、Prime Intellect、Fireworks、Baseten 等合作方。
- **证据级别**：**D（研究议程**）。能核查团队公开承诺和方向，但文章没有提供“已实现持续改进”的比较结果。
- **为何值得看**：代表行业从单次 tracing/observability 转向“把运行数据变成改进数据”的明确转折，也提供可跟踪的后续研究清单。
- **仍有效判断**：trace 不会自动变成知识；需要 capture → transform → store → evaluate → apply 的数据工程；优化应同时考虑质量、成本和延迟。
- **可能过期/不可外推**：合作和路线图不等于产出；后续报告必须查论文、开源 eval 和 partner 结果，不能引用本公告证明效果。

### 5. ★ AlphaEvolve: How our Gemini-powered coding agent is scaling impact across fields

- **日期 / 作者 / 类型**：2026-05-07；Google DeepMind AlphaEvolve 团队；官方一年后生产/研究进展长文。
- **原始 URL**：[Google DeepMind 原文](https://deepmind.google/blog/alphaevolve-impact/)；机制背景见 [2025-05-14 初始发布](https://deepmind.google/blog/alphaevolve-a-gemini-powered-coding-agent-for-designing-advanced-algorithms/)
- **可核查观点**：AlphaEvolve 用 Gemini 生成程序、自动 evaluator 运行与评分、program database / evolutionary selection 保留并繁衍候选。2026 更新自报：DeepConsensus variant detection error 降低 30%；电网可行解率从 14% 到 88% 以上；Spanner write amplification 降低 20%；量子 circuit error 相对基线低 10 倍；并进入 TPU、缓存、编译器和外部企业优化工作。
- **证据级别**：**A/B（第一方部署与可验证实验**）。大量目标可自动测量，且有具体生产/合作方；仍主要是 Google 第一方汇总，不等于每项都已独立复现。
- **为何值得看**：它说明自改进最强的适用区不是“什么都能做”，而是候选可表示为代码、评估便宜可靠、搜索预算足够的空间。
- **仍有效判断**：快模型拓宽搜索、强模型增加深度、自动 evaluator 提供硬选择压力、population 保存多样性；可测量性决定闭环质量。
- **可能过期/不可外推**：它优化算法候选，并不表示 Gemini 基础权重在线自改；部分科学最高分只是待验证 lead；对不可自动验证、带社会价值冲突的任务外推风险高。

### 6. ★ AutoResearch：仓库、X 更新与作者访谈

- **日期 / 作者 / 类型**：2026-03-07 起；Andrej Karpathy；官方开源仓库 + 作者 X + 长访谈。
- **原始 URL**：[GitHub 仓库](https://github.com/karpathy/autoresearch)；[发布 X](https://x.com/karpathy/status/2030371219518931079)；[结果 X](https://x.com/karpathy/status/2031135152349524125)；可抓取的 [迁移结果 X](https://x.com/karpathy/status/2030777122223173639)
- **X 抓取说明**：发布帖与主要结果帖直接打开返回 403，因此这里不转录其正文；机制由作者仓库和条目 7 的本人访谈核验。可抓取的 2026-03-08 X 明确说约 650 个 depth-12 实验的改进迁移到 depth-24。
- **可核查观点**：仓库给 agent 一个小型 LLM 训练环境：只改训练代码，固定约 5 分钟实验预算，读取标量 `val_bpb`，改善则保留，否则丢弃，并把实验记录留在文件/Git。人写 `program.md` 定义目标、约束和“研究组织”，agent 执行密集实验。它是“外循环优化模型训练程序”，不是运行中的 agent 任意重写所有组件。
- **证据级别**：**B/C**。仓库、程序和作者自实验公开；作者后续迁移结果是一线自报，尚不足以证明广泛的自主科研能力。
- **为何值得看**：这是最小、最容易理解和复现的改进棘轮：明确可编辑面、固定预算、单一指标、保留/回滚和持久日志。
- **仍有效判断**：人最重要的工作移到目标、metric、search space、预算与约束设计；Git 使候选和实验历史可审计；失败也应成为下一轮上下文。
- **可能过期/不可外推**：`val_bpb` 单指标可能 Goodhart；小模型/单 GPU/固定训练时长不代表前沿模型研究；它找到训练改进不等于 agent 在一般任务上递归提升自身智能。

### 7. ★ Skill Issue: Andrej Karpathy on Code Agents, AutoResearch, and the Loopy Era of AI

- **日期 / 作者 / 类型**：2026-03-20；No Priors（Sarah Guo 访谈 Andrej Karpathy）；YouTube / podcast，66 分钟，官方章节时间戳。
- **原始 URL**：[YouTube 原视频](https://www.youtube.com/watch?v=kwSVtQ7dziU)
- **可核查观点**：15:51 起集中谈 AutoResearch；Karpathy 把自己从逐个实验中移出，给系统目标、metric 和边界，让 agent 闭环完成实验/训练/优化。他把项目描述为研究 LLM 改进 LLM 的小型 playpen，同时承认这仍是受限问题。访谈还讨论同时运行多个 coding agents、人类 prompt/token throughput 成为瓶颈，以及 skills 作为可交给 agent 的课程/操作知识。
- **证据级别**：**C**。是作者本人对动机、过程和结果的解释，不是独立对照研究。
- **为何值得看**：比二手“Karpathy Loop”文章更能区分愿景、已做实验和仍未解决的问题；适合在读仓库后理解设计意图。
- **仍有效判断**：自改进循环的上游是问题选择与可验证目标；人的角色由逐次执行转为设计 experiment harness；并行度会把瓶颈推到判断和协调。
- **可能过期/不可外推**：访谈中的行业预测、工作流拐点和个人效率是观点；观看量与影响力不是实验质量，不能用于证明 RSI 已到来。

### 8. Fireside Chat with Boris Cherny, Head of Claude Code

- **日期 / 作者 / 类型**：现场 2026-06-19、官方活动页 2026-06-22；@Scale / Meta，Jesse Chen 访谈 Boris Cherny；YouTube/会议视频，约 41 分钟。
- **原始 URL**：[@Scale 官方页面](https://atscaleconference.com/videos/fireside-chat-with-boris-cherny-head-of-claude-code/)；[YouTube 原视频](https://www.youtube.com/watch?v=Z47vatpsGPI)
- **可核查观点**：约 32 分钟后讨论持续 loops：一个 agent 反复找架构改善，另一个找重复抽象；agent 开始提示/调度 agent。Cherny 把瓶颈从写代码依次上移到 review、security、CI 与好问题，并强调把重复判断编码成自动循环。视频也包含其个人 100% agent-written code、并行 agent/手机工作流和 token 使用等一线自报。
- **证据级别**：**C/D**。作者现场演示与实践观点，缺少严格对照；产品内部百分比与 bug 捕获率属于第一方口述。
- **为何值得看**：提供 2026 年“loop engineering”在主流 coding-agent 团队中的原生语境：不是无限 while，而是将重复的发现—修复—验证工作提升为常驻系统。
- **仍有效判断**：持续循环应围绕具体瓶颈；agent-to-agent orchestration 是更高抽象层；ROI 与验证比代码量更重要。
- **可能过期/不可外推**：具体 Claude 功能、模型名称、token 量和个人 PR 数会迅速过期；持续 loop 是否长期保持架构质量，视频没有给出纵向评测。

### 9. ★ Harness engineering: leveraging Codex in an agent-first world

- **日期 / 作者 / 类型**：2026-02-11；Ryan Lopopolo / OpenAI；官方工程长文（比半年截止早约两周，仍高度相关）。
- **原始 URL**：[OpenAI 原文](https://openai.com/index/harness-engineering/)
- **可核查观点**：团队把 repo 本身变成 agent 可读的 system of record：渐进披露的文档地图、执行计划、架构分层、custom lints、structural tests、可行动错误消息、自动 doc gardening。人的 review、bug 与 taste 被持续提升为文档或机器约束；agent 能复现 bug、录制前后视频、修复、回归、开 PR、响应反馈并在需要判断时升级。团队自报五个月、约百万行、零手写代码、约 1/10 人工开发时间。
- **证据级别**：**A/C（第一方生产经验**）。存在内部用户和外部 alpha，但速度/规模是特殊团队自估，未公开原始数据或独立比较。
- **为何值得看**：最清楚解释了“系统如何通过积累规则而变好”：不是把一个巨型 AGENTS.md 越写越长，而是把判断放在正确层级，能机器执行的就变成 invariant。
- **仍有效判断**：agent legibility、repo-local/versioned knowledge、enforce invariants not implementations、持续 entropy cleanup、失败暴露缺少的工具/文档/guardrail。
- **可能过期/不可外推**：全新内部产品、可选技术栈、OpenAI 团队和高 token 预算是强 fit condition；“1/10 时间”和百万行不能外推到一般团队生产率或代码质量。

### 10. Scaling Managed Agents: Decoupling the brain from the hands

- **日期 / 作者 / 类型**：2026-04-08；Anthropic；官方架构长文。
- **原始 URL**：[Anthropic 原文](https://www.anthropic.com/engineering/managed-agents)
- **可核查观点**：把 agent 虚拟化为 append-only session log、可替换 harness、隔离 sandbox。文章明确指出 harness 往往编码“模型做不到什么”的假设，而这些假设会随模型进步变旧；因此让 session/state 与执行环境独立，支持快照、恢复、扩缩和 harness 演化。
- **证据级别**：**A/C**。是已提供服务的工程架构说明，但性能收益和可靠性没有在本文中做完整量化。
- **为何值得看**：持续改进系统如果把状态锁在某个 prompt loop 或容器里，每次升级/故障都会丢历史；这篇解释了为何“脑、手、日志”要解耦。
- **仍有效判断**：append-only 轨迹是学习与审计基础；sandbox 可以短命，session 必须持久；harness 要可替换并定期挑战旧假设。
- **可能过期/不可外推**：Managed Agents 的产品 API、模型行为与服务能力会快速变化；解耦本身不会产生更好的策略，还需 eval 和发布门控。

### 11. Autoresearch: The feedback loop behind self-improving agents

- **日期 / 作者 / 类型**：2026-07-01；Richard MacManus 访谈 Introspection 联合创始人 Roland Gavrilescu；Latent Space / Introspection 长文采访。
- **原始 URL**：[Latent Space 原文](https://www.latent.space/p/autoresearch-introspection)
- **可核查观点**：把 autoresearch 定义为维护主系统的 outer loop：从反馈、eval 和人工输入中生成 agent recipes / harness 改进；访谈强调“自主软件工厂必须先从人类学”，以及实际系统需要把运行配方、状态和评测分开。
- **证据级别**：**C/D**。受访者有 xAI agent infrastructure 背景并在构建相关公司，但文章主要是创业者方法论，公开比较结果有限。
- **为何值得看**：它补上 AutoResearch 从单一标量实验扩展到生产 agent 的中间层：不是让 worker 自己随便改，而是建立观察和维护 worker 的外循环。
- **仍有效判断**：outer loop 与 worker loop 分离；先用人类校准 recipe 与 evaluator；修改过程本身也要有版本和评测。
- **可能过期/不可外推**：公司产品、术语和现场 demo 可能变化；“软件工厂”愿景不是生产规模证据。

### 12. X 观点：AgenC 的“运行轨迹自动变 PR”主张

- **日期 / 作者 / 类型**：2026-03-12；tetsuo / @tetsuoai；X 长帖。
- **原始 URL**：[X 原帖](https://x.com/tetsuoai/status/2032031965575332172)
- **可核查观点**：正文可抓取。作者主张记录 tool calls、delegations、routing、prompt budgets、phase transitions，跨大量 session 找到稳定失败模式，再自动形成 prompt patch、tool-order rule、context strategy PR；称系统同时运行“修代码库”和“修 agent 行为”两条循环。
- **证据级别**：**E**。帖子说“已经运行”，但没有公开基准、原始 trace、误报率、代码或对照结果可在本轮核验。
- **为何值得看**：作为 2026 X 上最清晰的产品化论点之一，它精确指出 trace mining 可能寻找的模式，也暴露了最需要证据的跳跃：相关性如何变成安全补丁。
- **仍有效判断**：全链路 instrument 和可查询 ledger 是改进前提；行为改进要有单独的 outer loop。
- **可能过期/不可外推**：帖子中的“网络每天自动变聪明”是营销性主张；tool 顺序与长 context 的相关性可能由任务分布混淆，自动 PR 还需 held-out eval、回归与人工审查。

### 13. X 个人实验：Self-IP agent 的记忆、评分与 heartbeat 演化

- **日期 / 作者 / 类型**：2026-04-05；0xNought / @0xNought；X 长帖 + 个人 GitHub/dashboard。
- **原始 URL**：[X 原帖](https://x.com/0xNought/status/2040652057997091220)；帖中项目指向 [self-ip-agency](https://github.com/tagai-dao/self-ip-agency)
- **可核查观点**：正文可抓取。作者描述 X bookmarks/content → summaries → memory docs → autonomous content/workflow；个人互动与社区互动形成 `TAS_social`，heartbeat 尝试策略并按分数保留/丢弃；声称系统运行一个多月。其思路受 Karpathy AutoResearch 启发。
- **证据级别**：**E**。能核验公开描述和仓库入口，但绩效图、交易收益、评分构造与因果归因未在本轮获得独立验证。
- **为何值得看**：展示“个人 agent”如何把偏好、长期记忆和反馈变成显式目标，是比聊天记忆更完整的实践线索。
- **仍有效判断**：记忆必须是 agent 可读、可修改的外部 artifact；评分驱动循环需要明确保留/回滚；个人反馈与群体反馈应分开。
- **可能过期/不可外推**：社交互动很容易被算法曝光、网络效应和奖励操纵污染；交易回报尤其不能从帖子自报推断；单一合成分数会 Goodhart，不能等同“个人对齐”。

---

## 仍未过期的较早基础材料

### 14. ★ The Darwin Gödel Machine: AI that improves itself by rewriting its own code

- **日期 / 作者 / 类型**：2025-05-30；Sakana AI、UBC / Jeff Clune Lab 等；官方研究博客 + 技术报告 + 开源代码。
- **原始 URL**：[Sakana AI 官方博客](https://sakana.ai/dgm/)；[论文](https://arxiv.org/abs/2505.22954)
- **可核查观点**：DGM 让 coding agent 修改自身 Python scaffold（工具、工作流、历史使用等），在 SWE-bench 与 Polyglot 上评估候选，并保留多样化 agent archive，从任何有趣祖先继续分支，而非只做贪心 hill-climb。官方结果为 SWE-bench 20.0%→50.0%，Polyglot 14.2%→30.7%；报告还测试改进跨 foundation model 和编程语言迁移。
- **证据级别**：**B**。论文、代码、基准与消融公开，后于发布被 ICLR 2026 接收；仍需注意 benchmark 适应和评测污染。
- **为何值得看**：这是“改 agent 自身代码”最直接的代表，也具体展示 patch validation、更好 file viewing、多候选生成/排序、失败历史等被自动发现的改进。
- **仍有效判断**：archive 能保存暂时较差但后续有用的 stepping stone；自改提案与外部 empirical evaluator 分离；跨模型迁移比只看单榜涨分更重要。
- **可能过期/不可外推**：基础模型在实验中是冻结的，改的是 scaffold，不是权重；有限 benchmark 上 80 轮改进不等于无限/指数 RSI；开放式 archive 增加算力、选择偏差和安全审计成本。

### 15. Effective harnesses for long-running agents

- **日期 / 作者 / 类型**：2025-11-26；Justin Young 等 / Anthropic；官方实验长文与 quickstart。
- **原始 URL**：[Anthropic 原文](https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents)
- **可核查观点**：为跨多个 context window 的应用开发设置 initializer agent，先建立环境、feature list 和初始状态；后续 coding agent 每次做增量进展，并留下清晰 artifacts 给下一 session。文章指出单靠 compaction 不足，跨 session 的可验证进展和状态交接才使长任务可持续。
- **证据级别**：**B/C**。有公开 quickstart、失败模式和实际长任务，但主要在 full-stack app 与当时 Claude 模型上试验。
- **为何值得看**：是 2026 planner/generator/evaluator 设计的直接前身，能看见 harness 如何从“续跑”进化到“规划、生成、独立验收”。
- **仍有效判断**：初始化与增量 worker 角色分开；feature/task state 放在 repo；每个 session 留可运行、可测试的干净状态。
- **可能过期/不可外推**：当时对 Sonnet 4.5 的行为诊断和 prompt 细节可能已过期；多 session 交接不是学习，除非经验进一步进入持久规则与 eval。

### 16. Effective context engineering for AI agents

- **日期 / 作者 / 类型**：2025-09-29；Anthropic Applied AI 团队；官方工程方法长文。
- **原始 URL**：[Anthropic 原文](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)
- **可核查观点**：把 context 视为有限 attention budget，目标是最小的高信号 token 集；长任务使用 compaction、structured note-taking / file memory、subagents；just-in-time retrieval 与 progressive disclosure 优于预载所有信息。文章也建议先在复杂 trace 上调 compaction recall，再提高 precision。
- **证据级别**：**A/C**。来自生产 agent 团队的综合经验，部分机制有示例，但不是统一基准论文。
- **为何值得看**：解释了记忆为何不是“把所有历史塞回去”，以及 agent 从经验中改善时为什么需要索引、压缩、note 和干净上下文。
- **仍有效判断**：文件路径/ID 是轻量指针；notes 是外部持久状态；工具结果应清理；compaction、memory、subagent 解决的是不同问题。
- **可能过期/不可外推**：不同模型的 context rot 曲线、最佳压缩策略和原生 memory 功能会变化；保存 note 不代表 note 正确，仍需 provenance 和过期清理。

### 17. Writing effective tools for AI agents—using AI agents

- **日期 / 作者 / 类型**：2025-09-11；Ken Aizawa 等 / Anthropic；官方工具优化长文。
- **原始 URL**：[Anthropic 原文](https://www.anthropic.com/engineering/writing-tools-for-agents)
- **可核查观点**：先建立使用工具的 agent eval，再让 Claude Code 分析 transcript、修改 tool description/spec、重跑评测；总结出工具应低重叠、明确 namespacing、返回高信号上下文、控制 token、给出有行动性的错误。文章明确说“更多工具不一定更好”。
- **证据级别**：**B/C**。有迭代评测流程和团队案例，但文中原则覆盖多系统，公开的逐项数据有限。
- **为何值得看**：工具是最容易被 agent 实际自改进、又最容易用任务成功率验证的一层，比直接改模型风险低、反馈快。
- **仍有效判断**：从失败 transcript 反推工具契约；让 agent 提议工具改动，但用固定 eval 决定是否采用；错误输出也是上下文接口。
- **可能过期/不可外推**：MCP 和模型 tool-use 能力持续变化；为某一模型过度优化的 description 可能迁移失败，应维护跨模型 held-out eval。

### 18. Equipping agents for the real world with Agent Skills

- **日期 / 作者 / 类型**：2025-10-16，2025-12-18 增加开放标准更新；Anthropic；官方工程/产品长文。
- **原始 URL**：[Anthropic 原文](https://www.anthropic.com/engineering/equipping-agents-for-the-real-world-with-agent-skills)
- **可核查观点**：Skill 是带 `SKILL.md`、instructions、scripts、resources 的文件目录，可发现、按需加载、组合和版本化；用渐进披露把程序知识放在 context 外。它把“组织知道怎么做”从隐性 prompt 变成 agent 可携带的操作资产。
- **证据级别**：**C/D**。公开格式和真实产品使用可核验，但文章没有证明 skill 会自动从失败中正确更新自己。
- **为何值得看**：skills 是当前最现实的“学习载体”之一：不用重新训练模型，就能让以后 session 重用验证过的流程、脚本和边界。
- **仍有效判断**：把重复成功路径与错误修复写成小而专一的 skill；脚本承载确定性步骤；按需加载避免 context 污染；更新必须做版本与回归验证。
- **可能过期/不可外推**：host 的发现规则、标准与权限会变；自动生成 skill 可能把一次性 workaround 固化为坏知识，必须有 provenance、适用条件和淘汰机制。

### 19. Designing agentic loops

- **日期 / 作者 / 类型**：2025-09-30；Simon Willison；独立开发者长文。
- **原始 URL**：[Simon Willison 原文](https://simonwillison.net/2025/Sep/30/designing-agentic-loops/)
- **可核查观点**：把 agent 定义为“LLM 为目标在循环中使用工具”；最适合的问题有清晰成功条件、需要大量试错。文中以 debugging、性能优化、依赖升级、容器缩小为例，强调干净测试套件、合适 CLI、隔离环境、最小权限凭据和预算。也明确列出 unattended loop 的数据破坏、exfiltration 与代理攻击风险。
- **证据级别**：**C**。来自长期工具作者的具体一线经验与案例，不是基准研究。
- **为何值得看**：用最少术语说明循环什么时候真正有用，并把安全与可验证性放在“放开 agent”之前。
- **仍有效判断**：如果“better”不能被快速检查，先不要自动循环；shell/CLI 常是高复用工具；凭据、网络、费用和文件系统都要限域。
- **可能过期/不可外推**：具体产品 sandbox 能力和“YOLO mode”实现会变化；coding loop 的经验不能直接迁移到医疗、金融决策或开放网络行动。

### 20. ★ Thoughts on slowing the fuck down

- **日期 / 作者 / 类型**：2026-03-25；Mario Zechner（Pi agent framework 作者）；独立工程师反方长文。
- **原始 URL**：[Mario Zechner 原文](https://mariozechner.at/posts/2026-03-25-thoughts-on-slowing-the-fuck-down/)
- **可核查观点**：作者认为 agent 的超高吞吐会让小错误和不必要抽象在没有人类痛感/瓶颈时快速复利，最终形成没人能解释的代码库；批评把“最大代码量”当目标，建议把架构/API 等 gestalt 保持在人类理解范围、控制每日变更量、做细粒度 review，并指出 agentic search 可能低 recall。
- **证据级别**：**C/D**。作者对 Pi 和 coding agents 有直接经验，但软件整体变差、agent 导致事故等部分主要是观察与轶事，不是因果研究。
- **为何值得看**：它是所有“循环越多越好”的必要制衡。self-improvement 的 metric 若是 PR、LOC、通过当前测试或短期速度，系统可能自动优化出更深的长期债务。
- **仍有效判断**：速度必须受可理解性、回归、架构一致性和用户结果约束；人类需要能参与后续设计，而不只是看绿灯；复杂度也应成为被评估和清理的对象。
- **可能过期/不可外推**：文章语气强、部分总体判断缺少数据；“核心都手写”不是唯一解，机器 enforced invariants、fresh-context review、交互解释与结构测试也可能维护理解。

---

## 怎样使用这批材料，而不是只收藏

### 1. 先判断你说的“self-improve”是哪一层

- **运行内自纠**：同一 session 看到测试失败后修复；最成熟，但没有跨 session 学习。
- **跨 session 记忆**：notes、memory、plan、artifact 被后续运行读取；有持续性，但可能积累错误。
- **能力资产更新**：tools、skills、prompts、routing、harness 被改并发布；是当前最现实的 continual improvement。
- **产品代码更新**：agent 从生产 trace 形成有界 PR，经回归和人审后上线；Tax AI / harness engineering 属于此层。
- **agent scaffold 自改**：系统修改自身工具和流程并由 benchmark 选择；DGM 属于此层。
- **模型/算法改进**：agent 修改训练程序或搜索算法候选；AutoResearch / AlphaEvolve 属于此层，但不等于部署模型在线改权重。
- **无限递归自我改进**：本批材料没有可信证据证明一般化、开放环境中的无限或指数级 RSI。

### 2. 一个值得落地的最小闭环

1. 保存完整 trace，并给输入、工具输出、版本、成本和最终结果 provenance。
2. 只从重复、已审查的失败模式生成 finding；保留“未知/噪声/偏好”类别。
3. 为 finding 建 targeted eval，同时维护 broad regression 与 held-out 集。
4. 限定 agent 可修改的面，例如一个 skill、tool description、prompt 或模块；生产证据只读。
5. 让不同 context 的 proposer 与 evaluator 工作；确定性检查优先于 LLM judge。
6. 记录候选、假设、改动、运行预算、评测结果和回滚点；失败实验也要可查询。
7. 达标后生成候选 PR，不直接发布；检查安全、成本、跨任务泛化与复杂度变化。
8. 上线后监控真实分布，发现退化就回滚；周期性清除陈旧 memory、skills 和规则。

### 3. 阅读时的防炒作检查表

- 改的是模型权重、训练算法、agent scaffold，还是只改业务代码？
- “反思”有没有改变后续可观察行为，还是只多生成一段文字？
- 评价者是否与生成者隔离？grader 是否经人工校准？
- 指标是否可被钻空子？有没有 held-out / regression / 真实用户结果？
- 结果来自单次 demo、自报 benchmark，还是多轮生产分布？
- 失败、负结果、成本、停止条件和回滚是否公开？
- 经验是否版本化并带适用条件、provenance 和过期策略？
- X 帖的正文和数据能否从作者仓库、论文、视频或正式博客交叉核验？

## 来源类型覆盖与核验备注

- 官方生产/工程博客：OpenAI、Anthropic、Google DeepMind、LangChain。
- 官方/作者开源：Karpathy AutoResearch、Sakana DGM。
- 独立长文：Simon Willison、Mario Zechner、Latent Space 访谈。
- X：Karpathy、tetsuo、0xNought；其中 Karpathy 两条核心帖直开 403，已按规则保留 URL，以作者仓库和本人 No Priors 访谈核验机制，不引用抓不到的原句。
- 视频/播客：No Priors / Karpathy；@Scale / Boris Cherny。
- 本笔记没有用二手新闻替代原始材料的核心主张；二手页面只用于定位官方视频 ID 或交叉确认日期，不作为高证据结论来源。
