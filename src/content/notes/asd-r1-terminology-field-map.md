---
title: "Round 1：术语与领域地图（当前截面）"
summary: "Round 1 研究：梳理 coding agent、agentic software engineering、agentic SDLC、software factory、dark factory 等术语在当前材料中的用法、层级关系和稳定程度（截至 2026-10-05）。"
publishedAt: "2026-10-05T12:00:00-08:00"
category: "长文"
tags: ["agents","software-factory","research"]
parent: "agentic-software-delivery"
---

- **研究轮次**：Round 1（整体领域地图）
- **研究截面**：2026-10-05；本轮优先采用 2025-11 至 2026-10 的一手材料，保留 2025 年早期材料用于术语来源和演化。
- **本文件的任务**：确认当前材料怎样使用相关术语、术语之间的层级关系，以及哪些词仍然是品牌化或未稳定的说法。
- **范围声明**：本文件只描述现有实践和词汇，不提出我们未来应采用的环境设计。

## 结论先行

当前没有一个被全行业一致采用的总称。材料呈现出一组互相重叠、但粒度不同的词：

1. **Coding agent / agentic coding** 通常指能够在开发环境中自主采取多步行动的单个软件开发代理，常见交付物是 commit 或 draft PR。
2. **Agentic software engineering** 是更宽的实践/研究方向，关心 agent、人的角色、过程、工具和制品如何共同构成新的软件工程系统；2025 年的研究路线图明确把它描述为超越单纯 agentic coding 的结构化协作愿景。
3. **Agentic SDLC / AI-DLC** 是把 agent 放进整个生命周期的流程或方法论名称。AI-DLC 是 AWS 的明确命名方法，不是行业中性标准。
4. **Software factory / AI software factory** 通常指由任务、编排、多个 agent、持久状态、验证和交付系统组成的持续生产系统；其边界仍在形成，且 `software factory` 也有传统的软件产品线含义。
5. **Dark factory / lights-out software development** 主要是高自治、低人工逐步操作的叙事或产品/社区标签。当前没有统一自治阈值；它更像自治程度的标签，而不是一套已经标准化的架构。
6. **Harness engineering** 关注让 agent 能可靠工作所需的环境、上下文、工具、规则、隔离和反馈回路；它是实现可靠性的工程层，不等同于完整 SDLC 或 software factory。
7. **Multi-agent software engineering** 指多代理协作的系统/研究模式，可覆盖一个节点或完整流程；“多个 agent”本身不证明已经形成软件工厂。

因此，本项目可用一个**研究工作用的中性伞形词**：`agentic software delivery operating models`（面向软件交付的 agentic 软件工程操作模型）。这不是已验证的行业标准名称，而是为了跨品牌、跨粒度比较而提出的本报告工作分类（**推理/研究约定**）。

## 分层地图

下表按“它描述的对象是什么”分层，而不是按厂商品牌分组。层级是本轮材料归纳出的分析框架，**不是行业已经批准的成熟标准**。

| 层级 | 研究对象 | 当前材料中的典型用法 | 与相邻层级的边界 | 当前证据与不确定性 |
| - | - | - | - | - |
| 1. 能力/模型 | 模型的推理、工具调用、视觉、长上下文、计算环境 | 各厂商描述 agent 能做多步计划和工具操作 | 不是工作流；有能力不等于可靠交付 | 各产品文档能证明能力存在；对生产质量的外推未知 |
| 2. Coding agent / agentic coding | 单个 agent 在仓库、终端、浏览器或云环境中规划、修改、测试并提交结果 | GitHub Copilot coding agent：从 issue 启动、在隔离环境工作、提交 draft PR；Google Antigravity：跨编辑器、终端、浏览器执行和验证 | 关注一个 agent/任务；不要求覆盖需求到运维全链路 | 产品能力证据强；实际采用效果和跨组织可迁移性需独立验证 |
| 3. Agent workflow / orchestration | 一个或多个 agent 的任务编排、路由、状态、交接和工具调用 | Antigravity 的 Manager Surface 可并发编排多个 agent；AWS AI-DLC 强调按意图选择阶段和深度 | 描述流程控制层；可能只覆盖一个节点 | 机制可由产品/代码文档确认；“编排后质量更好”不是自动成立 |
| 4. Multi-agent software engineering | 多个专业或层级 agent 协作完成工程任务，并允许人工回调/交接 | SASE 研究路线图提出 Agent Command Environment（ACE）与 Agent Execution Environment（AEE）；Uber 把代码生成、验证、部署、观测和维护拆成 agent 使用层 | 多 agent 是拓扑/组织模式，不是生命周期范围 | 研究和生产案例都存在；角色划分、协议和评价尚未统一 |
| 5. Harness engineering | 使 agent 可观察、可约束、可验证地工作的运行环境和反馈系统 | OpenAI 把工作重心描述为设计环境、指定意图、构建反馈回路；仓库内可读上下文、架构不变量和 CI 是核心例子 | 是可靠性基础设施层；可服务单 agent 或多 agent | 一手工程案例较具体；术语的边界仍由实践者扩展 |
| 6. Agentic SDLC / AI-DLC | 贯穿需求/规划、构建、运维的 AI 中心化生命周期方法 | AWS AI-DLC 以 Inception、Construction、Operations 为三阶段，要求 AI 计划、提问并在关键处等待人类确认 | 比 workflow 更接近组织方法/生命周期；不等同于某个 runtime | AWS 术语定义清楚，但属于 AWS 方法论；不代表行业共识 |
| 7. Software factory / AI software factory | 具有持续任务入口、角色/agent、状态、验证、交付和改进回路的生产系统 | Uber 将内部 agent 使用组织为软件工厂并报告覆盖 code review、CI 修复、E2E、告警和维护；Software Factory Foundation 2026 正在制定记忆、规划、测试、review、部署等标准 | 强调持续运行和系统化运营，而非单次任务 | 实践和社区标准正在形成；传统 `software factory` 还有软件产品线含义，需防止混用 |
| 8. Dark factory / lights-out | 以极少人工逐步操作完成构建和发布的高自治叙事 | Dark Factory Dev 将信号路径写成 intent/specification → orchestration → independent verification → evidence-backed release | 更像自治等级/品牌标签；不能据此推断架构、证据或生产可靠性 | 没有统一阈值；站点和产品自定义含义，需逐案例核验 |
| 9. Agent/AI platform lifecycle | agent 本身的版本、评估、发布、监控和退役 | Microsoft Agent/Foundry 文档把 discovery、experimentation、build、deploy、operations 以及 tracing/evaluation/versioning 作为 agent 生命周期 | 研究的是“被构建的 agent 产品”；与“用 agent 构建软件”是两个生命周期 | 官方生命周期证据强；不能直接等同于软件交付工厂 |

## 术语详解与当前用法

### Coding agent / agentic coding

GitHub 在 2025 年 5 月将 coding agent 描述为：给它 issue 后，它在由 GitHub Actions 提供的开发环境中后台运行，并提交 draft PR；官方材料还列出了分支隔离、必需 review、工作流需批准等控制。这个用法的核心是**任务级异步执行 + 仓库交付物**，而不是完整组织流程（[GitHub Blog, 2025-05-19](https://github.blog/news-insights/product-news/github-copilot-meet-the-new-coding-agent/)）。

Google 在 2025 年 11 月发布的 Antigravity 将类似能力扩大为“agent-first development platform”：agent 可以跨 editor、terminal、browser 规划、执行和验证；Manager Surface 允许并发观察多个 agent（[Google Developers Blog, 2025-11-20](https://developers.googleblog.com/en/build-with-google-antigravity-our-new-agentic-development-platform/)）。这显示 `agentic coding` 的产品边界正在从编辑器内辅助扩展到异步任务和多工作区管理，但仍不能据此断言覆盖部署和运维。

**事实**：官方产品已经把异步执行、隔离环境、工具调用、PR 和审查纳入 coding agent 能力。\
**推理**：`agentic coding` 是本领域最接近“单任务/局部工程执行”的稳定标签。\
**未知**：不同产品的 agent 是否真的使用相同的自治、验证和权限标准；公开产品页通常不足以证明长期生产结果。

### Agentic software engineering

2025 年的《Agentic Software Engineering: Foundational Pillars and a Research Roadmap》把该词作为一个研究方向，明确主张从 `agentic coding` 走向结构化的人-代理双向协作；其概念包括 Agent Command Environment（人类编排和辅导 agent 团队）与 Agent Execution Environment（agent 执行任务、遇到歧义时请求人类）。论文明确说明它是“conceptual scaffold”，不是最终解决方案（[arXiv, 2025](https://arxiv.org/abs/2509.06216)）。

**事实**：该词已出现在同行/研究路线图语境中，并明确把 actors、processes、tools、artifacts 一起纳入。\
**推理**：它适合作为比 coding agent 更宽的研究领域名。\
**未知**：截至当前截面，产业界是否已形成与论文相同的稳定定义；企业材料常用 `agentic coding`、`AI-native` 或自有品牌替代它。

### Agentic SDLC / AI-DLC

AWS 在 2025 年 7 月把 AI-DLC 定义为端到端的 AI-native 方法，三阶段是 Inception、Construction、Operations，并描述 AI 先计划、提问、接受人类验证后执行；该方法还用 `Mob Elaboration`、`Mob Construction`、`bolts` 和 `Units of Work` 等自定义词汇（[AWS, 2025-07-31](https://aws.amazon.com/blogs/devops/ai-driven-development-life-cycle/)）。AWS 在 2025 年 11 月进一步强调工作流应按问题类型自适应、可调整深度，并在关键决策处保留 human-in-the-loop，而不是强制每个项目经过同一串阶段（[AWS, 2025-11-29](https://aws.amazon.com/blogs/devops/open-sourcing-adaptive-workflows-for-ai-driven-development-life-cycle-ai-dlc/)）。

**事实**：`AI-DLC` 是 AWS 明确命名、带有公开规则实现的特定方法论。\
**推理**：`agentic SDLC` 可作为描述同类目标的中性类别，但不应把 AWS 的阶段和术语当作全行业标准。\
**未知**：不同组织是否真正采用了端到端 agentic lifecycle，还是只在编码/PR 节点使用 agent。

### Harness engineering

OpenAI 2026 年 2 月公开的 harness 案例说，团队的工作重点从“写代码”转为设计环境、指定意图和构建反馈回路；其案例包括让代码库对 agent 可读、把规则和架构不变量机械化，以及让 agent 通过 CI、测试和工具获得可验证反馈（[OpenAI, 2026-02-11](https://openai.com/index/harness-engineering/)）。这显示 `harness` 不是另一个 agent 角色，而是包围 agent 的**可执行工作环境和控制/反馈系统**。

OpenAI 2026 年的 Agents API 文档也把 harness 与运行环境分开：平台可以维护 harness，使用者选择 OpenAI 托管、自己的基础设施或合作 sandbox（[OpenAI, 2026](https://openai.com/index/introducing-the-agents-api/)）。这进一步说明 harness 可被视为运行时/编排基础层，但产品边界仍在变化。

**事实**：一手材料把 harness 与环境、工具、上下文、规则和反馈回路关联。\
**推理**：同一 harness 概念可以支撑 coding agent、multi-agent workflow 或更大的 factory；它本身不是完整交付流程。\
**未知**：不同厂商是否对 harness 的可观测性、持久状态、权限和恢复有可比定义。

### Software factory / AI software factory

Uber 2026 年 8 月的生产材料把内部 agent 体系明确称为 `software factory`：超过 70% 的 PR 归因于本地或云端 agent，并覆盖 code review、self-healing CI、带视觉验证的 E2E PR、on-call 告警分流、bug 调试和维护；材料还按 agent session 的四层组织成本与质量（[Uber, 2026-08-27](https://www.uber.com/us/en/blog/efficient-software-factory/)）。这是目前较强的企业一手用法，因为它同时给出生命周期范围、持续运营和成本测量方法，但数据仍是 Uber 自有环境，不能外推为行业平均。

Software Factory Foundation 的 2026 年公开站点把 software factory 描述为“structured, multi-agent system”并列出 planner、architect、designer、coder、reviewer、DevOps pipeline，同时建立 memory、metadata、planning、testing、review、deployment 等工作组（[Software Factory Foundation, 2026](https://softwarefactory.org/)）。该组织本身处于 `Forming`，所以可以作为术语和标准化动向的证据，不能当作已经普及的规范。

**事实**：企业和新兴标准组织都开始用 `software factory` 表示多 agent、持续交付、状态和验证的系统。\
**推理**：这个词比 `coding agent` 更接近“整体运行模型”，但仍需逐案例定义其实际覆盖范围。\
**未知**：不同组织说 factory 时是否都包含部署、运维、持续改进；是否存在稳定的最低组成集合。

**历史歧义**：传统软件工程中的 `software factory` 也指软件产品线/模板化生产方法。当前材料中的 AI factory 不是该传统定义的自动延伸，应在后续案例中记录语境，避免把两种含义合并。

### Dark factory / lights-out software development

`dark factory` 在当前材料中不是稳定标准术语。Dark Factory Dev（2026）把它作为“让 agent 构建和发布软件，同时保留证据、控制和人类问责”的研究/出版品牌，并给出 intent/specification、orchestration、independent verification、evidence-backed release 四步信号路径（[Dark Factory Dev, 2026](https://darkfactory.dev/)）。另一个开源项目把 Dark Factory 描述为可见、可干预的自主软件工厂，由 overseer 分解目标、调度 workers，并允许人类在 `Needs You` 状态介入（[dark-factory-build/dark-factory, GitHub](https://github.com/dark-factory-build/dark-factory)）。这些用法已经显示同名词可以包含“高自治但可监督”，并不必然意味着完全无人值守。

**事实**：不同站点和项目都使用该词，但对人工介入、证据和范围的定义不同。\
**推理**：它更适合记录为“自治/运营叙事标签”，而不是架构类别。\
**未知**：是否存在业界认可的自治等级、发布门槛或暗工厂的可验证判定条件。

### Multi-agent software engineering

多 agent 是系统结构维度，而非生命周期名称。研究路线图中的 ACE/AEE 采用人类 command environment 与 agent execution environment 的组合；Google Antigravity 以 Manager Surface 让多个 agent 跨工作区异步运行；Uber 则以不同任务和层级组织 agent sessions。这些案例说明 multi-agent 可以是：

- 并行分工（多个独立工作区）；
- 主管/工人层级（一个 agent 规划和委派）；
- 专业角色流水线（规划、实现、review、部署）；
- 运行时动态委派（遇到问题再创建子 agent）。

**事实**：多 agent 的产品和研究实现已经出现。\
**推理**：判断一个案例是否属于“软件工厂”不能只看 agent 数量，还要看是否有持久任务状态、交接、独立验证、交付控制和持续运营。\
**未知**：这些拓扑之间的质量、成本和失败传播差异尚未有统一比较。

### 人类控制相关术语

当前一手材料更常见的是 `human oversight`、`human-in-the-loop`、`approval`、`review` 和 `escalation`，而不是统一自治等级。AWS AI-DLC 明确让 AI 计划并等待关键决策的人类验证；GitHub Copilot coding agent 默认保留 review 和工作流批准；Dark Factory Dev 把 human accountability 作为高自治生产的组成部分。

这些词不能仅按有/无人工二分。至少要记录：

- 人类介入的节点（意图、计划、代码、发布、事故）；
- 是主动决策还是异常升级；
- 能否阻止/回滚；
- 人类是否实际阅读了证据；
- 每个任务的人力时间。

这是本项目的**分析维度**，不是本轮认定的行业标准自治模型。

## 当前领域的中性分析坐标

为了让后续“流程家族”和“节点专题”可以比较，本轮建议把每个案例记录在以下六个坐标上。它们是研究模板（**推理/工作约定**），不预设哪种实践更好。

1. **生命周期覆盖**：单节点 → 任务到 PR → 需求到发布 → 生产反馈闭环。
2. **执行拓扑**：单 agent → 并行 agent → 主管/工人 → 动态层级/事件驱动。
3. **控制平面**：IDE/CLI、Git/PR、Issue/项目管理、Chat/Slack、专用编排器、生产告警系统。
4. **运行环境**：本地进程、worktree、容器/VM、云 sandbox、受限网络、持久存储和凭据边界。
5. **验证与证据**：agent 自报、测试/CI、独立 review、E2E/视觉、生产监控、可回滚发布。
6. **自治与问责**：建议、执行、异步提交、自动推进、自动合并、自动发布/运维；同时记录批准者和异常升级路径。

## 时间性和变化速度的初步证据

本轮材料支持“组件变化快、制度层变化慢但仍在形成”的判断：

- Uber 说明 2026 年 2 月至 8 月，其 weekly active users 增长 7 倍、agent requests 增长 9.4 倍；同时模型升级和 workload mix 变化使其固定模型做成本基准（[Uber, 2026-08-27](https://www.uber.com/us/en/blog/efficient-software-factory/)，**事实：单一企业样本**）。
- GitHub 的 coding agent 从 2025 年 5 月预览，到 2025 年 9 月宣布一般可用，显示产品能力可以在数月内跨越重要发布阶段（[GitHub, 2025-05-19](https://github.blog/news-insights/product-news/github-copilot-meet-the-new-coding-agent/)，[GitHub Changelog, 2025-09-25](https://github.blog/changelog/2025-09-25-copilot-coding-agent-is-now-generally-available/)，**事实**）。
- OpenAI 的 harness 案例从 2025 年 8 月空仓库起步，至 2026 年 2 月公开阶段性经验，说明工程制度/仓库结构也会在数月内快速迭代（[OpenAI, 2026-02-11](https://openai.com/index/harness-engineering/)，**事实：单案例**）。

**当前推理**：不能预先把“最近 12 个月”视为均质当前状态。后续轮次应按材料类型分别记录发布日期、实践运行区间、模型/工具版本和最后验证日期；本轮还不足以给出所有节点统一的过时阈值。

## 术语状态表

| 术语 | 当前状态（截至 2026-10-05） | 主要证据 | 使用风险 |
| - | - | - | - |
| coding agent | 产品类别已较清楚；任务级 agent | GitHub、Google 一手产品材料 | 容易把单节点能力误写成端到端自治 |
| agentic coding | 广泛产品/行业标签，边界比 coding agent 更宽但不稳定 | GitHub、Anthropic 等材料 | 可能只是营销词，需检查实际动作 |
| agentic software engineering | 研究和方法论领域名，试图覆盖人、agent、过程、制品 | SASE 研究路线图 | 产业统一采用程度未知 |
| agentic SDLC | 描述 agent 贯穿生命周期的中性短语 | 产品/培训/研究材料 | 不能默认覆盖部署和运维 |
| AI-DLC | AWS 命名方法论和开源规则实现 | AWS 2025 材料 | 品牌化，不能当作通用标准 |
| harness engineering | 运行环境、上下文、工具、规则、反馈和控制工程 | OpenAI 2026 材料 | 术语正在扩展，产品边界不一 |
| multi-agent software engineering | 多 agent 协作结构/研究对象 | SASE、Google、Uber | agent 数量不等于 factory |
| software factory | 持续、多 agent、可验证交付系统的常用新义；另有传统产品线旧义 | Uber、Software Factory Foundation | 当前尚无最低组成和成熟标准 |
| AI software factory | software factory 的 AI 强调版本 | 企业/社区材料 | 可能只是品牌换名 |
| dark factory / lights-out | 高自治生产叙事或品牌；阈值未统一 | Dark Factory Dev、GitHub 项目 | 最容易被夸大；必须核验人类介入和证据 |
| human-in-the-loop / oversight | 控制关系描述 | AWS、GitHub、Dark Factory Dev | “有人批准”不代表有效审查 |

## 开放问题（交给 Round 2 及后续）

1. **完整流程到底有多少可重复的家族**？ 目前材料同时出现 AI-DLC 三阶段、issue-to-PR、multi-agent factory、生产反馈闭环，不能仅凭术语合并。
2. **“software factory”的最低组成是什么**？ 是否至少需要持久任务状态、协调、独立验证和交付控制，仍无共同标准。
3. **Dark factory 是否只是自治等级**？ 需要从更多真实案例检查其人类审批、回滚和证据门禁，而不能采用网站自定义。
4. **Slack/Chat、Issue、Git、CI、告警哪个是控制平面**？ 当前材料表明多种控制平面并存；后续应按流程实例而非工具目录研究。
5. **harness 与 orchestration 的边界在哪里**？ OpenAI 材料把 harness 置于环境/反馈系统，产品材料可能把编排也纳入，需要逐案例标注。
6. **生产效果能否独立验证**？ Uber、OpenAI、GitHub 提供一手指标或机制描述，但不同代码库、模型、权限和基线不可直接比较。
7. **当前性窗口是否需要按层级设置**？ 模型/产品能力可能按月变，组织操作模型可能按季度或更久变；目前证据支持分层记录，但尚不足以确定统一 TTL。
8. **“agentic software engineering”是否会成为行业总称**？ 目前研究文献使用较明确，企业实践仍更多使用自有品牌或 `agentic coding`。

## 来源表

| 来源 | 日期 | 类型/主体 | 本轮支持的事实 | 证据强度/限制 |
| - | -: | - | - | - |
| [OpenAI — Harness engineering](https://openai.com/index/harness-engineering/) | 2026-02-11 | 企业工程案例 | harness 关注环境、意图、反馈；全 agent 生成产品的阶段性做法 | 一手案例；单组织、阶段性结果 |
| [OpenAI — Agents API](https://openai.com/index/introducing-the-agents-api/) | 2026 | 产品/平台文档 | harness、sandbox、托管/自有环境的分层 | 产品能力声明；非独立效果评估 |
| [AWS — AI-DLC](https://aws.amazon.com/blogs/devops/ai-driven-development-life-cycle/) | 2025-07-31 | 方法论/企业博客 | Inception、Construction、Operations；AI 计划与人类验证 | AWS 定义；不是中性行业标准 |
| [AWS — Adaptive AI-DLC](https://aws.amazon.com/blogs/devops/open-sourcing-adaptive-workflows-for-ai-driven-development-life-cycle-ai-dlc/) | 2025-11-29 | 方法论+开源规则 | 按意图选择阶段、调整深度、人类控制 | AWS 生态实现；采用规模未知 |
| [Uber — Running a Software Factory](https://www.uber.com/us/en/blog/efficient-software-factory/) | 2026-08-27 | 生产工程案例 | factory 范围、agent 使用层、PR/CI/E2E/告警维护、成本变化 | 强的一手生产案例；数据为 Uber 环境 |
| [GitHub — Copilot coding agent](https://github.blog/news-insights/product-news/github-copilot-meet-the-new-coding-agent/) | 2025-05-19 | 产品发布/技术说明 | issue-to-PR、隔离 VM、日志、分支与 review/工作流门禁 | 产品能力说明；早期发布材料 |
| [GitHub — coding agent GA](https://github.blog/changelog/2025-09-25-copilot-coding-agent-is-now-generally-available/) | 2025-09-25 | 产品变更日志 | coding agent 一般可用、后台 draft PR、评论迭代 | 产品状态事实；无质量基线 |
| [Google — Antigravity](https://developers.googleblog.com/en/build-with-google-antigravity-our-new-agentic-development-platform/) | 2025-11-20 | 产品发布/技术说明 | agent-first platform、跨 editor/terminal/browser、多 agent manager | 产品能力声明；效果未知 |
| [SASE research roadmap](https://arxiv.org/abs/2509.06216) | 2025 | 研究路线图 | agentic SE 超越 coding、ACE/AEE、人机回调 | 概念框架；作者明确非最终方案 |
| [Software Factory Foundation](https://softwarefactory.org/) | 2026 | 新兴标准/社区组织 | factory 的公开定义、10 个标准工作组 | 组织处于 Forming；不能视为成熟标准 |
| [Dark Factory Dev](https://darkfactory.dev/) | 2026 | 社区/出版与咨询品牌 | dark factory 的信号路径、证据与问责叙事 | 品牌化定义；需独立案例核验 |
| [Dark Factory GitHub](https://github.com/dark-factory-build/dark-factory) | 2026 | 开源项目 | overseer、workers、可见状态、人工介入 | 项目自述和代码可进一步核验；不证明普遍性 |
| [Microsoft — Agent development lifecycle](https://learn.microsoft.com/en-us/microsoft-copilot-studio/guidance/architecture/deployment-lifecycle) | 2026 | 官方架构指导 | discovery、experimentation、build、deploy、operations | 针对 agent 产品生命周期，不等同软件交付 factory |

## 本轮证据边界

- 本轮确认的是**术语的真实出现和一手材料中的用法**，不是确认这些方法“有效”或“优于传统流程”。
- 企业博客/产品发布可以证明组织或产品这样描述/实现，但不能单独证明跨组织效果。
- `software factory`、`dark factory`、`agentic coding` 仍有显著品牌化和语境依赖；后续案例卡必须记录原文定义、时间、运行范围和人类控制点。
- 对没有生产数据或独立复核的材料，报告应保留“未知”，不能从产品能力推导质量结论。
