---
title: "Agent Self-Improvement：厂商官方项目、框架与课程补充"
summary: "判断一个厂商项目是否算 self-improvement，核心是能否回答改什么、从什么反馈改、谁验证、谁批准、改动是否跨运行保留。"
publishedAt: "2026-08-30T12:00:00-08:00"
category: "长文"
tags: ["agents","self-improvement","eval"]
parent: agent-self-improvement-2026
---
> 统一核验日：2026-08-30。重点窗口：2026-02-28—2026-08-30；必要时保留仍有效的经典基础。
>
> 证据只取厂商官方文档、官方博客/论文、官方 GitHub 与官方课程。本笔记是对 [`projects.md`](/notes/agent-self-improvement-projects) 的补缺：SkillOpt、Agent Lightning、Orchard、LangMem、Letta Code 等已有完整卡片的项目不重复做仓库盘点。
>
> 本轮未安装依赖、调用付费 API、启动训练或执行模型生成代码。“可运行”仅表示官方存在安装入口、示例、脚本或课程实验，不表示本机复现了厂商结果。

## 一、筛选口径与结论

四类标签：

- **D｜直接改进机制**：系统能从反馈生成并持久化 prompt、skill、memory、workflow、code 或 weights 的候选。
- **I｜闭环基础设施**：把观测、评测、候选、验证、发布连接起来，但通常需要开发者触发或批准。
- **E｜评测/训练支撑**：提供 traces、evaluator、environment、rollout 或 RL 管线，本身不产生并采纳改进。
- **F｜普通框架/课程**：能构建 agent 或教授 agent，但没有跨任务持续更新的改进对象。

判断一个项目是否值得写进“self-improvement 项目雷达”，核心不是名称里有没有 *learn / optimize / evolve*，而是能否回答：**改什么、从什么反馈改、谁验证、谁批准、改动是否跨运行保留**。

### 推荐筛选表

| 厂商 | 候选 | 分类 | 实际改变什么 | 推荐结论 |
| - | - | -: | - | - |
| Anthropic | `skill-creator` improve/eval loop | D | `SKILL.md`、触发描述 | **新增完整卡片** |
| OpenAI | Agents SDK improvement-loop Cookbook；Tax AI 案例 | I / D 案例 | prompt、tools、routing、validation、代码 patch | **新增参考实现与生产案例** |
| OpenAI | AgentKit Evals / Prompt optimizer / RFT | D / E，迁移中 | prompt 或模型权重 | **保留机制说明，醒目标迁移** |
| Google | ReasoningBank | D | 结构化 reasoning memory | **新增完整卡片** |
| Google DeepMind | AlphaEvolve | D | 可执行算法代码 | 已有主报告内容，仅补 2026 进展 |
| Meta | HyperAgents / DGM-H | D | task agent 与 meta-agent 自身代码 | **新增完整卡片，高风险研究** |
| Meta | Dr. Zero | D | proposer / solver 权重与课程难度 | **新增研究卡片** |
| Meta/PyTorch/HF | torchforge + OpenEnv | E | RL 权重；环境接口本身不改 agent | **训练底座，不列为自动闭环** |
| Microsoft | SkillOpt | D | 外部 skill 文本 | 已在基线，列为厂商代表 |
| Microsoft | Agent Lightning / Orchard | E | prompt/weights；rollout 环境 | 已在基线，不重复展开 |
| AWS | AgentCore Agent Quality Optimization（preview） | I / D | system prompt、tool descriptions | **新增完整卡片** |
| AWS | Episodic Memory | D（记忆层） | episode / reflection memory | 可纳入记忆路线，须另做效果门控 |
| AWS | AgentCore Evaluations / Strands Evals | E | 只产评分、诊断与建议 | **评测底座，不称自改系统** |
| NVIDIA | NeMo Agent Toolkit Optimizer | D | 数值参数、prompt | **新增完整卡片** |
| LangChain | LangMem | D（原语） | memory、prompt rules | 已在基线；强调“原语≠发布闭环” |
| LangChain | LangGraph / LangSmith | F / E | 编排；trace/eval dataset | 不单列为 self-improver |
| Salesforce | “Toward Self-Improving Agents” | 方向主张 | 设计中的 context/routing/harness | **不能写成已发布产品** |
| Salesforce | Testing Center / Testing API | E | 测试定义、评分结果 | 现实产品，但改动仍由人完成 |
| CrewAI | `train` | D（窄） | 由人工反馈提炼的 role suggestions | 可作补充，不称 weights training |
| Hugging Face | Agents / Context / OpenEnv courses | F / E | 教程、环境与评测方法 | 放课程/底座，不进项目主榜 |
| LlamaIndex | AgentWorkflow / review loops | F | 单次运行状态 | **不纳入**：没有持久改进对象 |
| Letta | Letta Code | D（状态层） | memory、skills、prompt | 基线已有，不重复 |
| Weco | AIDE；AIDE² 实验 | D | 任务代码；外层还改 inner agent | 公共 AIDE 可列；AIDE² 只作未发布实验 |

## 二、建议新增的高价值项目卡

### 1. Anthropic `skill-creator`：把 Skill 当成可评测、可迭代的外部参数

- **是什么 / 解决什么**：Anthropic 官方 skills 仓库中的技能创建器，可新建、修改并测量技能表现；它解决“一次性写完 `SKILL.md`，但不知道是否真的更好”的问题。
- **关系**：**D，直接改进机制**。改进对象是可审计的 skill 文件与 frontmatter description，不是 Claude 权重。
- **技术流**：任务与 expectations → 同任务 `with_skill` / baseline 运行 → grader 检查 transcript 与产物 → 聚合 pass rate、tokens、duration、variance → 可选 blind comparator → 人在 viewer 审阅 → 修改 skill → 新一轮；触发描述优化另做 train/test 拆分与重复采样。
- **可运行证据**：官方仓库提供 `evals/evals.json`、grader/comparator/analyzer、benchmark 聚合脚本、静态/浏览器 review viewer 和 `history.json` 版本谱系。
- **边界**：这是“技能制品优化器”，不是生产自动发布器；主流程仍要求人工看结果。LLM grader 与同生态模型可能共享偏差，主任务 benchmark 也不能证明跨域提升。
- **官方证据**：[skill-creator](https://github.com/anthropics/skills/blob/main/skills/skill-creator/SKILL.md?plain=1)、[schemas](https://github.com/anthropics/skills/blob/main/skills/skill-creator/references/schemas.md)、[grader](https://github.com/anthropics/skills/blob/main/skills/skill-creator/agents/grader.md)、[skills 仓库](https://github.com/anthropics/skills)。

**一句技术解释**：它不是让模型“感觉自己进步了”，而是把 `SKILL.md` 当作版本化参数，在相同任务上做有/无 skill 对照，由 assertions 和人工 review 决定是否保留下一版。

### 2. OpenAI Agents SDK improvement loop：可运行的“证据 → eval → 诊断 → 代码修改”参考流程

- **是什么 / 解决什么**：官方 Cookbook 用金融分析 agent 演示如何把 traces 与人类反馈转成可执行 eval，再交给诊断器和 coding agent 改 harness；官方 Tax AI 案例展示同类流程在税务产品中的应用。
- **关系**：**I / D 参考实现**。它给出完整改进工作流，但候选应用与采纳不是一个无人值守产品 API。
- **技术流**：Agents SDK traces → 人类与模型反馈 → 生成 Promptfoo literal / LLM-rubric evals → 当前版本基线 → HALO 归因并排序候选改动 → 生成 Codex handoff → 修改 instructions、tools、routing、output/validation → targeted + regression eval → PR review。Tax AI 还把只读生产上下文与可写 worktree 分开。
- **可运行证据**：Cookbook 列出 `openai`、`openai-agents`、`halo-engine` 与 Promptfoo 命令，包含五条示例 trace 和端到端 notebook；Tax AI 公开了从生产纠错到候选 PR 的数据流。
- **边界**：生成 eval 不等于 eval 正确，官方 notebook也要求人工审阅；Tax AI 数字是厂商/客户一手案例，不能外推。不要宣传成“Agents SDK 会自动重写并发布自己”。
- **官方证据**：[Agent improvement loop Cookbook](https://developers.openai.com/cookbook/examples/agents_sdk/agent_improvement_loop)、[Tax AI with Codex](https://openai.com/index/building-self-improving-tax-agents-with-codex/)、[Agents SDK eval guide](https://developers.openai.com/api/docs/guides/agent-evals)。

#### 必须标注的 OpenAI 迁移边界

OpenAI 在 **2026-06-03** 更新 AgentKit 官方页：**Agent Builder 与 Evals 产品自 2026-11-30 起不再可用**，需要长期保留为代码的 workflow 推荐迁往 Agents SDK。页面仍描述 Datasets、trace grading、自动 prompt optimization、第三方模型评测与 RFT；这些机制可用于解释优化闭环，但不能再作为新项目的长期平台选型。当前官方 API 文档也已把 Agent Builder / Evals 放入 **Legacy APIs**。

- **官方证据**：[AgentKit 更新与下线说明](https://openai.com/index/introducing-agentkit/)、[官方 Agent evals 文档](https://developers.openai.com/api/docs/guides/agent-evals)、[evaluation flywheel Cookbook](https://github.com/openai/openai-cookbook/blob/main/examples/evaluation/Building_resilient_prompts_using_an_evaluation_flywheel.md)。

### 3. Google ReasoningBank：把成功与失败轨迹蒸馏成可检索 reasoning memory

- **是什么 / 解决什么**：Google Research 的 test-time self-evolution 框架；不保存所有动作，而把经验变成 `title / description / content` 三段式高层策略，减少重复犯错。
- **关系**：**D，记忆层直接机制**。它持久更新 memory，不改模型权重或 agent code。
- **技术流**：检索相关 memory 注入上下文 → agent 与环境交互 → LLM-as-judge 判断 trajectory → 从成功提炼策略、从失败提炼 reflection → self-contrast → append / consolidate memory → 后续任务继续检索。MaTTS 用并行/顺序试探产生更丰富经验。
- **可运行证据**：Google Research 博客链接论文与官方 `google-research/reasoning-bank` 代码，并公开 web browsing 与 software-engineering 实验。
- **边界**：效果数字是论文作者结果；self-judge 会错，memory 也可能固化错误。它缺少生产 promotion gate，必须另加 memory-on/off、held-out tasks、过期与删除策略。
- **官方证据**：[Google Research 说明](https://research.google/blog/reasoningbank-enabling-agents-to-learn-from-experience/)、[官方代码](https://github.com/google-research/reasoning-bank)。

### 4. Meta HyperAgents / DGM-H：连“如何改进”这段 meta-agent 代码也可被修改

- **是什么 / 解决什么**：把 task agent 与会修改它的 meta agent 合并为同一可编辑程序；相较 DGM 固定的上层改进器，DGM-H 允许 meta-level modification procedure 自身演化。
- **关系**：**D，直接且递归的代码级研究机制**。
- **技术流**：从 archive 选 parent → task agent 跑领域任务并得到 eval → meta agent 读取历史与代码、patch task/meta program → 沙箱执行候选 → 保存 score、diff、lineage → 新候选进入 archive，再选 parent。官方实验覆盖 coding、paper review、robotics reward design 与数学答案评分。
- **可运行证据**：官方仓库有 `generate_loop.py`、`meta_agent.py`、`task_agent.py`、Dockerfile、domain 实现与实验日志下载入口；`python generate_loop.py --domains <domain>` 是公开入口。
- **边界**：官方仓库明确警告会执行不受信任的模型生成代码；这是九个提交量级的研究原型，不是企业生产框架。论文中“可推广至任意 computable task”是研究主张，不是已证实的通用能力。
- **官方证据**：[Meta 论文页](https://ai.meta.com/research/publications/hyperagents/)、[官方代码](https://github.com/facebookresearch/hyperagents)。

### 5. Meta Dr. Zero：proposer 与 solver 共演化出训练课程

- **是什么 / 解决什么**：从零人工训练数据启动 search agent；proposer 生成“足够难但可解”的问题，solver 在多轮搜索环境中学习，solver 变强后又抬高 proposer 的课程难度。
- **关系**：**D，模型训练级闭环**。
- **技术流**：训练 proposer → 合成题目 → solver 使用检索工具 rollout → GRPO/HRPO 更新 solver → checkpoint 转 HF 格式 → 新 solver 参与下一轮 proposer 难度估计；HRPO 把结构相似问题成组以构造 group baseline。
- **可运行证据**：官方仓库提供 `iter1_challenger.sh → iter1_gen_data.sh → iter1_solver.sh → convert.sh` 及后续迭代脚本，依赖 PyTorch、Transformers、FAISS 与 VeRL。
- **边界**：需要本地语料/索引与训练算力，且代码为非商业许可；它是特定 search-agent 训练研究，不是通用 SaaS 自优化器。benchmark 结论仍是作者报告。
- **官方证据**：[facebookresearch/drzero](https://github.com/facebookresearch/drzero)。

### 6. AWS AgentCore Agent Quality Optimization：目前最完整的托管式“建议—离线—在线—晋升”闭环之一

- **是什么 / 解决什么**：2026-05-04 发布 preview；把生产 traces 变成配置建议，并用 batch evaluation 与 A/B test 决定是否上线。
- **关系**：**I / D**。它会生成 system prompt 或 tool description 候选，但由开发者触发、选择 evaluator 并决定 promotion。
- **技术流**：OpenTelemetry traces → AgentCore Evaluations → Recommendations API 以指定 evaluator 为 reward signal → 建议 prompt/tool description → immutable configuration bundle（model、system prompt、tool descriptions）→ curated/historical batch eval → AgentCore Gateway 分流 → online eval + confidence interval / p-value → 人工 promote；暂停测试即可回到原配置。
- **可运行证据**：官方 console/CLI、Recommendations/Batch/A-B 文档与 Market Trends Agent GitHub 样例覆盖完整链路。
- **边界**：截至核验日仍是 **preview**；当前只面向 AgentCore Runtime + Observability/Evaluations，并只优化 system prompt 与 tool descriptions。自动告警触发、skills 优化等在“Where we’re headed”，不能写成已交付。
- **官方证据**：[发布说明与完整数据流](https://aws.amazon.com/blogs/machine-learning/introducing-agent-quality-optimization-in-agentcore-now-in-preview/)、[AgentCore Evaluations](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/evaluations.html)。

### 7. AWS AgentCore Episodic Memory：记住“为什么成败”，但仍需外部验收

- **是什么 / 解决什么**：把多轮交互压成 episode，并跨 episodes 生成 reflection，使 agent 能检索过去成功路径与失败修复方式。
- **关系**：**D（记忆层**），不是完整的配置/代码自改闭环。
- **技术流**：events → completion detection / extraction → consolidation → episode（situation、intent、assessment、justification、reflection）→ 跨 episode reflection → 按 episode intent 或 reflection use case 做语义检索 → 注入后续任务。
- **可运行证据**：官方开发指南提供 `EpisodicStrategy` 配置、namespace 和 SDK/CLI 入口。
- **边界**：reflection 是模型生成的建议，不自动证明任务成功；跨 actor namespace 可能泄露或混淆经验，官方文档也要求考虑隐私。应默认按 actor 隔离，并做过期、删除与 held-out A/B。
- **官方证据**：[Episodic memory strategy](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/episodic-memory-strategy.html)、[memory strategies](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/memory-strategies.html)。

### 8. NVIDIA NeMo Agent Toolkit Optimizer：数值搜索与 prompt 遗传进化的可运行优化器

- **是什么 / 解决什么**：`nat optimize` 自动搜索 workflow 的数值/类别参数和 prompt，针对 correctness、latency 等一个或多个 evaluator 优化。
- **关系**：**D，直接改进器**。
- **技术流**：YAML 中以 `OptimizableField + SearchSpace` 标记参数 → 数值部分用 Optuna（TPE / NSGA-II / grid）→ prompt 部分建立 population，以 LLM mutation、可选 crossover、elitism、tournament/roulette selection 进化 → 每组重复 `reps_per_param_set` 次 → evaluator 求均值 → 按 direction/weight 归一并用 harmonic / sum / Chebyshev 等方式 scalarize → 输出 best config/prompts、trial CSV 与 Pareto 图。可把最差样本的 evaluator reasoning 作为 oracle feedback 指导 mutation。
- **可运行证据**：安装 `pip install "nvidia-nat[config-optimizer]"`，执行 `nat optimize --config_file ...`；官方提供 phishing analyzer 示例与自定义 optimizer 接口。
- **边界**：优化质量完全依赖 dataset 与 evaluator；重复采样降低噪声但不消除过拟合。输出只是候选文件，没有生产自动晋升。GA 成本随 population × generations × repetitions 增长。
- **官方证据**：[Optimizer guide](https://github.com/NVIDIA/NeMo-Agent-Toolkit/blob/develop/docs/source/improve-workflows/optimizer.md)、[`nat optimize` CLI](https://docs.nvidia.com/nemo/agent-toolkit/latest/reference/cli.html)、[安装说明](https://docs.nvidia.com/nemo/agent-toolkit/latest/quick-start/installing.html)。

### 9. Weco AIDE 与 AIDE²：公开任务代码搜索器 vs 尚未公开的外层自改实验

- **是什么 / 解决什么**：公开 AIDE 用 LLM 引导的 tree search 反复 draft、debug、improve ML 任务代码并用 task metric 选择；AIDE² 再加外层循环改写 inner AIDE agent。
- **关系**：AIDE 是 **D（任务代码优化**）；AIDE² 是更接近 RSI 的 **D 研究实验**。
- **技术流**：AIDE 维护 code/journal tree，候选执行与评分后继续扩展高价值分支；AIDE² 外层生成 inner-agent 版本，在异质任务族上评价，只保留净改进，再用 held-out transfer 检查。
- **可运行证据**：公开 AIDE 仓库支持 `pip install aideml`、CLI、Web UI 与 Docker。
- **边界**：2026-07-14 的 AIDE² 文章明确把结果称作较低层级的 net-positive self-improvement；其技术报告/代码仍称“随后发布”。因此只能写公司一手实验，不能写成可下载框架或已独立复现。
- **官方证据**：[Weco AIDE](https://github.com/WecoAI/aideml)、[AIDE² 实验说明](https://www.weco.ai/blog/first-evidence-of-recursive-self-improvement)。

## 三、支撑层：重要，但不能包装成 self-improver

| 项目 | 它实际提供什么 / 数据流 | 可运行证据 | 证据边界与官方链接 |
| - | - | - | - |
| Google ADK Evaluation | EvalSet 保存输入、预期 trajectory/response/state；`adk web`、pytest、`adk eval`、conformance 运行 deterministic、semantic、rubric、hallucination/safety、多轮指标 | 官方 docs 与 Python evaluator 源码 | **E**；只判定，不生成持久改动。[官方文档](https://github.com/google/adk-docs/blob/main/docs/evaluate/index.md) |
| AlphaEvolve | Gemini proposer 生成程序；自动 evaluator 评分；program database/evolution 选择 parent | DeepMind 公开系统说明与 2026 影响更新 | **D**，但不是公开可安装框架；项目结果均为第一方。[机制](https://deepmind.google/blog/alphaevolve-a-gemini-powered-coding-agent-for-designing-advanced-algorithms/)、[2026 update](https://deepmind.google/blog/alphaevolve-impact/) |
| torchforge | PyTorch-native RL primitives，把 rollout、reward/verifier、policy update 与分布式执行拆开，可跑 GRPO/SFT | 官方 repo 有安装与多 GPU 示例 | **E**；仓库现已标注 development paused、LLM training 向 torchtitan 整合，不能当新长期底座默认推荐。[仓库](https://github.com/meta-pytorch/torchforge)、[PyTorch 说明](https://pytorch.org/blog/introducing-torchforge/) |
| OpenEnv | 规范 agent environment 的 tools、API、credentials 与 sandbox，同一环境用于 training/deployment，并通过 Hub 分发 | PyPI/官方仓库、notebook/Colab 与 Hub | **E**；环境标准不是 proposal/eval/promotion loop。[官方说明](https://github.com/huggingface/blog/blob/main/openenv.md)、[代码](https://github.com/huggingface/OpenEnv) |
| Meta ARE / Gaia2 | apps、events、scenarios、verifiers 组成动态异步环境，服务训练与评测 | 官方 repo 可安装/运行场景 | **E**；不会自动修改 agent。[仓库](https://github.com/facebookresearch/meta-agents-research-environments) |
| Meta MLGym | 13 个开放式 ML research tasks 的 Gym、容器与 trajectory viewer | Docker/Podman/GPU 安装与运行入口 | **E**；官方称 experimental benchmark/framework。[仓库](https://github.com/facebookresearch/MLGym) |
| Microsoft Agent Lightning | traces/spans + rewards → credit assignment → algorithm 更新 prompt/model resources | 官方教程、Runner/Store/Algorithm 文档 | **E/D 训练底座**，基线已有完整卡。[架构](https://github.com/microsoft/agent-lightning/blob/main/docs/deep-dive/birds-eye-view.md) |
| Microsoft Orchard | Kubernetes Orchard Env 承载真实 harness rollout、data、RL 与 eval，发布 SWE/GUI/Claw recipes | 开源框架、数据与方法 | **E**；不是 agent 自动修改并发布自己，且基线已有卡。[官方说明](https://www.microsoft.com/en-us/research/blog/orchard-an-open-framework-for-scalable-agentic-ai/) |
| AWS AgentCore Evaluations | OTel/OpenInference traces → built-in/custom LLM judge 或 Lambda；online / on-demand / batch；batch 支持 expected response/assertion/tool trajectory | 官方 API 与 service docs | **E**；“enables optimization”不等于自行改 agent。[文档](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/evaluations-types.html) |
| Strands Evals | Case + Task Function → Experiment → output/trajectory/interaction/tool evaluators；ActorSimulator 生成多轮用户；detectors 做 failure taxonomy、causal chain 与 fix recommendation | `pip install strands-agents-evals`，CLI 可 run/validate/report/diagnose/generate | **E**；诊断建议不会自动编辑、验证或发布。[官方仓库](https://github.com/strands-agents/evals)、[AWS 指南](https://aws.amazon.com/blogs/machine-learning/evaluating-ai-agents-for-production-a-practical-guide-to-strands-evals/)、[RCA](https://aws.amazon.com/blogs/machine-learning/ai-agent-failure-detection-and-root-cause-analysis-with-strands-evals/) |
| LangSmith / AgentEvals | production traces → online evaluator；失败样本加入 dataset → offline regression/version compare | LangSmith docs、LangChain pytest/trajectory eval | **E**；形成反馈证据链，但修复和部署仍在外部。[LangSmith evaluation](https://docs.langchain.com/langsmith/evaluation)、[AgentEvals](https://docs.langchain.com/oss/python/langchain/test/evals) |
| Salesforce Testing Center / API | CSV UI 或 YAML/XML test definition → sandbox run → standard/custom LLM scorer → pass/fail/results → 人工改 instructions/actions/subagents | UI、Agentforce DX CLI、Metadata/Connect API；Trailhead 有 1 小时 badge | **E**；Testing Center UI 不支持 custom eval，DX/API 支持；测试可能修改 sandbox 数据。[开发者指南](https://developer.salesforce.com/docs/ai/agentforce/guide/testing-api-get-started.html)、[Trailhead](https://trailhead.salesforce.com/content/learn/modules/agentforce-agent-testing) |

### Salesforce 的宣传边界

2026-07-23 的 **Toward Self-Improving Agents** 很适合作为设计原则引用：冻结权重、优化 context/routing/harness、以模拟/回归/多目标 evaluator/人工门控防 reward hacking。但文章只说 Salesforce 在内部 dogfood、与 design partners 测试“agents optimizing agents”，没有公开产品名、API、代码或可复现发布物；文末还有信息性免责声明。

因此建议写成：**“Salesforce 公开了 governed self-improvement 的设计方向；当前可核验产品是 Testing Center / Testing API 评测层**。” 不要写成“Salesforce 已发布自动自改 Agentforce 框架”。

- 官方证据：[Toward Self-Improving Agents](https://www.salesforce.com/news/stories/toward-self-improving-agents/)、[五步人工 refinement loop](https://trailhead.salesforce.com/content/learn/modules/agentforce-testing-tools-and-strategies/refine-your-agents-using-a-five-step-testing-strategy)。

## 四、普通框架、窄机制与不纳入项

| 候选 | 精确判断 | 是否进项目主榜 |
| - | - | - |
| LangGraph | durable execution、state graph、human-in-the-loop 是构建闭环的好底座，但默认不定义跨运行 improver/evaluator/promotion | 否；列“框架底座” |
| LangMem | memory tools、background manager 与 prompt optimizer 能更新 memory/prompt rules | 已在基线；可称 **D 原语**，不可称完整发布闭环。[官方仓库](https://github.com/langchain-ai/langmem) |
| CrewAI `train` | 迭代运行时强制收集 human feedback，汇总 role suggestions 并在后续 prompt 中加载；不是权重训练 | 可作窄机制侧栏；缺少 sealed holdout 与自动 promotion 时不进最高等级。[官方文档](https://docs.crewai.com/en/concepts/training)、[仓库](https://github.com/crewAIInc/crewAI) |
| LlamaIndex AgentWorkflow / reviewer agent | reviewer→writer feedback 常发生在同一 run；没有证据表明框架默认把改进写成可版本化、跨任务 artifact | 否；属于 **F**。[官方 agents-as-tools 示例](https://docs.llamaindex.ai/en/latest/examples/agent/agents_as_tools/) |
| Hugging Face smolagents | 提供 CodeAgent/ToolCallingAgent 等构建能力 | 否；普通 **F**，课程的 eval 章节另列 |
| Letta Code | agent 可编辑 memory、skills、prompt，改动跨运行保留 | 已在基线；必须外加 diff、权限、回归与人工发布门 |
| Microsoft AutoGen AgentOptimizer | v0.2 的经典功能调用/提示优化实验有历史价值，但 AutoGen 官方仓库现处 maintenance mode，并引导新用户到 Microsoft Agent Framework | 只作历史脚注，不推荐新选型。[AutoGen 仓库](https://github.com/microsoft/autogen) |

## 五、官方课程：教会团队建闭环，不等于课程本身会 self-improve

| 厂商 / 课程 | 能学到的与本主题最相关内容 | 定位 |
| - | - | - |
| Anthropic [`prompt_evaluations`](https://github.com/anthropics/courses/tree/master/prompt_evaluations) | human/code/classification/model graders、Promptfoo、自定义评测 | **E 课程**；适合补 evaluator 基础 |
| Anthropic [官方 courses](https://github.com/anthropics/courses) | API、prompt engineering、真实 prompting、eval、tool use 五门课 | **F/E**；不是自改框架 |
| OpenAI Academy [Builder Bootcamp: Evals](https://academy.openai.com/public/clubs/builders-etkn1/events/builder-bootcamp-evals-tamj0fdzry) | criteria、datasets、Evals API、deterministic/model graders | **E 课程**；注意 hosted Evals 迁移边界 |
| Google/Kaggle [5-Day AI Agents Intensive](https://www.kaggle.com/learn-guide/5-day-agents) | agent architecture、tools、memory、evaluation、production | **F/E**；自 paced 学习，不是 optimizer |
| Google Cloud [Deploy Multi-Agent Systems with ADK](https://www.cloudskillsboost.google/course_templates/1275?locale=en) | ADK、memory、Agent Engine deployment | **F**；部署课 |
| Microsoft [AI Agents for Beginners](https://github.com/microsoft/ai-agents-for-beginners) | 18 lessons，含 memory、metacognition、production、deployment、security；代码用 Microsoft Agent Framework | **F/E**；Lesson 16 含 eval gate/OTel，但课程不生成改进 |
| Hugging Face [Agents Course](https://huggingface.co/learn/agents-course/unit0/introduction) | smolagents、LlamaIndex、LangGraph、observability/evaluation、final benchmark | **F/E**；可运行学习路径 |
| Hugging Face [Context Engineering Course](https://huggingface.co/context-course) | Skills、plugins、MCP、subagents、hooks 与 agent research workflows | **F**；帮助理解可优化 scaffold |
| Hugging Face [OpenEnv course](https://github.com/huggingface/openenv-course) | 建环境、连接 RL/training 与 deployment | **E 课程**；环境不等于改进闭环 |
| Salesforce [Agentforce Testing Center badge](https://trailhead.salesforce.com/content/learn/modules/agentforce-agent-testing) | criteria、AI-generated tests、results、人工迭代 | **E 课程**；最接近当前产品现实 |

## 六、给主报告的最小增补建议

1. **完整新增**：Anthropic `skill-creator`、Google ReasoningBank、Meta HyperAgents、AWS AgentCore Agent Quality Optimization、NVIDIA NeMo Agent Toolkit Optimizer。
2. **研究侧栏**：Meta Dr. Zero、Weco AIDE/AIDE²；明确训练成本、代码执行风险、许可与未发布边界。
3. **生产案例侧栏**：OpenAI Cookbook improvement loop + Tax AI；将其解释成可审计的 harness 改进流程，而非“模型自己成长”。
4. **支撑层合并表**：Google ADK Evals、Meta ARE/MLGym/torchforge/OpenEnv、AWS/Strands Evals、LangSmith、Salesforce Testing Center。统一写成 evaluator/environment/training substrate。
5. **迁移警告**：任何介绍 AgentKit Agent Builder / Evals 的旧段落旁加入 2026-06-03 更新与 2026-11-30 下线日期，长期代码路径指向 Agents SDK。
6. **不纳入主榜**：LangGraph、CrewAI core、LlamaIndex AgentWorkflow、smolagents、ADK core；只有它们的 optimizer/memory/eval 子模块才按真实能力单独分类。

最终推荐的技术叙事很简单：

```
生产/训练轨迹
  → 外部 evaluator 定义“更好”
  → improver 只改可审计 artifact（memory / prompt / skill / tool desc / workflow / code / weights）
  → 与固定 baseline 在独立数据上比较
  → 安全、成本、质量多目标门控
  → 人工或策略批准后版本化发布
  → 新轨迹进入下一轮
```

厂商版图已经证明：**proposal generation 正在快速商品化，真正稀缺的仍是可信 evaluator、干净的验证集、隔离执行、可回滚发布与明确的权限边界**。
