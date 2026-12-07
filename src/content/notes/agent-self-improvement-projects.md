---
title: "Agent Self-Improvement：开源项目、框架与工程复现笔记"
summary: "当前最值得投入的是把改进对象变成可审查、可回滚、可测量的外部参数，而不是让 agent 随便改自己。"
publishedAt: "2026-08-26T12:00:00-08:00"
category: "长文"
tags: ["agents","self-improvement","eval"]
parent: agent-self-improvement-2026
---
> 统一核验日：2026-08-26\
> 重点时间窗：2026-02-26—2026-08-26；补充仍未过期的基础项目。\
> 核验方法：GitHub REST API、仓库默认分支、release、README/文档、目录结构与 GitHub Actions；补充官方项目页、论文页和团队博客。\
> 执行边界：本轮只做只读核验，没有安装依赖、调用付费模型、启动容器、训练模型或执行模型生成代码。因此“可运行”表示仓库存在安装入口、示例、测试/CI 或复现材料，不表示已在本机复现作者结果。
>
> 2026-08-30 增补的厂商官方项目、技术机制与课程入口，见 [`vendor-projects-courses-2026-08-30.md`](/notes/agent-self-improvement-vendor-projects-courses)。该笔记区分“直接改进器”“评测/训练底座”“普通 agent 框架”和“方向性叙事”。

## 一、结论先行

当前最值得投入的不是开放式“让 agent 随便改自己”，而是把改进对象变成一个可审查、可回滚、可测量的外部参数：`skill / prompt / tool description / workflow / code patch / memory item / model adapter`。公开工程已经形成四条相对清晰的路线：

1. **文本与技能优化**：DSPy、GEPA、SkillOpt、EvoSkill。成本最低、产物最可审查，是今天最适合开始的路线。
2. **代码与工作流搜索**：OpenEvolve、AutoResearch、AFlow、ADAS、DGM。适合有客观 evaluator 的任务；风险集中在执行模型生成代码、测试污染和 proxy hacking。
3. **轨迹驱动的 RL**：Agent Lightning、ART、RAGEN、Orchard、verifiers。能够更新模型参数或训练真实 harness，但 GPU、sandbox、数据管线和 credit assignment 成本远高于文本优化。
4. **记忆与长期状态**：LangMem、Mem0、MemOS、OpenViking、Letta Code。它们能让经验跨会话保留，却不能单凭“记住了”证明“变强了”；需要 memory-on/off 对照、held-out 任务和回归门控。

最重要的工程判断：

- **evaluator 比 improver 更重要**。 如果目标不能稳定测量，搜索只会更快地放大噪声。
- **记忆不是学习的充分条件**。 写入更多 memory、summary 或 skill 可能增加 token、偏见和旧信息污染。
- **同一批数据不能既生成修改又证明修改有效**。 至少拆成 train / selection / sealed test，并保留原始基线。
- **README 数字都是第一方结果**。 有代码、测试和 release 只能证明项目可检查，不等于其 benchmark 或生产声明已被独立复现。
- **开放式自改代码仍属于高风险研究**。 ADAS 与 DGM 的官方仓库都明确警告会执行不受信任的模型生成代码。

## 二、分类：今天能用 / 值得复现 / 只值得跟踪

“今天能用”不等于可直接放进生产；它表示有当前安装入口、可读文档和足够明确的最小闭环，可以在隔离 PoC 中开始。

### 今天能用（优先在受控 PoC 中）

| 项目 | 适合立即做什么 | 使用条件 |
| - | - | - |
| DSPy + GEPA | 优化 prompt、示例、DSPy program 或其他文本参数 | 有明确 metric、train/val/test 和调用预算 |
| SkillOpt | 把 `SKILL.md` 当冻结模型外的可训练参数 | 先用 research engine；Sleep 仍按 preview + 人工采纳处理 |
| EvoSkill | 从 coding agent 失败轨迹生成和组合 skills | 用 Harbor/Docker 或同等级 sandbox；不要直接在主工作区跑 |
| OpenEvolve | 优化可执行代码、配置或算法 | evaluator 客观、候选在隔离进程/容器执行、测试不可改写 |
| EvoAgentX | 快速比较 TextGrad/MIPRO/AFlow 等 workflow optimizer | 只开必要工具；广泛 shell/file/browser 权限会扩大风险 |
| verifiers | 建环境、grader、eval 和 RL 数据接口 | 它是评测基础设施，不会自动让 agent 变强 |
| LangMem / Mem0 | 做最小 long-term-memory A/B 实验 | 把“召回提升”和“任务成功率提升”分开测 |
| MemOS / OpenViking | 试验层级记忆、经验/skill 提取、可观察检索 | 第一方 benchmark 需自行复现；注意部署依赖与许可证 |
| Letta Code | 体验 agent 自改 memory、skills、prompt 与长期状态 | 对自动修改设 diff、权限、回归与人工发布门 |

### 值得复现（研究价值高，但不是低成本默认选项）

- **TextGrad**：经典“语言反馈反向传播”接口；论文价值仍高，但仓库维护和 release 已明显落后于新一代 GEPA/SkillOpt。
- **AutoResearch**：最简洁的 `改代码 → 固定 5 分钟训练 → 比指标 → 保留/丢弃` 模板；官方路径需要 NVIDIA GPU，默认测试过 H100。
- **AFlow / ADAS**：理解 workflow search 与 meta-agent 写 agent code 的基础实现；仓库已久未活跃、缺 release/CI，不宜作为新产品底座。
- **Darwin Gödel Machine**：研究开放式 archive、self-modifying coding agent 与经验垫脚石；只应在隔离环境复现实验。
- **Agent Lightning / ART / RAGEN**：分别代表真实 harness RL、应用级 GRPO、multi-turn reasoning-collapse 诊断；均需要显著 GPU/训练工程投入。

### 只值得跟踪（当前不作为主栈）

- **AgentDescent**：2026-07 才创建，设计完整、CI 和离线 demo 都比普通概念仓库扎实，但尚缺独立论文复现与更长时间的真实使用证据。
- **Hermes Agent Self-Evolution**：README 只确认 Phase 1 skill evolution 已实现，tool/prompt/code/continuous loop 仍是计划；不能按名称把五阶段都当成现有能力。
- **Orchard**：Microsoft 近期发布的真实 harness 训练/环境底座很有价值，但仓库核验时仅 2 个提交、无 release，Kubernetes 复现成本高，应先跟踪社区复现。

## 三、23 个项目逐项核验

### A. Prompt、skill 与文本参数优化

#### 1. DSPy

- **项目 / 来源**：[stanfordnlp/dspy](https://github.com/stanfordnlp/dspy)；[官方文档](https://dspy.ai/)。
- **最近活动**：release [3.3.1，2026-08-21](https://github.com/stanfordnlp/dspy/releases/tag/3.3.1)；默认分支最新提交 [2026-08-26](https://github.com/stanfordnlp/dspy/commit/2a67bcc7a53d204ae6c85eee11b73bc898819d56)。
- **机制**：把 LM 调用写成模块化 program，再用 optimizer 编译 prompt、few-shot demonstrations 或程序参数；当前仓库把 GEPA、MIPRO 等优化器纳入同一编程模型。
- **可运行性证据**：`pip install dspy`；仓库有 `pyproject.toml`、大规模 `tests/` 与 docs；核验时 [测试/构建 CI 成功](https://github.com/stanfordnlp/dspy/actions/runs/32998981190)。
- **适用场景**：已有稳定 task metric，想避免手工 prompt tweaking；多阶段 RAG、分类、抽取、tool-use program。
- **成熟度**：本清单中最成熟的文本优化底座之一。
- **风险 / 边界**：optimizer 不能替代数据集设计；在小验证集上搜索很容易过拟合。模型调用、随机性和 provider 更新也会影响复现。
- **判断**：**今天能用**。优先把它当可测 program compiler，而不是“自动写出万能 prompt”的工具。

#### 2. GEPA

- **项目 / 来源**：[gepa-ai/gepa](https://github.com/gepa-ai/gepa)；[官方文档](https://gepa-ai.github.io/gepa/)；[论文](https://arxiv.org/abs/2507.19457)。
- **最近活动**：release [v0.1.4，2026-07-15](https://github.com/gepa-ai/gepa/releases/tag/v0.1.4)；默认分支最新提交 [2026-08-19](https://github.com/gepa-ai/gepa/commit/b265bf9ca77fd8e8d82039d9f74911b8780fe1ce)；[测试 CI 2026-08-23 成功](https://github.com/gepa-ai/gepa/actions/runs/32674347588)。
- **机制**：读取完整执行 trace 与 evaluator 返回的 actionable side information，反思失败原因，生成文本 mutation，并用 Pareto frontier 保留在不同样本子集上有优势的候选。
- **可运行性证据**：`pip install gepa`；有 quickstart、adapters、examples、tests；既能独立 `gepa.optimize()`，也能通过 `dspy.GEPA` 使用；`optimize_anything` 可搜索 prompt、code、config 和 agent architecture。
- **适用场景**：反馈不只有单一分数，还能提供错误信息、profiling、trace、失败类型；预算比大规模 RL 小。
- **成熟度**：活跃的 0.x 研究框架，接口和文档较完整。
- **风险 / 边界**：README 中“35x faster”“90x cheaper”等为项目方/合作方口径，不能外推到任意任务；反思模型也可能给出错误归因。优化 code 时必须隔离执行。
- **判断**：**今天能用**，是当前最值得先试的 agent scaffold optimizer 之一。

#### 3. SkillOpt

- **项目 / 来源**：[microsoft/SkillOpt](https://github.com/microsoft/SkillOpt)；[Microsoft Research 官方说明](https://www.microsoft.com/en-us/research/blog/skillopt-agent-skills-as-trainable-parameters/)；[论文](https://arxiv.org/abs/2605.23904)。
- **最近活动**：release [v0.2.0，2026-07-02](https://github.com/microsoft/SkillOpt/releases/tag/v0.2.0)；默认分支最新提交 [2026-08-26](https://github.com/microsoft/SkillOpt/commit/eb8c1e7bcbccdd80f9d422f12018fcd8e84ce19a)。
- **机制**：冻结目标模型，把 skill document 当作可训练状态；用 scored trajectories 生成有界 add/delete/replace edits，以 validation gate 接受严格改进，保留 rejected-edit memory，最终导出可审计的 `best_skill.md`。
- **可运行性证据**：PyPI 安装、六个 benchmark、训练与 eval CLI、WebUI、Codex/Claude Code target harness；官方 docs 给出 SearchQA 的完整 train/eval 命令。仓库有 `tests/`，但核验时没有项目自建的 test workflow，GitHub Actions 主要是动态扫描/页面任务，因此不能把目录存在等同于持续测试通过。
- **适用场景**：已有任务样本和可执行评分，希望得到部署时零额外模型调用的 reusable skill。
- **成熟度**：2026-05 创建、活跃的 0.x 项目；研究产物完整但历史仍短。
- **风险 / 边界**：README 的 52 个 evaluation cell 结果是作者报告；必须检查 benchmark contamination、模型/CLI 版本漂移和跨任务回归。`SkillOpt-Sleep` 官方仍标为 preview，并设计为提出变更后由人采纳，不应改成无人值守自动发布。
- **判断**：**今天能用**。推荐先运行显式 benchmark 的 research engine，再评估 Sleep。

#### 4. EvoSkill

- **项目 / 来源**：[sentient-agi/EvoSkill](https://github.com/sentient-agi/EvoSkill)；[项目论文](https://arxiv.org/abs/2603.02766)；[官方博客](https://www.sentient.xyz/blog/evoskill-automated-skill-induction-from-agent-failures)。
- **最近活动**：release [v1.3.0，2026-06-16](https://github.com/sentient-agi/EvoSkill/releases/tag/v1.3.0)；默认分支最新提交 [2026-07-06](https://github.com/sentient-agi/EvoSkill/commit/36f6f04952293d7054145550c2b9f0b0411bff1c)。
- **机制**：从失败轨迹提出多个 skill/prompt mutation，把每轮候选保存为新 agent program 和 git branch，再用 held-out 数据选择；支持 skill folder，而非只改单一 prompt。
- **可运行性证据**：`evoskill init/run/eval/diff/logs` CLI；支持 Claude Code、Codex、OpenCode、OpenHands、Goose 和 Harbor；Harbor 模式把任务、测试与 verifier 放进容器。仓库有 docs/examples/tests，但核验时没有项目自建 test workflow，不能声称当前 release 已由 CI 全面验证。
- **适用场景**：coding-agent skill discovery；有失败轨迹、containerized benchmark 和可复现 verifier。
- **成熟度**：较新的 1.x 研究工具，适配面广，独立使用历史仍短。
- **风险 / 边界**：README 明确把“无 benchmark evolution”和“continuous evolution”标为在研；一键远程安装脚本和多种 agent CLI 增加供应链/权限面，应先审脚本或手工安装。
- **判断**：**今天能用做隔离 PoC**；不要把 roadmap 当现有能力。

#### 5. TextGrad

- **项目 / 来源**：[zou-group/textgrad](https://github.com/zou-group/textgrad)；[Nature 论文](https://www.nature.com/articles/s41586-025-08661-4)。
- **最近活动**：最新 release [v0.1.6，2024-12-15](https://github.com/zou-group/textgrad/releases/tag/v0.1.6)；默认分支最新提交 [2025-07-25](https://github.com/zou-group/textgrad/commit/75e912e210864b61999781778cdf756d4468120f)。
- **机制**：用 LLM 语言反馈模拟 textual gradient 与 backward，再由 TGD 更新 prompt、answer、code 等 textual variables。
- **可运行性证据**：`pip install textgrad`；有 Colab、quickstart、examples、少量 tests；最后一次 merge-queue CI [2025-07-25 成功](https://github.com/zou-group/textgrad/actions/runs/16524489510)。
- **适用场景**：学习“语言反馈如何作为优化信号”、复现论文，以及对单一/小型 compound system 做实验。
- **成熟度**：论文正式、接口清楚，但仓库维护节奏已落后于 GEPA、DSPy 新优化器和 SkillOpt。
- **风险 / 边界**：gradient 是类比而非可保证方向正确的数值梯度；critic 的错误会沿链传播。README 的新 LiteLLM engine 仍称 experimental。
- **判断**：**值得复现**，不建议作为 2026 新项目的默认优化底座。

### B. Workflow、architecture 与 code evolution

#### 6. OpenEvolve

- **项目 / 来源**：[algorithmicsuperintelligence/openevolve](https://github.com/algorithmicsuperintelligence/openevolve)；它是对 Google DeepMind [AlphaEvolve](https://deepmind.google/blog/alphaevolve-a-gemini-powered-coding-agent-for-designing-advanced-algorithms/) 的独立开源实现，不是 Google 官方代码。
- **最近活动**：release [v0.3.2，2026-07-18](https://github.com/algorithmicsuperintelligence/openevolve/releases/tag/v0.3.2)；默认分支最新提交 [2026-07-18](https://github.com/algorithmicsuperintelligence/openevolve/commit/411fb59c886c18704caaffb611e17cf9e7d824d2)；[Python test CI 2026-08-26 成功](https://github.com/algorithmicsuperintelligence/openevolve/actions/runs/32914561862)。
- **机制**：LLM 生成 program mutation，外部 evaluator 打分，MAP-Elites/quality-diversity、island population 和 program database 维持多样性并选拔后代。
- **可运行性证据**：PyPI、Docker image、CLI、Python API、大量 examples/tests；quickstart 提供纯函数最小化 evaluator。
- **适用场景**：候选能写成 code/config，且 correctness、latency、memory、objective value 可自动量化。
- **成熟度**：活跃 0.x，工程面比多数论文代码完整。
- **风险 / 边界**：README 把 LLM evolution 称为“fully deterministic”过强；固定种子不能消除远程模型、并发和运行环境漂移。候选代码可执行，必须使用网络/文件/CPU/时间受限 sandbox，且 evaluator/test 不可由候选修改。
- **判断**：**今天能用做有界实验**，不适合主机权限下的开放式自改。

#### 7. AutoResearch

- **项目 / 来源**：[karpathy/autoresearch](https://github.com/karpathy/autoresearch)；作者在 README 链接了原始 [X 说明](https://x.com/karpathy/status/2029701092347630069)。
- **最近活动**：2026-03-06 创建；无 GitHub release；默认分支最新提交 [2026-03-26](https://github.com/karpathy/autoresearch/commit/228791fb499afffb54b46200aca536f79142f117)。
- **机制**：冻结 `prepare.py`/评测，把 `train.py` 交给 coding agent 修改；每次训练固定 5 分钟，以 validation loss 决定保留或丢弃；`program.md` 是人写的 research-org 指令。
- **可运行性证据**：仓库极小、`uv sync`、`prepare.py`、`train.py` 和明确 quickstart；作者估算约 12 次实验/小时。没有 tests、CI 或 release。
- **适用场景**：学习最小 autonomous experimentation loop；在单一硬件上搜索模型架构、优化器和训练参数。
- **成熟度**：强示范性实验，不是通用框架。
- **风险 / 边界**：官方只支持 NVIDIA GPU，README 说明测试在 H100；固定 5 分钟让同机候选可比，却使跨机器结果不可比。agent 仍会执行和修改代码，需隔离工作区。
- **判断**：**值得复现**；没有合适 GPU 时只复用设计模式。

#### 8. EvoAgentX

- **项目 / 来源**：[ANative-Lab/EvoAgentX](https://github.com/ANative-Lab/EvoAgentX)；[仓库内官方文档](https://github.com/ANative-Lab/EvoAgentX/tree/main/docs)。项目 metadata 中登记的 GitHub Pages 地址在核验时返回 404，因此不把它列为可用入口。
- **最近活动**：release [v0.1.4，2026-06-28](https://github.com/ANative-Lab/EvoAgentX/releases/tag/v0.1.4)；默认分支最新提交 [2026-08-14](https://github.com/ANative-Lab/EvoAgentX/commit/fd6b9a6352afc933b170e595bfb3dc5a28d9571a)。核验时最新 test workflow 为 `action_required`，不是成功或失败结论：[run](https://github.com/ANative-Lab/EvoAgentX/actions/runs/32336110813)。
- **机制**：从自然语言生成 multi-agent workflow；内置 evaluator；集成 TextGrad、MIPRO、AFlow、EvoPrompt 优化 prompt 和 workflow structure；同时提供 memory 与 HITL。
- **可运行性证据**：`pip install evoagentx`；大量 docs/examples/tests、notebooks、benchmark tutorial 和 optimizer tutorial。
- **适用场景**：在同一框架比较多种 workflow optimizer；快速构造多 agent PoC。
- **成熟度**：活跃但仍是 0.x；覆盖面大于纵向证据深度。
- **风险 / 边界**：内置 shell、file、browser、database、Docker 等广泛工具；“自进化”不能替代权限设计。README benchmark 为团队自己在小样本设置上的报告，需重新运行。
- **判断**：**今天能用做研究 PoC**；不建议一次打开所有工具。

#### 9. AFlow

- **项目 / 来源**：[FoundationAgents/AFlow](https://github.com/FoundationAgents/AFlow)；[ICLR 2025 论文](https://arxiv.org/abs/2410.10762)。
- **最近活动**：无 release；默认分支最新提交 [2025-12-25](https://github.com/FoundationAgents/AFlow/commit/3f457218fc716093fe53f6df8a5d5e6379d66346)。
- **机制**：把 workflow 写成 code，由 LLM 在 Monte Carlo Tree Search 变体中选择、扩展、评估和更新；Operators 封装 Generate、Review、Revise、Ensemble、Test 等结构。
- **可运行性证据**：requirements、六个 benchmark、数据下载脚本、`python run.py --dataset MATH` 与论文原始结果/trajectory 下载入口。
- **适用场景**：复现自动 workflow structure search；研究搜索空间和 operator library 的影响。
- **成熟度**：论文代码；仓库没有 release、tests 目录或 GitHub Actions。
- **风险 / 边界**：依赖外部数据下载与 LLM 配置；搜索成本、随机性和版本漂移较大。结果是 benchmark-specific workflow，不等于能泛化到开放任务。
- **判断**：**值得复现**，不宜作为长期维护底座。

#### 10. ADAS / Meta Agent Search

- **项目 / 来源**：[ShengranHu/ADAS](https://github.com/ShengranHu/ADAS)；[项目页](https://www.shengranhu.com/ADAS/)；[ICLR 2025 工作](https://arxiv.org/abs/2408.08435)。
- **最近活动**：无 release；默认分支最新提交 [2025-01-28](https://github.com/ShengranHu/ADAS/commit/2702bee8fefda42255efc5be9f60e3bd3db96ae4)。
- **机制**：meta agent 读取过去发现并直接编写新的 agent code，再在 ARC、DROP、MGSM、MMLU 等 domain evaluator 上选择。
- **可运行性证据**：各 domain 有 self-contained `search.py`、requirements 和 customization 说明；没有 tests/CI/release。
- **适用场景**：理解“agent architecture 本身作为搜索对象”的研究范式。
- **成熟度**：经典论文 artifact，维护停滞。
- **风险 / 边界**：官方 README 明确警告会执行不受信任的模型生成代码，可能有破坏性行为；不能在个人主目录、真实凭据或可写生产环境运行。
- **判断**：**值得复现其论文思想**，不建议直接集成。

#### 11. AgentDescent

- **项目 / 来源**：[Birfy/agentdescent](https://github.com/Birfy/agentdescent)；项目自带 [paper PDF](https://github.com/Birfy/agentdescent/blob/main/paper/main.pdf)。
- **最近活动**：2026-07-24 创建；release [v0.4.2，2026-08-10](https://github.com/Birfy/agentdescent/releases/tag/v0.4.2)；默认分支最新提交 [2026-08-19](https://github.com/Birfy/agentdescent/commit/a65cffa3c8a16ef40b253786ceb2d22f9c077e2c)；[测试 CI 成功](https://github.com/Birfy/agentdescent/actions/runs/32274412121)。
- **机制**：把 skills/prompts/harnesses 视为参数，把带 evidence card 的 diffs 视为 gradient；多个 worker 异步提出 diff，aggregator 做 staleness filter、冲突融合、held-out gate 和 transactional commit；按 blast radius 区分 L0/L1/L2 governance。
- **可运行性证据**：`pip install agentdescent`；零依赖 core、offline demo、tests、docs；官方列出多个算法 port，并明确区分 benchmark-faithful、mechanism microport 和 analogue。
- **适用场景**：研究并行 artifact evolution、冲突合并、版本向量与 governance；离线小实验。
- **成熟度**：工程细节异常完整，但项目寿命仅一个月，论文是仓库内自发布稿。
- **风险 / 边界**：性能和“十九个 port”仍主要是作者口径；异步吞吐提高不等于质量提高。写回真实 skill 需要 opt-in、备份和不可改写的测试。
- **判断**：**只值得跟踪 + 小型离线试验**，等待独立复现和更长维护记录。

#### 12. Hermes Agent Self-Evolution

- **项目 / 来源**：[NousResearch/hermes-agent-self-evolution](https://github.com/NousResearch/hermes-agent-self-evolution)。
- **最近活动**：2026-03-09 创建；无 release；默认分支最新提交 [2026-06-17](https://github.com/NousResearch/hermes-agent-self-evolution/commit/0a929e3aa20e15cf04dc7c28492a7d41a5139125)。
- **机制**：用 DSPy + GEPA 从 synthetic eval 或 session history 优化 Hermes 的 skill，并通过 tests、大小限制、缓存兼容性和语义保持 gate 过滤。
- **可运行性证据**：editable install、skill evolution CLI、少量 tests；没有项目 CI。README 估算单次优化约 2—10 美元，但成本会随模型/样本/迭代变化。
- **能力边界**：README 状态表只确认 Phase 1 skill files 已实现；tool descriptions、system prompt、tool code、continuous loop 均是 planned。
- **成熟度**：实验性插件，不是完整 self-evolution platform。
- **风险 / 边界**：用 session history 自动合成 eval 可能重放隐私、错误偏好或偶然失败；semantic preservation 由模型判断时不能充当最终安全边界。
- **判断**：**只值得跟踪**；若试用，只验证 Phase 1。

#### 13. Darwin Gödel Machine（DGM）

- **项目 / 来源**：[jennyzzt/dgm](https://github.com/jennyzzt/dgm)；[Sakana AI 官方博客](https://sakana.ai/dgm/)；[论文](https://arxiv.org/abs/2505.22954)。
- **最近活动**：无 release；默认分支最新提交 [2025-08-13](https://github.com/jennyzzt/dgm/commit/a565fd2d1dca504ef5104a7cc0f3bdc4ab9b4fd2)。
- **机制**：coding agent 修改自己的 code/scaffold，并在 SWE-bench / Polyglot 上实证验证；保留 archive，而不只沿单一当前冠军爬山，以保存可能成为后续垫脚石的变体。
- **可运行性证据**：requirements、Docker 前置、固定 SWE-bench commit、tests、分析脚本和公开 experiment logs；无 CI/release。
- **适用场景**：研究 open-ended search、archive、self-referential code change；复现实验轨迹。
- **成熟度**：高价值论文 artifact，不是生产系统。
- **风险 / 边界**：官方同样警告会执行不受信任的模型生成代码。benchmark improvement 证明 scaffold 在该分布上改进，不是基础模型权重发生递归智能爆炸。
- **判断**：**值得复现**，必须隔离、固定 evaluator、禁止候选修改验收代码。

### C. RL、environment 与 eval-driven improvement

#### 14. Agent Lightning

- **项目 / 来源**：[microsoft/agent-lightning](https://github.com/microsoft/agent-lightning)；[官方文档](https://microsoft.github.io/agent-lightning/stable/)；[v1.0 技术报告](https://arxiv.org/abs/2608.17528)。
- **最近活动**：release [v1.0.1，2026-08-24](https://github.com/microsoft/agent-lightning/releases/tag/v1.0.1)；默认分支最新提交 [2026-08-26](https://github.com/microsoft/agent-lightning/commit/e43cbf289e92385e0589e4113fdcfdcb822aebb9)；[测试 CI 成功](https://github.com/microsoft/agent-lightning/actions/runs/32955051631)。
- **机制**：Trainer + OpenAI-compatible API Gateway + Rollout Controller；agent 仍在真实 harness 中运行，gateway 捕获模型调用并重建训练样本，controller 在本地或 Kubernetes 启动 rollouts，trainer 用 verl/vLLM 更新 policy。
- **可运行性证据**：详细安装/quickstart/docs/tests；Calc-X、GSM8K、ScienceWorld、Search-R1、LLM-in-Sandbox、Coding Agent 六类示例。
- **适用场景**：已经有真实 agent harness，希望减少 train/deploy mismatch；可投入 GPU 和 sandbox/Kubernetes 工程。
- **成熟度**：大厂活跃 1.0，但 v1.0 是彻底重构，与旧 0.x 不能混用。
- **风险 / 边界**：官方示例安装以 CUDA 13 + verl 为基线；coding benchmark 数字是团队报告。reward hacking、trajectory privacy、tokenization drift、旧 policy rollout 和线上权限仍要独立治理。
- **判断**：**值得复现**；有成熟训练团队时才进入候选主栈。

#### 15. ART（Agent Reinforcement Trainer）

- **项目 / 来源**：[OpenPipe/ART](https://github.com/OpenPipe/ART)；[官方文档](https://art.openpipe.ai/)。
- **最近活动**：release [v0.5.19，2026-08-14](https://github.com/OpenPipe/ART/releases/tag/v0.5.19)；默认分支最新提交 [2026-08-26](https://github.com/OpenPipe/ART/commit/d6d99174969c88ef3c8ecda53cec42e4ca78ce07)。最新 package-install action 为 `action_required`，[此前 2026-07-09 有成功 run](https://github.com/OpenPipe/ART/actions/runs/28986188475)。
- **机制**：应用侧收集多步 trajectory 并赋 reward；server 用 vLLM + GRPO 训练 LoRA，再加载新 checkpoint 继续 rollout。支持本地 GPU 或托管后端。
- **可运行性证据**：`pip install openpipe-art`；docs/examples/tests、多个 Colab；2048、TicTacToe、Codenames、email-search 等示例。
- **适用场景**：Python agent 有清晰 trajectory/reward，希望训练 open-weight model。
- **成熟度**：活跃 0.x，社区和商业托管结合紧密。
- **风险 / 边界**：README 中多个 notebook 的比较结果仍标 `Link coming soon`；serverless 的成本/速度是商业方口径。RULER/LLM judge reward 仍可能学到 judge 偏好而不是真实成功。
- **判断**：**值得复现**；先复现小环境再付费扩展。

#### 16. Prime Intellect verifiers

- **项目 / 来源**：[PrimeIntellect-ai/verifiers](https://github.com/PrimeIntellect-ai/verifiers)。
- **最近活动**：release [v0.3.1，2026-08-24](https://github.com/PrimeIntellect-ai/verifiers/releases/tag/v0.3.1)；默认分支最新提交 [2026-08-26](https://github.com/PrimeIntellect-ai/verifiers/commit/eba9a7f6a213f01998d90e6dac5272f5ac667243)；[测试 CI 成功](https://github.com/PrimeIntellect-ai/verifiers/actions/runs/33004879364)。
- **机制**：定义可训练、可评测的 LLM environment 与 grader，并与 Environments Hub、prime-rl、托管训练集成。
- **可运行性证据**：PyPI/Prime CLI 路线、docs、examples、tests、agent-facing `AGENTS.md` 和 skills。
- **适用场景**：先把 task、environment、reward 和 eval 变成稳定接口，再连接 RL trainer。
- **成熟度**：活跃 0.x 基础设施，接口可能继续变化。
- **风险 / 边界**：它解决 evaluator plumbing，不解决 reward 是否代表真实目标；使用平台 hub/hosted training 还涉及供应链、成本和数据边界。
- **判断**：**今天能用**来建设 eval；不要把“环境可跑”写成“agent 已改进”。

#### 17. RAGEN / RAGEN-2

- **项目 / 来源**：[mll-lab-nu/RAGEN](https://github.com/mll-lab-nu/RAGEN)；[项目页](https://ragen-ai.github.io/)；[RAGEN-2](https://ragen-ai.github.io/v2)。
- **最近活动**：无 GitHub release；默认分支最新提交 [2026-08-23](https://github.com/mll-lab-nu/RAGEN/commit/d97bb3284e99568adfd44ee15c736d7685c07512)；仓库没有项目 CI workflow。
- **机制**：StarPO 把 state-thinking-action-reward 的多轮轨迹用于 PPO/GRPO；RAGEN-2 增加 mutual-information proxy diagnostics 与 SNR-adaptive rollout filtering，诊断 reasoning/template collapse。
- **可运行性证据**：训练/eval 命令、10 个内置环境、tests 与 filtering/MI docs；依赖 veRL 与训练硬件。
- **适用场景**：研究 multi-turn agent RL 为什么崩塌，不只追平均 reward；Sokoban 等可控环境复现。
- **成熟度**：研究框架活跃，工程 roadmap 仍有 async rollout、HTTP env、完整 RAGEN-2 docs 等未完成项。
- **风险 / 边界**：MI proxy 不是“真实推理质量”的直接测量；文档也明确在更新。没有当前 CI，复现应锁 commit、submodule 与 CUDA stack。
- **判断**：**值得复现**，适合训练研究而非业务团队第一步。

#### 18. Orchard

- **项目 / 来源**：[microsoft/Orchard](https://github.com/microsoft/Orchard)；[Microsoft Research 官方博客](https://www.microsoft.com/en-us/research/blog/orchard-an-open-framework-for-scalable-agentic-ai/)；[论文](https://arxiv.org/abs/2605.15040)。
- **最近活动**：2026-04-10 创建；无 release；默认分支最新提交 [2026-07-30](https://github.com/microsoft/Orchard/commit/3d7d7e992f56e3fec98f80f52afd7bc2e90af0f4)；核验时仓库只有 2 个提交。
- **机制**：Orchard Env 把 Kubernetes sandbox 做成独立服务，用同一环境支持 trajectory distillation、online RL rollout 和 eval；proxy 记录 Codex/OpenClaw/ZeroClaw 等真实 harness 调用，trainer 基于 vendored slime fork。
- **可运行性证据**：SDK/REST、AKS provision/deploy/smoke-test 脚本、tests 文档、SWE/GUI trajectory dataset 和三类 recipe；但没有 release，且仓库历史极短。
- **适用场景**：研究大规模真实 harness training、统一 sandbox substrate 和跨 harness transfer。
- **成熟度**：非常新的研究基础设施；官方结果强，社区复现尚不足。
- **风险 / 边界**：Kubernetes、镜像、网络策略、GPU trainer 和 10 万级轨迹数据都提高复现门槛；官方博客的 benchmark/成本仍是第一方结果。
- **判断**：**只值得跟踪**，有训练平台团队可做小规模复现。

### D. Memory、经验与长期状态

#### 19. LangMem

- **项目 / 来源**：[langchain-ai/langmem](https://github.com/langchain-ai/langmem)；[官方文档](https://langchain-ai.github.io/langmem/)。
- **最近活动**：无 GitHub release；默认分支最新提交 [2026-08-11](https://github.com/langchain-ai/langmem/commit/29cbe41e58528f92e9efa773c12e15c47be3808c)。
- **机制**：hot-path memory tools 让 agent 决定何时写/搜记忆；background manager 自动抽取、合并、更新知识；同时提供 prompt refinement primitives 与 LangGraph store 集成。
- **可运行性证据**：`pip install -U langmem`；quickstarts、docs、examples、tests；仓库 workflow 主要是 docs/release，没有独立 test CI。
- **适用场景**：为现有 LangGraph agent 增加跨会话记忆；做 memory extraction/consolidation 实验。
- **成熟度**：官方生态组件，API 简洁；当前 release 纪律不如 DSPy/Mem0 明确。
- **风险 / 边界**：README 示例默认 `InMemoryStore` 会在重启丢失；生产要换持久 store。让 agent 自主写 memory 会保留幻觉、秘密或过时偏好，需 schema、TTL、删除与审计。
- **判断**：**今天能用做 memory PoC**；必须另测任务成功率，不能以 memory 写入数证明改进。

#### 20. Mem0

- **项目 / 来源**：[mem0ai/mem0](https://github.com/mem0ai/mem0)；[官方 docs](https://docs.mem0.ai/)；[开源 memory benchmark](https://github.com/mem0ai/memory-benchmarks)。
- **最近活动**：默认分支最新提交 [2026-08-24](https://github.com/mem0ai/mem0/commit/39bc02330563764e7d4465f1ecff5f002d94da1a)；核验时最新 GitHub release 是组件 tag [mem0-strands-v0.1.0，2026-08-24](https://github.com/mem0ai/mem0/releases/tag/mem0-strands-v0.1.0)，不能误写成整个 core 的语义版本；[主 CI 成功](https://github.com/mem0ai/mem0/actions/runs/32753311638)。
- **机制**：抽取/搜索 user、session、agent memory；支持 Python/JS library、self-hosted server 和 managed platform。
- **可运行性证据**：PyPI/NPM、Docker bootstrap、server、CLI、docs/examples/tests 和多集成。
- **适用场景**：个性化 assistant、客服历史、跨会话事实与偏好检索。
- **成熟度**：本清单中最成熟、生态最广的 memory layer 之一。
- **风险 / 边界**：README 对 2026 新算法的 benchmark 明确说明是 managed platform 的 proprietary optimizations，OSS 用户只能期待方向相似，不能用平台数字证明开源版效果。还需处理删除权、PII、错误记忆和租户隔离。
- **判断**：**今天能用**；把它称为 memory substrate，而不是自动 self-improving agent。

#### 21. MemOS

- **项目 / 来源**：[MemTensor/MemOS](https://github.com/MemTensor/MemOS)；[论文](https://arxiv.org/abs/2507.03724)；[OmniMemEval](https://github.com/MemTensor/OmniMemEval)。
- **最近活动**：核验时最新 release 为 local-plugin 组件 [v2.0.16，2026-08-16](https://github.com/MemTensor/MemOS/releases/tag/memos-local-plugin-v2.0.16)；默认分支最新提交 [2026-08-24](https://github.com/MemTensor/MemOS/commit/9119efe5554e61a94b669df5eb84cc1b8ef3c0ab)；[Python tests CI 成功](https://github.com/MemTensor/MemOS/actions/runs/32993420792)。
- **机制**：统一 text/image/tool-trace/persona memory；graph/cube 管理、hybrid retrieval、feedback correction；local plugin 宣称把 L1 trace、L2 policy、L3 world model 结晶成 skill。
- **可运行性证据**：cloud API；Docker self-host（MemOS API + Neo4j + Qdrant）；OpenClaw/Hermes/DeepSeek Harness local plugin 使用 SQLite；docs/examples/tests。
- **适用场景**：需要可编辑 graph memory、多知识库隔离、local agent plugin 或 memory evaluation 的团队。
- **成熟度**：活跃、功能广，但产品/论文/插件快速迭代，组件版本容易混淆。
- **风险 / 边界**：README benchmark 是团队自报；“self-evolving memory”仍需证明结晶 skill 在 sealed task 上带来净增益。`curl | bash` 安装应改为审查脚本后执行；self-host 完整栈运维成本高。
- **判断**：**今天能用做隔离试验**；不以 README 百分比直接做采购/架构结论。

#### 22. OpenViking

- **项目 / 来源**：[volcengine/OpenViking](https://github.com/volcengine/OpenViking)；[官方 quickstart](https://docs.openviking.ai/en/getting-started/02-quickstart)；[benchmark report](https://blog.openviking.ai/post/openviking-benchmark-results/)。
- **最近活动**：2026-01 创建；release [v0.4.16，2026-08-21](https://github.com/volcengine/OpenViking/releases/tag/v0.4.16)；默认分支最新提交 [2026-08-26](https://github.com/volcengine/OpenViking/commit/9952ce1ec644d05a8a03b074c5089c91dff406eb)；[PR checks 成功](https://github.com/volcengine/OpenViking/actions/runs/33003689403)。
- **机制**：把 memory、resource、skill 放在 `viking://` 虚拟文件系统；L0 abstract/L1 overview/L2 detail 按需加载；检索保留目录浏览 trajectory；session commit 后异步抽取 user preference 和 agent experience。
- **可运行性证据**：PyPI server/CLI、doctor、Docker、docs/examples/tests、benchmark scripts、Claude Code/Codex 等 agent integration。
- **适用场景**：希望 memory 可像文件树一样观察、调试和分层加载；需要 session-to-memory 自动提交。
- **成熟度**：极活跃的早期 0.x；工程体量大但历史很短。
- **风险 / 边界**：LoCoMo/tau2-bench 数字为项目方、指定 Doubao 模型栈结果；要在自己的模型、数据与 native-memory baseline 上复现。主项目为 AGPLv3，网络服务部署需先做许可证评估。
- **判断**：**今天能用做受控 PoC**；生产采用前复现 benchmark 并审许可证。

#### 23. Letta Code

- **项目 / 来源**：当前代码在 [letta-ai/letta-code](https://github.com/letta-ai/letta-code)，旧 [letta-ai/letta](https://github.com/letta-ai/letta) 已明确变成 landing page，V1 source 在 archive branch 且不再支持；[官方文档](https://docs.letta.com/)。
- **最近活动**：release [v0.31.0，2026-08-26](https://github.com/letta-ai/letta-code/releases/tag/v0.31.0)；核验后默认分支已有 [0.31.1 version bump commit](https://github.com/letta-ai/letta-code/commit/644f0a84735ebf0c3c4a8f33061d0c81b01c33d7)；最近一次完成的 [CI 成功](https://github.com/letta-ai/letta-code/actions/runs/33006421682)。
- **机制**：agent 可重写 memory blocks、skills、prompts，并通过 mods 改 harness；MemFS 用 git 跟踪 context；支持 dreaming/sleeptime、memory doctor、skill creator、subagents 和 schedules。
- **可运行性证据**：`npm install -g @letta-ai/letta-code`，CLI/server/desktop、docs、release/CI；Apache-2.0。Cloud 用于跨设备持久 agent state，部分 remote/secrets 能力需要登录。
- **适用场景**：探索长期 identity/memory、自维护 skill、always-on agent 和 git-tracked context。
- **成熟度**：活跃产品型 harness；“能持续存在和自改”比“改后一定更好”证据更强。
- **风险 / 边界**：agent 可以改 prompt、skills 甚至 harness，若没有独立 eval、权限和人工 promotion，容易产生漂移、权限扩大和不可解释行为。Cloud 与 local 的数据/能力边界要分别核对。
- **判断**：**今天能用探索**，但必须把自改候选与发布版本分离。

## 四、哪些是“项目”，哪些只是营销或 README

下面的区分基于 2026-08-26 的仓库事实，不是对团队动机的判断。

### 代码、安装入口、测试/复现材料都较完整

- DSPy、GEPA、OpenEvolve、Agent Lightning、verifiers、Mem0、MemOS、OpenViking、AgentDescent：都有活跃代码、明确包/安装入口、tests 和项目 CI；这证明**工程可检查性**较强。
- EvoAgentX、ART、Letta Code：代码/文档/示例/发布完整，但最新 workflow 状态或结果边界需要逐项看，不能只看 badge。
- SkillOpt、EvoSkill、LangMem：代码与文档足够跑 PoC，但仓库没有对应的自建 test CI 证据或 release/CI 纪律相对弱；需要本地锁版本验证。

### 主要是论文 artifact，仍有研究价值

- TextGrad、AFlow、ADAS、DGM、AutoResearch、RAGEN：都有真实代码/命令或实验材料，不是纯 README；但活跃度、CI、依赖锁定或生产化程度不足。

### 名称和能力范围不匹配，最容易被营销语言放大

- Hermes Agent Self-Evolution：当前实现核心是 skill evolution；continuous loop 仍未实现。
- Memory 项目：能存、搜、合并或提炼经验，不自动等于任务性能持续提高。
- OpenEvolve：是 AlphaEvolve 的独立实现，不是 Google DeepMind 官方开源版本。
- Letta Code：能自改 memory/skills/harness，不等于这些修改已经通过独立 evaluator。
- Orchard：官方 release 内容和数据很有价值，但 GitHub 仓库历史极短，暂不能以公司博客替代社区复现。

## 五、最小复现实验建议

### 5.1 先建一个所有项目共用的验收壳

建议不要先比较 23 个框架，而是先固定同一个任务与证据协议：

1. 准备 80—150 个真实或近真实任务，按 task family 分层拆为 `train 50% / selection 20% / sealed test 30%`。
2. 固定 target model、harness version、temperature、tool 权限、单任务 token/时间预算。
3. 保存 baseline 的完整 trace、成功率、成本、时延和失败分类。
4. improver 只能看 train，selection 用于接受/拒绝修改，sealed test 在最终冻结后只运行一次。
5. evaluator 与测试文件挂载为只读；候选不能修改 scorer、隐藏答案、超时和 sandbox policy。
6. 至少跑 3 个随机种子；报告均值、方差、最差回归和新增失败类型，不只报 best candidate。
7. promotion 条件建议为：目标成功率有统计上可见的净增益；广泛回归非劣；成本/时延在预算内；diff 可审查；安全测试全过。

### 5.2 实验 A：SkillOpt vs GEPA（最优先）

- **任务**：选一个现有 agent 的窄技能，例如 repo code review、证据抽取或 issue triage。
- **变量**：同一个冻结 target model；baseline skill；SkillOpt；GEPA；手工改进对照。
- **样本**：建议 60/30/40（train/selection/sealed test），3 seeds。
- **指标**：task success、关键 rubric、严重回归数、token、优化成本、最终 skill 长度。
- **验收**：最终只交付一个 `best_skill.md`/prompt diff，不自动安装到全局 agent。
- **目的**：验证文本空间优化是否在你的真实任务上胜过手工修订，而不是验证作者 benchmark。

### 5.3 实验 B：LangMem vs Mem0（记忆是否真的改善任务）

- **任务**：20 个虚拟用户 × 5 次跨会话交互，包含偏好更新、事实冲突、遗忘/删除请求和时间变化。
- **条件**：no-memory、简单 transcript retrieval、LangMem、Mem0 OSS。
- **指标**：正确召回、错误记忆注入、过期事实率、删除后残留、input token、p50/p95 latency、最终任务成功。
- **验收**：必须同时报告 recall 与 downstream success；“召回更多”但答错更多应判失败。
- **目的**：把 memory quality 和 agent improvement 分开。

### 5.4 实验 C：OpenEvolve 的纯函数代码优化

- **任务**：一个只有纯输入输出的算法，例如 parser、scheduler 或小型数值函数；候选只允许改一个文件。
- **隔离**：无网络容器、只读 hidden tests、CPU/内存/墙钟限制、临时目录、无宿主凭据。
- **评分**：correctness 是硬门；随后才优化 latency/memory；保留 baseline 和 Pareto candidates。
- **验收**：hidden test 全过、跨随机数据回归、性能用多次测量与置信区间，不接受单次峰值。
- **目的**：验证 evaluator + population search，而不把系统暴露给整仓和主机权限。

### 5.5 实验 D：Agent RL 小闭环

- **最低门槛**：先用 verifiers 定义一个可重复环境和 reward；确认 reward 与人工判断相关。
- **候选路径**：RAGEN Sokoban/Countdown 用于研究 collapse；Agent Lightning Calc-X 用于真实 harness proxy；ART TicTacToe/2048 用于 GRPO 入门。
- **指标**：训练前后 held-out success、reward hacking 样本、KL/entropy、轨迹长度、GPU 小时、推理成本、跨环境迁移。
- **停止条件**：reward 上升但真实 success 不升、输出模板化、成本超预算、出现 evaluator exploit 时立即停止。
- **目的**：先证明 reward 和训练稳定性，再考虑 coding/web/production agent。

### 5.6 暂时不要做的实验

- 在个人主目录或含真实密钥的 repo 里直接运行 ADAS/DGM/OpenEvolve 的开放式自改。
- 让 agent 同时修改实现、测试、评分器和权限文件，然后用修改后的测试证明自己进步。
- 把全量生产 session 自动写成永久 memory/skill，不做隐私、去重、时效和人类采纳门。
- 只跑一轮或一个 seed，把 best-of-N 当平均能力提升。
- 因 README benchmark 高就更换生产 memory/RL 主栈，而没有在自己的任务、模型与成本约束上重跑。

## 六、建议的投入顺序

1. **第一周：评测先行**。 用 verifiers 或最小自建 harness 固定任务、trace、grader、sealed test 和预算。
2. **第二周：只优化一个外部 artifact**。 首选 SkillOpt 与 GEPA，对一个 `SKILL.md` 做 A/B；保持模型和工具不变。
3. **第三周：memory A/B**。 用 LangMem/Mem0 证明跨会话成功率净增益，并覆盖错误/过期/删除。
4. **第四周：sandboxed code evolution**。 只在纯函数和不可改写 hidden tests 上试 OpenEvolve。
5. **评测和 sandbox 已稳定后再做 RL**。 Agent Lightning/ART/RAGEN/Orchard 的价值建立在前面两层可信的环境、数据和 reward 上。

这个顺序的含义不是“文本优化永远优于 RL”，而是先选择最便宜、最可审查的改进对象来验证你的 evaluator。若连一个 skill 的小更新都无法在 sealed test 上稳定证明净增益，扩大到模型权重、开放式代码和长期在线学习只会把不确定性放大。

## 七、核验边界与后续刷新点

- GitHub 活跃度、release、CI 和默认分支提交均按 2026-08-26 快照记录，未来会漂移；复现前重新锁 commit/tag。
- 没有在本机运行任何候选项目；所有性能数字都保留为作者/项目方报告。
- GitHub CI 成功只说明该 workflow 在其配置中成功，不证明示例 benchmark、付费 provider、GPU path 或 production deployment 可运行。
- 对活跃 0.x 项目，优先使用 release tag，不跟随 main；把模型、harness、CUDA、dataset 和 evaluator 版本一并记录。
- 需要半年后重点刷新：SkillOpt-Sleep 是否从 preview 走向稳定；EvoSkill benchmarkless/continuous evolution 是否落地；Hermes Phase 2—5 是否实现；Orchard 是否形成 release 和外部复现；AgentDescent 是否出现独立评测；OpenViking/MemOS 的第一方 benchmark 是否有第三方复现。
