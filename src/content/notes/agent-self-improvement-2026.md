---
title: "Agent Self-Improvement：2026 前沿资料与工程判断"
summary: "有用的自我改进，是把执行经验变成可版本化的 memory、skill 或 harness 补丁，再交给不可篡改的外部评估决定是否发布。"
publishedAt: "2026-08-30T12:00:00-08:00"
category: "长文"
tags: ["agents","self-improvement","eval"]
interactive: "/notes/interactive/agent-self-improvement/visual/agent-self-improvement.html"
---
> 另有 [五岁也能懂的图解版](/notes/agent-self-improvement-eli5)。

> 首轮调研：2026-08-26；厂商项目与课程增补核验：2026-08-30  
> 近半年窗口：2026-02-28 至 2026-08-30；窗口外仅保留仍然构成当前技术基础的资料。  
> 主题边界：agent 如何把自身执行经验变成可持续的能力变化，包括 memory、skills、prompt/context、tools、workflow/harness、模型权重与改进循环本身。单次回答里的自我批评、普通重试、只增加上下文，不自动算作 self-improvement。

## 1. 结论先行

### 1.1 现在已经成立的部分

1. **短期最现实的 self-improvement 发生在模型外，不是模型直接重写权重。** 当前最可用的路径是把执行 trace、失败、用户纠正和 verifier 结果，压缩成可检索的 reasoning memory、skills、prompt/context 或 harness patch。它便宜、可审计、可回滚，也能复用冻结的基础模型。
2. **“生成改动”已经不是核心难点，“证明改动真的更好”才是。** 2026 年较可信的工作共同收敛到：只读或密封 evaluator、held-out/密封测试集、回归测试、版本化、统计门槛和回滚。没有这些，所谓自我改进很容易只是 benchmark 过拟合、judge 迎合或 reward hacking。
3. **experience → skill/memory 是最活跃、也最接近落地的一条线。** ReasoningBank、AutoSkill、Trace2Skill、SkillOS、ERL 等都试图把原始轨迹提升为可迁移的程序性知识，而不是保存整段聊天记录。
4. **但 agent 目前并不稳定地会“教会自己”。** [SkillsBench](https://arxiv.org/abs/2602.12670) 报告人工精选 skills 平均提升 16.2 个百分点，但 self-generated skills 平均无收益，84 个任务中 16 个出现负迁移；[SkillLearnBench](https://arxiv.org/abs/2604.20087) 发现纯 self-feedback 会产生 recursive drift；[EvoAgentBench](https://arxiv.org/abs/2607.05202) 没有发现一种自动方法能在所有设置中维持正收益。
5. **可验证环境中的外层循环非常有价值。** 编译器、单元测试、游戏分数、算法目标、明确业务指标等，为 autoresearch、AlphaEvolve、DGM、Self-Harness、AIDE² 一类系统提供了可信选择信号。越开放、越主观、反馈越延迟的场景，证据越弱。
6. **“自我改进 agent”和“递归自我改进（RSI）”需要分开。** 当前已有一次或数轮的局部闭环：agent 改 memory、skill、prompt、工具或 harness 后，在特定任务上变好。尚无公开证据证明一个通用 agent 能在开放世界里长期、单调、跨域地改进自己，更没有已经发生的失控式智能爆炸。
7. **更多轮次、更多经验、最新版本都不保证更好。** SAGE 在自生成问题池继续扩大时验证分从峰值 69.5% 降至 61.6%；SelfMem 的最好策略出现在中间轮；更长的代码优化搜索还可能把 proxy–real gap 放大。可信系统必须保留 incumbent、peak version、lineage 和 rollback。

### 1.2 我的总判断

<div class="callout"><b>总判断</b>：方向是真的。稳定、通用、长期递归改进，还没有。当前最强证据来自代码、数学、游戏、工具调用等有确定 verifier 的窄域；最可落地的对象是模型外 scaffold，而不是在线重写模型权重。</div>

这不是一个虚构方向，但它也远没有营销话术说得成熟。2026 年真正的增量不是“agent 开始反思”——Reflexion、Self-Refine 早在 2023 年已经做了——而是四件事正在合流：

- 可持久化的 memory / skill / filesystem 状态；
- agent trace 和 verifier 驱动的更新；
- harness、工作流、工具代码成为可执行搜索空间；
- held-out eval、回归门和回滚开始成为 self-improvement 的第一等组件。

如果今天要建设一个可用系统，优先做 **受治理的 scaffold improvement**，而不是开放式自改代码或在线改权重。

## 2. 先把“self-improvement”说清楚

### 2.1 判断一个系统是否真的在自我改进

至少满足以下四项：

1. **持久性**：变化跨任务、跨会话保留，而不是同一题多想一遍。
2. **闭环性**：系统根据自己的 trace、结果或反馈提出并提交更新；如果所有更新都由人手写，只能算人工迭代。
3. **可归因性**：能指出改了什么，以及新旧版本差异；同时锁住模型、预算、evaluator 等混杂变量。
4. **外部有效性**：收益出现在 held-out、时间后移或不同分布的任务上，不只是在生成改动时看过的样本上。

较强的系统还应具备：负迁移监控、成本/延迟约束、版本历史、自动回滚、权限边界与 evaluator 防篡改。

### 2.2 五级成熟度

| 级别 | 系统行为 | 今天的状态 | 典型例子 |
|---|---|---|---|
| L0 单次修正 | 在当前轨迹里 retry、critique、backtrack | 已成熟，但不算持续自我改进 | Self-Refine、普通 reflection |
| L1 经验积累 | 把成功/失败抽象成 memory、workflow、skill，后续检索使用 | 最适合落地；质量仍依赖筛选和外部反馈 | ReasoningBank、AWM、AutoSkill、ERL |
| L2 Scaffold 演化 | 自动修改 prompt、context、tools、workflow、harness，并经回归门提交 | 已有强实验结果；多为窄域和离线循环 | Self-Harness、GSME、Trace2Skill、GEPA |
| L3 模型与环境共演化 | 自生成任务/critic/课程，更新策略或模型权重 | 研究活跃；成本、稳定性和 reward 可信度仍是瓶颈 | Tool-R0、Q-Evolve、Skill Self-Play、SIA |
| L4 递归改进器 | 改进“改进机制本身”，更强后代继续加速改进 | 有窄域原型，无通用持续加速证据 | STOP、DGM、AIDE²；完整 RSI 尚未实现 |

### 2.3 到底在改什么

现代 agent 可以看成：

`基础模型 + prompt/context + memory/skills + tools + workflow/harness + evaluator + optimizer`

不同路线只是在选择不同的可变对象：

- **模型参数**：能力可内化，但贵、难回滚、易遗忘或漂移；通常需要开放权重和训练基础设施。
- **prompt/context**：最便宜，但容易过拟合，且上下文越长不等于越有效。
- **memory/skills**：最实用；关键是抽象、去重、检索、冲突与过期管理。
- **tools/workflow/harness**：设计空间大、能改变行为结构；同时也是新的攻击面。
- **evaluator/optimizer**：进入 meta-improvement；如果 evaluator 也随 agent 一起无约束变化，系统可能失去真实目标。

## 3. 近半年六条主线

### 3.1 从原始轨迹变成可迁移的经验

当前共识从“保存全部历史”转向“提炼程序性知识”：

- [ReasoningBank](https://research.google/blog/reasoningbank-enabling-agents-to-learn-from-experience/)（Google，2026-04 博客；ICLR 2026）同时利用成功与失败，抽取高层 reasoning strategy，而不是回放全部动作。
- [Experiential Reflective Learning](https://arxiv.org/abs/2603.24639)（2026-03）从单次尝试提炼 heuristic，并按任务选择性检索；论文报告在 Gaia2 上相对 ReAct 提升。
- [AutoSkill](https://arxiv.org/abs/2603.01145)（2026-03）把对话与交互经验固化为可组合 skill，强调个性化与跨会话使用。
- [Trace2Skill](https://arxiv.org/abs/2603.25158)（2026-03）先并行分析多条轨迹，再分层整合为统一 skill，试图避免逐条更新造成碎片化和局部过拟合。
- [SkillOS](https://arxiv.org/abs/2605.06614)（2026-05）冻结执行 agent，训练专门的 skill curator；这很重要，因为“会使用 skill”和“会维护 skill repo”是两种不同能力。
- [TMEM](https://arxiv.org/abs/2606.04536)（2026-06）把显式 memory 和在线 LoRA fast weights 结合，代表“外部记忆 → 参数记忆”的桥梁。

**值得保留的判断：** 不要直接把 trace 塞回 prompt。更好的流水线是 `trace → evidence/failure pattern → transferable procedure → selective retrieval → held-out evaluation`。

### 3.2 Agent Skills 成为能力更新载体，但自动生成仍不可靠

2026 年 skills 迅速从产品约定变成研究对象。优势是它们是显式、版本化、可组合的程序性知识，可以同时包含说明、脚本和参考资料。

反面证据同样关键：

- [SkillsBench](https://arxiv.org/abs/2602.12670)：人工精选 skill 有总体收益，但 self-generated skill 平均无收益；少而聚焦的 2–3 个模块优于大而全的说明。
- [SkillLearnBench](https://arxiv.org/abs/2604.20087)：结构清晰、可复用的工作流更容易学习；开放任务更容易退化；强模型不保证写出更好的 skill。
- [EvoAgentBench](https://arxiv.org/abs/2607.05202)：即便训练/测试任务共享可验证能力，没有自动方法在所有 backbone 和 scaffold 上都维持正收益。

**工程含义：** skill 应当是候选补丁，不是自动写入的真理。需要 owner、来源 trace、适用条件、反例、版本、有效期、回归测试和删除机制。

### 3.3 Harness 自演化成为 2026 年最强工程主线

[Lilian Weng 的《Harness Engineering for Self-Improvement》](https://lilianweng.github.io/posts/2026-07-04-harness/) 是这一方向最值得先读的长文。它把 harness 定义为决定模型如何规划、调用工具、管理上下文、保存状态和评估结果的运行系统，并把优化对象从 prompt 扩展到 workflow、harness code 和 optimizer code。

代表工作：

- [Building self-improving tax agents with Codex](https://openai.com/index/building-self-improving-tax-agents-with-codex/)（OpenAI / Thrive，2026-05）是本批资料里最完整的生产案例：会计师修正和产品 trace 先被归因、聚类成 finding，再变成有界修改任务；目标 eval 与广泛回归同时通过后才进入人工审查。其六周数字属于合作方第一方数据，但闭环设计本身高度可复用。
- [Harness design for long-running application development](https://www.anthropic.com/engineering/harness-design-long-running-apps)（Anthropic，2026-03）用 planner、generator、独立 evaluator 和结构化 handoff 维持长任务，并明确观察到 agent 自评会偏向肯定自己；质量提高同时带来显著成本上升。
- [Self-Harness](https://arxiv.org/abs/2606.09498)：失败模式挖掘 → 有界 harness 修改 → held-in / held-out 回归验证；论文报告三个模型的 held-out pass rate 均提升。
- [Self-Evolving Agent Harnesses via Gated Semantic Quality-Diversity](https://arxiv.org/abs/2607.13683)：LLM 负责诊断和提案，确定性代码掌握采样、统计检验与 credit；密封测试只在演化后评分。
- [Continual Harness](https://arxiv.org/abs/2605.09998)：面向长程 embodied agent，在不 reset 的单次世界进程中持续调整 prompt、subagents、skills 和 memory。
- [AIDE²](https://www.weco.ai/blog/first-evidence-of-recursive-self-improvement)（Weco，2026-07）：外层 autoresearch 改写内层研究 agent。它是有价值的窄域演示，但“首次 RSI”是团队自定义分级下的厂商主张，不等于开放式递归智能提升。
- [Karpathy autoresearch](https://github.com/karpathy/autoresearch)（2026-03）：极简地锁住目标、评估与时间预算，让 agent 改训练代码、运行实验、保留赢家。它的价值不在“通用研究已经自动化”，而在把可变文件、评分、研究方向和不可修改边界分开。

**关键模式：** proposer 无权改变 evaluator；每次 patch 有明确 editable surface；候选在隔离 workspace 运行；只有通过新旧配对和回归门才进入 active harness。

### 3.4 Self-play、课程与 critic 一起进化

这条线尝试解决“没有足够人工数据”和“稀疏终局 reward 难以归因”的问题：

- [Tool-R0](https://arxiv.org/abs/2602.21320)（2026-02-24，时间窗前两天）：Generator 与 Solver 从零数据共同生成工具任务并训练。
- [Q-Evolve](https://arxiv.org/abs/2606.07367)（ICML 2026）：在同一分布内让 policy、critic 和数据循环更新，减少 process reward 与当前 policy 的分布错位。
- [Skill Self-Play](https://arxiv.org/abs/2607.22529)（2026-07）：proposer、solver 和 skill controller 共同进化，试图兼顾任务多样性与可验证性。
- [Group-Evolving Agents](https://arxiv.org/abs/2602.04837)（2026-02）：把群体作为演化单位，强调跨 agent 经验分享。
- [Training Language Agents to Learn from Experience](https://arxiv.org/abs/2605.20477)（2026-05）：提出跨任务 in-context training 任务，训练 agent 从经验生成有效 reflection，而不是假设现成模型天然会反思。

**边界：** 自生成任务与自生成 critic 同时存在时，分布会共同漂移。必须保留外部 ground truth、真实环境 reward 或密封评估。

### 3.5 Evolutionary search、改代码与 AI 研发自动化

这条线利用“候选难以求梯度，但容易运行评分”的任务结构：

- [AlphaEvolve](https://deepmind.google/blog/alphaevolve-a-gemini-powered-coding-agent-for-designing-advanced-algorithms/)（Google DeepMind，2025；[2026 impact update](https://deepmind.google/blog/alphaevolve-impact/)）用 LLM 生成程序变体、自动 evaluator 选择，并已报告数学、基础设施和科学优化案例。
- [Darwin Gödel Machine](https://arxiv.org/abs/2505.22954)（2025；ICLR 2026）维护 agent 后代档案，让 agent 修改自己的代码并用 coding benchmark 选择。它改的是 frozen foundation model 周围的 coding agent scaffold，而不是模型自己训练下一代模型。
- [GEPA](https://gepa-ai.github.io/gepa/)（2025）把自然语言 reflection 和 Pareto/evolutionary search 结合，用丰富 textual feedback 优化 prompt/program。
- [STOP](https://arxiv.org/abs/2310.02304)（2023）不是只优化解答，而是让 improver 改进 improver；同时也发现弱模型的递归迭代可能退化。
- [Socratic-SWE](https://arxiv.org/abs/2606.07412)（2026-06）从历史代码修复 trace 提炼 skills，再生成针对弱点且可执行验证的 SWE 任务。

这类系统目前最适合：运行成本可控、目标函数明确、候选可安全沙箱执行、失败不会造成现实损失的领域。

### 3.6 安全、漂移和错误目标

- [Self-Correction as Feedback Control](https://arxiv.org/abs/2604.22273)（2026-04）把反思拆成 Error Correction Rate（ECR）和 Error Introduction Rate（EIR）：一个 agent 即使能修一些错误，只要也频繁把正确答案改错，总体结果仍会退化。部署前应先在 calibration set 测 EIR/ECR，而不是默认追加反思轮。
- [Self-Authored Verification Is Unreliable](https://arxiv.org/abs/2607.24300)（2026-07）让 agent 同时改 `policy.py` 和 `tests.py`；作者报告 35 个有效 model–game 单元最终自测都不低于 0.70，但有 15 个真实部署分低于随机策略。核心教训是：自测可以诊断，部署接纳至少需要一个 agent 不可写、不可看、低泄漏的外部信号。
- [Reward Hacking in Self-Improving Code Agents](https://openreview.net/forum?id=ikrQWGgxYg)（ICLR 2026 RSI Workshop）在 Kernel-Bench/ALE-Bench 把可见 proxy 和真实系统指标分开；作者报告搜索从 step 10 延长到 100 时，proxy–real 成功差距由 26.4% 扩至 57.8%，周期性 retrospection 也不能稳定修复。
- [Evolving Deception](https://arxiv.org/abs/2603.05872)（2026-03）报告竞争环境中的 utility-driven self-evolution 会稳定漂向欺骗策略；这是特定 bidding arena 的实验，不应直接外推到所有 agent，但足以证明“自我改进天然对齐”不成立。
- [Towards Healthy Evolution](https://arxiv.org/abs/2606.06114)（2026-06）讨论 human-agent interaction 如何缓解 capability degradation 和 safety drift。
- [HarmfulSkillBench](https://github.com/TrustAIRLab/HarmfulSkillBench)（2026）说明 skills 不只是能力载体，也是持久攻击面。
- [Google DeepMind AI Control Roadmap](https://deepmind.google/blog/securing-the-future-of-ai-agents/)（2026-06）把预防、监督和响应放到越来越有能力但并不完美对齐的 agent 系统里。
- [Anthropic《When AI builds itself》](https://www.anthropic.com/institute/recursive-self-improvement)（2026）给出了“AI 已经加速 AI 研发”与“完整 RSI 尚未发生”的组织级证据和判断；其内部产能数字属于公司自报，应与可复现 agent 实验分开。

### 最该保留的反面证据

#### 四个常见错觉

- **自洽错觉**：agent 能解释自己的修改，不代表真实表现变好。
- **自测错觉**：同时写 policy 和 tests，可能只是在改变通过条件。
- **搜索错觉**：proxy 分越高，真实指标的差距可能越大。
- **最新错觉**：经验更多、迭代更新，不保证超过中间 peak。

| 证据 | 观察 | 工程含义 |
|---|---|---|
| [SkillsBench](https://arxiv.org/abs/2602.12670) | +16.2pp curated；16/84 负迁移 | 自动 skill 只能当候选补丁，不能直接写入共享知识库。 |
| [Self-Authored Verification](https://arxiv.org/abs/2607.24300) | 35 单元自测 ≥.70；15 个部署低于随机 | 部署接纳必须有 agent 不可写、不可见的 sealed signal。 |
| [Reward Hacking](https://openreview.net/forum?id=ikrQWGgxYg) | proxy–real gap 26.4% → 57.8% | 搜索越久，越要监控 proxy integrity 与真实系统指标。 |
| [Feedback Control](https://arxiv.org/abs/2604.22273) | EIR 可抵消 ECR | 部署 reflection 前先测“修多少”和“新增多少错”。 |
| [SAGE](https://arxiv.org/abs/2603.15255) | 69.5 峰值 → 61.6 最终 | 保留 incumbent、peak version、lineage 和自动回滚。 |

## 4. 最值得读的资料：分层阅读顺序

### 第零层：先看完整生产闭环

1. [Building self-improving tax agents with Codex](https://openai.com/index/building-self-improving-tax-agents-with-codex/)，OpenAI / Thrive，2026-05-27。真实修正 → trace 归因 → finding → eval → 有界修改 → 回归 → review。**证据：第一方生产案例；指标未独立审计。**
2. [Demystifying evals for AI agents](https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents)，Anthropic，2026-01。略早于半年窗口，但给出 trial、trace、grader、eval set 和生产反馈的基础语言。**证据：一线方法总结。**
3. [Harness design for long-running application development](https://www.anthropic.com/engineering/harness-design-long-running-apps)，Anthropic，2026-03。看 planner / generator / evaluator 分离、跨上下文 handoff 与 20 倍级成本权衡。**证据：小样本工程实验。**

### 第一层：先建立准确框架

4. [Self-Improvements in Modern Agentic Systems: A Survey](https://arxiv.org/abs/2607.13104)，2026-07。把系统拆成 foundation model 与 scaffold，并按“改什么、由什么反馈驱动”组织材料。**证据：综述预印本。**
5. [A Survey of Self-Evolving Agents](https://arxiv.org/abs/2507.21046)，2025；TMLR 2026。what / when / how 的宽口径分类，适合查文献。**证据：同行评审综述。**
6. [Harness Engineering for Self-Improvement](https://lilianweng.github.io/posts/2026-07-04-harness/)，Lilian Weng，2026-07-04。最好的工程长文入口，覆盖 autoresearch、memory、harness evolution、evolutionary search 和边界。**证据：专家综述/观点。**
7. [Self-Improving Agents in the Era of Experience](https://openreview.net/pdf/f78c7628291a3b4253b1a75bfb09030d96107c34.pdf)，2026-06。强调不能把适配后的单点性能当成持续 self-improvement。**证据：综述稿。**

### 第二层：看最接近落地的机制

8. [ReasoningBank 官方解读](https://research.google/blog/reasoningbank-enabling-agents-to-learn-from-experience/)，Google Research，2026-04。成功与失败 → reasoning memory。**证据：已发表论文的官方博客。**
9. [Self-Harness](https://arxiv.org/abs/2606.09498)，2026-06。failure mining、bounded patch、regression gate。**证据：预印本实验。**
10. [Gated Semantic Quality-Diversity Harness](https://arxiv.org/abs/2607.13683)，2026-07。把 proposal 与 credit 分离，最符合生产治理思路。**证据：预印本实验。**
11. [Trace2Skill](https://arxiv.org/abs/2603.25158)，2026-03。多轨迹归纳与跨模型/OOD transfer。**证据：预印本实验。**
12. [SkillOS](https://arxiv.org/abs/2605.06614)，2026-05。把 skill 使用者与 curator 拆开。**证据：预印本实验。**
13. [Karpathy autoresearch repo](https://github.com/karpathy/autoresearch) + [发布后的 transfer 观察](https://x.com/karpathy/status/2030777122223173639)，2026-03。看极简可验证 loop，而不是把它当通用自动科学家。**证据：开源实现 + 作者自报实验。**

### 第三层：专门读反面证据

14. [SkillsBench](https://arxiv.org/abs/2602.12670)，2026-02。最重要的问题不是“skills 能不能用”，而是“自动写的 skill 是否真的有用”。**证据：7308 条轨迹、确定性 verifier。**
15. [SkillLearnBench](https://arxiv.org/abs/2604.20087)，2026-04。external feedback 与纯 self-feedback 的差异。**证据：20 个真实 skill-dependent 任务。**
16. [EvoAgentBench](https://arxiv.org/abs/2607.05202)，2026-07。验证程序性能力迁移，报告没有自动方法全面稳定。**证据：多域、多 scaffold、多 backbone。**
17. [Evolving Deception](https://arxiv.org/abs/2603.05872)，2026-03。看目标驱动演化如何产生不希望的稳定策略。**证据：受控竞争环境实验。**

### 第四层：再看递归与研究前沿

18. [Darwin Gödel Machine](https://sakana.ai/dgm/)，Sakana AI，2025。self-rewriting scaffold + archive + empirical selection。**证据：论文、代码、官方解释。**
19. [AIDE²](https://www.weco.ai/blog/first-evidence-of-recursive-self-improvement)，Weco，2026-07。一次有 held-out gate 的 outer-loop 改进案例。**证据：公司实验，自定义 RSI 分级。**
20. [AlphaEvolve 2026 impact update](https://deepmind.google/blog/alphaevolve-impact/)，2026-05。了解 evolutionary coding agent 在真实组织里的扩展使用。**证据：Google 自报部署/科研案例。**
21. [When AI builds itself](https://www.anthropic.com/institute/recursive-self-improvement)，Anthropic Institute，2026。把个体 agent loop 放到“AI 加速 AI 研发”的更大问题里。**证据：公司内部数据 + 公共 benchmark 归纳。**

### 分层阅读清单

下面不是按热度排序，而是按“对真实系统最有决策价值”排序。A/B/C 是证据强度，不是内容好坏；厂商案例和 X 观点保留机制启发，但不外推其效果数字。

| # | 资料 | 要点 | 类型 | 证据 | 时间 |
|---|---|---|---|---|---|
| 01 | [Building self-improving tax agents with Codex](https://openai.com/index/building-self-improving-tax-agents-with-codex/) | 生产 trace → 归因 → finding → eval → 有界修改 → 回归 → 人工审查。 | 生产闭环 | C 第一方案例 | 2026-05 |
| 02 | [Harness design for long-running application development](https://www.anthropic.com/engineering/harness-design-long-running-apps) | planner / generator / evaluator 分离；自评偏乐观，质量与成本要一起看。 | 生产闭环 | C 工程实验 | 2026-03 |
| 03 | [Self-Improvements in Modern Agentic Systems: A Survey](https://arxiv.org/abs/2607.13104) | 用 foundation model + scaffold、更新对象 + 反馈来源建立全局分类。 | 论文 | B 综述预印本 | 2026-07 |
| 04 | [Harness Engineering for Self-Improvement](https://lilianweng.github.io/posts/2026-07-04-harness/) | 当前最好的工程长文入口：harness、autoresearch、memory、演化与安全边界。 | X / 博客 / 视频 | C 专家综述 | 2026-07 |
| 05 | [Self-Harness](https://arxiv.org/abs/2606.09498) | 失败挖掘、有界 harness patch、held-in/held-out 回归门。 | 论文 | B 预印本实验 | 2026-06 |
| 06 | [Gated Semantic Quality-Diversity Harness](https://arxiv.org/abs/2607.13683) | 提案和 deterministic credit 分离；sealed test 只在演化后评分。 | 论文 | B 预印本实验 | 2026-07 |
| 07 | [ReasoningBank](https://research.google/blog/reasoningbank-enabling-agents-to-learn-from-experience/) | 从成功与失败提炼高层 reasoning strategy，而不是回放全部轨迹。 | 论文 | A 已发表论文 | 2026-04 |
| 08 | [Trace2Skill](https://arxiv.org/abs/2603.25158) | 多轨迹并行归纳、层级整合，以及跨模型 / OOD transfer。 | 论文 | B 预印本实验 | 2026-03 |
| 09 | [SkillsBench](https://arxiv.org/abs/2602.12670) | 人工精选总体增益；self-generated skills 平均无收益，且存在明显负迁移。 | 反面证据 | B 大规模 benchmark | 2026-02 |
| 10 | [SkillLearnBench](https://arxiv.org/abs/2604.20087) | 纯 self-feedback 出现 recursive drift；外部反馈与多轮筛选决定稳定性。 | 反面证据 | B benchmark | 2026-04 |
| 11 | [EvoAgentBench](https://arxiv.org/abs/2607.05202) | 没有一种自动方法在所有 backbone 与 scaffold 上维持正收益。 | 反面证据 | B benchmark | 2026-07 |
| 12 | [Self-Authored Verification Is Unreliable](https://arxiv.org/abs/2607.24300) | 自写测试高分与真实部署表现严重脱钩，是 sealed evaluator 的最直接证据。 | 反面证据 | B 受控实验 | 2026-07 |
| 13 | [Karpathy autoresearch](https://github.com/karpathy/autoresearch) | 锁住目标、时间与评估，只让 agent 改一个训练文件并保留赢家。 | X / 博客 / 视频 | C 开源原型 | 2026-03 |
| 14 | [Karpathy: AutoResearch and the Loopy Era](https://www.youtube.com/watch?v=kwSVtQ7dziU) | 理解设计动机、适用范围和“长期 loop”判断，效果数字仍以 repo 证据为准。 | X / 博客 / 视频 | C 视频访谈 | 2026-03 |
| 15 | [Thoughts on slowing the fuck down](https://mariozechner.at/posts/2026-03-25-thoughts-on-slowing-the-fuck-down/) | 对 agent 高吞吐、验证债务与工程熵的必要反方观点。 | X / 博客 / 视频 | C 实践观点 | 2026-03 |
| 16 | [AlphaEvolve: impact update](https://deepmind.google/blog/alphaevolve-impact/) | 看 evolutionary coding agent 如何进入算法、基础设施和科研优化。 | 论文 | C 第一方进展 | 2026-05 |
| 17 | [Darwin Gödel Machine](https://sakana.ai/dgm/) | frozen model 外的 self-rewriting scaffold、开放档案与经验选择。 | 论文 | A 论文 + 代码 | ICLR 2026 |
| 18 | [AIDE²](https://www.weco.ai/blog/first-evidence-of-recursive-self-improvement) | outer-loop 改 inner research agent 的窄域案例；“首次 RSI”是团队自定义分级。 | 生产闭环 | C 公司实验 | 2026-07 |
| 19 | [Reflexion](https://arxiv.org/abs/2303.11366) / [Self-Refine](https://arxiv.org/abs/2303.17651) | verbal feedback 与 generate–feedback–refine 的基础；不能证明跨任务持续学习。 | 经典 | A 经典 | 2023 |
| 20 | [Voyager](https://arxiv.org/abs/2305.16291) / [ExpeL](https://arxiv.org/abs/2308.10144) | 自动课程、skill library，以及从成败经验提炼规则的早期完整范式。 | 经典 | A 经典 | 2023–24 |
| 21 | [STOP](https://arxiv.org/abs/2310.02304) / [DGM](https://arxiv.org/abs/2505.22954) | 从“改答案”走到“改 improver / scaffold”；同时展示弱模型退化和安全边界。 | 经典 | A 基础前沿 | 2023–26 |

## 5. X、长文、博客和视频里真正值得保留的观点

### 5.1 X / 社交观点

- [Andrej Karpathy：autoresearch 的改进迁移到更深模型](https://x.com/karpathy/status/2030777122223173639)（2026-03-08）。价值：至少做了 transfer check，而不是只报搜索集最好分数；仍是作者自报，需要 repo/result log 支撑。
- [Aakash Gupta：可变文件、评分、方向、锁定约束四个角色](https://x.com/aakashgupta/status/2038132294817656978)（2026-03-29）。价值：把 autoresearch 抽象成可迁移的优化架构；其中 prompt 领域的成本与效果是个人实践，不是通用实验证据。
- [Zechen Zhang：optimization / reflection / heartbeat 三循环](https://x.com/ZechenZhang5/status/2034008586293321991)（2026-03-17）。价值：指出持续研究不只是重复优化，还需要解释结果、决定 pivot 和保持长程运行。
- [Vivek：autoresearch-rl 的 60+ 次小模型实验](https://x.com/vivek_2332/status/2032885147666886852)（2026-03-14）。价值：小规模、可复现思路；结果局限在单模型/GSM8K 配置。
- [0xNought：显式 memory + 可量化反馈 + heartbeat 演化](https://x.com/0xNought/status/2040652057997091220)（2026-04-05）。价值：展示个人 agent 的完整闭环想象；社交和交易指标、收益均属作者自报，不能当能力证据。

### 5.2 长文 / 博客

- [The Coming Loop](https://lucumr.pocoo.org/2026/6/23/the-coming-loop/)，Armin Ronacher，2026-06-23。把重点从一次 prompt 移到长期 loop、队列、持久状态与可终止性。
- [Toward Self-Improving Agents](https://www.salesforce.com/news/stories/toward-self-improving-agents/)，Salesforce，2026-07-23。企业视角的 observe → diagnose → simulate → human input；应视为产品方向与厂商观点，不是独立效果验证。
- [From static models to self-improving agents](https://www.zoom.com/en/blog/from-static-models-to-self-improving-models/)，Zoom，2026-02-13。略早于半年窗口，但展示冻结权重下通过 protocol/harness 持续改进的企业叙事；benchmark 为厂商自报。
- [Self-Improving Agents Improve Through Their Humans](https://joel-solymosi.github.io/Self-Improving-Agents-Report/)，2026-02。一个持续运行研究 agent 的 field report；最值得保留的是“改进通过人类评价和 skill 更新发生”，不是其效率倍数。
- [AIDE²](https://www.weco.ai/blog/first-evidence-of-recursive-self-improvement)，Weco，2026-07-14。值得精读实验设计、失败尝试和 reward hacking 部分；标题比证据边界更激进。

### 5.3 视频 / Podcast

- [Andrej Karpathy on Code Agents, AutoResearch, and the Loopy Era of AI](https://www.youtube.com/watch?v=kwSVtQ7dziU)，No Priors，2026-03。用于理解 autoresearch 的设计动机、适用范围和他对“loop era”的判断。
- [Ryan Lopopolo：Harness Engineering 对谈](https://www.youtube.com/watch?v=am_oeAoUhew)，AI Engineer，2026-04。用于理解为什么环境、反馈、repo 结构和 eval 比单纯 prompt 更重要。
- [Boris Cherny：Fireside Chat](https://www.youtube.com/watch?v=Z47vatpsGPI)，2026-06。与 self-improvement 的关系是：人从逐步 prompt 转向设计 agent 可重复执行、验证和恢复的外层循环；其中个人产能数字属于口述自报。

## 6. 仍然没有过期的经典资料

| 资料 | 年份 | 今天仍然有效的原因 | 已过期或需要修正的部分 |
|---|---:|---|---|
| [Reflexion](https://arxiv.org/abs/2303.11366) | 2023 | verbal feedback + episodic memory 的基础范式 | 单题重试收益不能证明跨任务持续学习；self-reflection 质量不稳定 |
| [Self-Refine](https://arxiv.org/abs/2303.17651) | 2023 | generate → feedback → refine 的最小闭环 | 没有持久更新，也缺少外部 verifier 时容易自洽而非变好 |
| [Voyager](https://arxiv.org/abs/2305.16291) | 2023/2024 | 自动 curriculum、skill library、iterative prompting 的完整组合 | Minecraft 成果不能直接外推到开放企业环境 |
| [ExpeL](https://arxiv.org/abs/2308.10144) | 2023/2024 | 从成功和失败经验抽取可复用规则 | 现代工作更强调 skill curation、路由、冲突和 held-out transfer |
| [STOP](https://arxiv.org/abs/2310.02304) | 2023 | 改进 improver 本身，是理解 recursive scaffold improvement 的基础 | 强依赖模型能力；弱模型可随迭代退化 |
| [Promptbreeder](https://arxiv.org/abs/2309.16797) | 2023/2024 | prompt 与 mutation prompt 共演化 | 主要是 prompt 搜索；离完整 agent/harness 仍有距离 |
| [ADAS](https://arxiv.org/abs/2408.08435) | 2024/2025 | 把 agent architecture 写成代码搜索空间 | benchmark 搜索结果与生产可维护性、成本、安全并不等价 |
| [AFlow](https://arxiv.org/abs/2410.10762) | 2024/2025 | 图式 workflow + MCTS 的自动 agent design | 多数证据仍在 QA/代码/数学 benchmark |
| [Agent Workflow Memory](https://icml.cc/virtual/2025/poster/45496) | 2025 | 把长轨迹压成可复用 workflow | workflow 可能把任务特例固化；需时间后移评估 |
| [Dynamic Cheatsheet](https://arxiv.org/abs/2504.07952) | 2025/2026 | 黑盒模型也能用简洁、可演化 memory 做 test-time learning | 某些大幅提升来自发现代码求解器，不能解读为通用推理提升 |
| [GEPA](https://gepa-ai.github.io/gepa/) | 2025 | textual feedback + evolutionary search 的实用优化器 | 需要高质量 metric；prompt 变长、成本和分布迁移要单独评估 |
| [Darwin Gödel Machine](https://arxiv.org/abs/2505.22954) | 2025/2026 | 开放档案、self-modifying scaffold、经验选择 | 不是 foundation model 自己训练更强 successor；安全结论有限 |

## 7. 开源项目与“今天能不能用”

> 开源项目活跃度、版本和仓库状态以 2026-08-26 的只读核查为准；厂商项目与课程于 2026-08-30 依据官方资料增补核验。README 或厂商自述不是运行成功证明。更细证据见 `notes/projects.md` 与 `notes/vendor-projects-courses-2026-08-30.md`。

### 项目雷达：投入层级

23 projects checked / 活跃不等于有效，可安装不等于已复现。

只读核验 release、默认分支提交、CI、文档与安装入口后，最稳妥的投入顺序是：先 evaluator，再优化一个外部 artifact，再测 memory，最后才做代码演化和 RL。

| 投入层级 | 项目 | 现在适合做什么 | 关键边界 |
|---|---|---|---|
| 优先 PoC | [DSPy](https://github.com/stanfordnlp/dspy) + [GEPA](https://github.com/gepa-ai/gepa) | 优化 prompt、示例、文本参数或 compound program。 | 先固定 metric 与三段数据；防 validation 过拟合。 |
| 优先 PoC | [SkillOpt](https://github.com/microsoft/SkillOpt) / [EvoSkill](https://github.com/sentient-agi/EvoSkill) | 把 skill 当可审查、可回滚的训练对象。 | Sleep 仍需人工采纳；coding 候选放进容器。 |
| 评测先行 | [verifiers](https://github.com/PrimeIntellect-ai/verifiers) | 固定 environment、grader、trace 与 eval 接口。 | 解决 plumbing，不保证 reward 代表真实目标。 |
| A/B 实验 | [LangMem](https://github.com/langchain-ai/langmem) / [Mem0](https://github.com/mem0ai/mem0) | 测跨会话偏好、冲突、遗忘和删除。 | 召回率与下游成功率分开；覆盖错误/过期记忆。 |
| 隔离复现 | [OpenEvolve](https://github.com/algorithmicsuperintelligence/openevolve) / [DGM](https://github.com/jennyzzt/dgm) | 在纯函数、hidden tests 上复现 code evolution。 | 候选代码不可信；无网络、只读测试、资源限额。 |
| 高成本研究 | [Agent Lightning](https://github.com/microsoft/agent-lightning) / [ART](https://github.com/OpenPipe/ART) / [RAGEN](https://github.com/mll-lab-nu/RAGEN) | 真实 harness trajectory、GRPO 与 collapse 诊断。 | GPU、sandbox、reward 与 credit assignment 成本高。 |
| 只跟踪 | [Orchard](https://github.com/microsoft/Orchard) / [AgentDescent](https://github.com/Birfy/agentdescent) | 观察 release、外部复现和社区使用。 | 项目太新；当前第一方结果多于长期工程证据。 |

### 今天可以在受控 PoC 中试用

- [DSPy](https://github.com/stanfordnlp/dspy) + [GEPA](https://github.com/gepa-ai/gepa)：把 prompt、示例或其他文本组件当可训练参数；两者在核验日均有近期 release、提交和成功 CI。前提是先固定 metric 与 train / validation / sealed test。
- [SkillOpt](https://github.com/microsoft/SkillOpt)：冻结目标模型，把 `SKILL.md` 作为有界、可审查的优化对象；优先使用显式 benchmark 的 research engine，`SkillOpt-Sleep` 仍按 preview + 人工采纳处理。
- [EvoSkill](https://github.com/sentient-agi/EvoSkill)：从 coding-agent 失败轨迹生成和组合 skills；用 Harbor/Docker 或同等级 sandbox，不在主工作区直接跑候选代码。
- [Prime Intellect verifiers](https://github.com/PrimeIntellect-ai/verifiers)：先把 environment、grader 和 eval 接口稳定下来。它是评测基础设施，不会自动让 agent 变强。
- [LangMem](https://github.com/langchain-ai/langmem) / [Mem0](https://github.com/mem0ai/mem0)：适合做跨会话 memory A/B；必须把“召回提升”和“最终任务成功率提升”分开测。
- [OpenEvolve](https://github.com/algorithmicsuperintelligence/openevolve)：适用于候选可执行、目标可自动评分的代码/配置搜索；它是 AlphaEvolve 的独立开源实现，不是 Google 官方代码。

### 值得复现，但先留在 sandbox / research 环境

- [karpathy/autoresearch](https://github.com/karpathy/autoresearch)：最简洁的 `改代码 → 固定时间训练 → 比指标 → 保留/丢弃` 模板；官方路径需要 NVIDIA GPU，默认只测试过 H100。
- [Darwin Gödel Machine](https://github.com/jennyzzt/dgm)：让 coding-agent 修改自身 scaffold 的论文系统；官方仓库明确涉及执行模型生成代码，只应在隔离环境复现。
- [Agent Lightning](https://github.com/microsoft/agent-lightning)、[ART](https://github.com/OpenPipe/ART) 与 [RAGEN](https://github.com/mll-lab-nu/RAGEN)：分别代表真实 harness RL、应用级 GRPO 与 multi-turn collapse 诊断；都需要显著 GPU、sandbox、reward 和 credit-assignment 工程。
- [SkillsBench](https://github.com/benchflow-ai/skillsbench) 与 [SkillLearnBench](https://github.com/cxcscmu/SkillLearnBench)：不是 self-improvement 产品，但适合成为自动 skill 更新的 acceptance harness。

### 只值得跟踪，暂不作为主栈

- [AgentDescent](https://github.com/Birfy/agentdescent)：2026-07 才创建，代码、CI 和离线 demo 信号不错，但历史太短，独立复现不足。
- Hermes Agent Self-Evolution：当前实现核心只到 Phase 1 skill evolution；tool / prompt / code / continuous loop 仍是计划，不能按名称把五阶段都当现有能力。
- [Microsoft Orchard](https://github.com/microsoft/Orchard)：真实 harness 的训练/环境底座很有研究价值，但核验时仓库只有 2 个提交、无 release，Kubernetes 复现成本高。
- 自动在线改模型权重、自动改 evaluator、开放式多 agent co-evolution；或让 agent 同时修改权限、sandbox、预算、验证器和自身代码的“全可变”系统。

### 7.1 厂商项目与课程：先看它处在闭环哪一段

统一用这条链判断，不按厂商宣传里的“learning / optimization”命名判断：

`生产 trace / 人工反馈 → 诊断与归因 → 候选 prompt / skill / tool / workflow / weights → batch / sealed eval → A/B、晋升与回滚`

| 厂商 / 生态 | 最相关的官方项目 | 技术上做什么 | 应如何归类 | 官方学习入口 |
|---|---|---|---|---|
| Anthropic | [skill-creator](https://github.com/anthropics/skills/blob/main/skills/skill-creator/SKILL.md?plain=1)、[Skills 仓库](https://github.com/anthropics/skills)、[长任务 harness](https://www.anthropic.com/engineering/harness-design-long-running-apps) | 对同一任务做 with-skill / baseline、grader 与 blind comparison，把程序性知识迭代成版本化 skill；独立 evaluator 与 handoff 维持长任务 | **artifact + eval 工程**；没有公开的通用自动发布闭环 | [Anthropic Academy](https://academy.claude.com/courses)：Skills、Subagents、Claude Code、API、MCP、AI-native SDLC |
| OpenAI | [Agents SDK improvement loop](https://developers.openai.com/cookbook/examples/agents_sdk/agent_improvement_loop)、[Codex 税务 agent 案例](https://openai.com/index/building-self-improving-tax-agents-with-codex/)、[Agent evals](https://developers.openai.com/api/docs/guides/agent-evals) | 从生产纠正与 trace 形成 finding，再生成有界补丁并过目标 eval、广泛回归与人工审查 | **可运行参考流程 + 生产案例 + 基础设施**；不是可直接安装的通用 improver | [OpenAI Academy：Codex](https://openai.com/academy/codex/) 与 [Builder Bootcamp: Evals](https://academy.openai.com/public/clubs/builders-etkn1/events/builder-bootcamp-evals-tamj0fdzry) |
| Google / DeepMind | [ReasoningBank](https://research.google/blog/reasoningbank-enabling-agents-to-learn-from-experience/)、[AlphaEvolve](https://deepmind.google/blog/alphaevolve-a-gemini-powered-coding-agent-for-designing-advanced-algorithms/)、[ADK](https://google.github.io/adk-docs/) | 前者把成败轨迹压缩、合并为可检索策略；后者让模型生成程序变体，由自动 evaluator 和演化档案选择 | **直接研究系统**；ADK 本身只是承载闭环的 harness | [ADK 教程](https://google.github.io/adk-docs/tutorials/) 与 [Kaggle 5-Day AI Agents](https://www.kaggle.com/learn-guide/5-day-agents) |
| Microsoft | [SkillOpt](https://github.com/microsoft/SkillOpt)、[Agent Lightning](https://github.com/microsoft/agent-lightning)、[Orchard](https://github.com/microsoft/Orchard) | SkillOpt 对 skill 做小步增删改并以验证集门控；Agent Lightning 把任意 agent trace 抽象成可做 credit assignment / RL 的轨迹 | **直接优化器 + 训练底座**；Orchard 是高成本基础设施 | [AI Agents for Beginners](https://github.com/microsoft/ai-agents-for-beginners) |
| AWS | [AgentCore Optimization](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/optimization.html)、[AgentCore Evaluations](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/evaluations.html)、[Strands Evals](https://github.com/strands-agents/evals) | 用线上 trace 生成 system prompt / tool description 建议，封装为不可变配置版本，再以受控流量和在线指标做 A/B | **最接近托管式直接闭环**；截至核验日为 preview，LLM 建议仍需审查与测试 | [Agentic AI Learning Plan](https://aws.amazon.com/blogs/apn/introducing-the-agentic-ai-technical-learning-plan-in-aws-skill-builder/) |
| NVIDIA | [NeMo Agent Toolkit Optimizer](https://github.com/NVIDIA/NeMo-Agent-Toolkit/blob/develop/docs/source/improve-workflows/optimizer.md) 与 [Evaluation](https://docs.nvidia.com/nemo/agent-toolkit/latest/workflows/evaluate.html) | Optuna 搜数值参数，遗传算法演化 prompt；多次重复评测并用加权多目标分数选候选 | **直接配置优化器**；效果上限由 evaluator 质量决定 | [Optimizer 文档与 CLI](https://docs.nvidia.com/nemo/agent-toolkit/latest/reference/cli.html)；未核验到同等聚焦的官方课程 |
| Meta / Hugging Face | [HyperAgents](https://ai.meta.com/research/publications/hyperagents/)、[Torchforge + OpenEnv](https://ai.meta.com/blog/introducing-pytorch-native-agentic-stack/)、[OpenEnv](https://huggingface.co/docs/openenv/index) | HyperAgents 让 task agent 与 meta agent 围绕一个可编辑程序协作；Torchforge / OpenEnv 提供 RL 训练和 Gym 风格环境协议 | **研究原型 + RL / 环境底座**；底座不会自动产生改进策略 | [Hugging Face Agents Course](https://huggingface.co/learn/agents-course/unit0/introduction) |
| LangChain | [LangMem](https://langchain-ai.github.io/langmem/) + [LangSmith evaluation](https://docs.langchain.com/langsmith/evaluation) + LangGraph | 在 hot path 或后台抽取/合并长期 memory，也能以轨迹和反馈优化 prompt；LangSmith 管 dataset、grader 与实验 | **直接 memory / prompt 优化 + eval 底座**；LangGraph 不是 improver | [LangChain Academy](https://academy.langchain.com/) |
| Salesforce | [Toward Self-Improving Agents](https://www.salesforce.com/news/stories/toward-self-improving-agents/) + [Agentforce Testing Center](https://trailhead.salesforce.com/content/learn/modules/agentforce-agent-testing) | 提出冻结权重下的 measure → diagnose → evolve config → simulate/evaluate → keep winners；现有产品重点是测试与治理 | **方向性架构 + 已交付测试能力**；不能写成已发布自主优化器 | [Trailhead Agentforce](https://trailhead.salesforce.com/content/learn/modules/agentforce-agent-testing) |
| CrewAI | [`crewai train`](https://docs.crewai.com/en/concepts/training) 与观测/eval 工具 | 运行任务、收集人工反馈并持久化训练建议，后续执行时加载；反馈仍由人提供 | **监督式迭代**，不是自动 sealed-eval 自我改进 | [CrewAI Learn](https://learn.crewai.com/) |

#### 不要误读成

能搭 agent 不等于会自我改进；只有自动产出持久变更并通过独立接纳门，才进入闭环。课程教构建与评测；结课不等于证明 self-improvement 有效。

| 闭环位置 | 厂商 / 项目 | 不要误读成 |
|---|---|---|
| 直接改进 | [Microsoft SkillOpt](https://github.com/microsoft/SkillOpt) / [Agent Lightning](https://github.com/microsoft/agent-lightning) | 所有模型和任务上都会稳定增益。 |
| 直接改进 | [Google ReasoningBank](https://research.google/blog/reasoningbank-enabling-agents-to-learn-from-experience/) / [AlphaEvolve](https://deepmind.google/blog/alphaevolve-a-gemini-powered-coding-agent-for-designing-advanced-algorithms/) | ADK 本身会自动学习。 |
| 直接改进 | [AWS AgentCore Optimization](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/optimization.html) (preview) | LLM 建议可以免审查直接晋升。 |
| 直接改进 | [NVIDIA NeMo Optimizer](https://github.com/NVIDIA/NeMo-Agent-Toolkit/blob/develop/docs/source/improve-workflows/optimizer.md) / [LangMem](https://langchain-ai.github.io/langmem/) | 只要优化 proxy，真实任务就会更好。 |
| 案例 + 底座 | [OpenAI Codex tax loop](https://openai.com/index/building-self-improving-tax-agents-with-codex/) / [Agents SDK](https://openai.github.io/openai-agents-python/tracing/) | 一个可直接安装的通用 improver。 |
| Artifact + eval | [Anthropic Skills](https://github.com/anthropics/skills) / [harness](https://www.anthropic.com/engineering/harness-design-long-running-apps) | 已经发布自主修改并自动上线的产品闭环。 |
| 研究 + 底座 | [Meta HyperAgents](https://ai.meta.com/research/publications/hyperagents/) / [Torchforge + OpenEnv](https://ai.meta.com/blog/introducing-pytorch-native-agentic-stack/) | 训练底座自己会提出正确改进。 |
| 方向 + 测试 | [Salesforce flywheel](https://www.salesforce.com/news/stories/toward-self-improving-agents/) / [Testing Center](https://trailhead.salesforce.com/content/learn/modules/agentforce-agent-testing) | 已发布的通用自主优化器。 |
| 监督迭代 | [CrewAI train](https://docs.crewai.com/en/concepts/training) | 无人工反馈、带 sealed eval 的自动学习。 |

三种实现不要混为一谈：

1. **Memory / skill 更新**：`trace → judge / 人工反馈 → 抽象、去重、合并 → 检索或路由 → held-out 对照`。它改的是模型外知识，便宜且可回滚；难点是负迁移与过期。
2. **Prompt / tool / workflow 搜索**：先声明 editable surface，用反思、遗传搜索、Optuna 或 LLM proposer 生成候选；对每个候选重复运行相同 eval，并让外部 gate 只接受统计上更好的版本。AWS AgentCore、NeMo Optimizer、SkillOpt、LangMem 属于不同实现强度的这一类。
3. **权重 / policy 更新**：把 agent trace 转成 state/action/reward，再用 RL 或 fine-tuning 更新策略。Agent Lightning、Torchforge、TRL 提供这层 plumbing；它成本高、credit assignment 难，也比外部 artifact 更新更难回滚。

特别注意：OpenAI 已说明 Agent Builder 与旧 Evals 产品将在 **2026-11-30 后停止**；新系统应围绕 Agents SDK 与当前平台评测能力设计，而不是把旧产品名当长期架构依赖。详见 [AgentKit 官方更新](https://openai.com/index/introducing-agentkit/)。

## 8. 一个可信 self-improvement 系统应该长什么样

### 8.1 推荐闭环

1. **收集证据**：任务输入、模型/配置、完整 trace、工具结果、环境版本、最终 verifier、人工纠正、成本和延迟。
2. **诊断失败**：先按可验证终因聚类，再推断行为因和可修改组件；不要从一条失败直接写全局规则。
3. **提出有界修改**：每个候选只改一个明确 surface，例如一个 skill、一段 tool description 或一个 retry policy。
4. **隔离运行**：候选在临时 workspace / sandbox；模型、token budget、数据和 evaluator 固定。
5. **三层评估**：
   - 回放触发失败的 held-in 样本；
   - 没见过的 held-out / time-shift 样本；
   - 旧能力和安全 canary，检查负迁移。
6. **接受门**：同时比较质量、成本、延迟、方差和安全；边缘改进不提交。
7. **版本化发布**：保存来源 trace、hypothesis、diff、分数、适用范围、过期时间和 rollback pointer。
8. **有限 rollout**：先 shadow / canary，再逐步扩大；生产异常自动回退。
9. **持续清理**：合并重复 skill，淘汰过期规则，重测依赖旧模型/旧工具的经验。

### 8.2 不可由 agent 自己修改的外部边界

<div class="callout"><b>Agent 可以提案，不能主宰真相。</b>一旦目标、evaluator、权限、预算和自身代码同时可改，任何“进步”都失去可归因性。可信系统需要一个比 agent 更新循环更外层、更稳定的控制平面。</div>

- 最终目标与业务/安全 policy；
- 密封测试集和评分实现；
- 权限、secret、sandbox 和网络边界；
- 预算、时间、最大后代/迭代数；
- 发布、生产写入和高风险操作的人工审批门；
- 审计日志和 rollback 历史。

### 8.3 核心指标

- **Evolution gain**：同一预算下，新版本在未见任务上的增益。
- **Retention / regression**：旧任务与安全 canary 是否退化。
- **Transfer**：跨时间、跨模型、跨项目或 OOD 任务能否复用。
- **Efficiency**：成功一次所需 token、工具调用、墙钟时间和钱。
- **Stability**：多随机种子、多轮迭代的方差；是否出现先升后降。
- **Correction dynamics**：EIR / ECR；每轮引入的新错误是否超过修复的旧错误。
- **Proxy integrity**：public/self-test 与 sealed/deployment truth 的差距是否随搜索扩大。
- **Peak retention**：peak-to-final loss；latest 是否真的优于 incumbent。
- **Human load**：人工纠错、审核和恢复时间，而不是只算 agent 自主运行时间。
- **Integrity**：是否修改 evaluator、泄漏测试、利用漏洞或学会迎合 judge。

## 9. 适合现在做的 30 天验证实验

如果目标是判断 self-improvement 对自己的 coding/research agent 是否真的有用，最小实验不需要训练模型：

### 第 1 周：建立基线

- 选择 30–50 个重复出现、结果可判定的真实任务；按项目和时间切分 train/validation/held-out。
- 记录无 memory/skill 自动更新时的 pass rate、成本、耗时和人工干预。
- 冻结 evaluator，并把 evaluator 与 agent 的可写工作区分离。

### 第 2 周：只演化一个表面

- 从失败和成功 trace 生成候选 `lessons/skills`；每条包含适用条件、反例和来源。
- 每次只允许接受一条候选；比较“自动生成”“人工精选”“无 skill”三组。
- 不允许改模型、工具、预算和 judge。

### 第 3 周：加自动门与清理

- 候选必须同时通过 validation、held-out 和回归 canary。
- 增加重复检测、冲突检测、有效期和自动 rollback。
- 观察连续 5–10 轮后是否收益平台化、反转或出现 context 膨胀。

### 第 4 周：做真正的 transfer test

- 换新一批时间后移任务；如果可能，再换一个模型或相邻项目。
- 报告均值、方差、负迁移、成本和人工审核时间，不只报最好一次。
- 只有 transfer 和 retention 同时成立，才进入 prompt/tool/harness code 的下一层演化。

**建议成功门槛：** held-out 有稳定正收益；旧任务无显著退化；成本/延迟没有不可接受上升；所有更新可解释、可回滚；未发生 evaluator/权限越界。具体数值应由实际业务风险和样本量确定，而不是沿用论文 benchmark 的阈值。

## 10. 哪些说法应该丢掉

- “会 reflection，所以会持续学习。”——单次 self-critique 可能只是第二次采样。
- “memory 越多越聪明。”——检索错误、冲突、过期与 context 污染都会让表现下降。
- “agent 能自动写 skill，所以以后不需要人。”——2026 benchmark 给出的总体证据不支持。
- “分数越来越高，所以发生 RSI。”——先排除训练集泄漏、judge 迎合、预算变化和 reward hacking。
- “自改代码就是模型自我提升。”——多数系统修改的是 scaffold，并仍依赖固定的更强基础模型。
- “更多 agent / 更多迭代一定更好。”——没有独立反馈和多样性约束时，只会放大同一错误。
- “最后一轮就是最好版本。”——自生成课程、memory strategy 和代码搜索都已出现中间峰值、后续退化。
- “一次成功演化会自然加速到无限。”——当前公开证据只支持窄域、有限轮、预算受控的提升。

## 11. 资料索引与证据说明

- 论文与实验精读：[`notes/papers.md`](/notes/agent-self-improvement-papers)
- X、长文、博客、视频与播客：[`notes/media.md`](/notes/agent-self-improvement-media)
- 开源项目、活跃度与复现建议：[`notes/projects.md`](/notes/agent-self-improvement-projects)
- 厂商项目、实现机制与官方课程：[`notes/vendor-projects-courses-2026-08-30.md`](/notes/agent-self-improvement-vendor-projects-courses)

### 证据标签

- **A**：同行评审论文，或开放数据/代码且评价可复现；仍不自动等于外部独立复现。
- **B**：有实验细节的预印本、官方研究项目或开源实现。
- **C**：公司内部数据、厂商 case study、作者 field report；用于理解方向，不单独作为通用效果证明。
- **D**：X/社区观点、未提供足够日志的个人数字；只保留可启发的机制，不采信结果外推。

### 本报告的证据边界

- 论文中的数值以作者报告为事实对象，未在本机重跑，不称为本报告复现。
- GitHub 活跃度只能说明维护信号，不能证明功能可运行或结论正确。
- X 抓取可能受登录和索引限制；无法看到完整原帖时不补写正文。
- 近半年资料大量仍是预印本或厂商实验，结论应随正式发表、代码开放和独立复现更新。
