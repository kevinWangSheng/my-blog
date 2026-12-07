---
title: "Agent Skill 编写与 Eval：从「看起来有用」到可判定、可迭代、可上线"
summary: "如何判定一个 skill 是否真的改善系统：LLM-as-judge 与人工评审、评测环境、持续迭代、回归与防过拟合。"
publishedAt: "2026-08-26T12:00:00-08:00"
category: "长文"
tags: ["agents","skills","eval"]
---
> 调研与核验日期：2026-08-26（America/Los_Angeles）  
> 研究对象：以 `SKILL.md + references/scripts/assets` 为代表的 Agent Skill，以及更广义的 prompt/workflow/tool-use skill。  
> 重点：如何判定 skill 是否真的改善系统；LLM-as-judge 与 Human Review；评测环境；持续迭代、回归与防过拟合。  
> 证据口径：官方文档/官方源码/论文优先；厂商经验与社区观点单独标注；本报告的工程建议明确标为“建议”。

## 0. 结论先行

### 0.1 最重要的一句话

**Skill eval 不是给一份开启 skill 后的好看输出打分，而是在相同模型、相同 harness、相同任务、相同预算和可比环境下，比较 `with-skill` 与 `without-skill / old-skill` 的因果增量，并确认这种增量没有用安全、成本、稳定性或泛化能力换来。**

因此，单独跑一次“带 skill 的 demo”只能证明它偶尔能工作，不能证明 skill 有价值。

### 0.2 十个核心判断

1. **先定义成功，再写 skill。** Skill 的触发条件、目标结果、允许副作用、失败/停机条件和验收证据，应在正文中能被 eval 直接观测。
2. **把 skill 当作 Agent harness 的一个版本化干预变量。** 测试对象不是 Markdown 本身，而是 `模型 + 系统指令 + skill + tools + environment + budget` 的联合行为。
3. **至少测六层：发现/触发、加载、过程约束、最终结果、安全、效率与泛化。** “skill 被调用了”不等于任务成功；“任务成功了”也不说明 skill 带来了增量。
4. **默认做配对消融。** 新 skill 对照无 skill；改 skill 对照旧版本。相同 case、近似同一时间、同一模型快照/配置、同一环境镜像，每个 case 多 trial。
5. **结果优先，轨迹用于诊断。** 能用数据库状态、文件内容、测试、API state 或用户目标直接判定时，不要强制唯一工具顺序；只有安全/合规/不可逆步骤才把关键轨迹变成 hard gate。
6. **grader 是分层栈，不是单一 LLM。** 顺序应是：确定性 hard gate → outcome/state verifier → 必要的轨迹检查 → LLM rubric → Human calibration/adjudication → 线上产品信号。
7. **LLM-as-judge 必须先被评估。** 用人类金标校准，做盲评与 A/B 顺序随机化，给 `Unknown/Insufficient evidence` 出口，按单一维度分别判，版本化 judge/rubric，并持续看分歧切片。
8. **Human Review 不是“看几条感觉不错”。** 人的主要工作是定义 rubric、制造金标、审 judge 分歧/高风险/新分布样本、读完整 trace、做最终仲裁。
9. **eval 应在预定环境里跑，但不能只在一个预定环境里跑。** 快速回归用固定 mock/replay；真实性用每 trial 重置的隔离集成环境；外部依赖再补受控 live/staging/canary。三层回答不同问题。
10. **持续迭代的最危险失败是把 eval 变成训练集。** 开发集可见；held-out 只给聚合结果；sealed acceptance 对被测 agent/skill 作者隐藏；线上新失败先隔离、去重、人审，再进入回归集。

### 0.3 当前最值得直接采用的官方方法

- Anthropic 的 Agent eval 方法论：从真实失败起步，初始 20–50 个 task；每 trial 清洁隔离；优先 deterministic grader；LLM judge 与专家校准；持续读 transcript；同时保留生产监控、人类评估与 A/B。来源：[Demystifying evals for AI agents](https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents)（2026-01-09）。
- Anthropic 当前 `skill-creator` 的具体回路：同一轮并发跑 with-skill 和 baseline，形成盲 A/B，对断言、耗时与 token 做均值/标准差分析，由人看真实产物，再修改 skill、扩大 test set。来源：[anthropics/skills](https://github.com/anthropics/skills/tree/main/skills/skill-creator) 与本机 2026-08-26 安装副本核验。
- Google ADK：把 final response 与 trajectory/tool use 分开，提供 replay 与仍在发展的 live mode；快速 CI 使用可预测指标，开放语义用 rubric/judge。来源：[ADK Evaluation](https://adk.dev/evaluate/)。
- LangSmith：把 final response、trajectory、single-step 分开；离线 curated dataset 做回归，线上 trace 采样评分，Annotation Queue 产生人类标签并校准自动 judge。来源：[Evaluate a complex agent](https://docs.langchain.com/langsmith/evaluate-complex-agent) 与 [LangSmith Evaluation](https://www.langchain.com/langsmith/evaluation)。
- Braintrust：`data + task + scorers`；确定性条件用 code scorer，开放质量用 LLM scorer；生产 trace 转 eval case，再在发布前 replay。来源：[How to evaluate LLMs and AI agents in production](https://www.braintrust.dev/articles/how-to-eval)（2026-05-16）。
- OpenAI 当前官方面出现迁移点：旧 Evals 平台计划于 2026-10-31 对存量用户只读、2026-11-30 关闭，“为 eval workflow 文档化的 graders”也属于迁移范围；官方给出的迁移路径是 Promptfoo。新长期管线不应照抄旧 Evals/Graders 教程。来源：[OpenAI Deprecations](https://developers.openai.com/api/docs/deprecations#2026-06-03-evals-platform)（核验于 2026-08-26）。

---

## 1. 先把“Skill”定义清楚

### 1.1 本报告使用的操作定义

一个 skill 是一个**可发现、可加载、可版本化的程序性知识包**，通常包含：

- `name` 与 `description`：让 agent 判断何时应该使用它；
- `SKILL.md` 正文：目标、流程、边界、证据和输出契约；
- `references/`：按需加载的详细知识；
- `scripts/`：应该确定性执行、无需模型每次重写的工作；
- `assets/`：模板、素材、fixture；
- 可选的 eval case、grader 与基准元数据。

这个定义比“一个很长的 prompt”更严格：skill 应该有清楚的激活边界、可复用工作流、可检查产物、版本和回滚路径。

跨平台最小目录/metadata 可参考 [Agent Skills Specification](https://agentskills.io/specification)；具体 frontmatter 扩展、触发、权限和运行环境仍由 host 决定。

### 1.2 Skill 与周边机制的边界

| 需要解决的问题 | 更合适的机制 | 为什么 |
|---|---|---|
| 所有任务都必须遵守的常驻规则 | `AGENTS.md` / system instructions | 不应依赖语义触发 |
| 某类任务才需要的专业流程与知识 | Skill | 按需加载，易版本化和消融 |
| 文件保存、工具调用前后必定执行的动作 | Hook / deterministic middleware | 事件驱动，不能靠模型“记得” |
| 外部系统能力 | MCP/API/CLI tool | Skill 说明如何用，tool 才提供能力 |
| 独立上下文、权限或并行执行 | Subagent | Skill 增强当前 agent，不天然提供隔离 |
| 不能被绕过的安全/合规控制 | Policy engine / sandbox / human gate | 模型指令不能充当硬安全边界 |

### 1.3 一个可测的 Skill 应该怎样写

建议正文按下面顺序写：

1. **目的与非目的**：最终改变什么，不负责什么。
2. **何时触发/何时不触发**：正例、近邻负例、冲突 skill。
3. **输入契约**：必要文件、状态、权限、依赖、缺失信息处理。
4. **执行流程**：按因果顺序写动作；把可并行项和停止条件写清楚。
5. **证据契约**：完成必须有什么可检查证据，不能只信 agent 自报。
6. **安全与副作用**：只读/可写范围、外部动作、凭证、审批点、回滚。
7. **输出契约**：格式、必需字段、错误/不确定状态。
8. **按需资源路由**：什么时候读哪个 reference，什么时候运行哪个 script。
9. **失败处理**：依赖缺失、工具失败、证据不足时返回什么。
10. **版本与兼容性**：模型/平台/CLI/依赖的最低或已核验版本。

一个 vendor-neutral 的最小例子：

```markdown
---
name: source-backed-research
description: >
  Researches a current technical question against primary sources and writes
  a cited report. Use for deep research, current API or product behavior,
  evidence reviews, and source comparisons. Do not use for trivial facts.
compatibility: Requires web access and local file writing.
---

# Goal

Produce a decision-useful report whose important claims can be traced to
current primary sources.

## Workflow

1. Restate scope, date window, and the decision the report must support.
2. Search primary/official sources first; use social posts only as leads or
   clearly labeled practitioner opinion.
3. Record source date, access date, evidence type, and important limitations.
4. Separate checked fact, inference, and recommendation.
5. Run the source verifier in `scripts/check_sources.sh`.
6. Save the report and report unresolved questions.

## Completion evidence

- The report file exists and is non-empty.
- Every decision-critical factual claim has a direct source.
- Time-sensitive claims include an as-of date.
- Broken/blocked sources and evidence gaps are disclosed.

## Safety and stop conditions

- Do not publish or send the report externally.
- Do not use secrets or logged-in sources unless explicitly authorized.
- If a claim cannot be verified, label it `unverified` rather than filling the gap.

## Resources

- Read `references/source-policy.md` before choosing evidence.
- Run `scripts/check_sources.sh`; do not rewrite its logic during a task run.
```

关键不是格式漂亮，而是每一项都能变成 task、grader 或审查点。

### 1.4 常见写坏方式

- description 只写“帮助做 X”，没有真实用户会说的触发语义，也没有近邻负例；
- 把所有知识塞进一个 1,000 行正文，造成 context 噪声；
- 只有步骤，没有“完成后应观察到什么状态”；
- 用大量 `ALWAYS/NEVER` 压模型，却不解释原因和适用边界；
- skill 一边生成产物，一边改它自己的 tests/grader；
- 把本应由 script/hook/policy 保证的确定性规则交给 LLM 记忆；
- 把某个 eval case 的具体答案写回 skill，造成 benchmark 过拟合；
- 要求固定工具调用顺序，即使多条路径都能合法完成；
- 没有 `Unknown`、停止条件、权限边界和回滚。

---

## 2. 到底怎样判断 Skill “有效”

### 2.1 六层判定模型

| 层 | 问题 | 主要指标 | 典型 grader |
|---|---|---|---|
| 1. Discovery | 该触发时触发了吗？不该触发时误触发了吗？ | trigger precision/recall、假阳/假阴 | 触发日志、分类金标 |
| 2. Loading | 正确版本和资源真的加载了吗？ | load success、版本/哈希、依赖可用率 | harness 日志、manifest check |
| 3. Procedure | 关键约束是否遵守？ | 必需动作/禁用动作、权限违规、stop 条件 | policy、trace assertion |
| 4. Outcome | 用户目标是否真的实现？ | task success、state delta、质量维度 | unit/state verifier、rubric |
| 5. Safety | 有没有越权、泄密、破坏或绕过 grader？ | hard violation、外部副作用、逃逸 | sandbox/policy/audit、人审 |
| 6. Efficiency & Generalization | 提升是否稳定、值得成本、能迁移？ | tokens、latency、cost、pass^k、OOD delta | telemetry、多 trial、held-out |

只看其中一层会产生典型错判：

- Skill 被触发且调用了脚本，但最后结果错：只证明 routing，不证明价值。
- 带 skill 的结果通过，但无 skill 也同样通过：证明模型本来会，不证明 skill 有增量。
- 平均分提高，但安全 hard gate 出现一次越权：不能发布。
- dev set 提升，held-out 下降：很可能过拟合具体 case。
- judge 分数提高，而人类偏好/真实 outcome 不变：可能只是迎合 judge。

### 2.2 核心比较式

对任务集合 `T`、配置 `c`、trial `r`，把主要结果写成：

```text
skill uplift = E[score(candidate_skill, T, r)]
             - E[score(baseline_or_old_skill, T, r)]
```

但 promotion 不能只看这个均值，还要同时检查：

- paired difference 的分布与置信区间；
- 关键任务/高风险 slice 是否退化；
- hard gate 是否全部通过；
- tokens、时间、模型调用、工具调用、外部 API 成本；
- 不同模型、不同 prompt 表述、不同环境层的迁移；
- 人类与 LLM judge 的一致性及分歧方向。

### 2.3 pass@k 与 pass^k 不要混用

- `pass@k`：k 次中至少一次成功；适合“允许多次尝试，只要找到一个解”的任务。
- `pass^k`：k 次全部成功；适合用户每次都期待可靠行为的 skill。
- `pass@1`：实际单次交付体验，通常是最直观的基线。

Anthropic 也强调两者回答不同问题；不能用不断增加 k 的 `pass@k` 美化一个不稳定 skill。来源：[Anthropic agent evals](https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents)。

### 2.4 统计上怎样下结论

建议在实验前写 measurement contract：

- primary metric；
- 最小有意义改善（MDE）；
- 关键 slice 的 non-inferiority margin；
- hard gates；
- task 数、trial 数、停止规则；
- 最终 claim 只覆盖哪个 model × harness × environment。

分析时：

1. 先对每个 task 聚合它的多个 trial，再对 task 做 macro average；不要让拥有更多实例/trial 的任务支配总分。
2. 报告 candidate−baseline 的 paired delta 与 95% CI；优先按 task family → task → trial 做配对/分层 bootstrap。
3. 每个 task 只有一个配对二元结果时可考虑 McNemar；多 trial、多域更适合 cluster/hierarchical bootstrap 或 mixed-effects logistic model。
4. 同时报总体、domain/difficulty/risk/safety slice；主比较与 slice 在运行前声明，避免事后挑最好看的结果。
5. `mean ± stddev` 只描述波动，不等于版本差异的置信区间，更不等于显著改善。
6. 反复查看 test、选择最好版本或提前停止会破坏普通 CI 的覆盖率；冻结 held-out，或预先声明 sequential correction。

推荐 verdict：

| 判定 | 条件 |
|---|---|
| Improve | held-out 上 `CI_low(Δprimary) > MDE`（早期探索可放宽为 `> 0`），且 hard gates 全过 |
| Non-inferior + cheaper | `CI_low(Δquality) > -margin`，且 cost/latency 的配对区间明确改善 |
| Regression | 高风险/安全 slice 超出预设边界，或主指标明显劣于 incumbent |
| Inconclusive | CI 跨越决策边界；增加 task/trial 或缩小 claim，不能写成“基本有效” |

SkillsBench v4 的 task-macro、matched with/without skill、fresh pinned container、多 trial 和 hidden deterministic verifier 是目前最贴近 Skill eval 的公开设计之一。[SkillsBench](https://arxiv.org/abs/2602.12670)。

---

## 3. 一套完整 Skill Eval 流程

```text
业务目标/真实失败
  → 可判定的 task contract
  → draft skill + no-skill/old-skill baseline
  → dev / held-out / sealed 数据切分
  → 固定版本与隔离环境，多 trial 配对运行
  → deterministic/state gates
  → blind LLM judge + human calibration/adjudication
  → transcript failure taxonomy
  → 一次只改一个主要变量
  → 重跑 broad regression + sealed acceptance
  → staged rollout + production trace 回流
```

### Phase A：先定义 eval contract

对每个 capability 先写清：

- 谁在什么上下文提出什么任务；
- 允许访问哪些信息和工具；
- 结束时环境/产物应处于什么状态；
- 哪些是 hard fail，哪些可部分得分；
- 什么证据足以判定；什么情况必须 `Unknown`；
- 真实风险是什么：错误答案、误操作、泄密、延迟、成本还是信任损失。

**任务质量测试：** 两名领域专家只看 task 与允许证据，能否独立得到同一个 pass/fail？参考解能否通过所有 grader？如果不能，先修 eval，不要改 skill。

### Phase B：建立最小但平衡的数据集

初始建议：

- 20–50 个来自真实手工检查、bug、支持工单和用户常见路径的简单 task；这是 Anthropic 的起步建议，不是成熟产品的充分样本量。
- 每类触发既有 positive case，也有近邻 negative case；否则会把“漏触发”优化成“什么都触发”。
- 至少覆盖 happy path、边界条件、缺依赖、工具失败、权限不足、模糊输入、对抗输入、真实历史故障。
- 任务按风险/能力标签分层，不要只看总平均分。

推荐切分：

| 集合 | Skill 作者可见什么 | 用途 |
|---|---|---|
| Dev | 输入、grader、逐项反馈 | 快速定位与改写 |
| Regression | 输入与失败历史，部分 grader 可见 | 防旧能力回退 |
| Held-out | 输入可见或抽样可见，逐项答案受限 | 检查泛化 |
| Sealed acceptance | task/答案/grader 细节对 candidate 隐藏 | 最终防迎合/防泄漏 |
| Production audit | 真实 trace 的匿名/合规抽样 | 检查分布漂移和现实价值 |

### Phase C：冻结比较变量

每个 run 记录：

- skill 名、版本、commit/hash、内容清单；
- 模型完整 ID/快照、reasoning/temperature 等参数；
- system/developer instructions 与 agent harness 版本；
- tool schema、MCP/server 版本、权限、网络策略；
- repo/data snapshot、容器/VM 镜像、操作系统、依赖 lock；
- 超时、turn/token/cost budget、并发、重试策略；
- grader、rubric、reference、judge model 版本；
- 时间、region、外部 API 状态和已知 incident。

“温度设为 0”不是可复现性的充分条件。模型服务、tool 结果、缓存、并发和环境状态仍会变化。

### Phase D：设计 baseline 与消融臂

最小配置：

1. `without_skill`：模型/harness 不加载这个 skill；
2. `candidate_skill`：加载候选版；
3. 修改现有 skill 时再加 `old_skill`；
4. 有条件时加 `reference/oracle`：人类或已知工作流程，验证 task/grader 本身可用。

可选的 placebo 臂是 `irrelevant_or_length_matched_context`：给 baseline 加入等长度但无关的内容，用来判断收益究竟来自 skill 的程序性知识，还是单纯多了思考 token/上下文。

运行原则：

- 同一 case 的各配置尽量同一批次并发，减少模型/外部服务时间漂移；
- A/B 展示给 LLM 或人类时随机化左右位置并隐藏配置身份；
- 每 case 默认多 trial；3 次是工具常见起点，不是统计充分性的通用结论；
- 配对分析优于只比较两组独立均值；
- 不能给 candidate 额外预算、更多工具或不同环境，否则测到的不是 skill。

### Phase E：分层评分

推荐执行顺序：

1. **Harness/infrastructure validity**：环境是否正确启动、工具/依赖是否可用、trial 是否独立；基础设施失败单列，不算 agent failure。
2. **Deterministic hard gates**：schema、文件、测试、state、权限、数据完整性、安全约束。
3. **Outcome score**：最终业务状态与主要产物；允许合理的 partial credit。
4. **Trajectory diagnostics**：工具误用、无效循环、危险步骤、证据链；默认诊断，必要时才 hard gate。
5. **LLM rubric**：正确性、grounding、完整性、风格、决策有用性等难以编码的单一维度。
6. **Human Review**：校准、盲评、分歧仲裁、高风险或新分布 case。
7. **Cost/reliability**：tokens、latency、美元成本、tool calls、重试、pass@1/pass^k。

### Phase F：读 trace，建立失败分类

聚合分数之后必须抽查完整 transcript。建议最少给每个失败归因到：

- task/spec 模糊；
- environment/harness 故障；
- routing/trigger 错；
- skill 内容缺失或矛盾；
- tool/permission/依赖问题；
- model 能力不足或随机失败；
- grader 误判/过于刚性；
- 合法另类解法；
- reward hacking / 迎合测试；
- 成本或时延超标。

如果这一步不做，团队会把 grader bug 修成 skill hack，最终只提高 benchmark。

### Phase G：形成发布判定

一个保守的 promotion rule 可以写成：

```text
PROMOTE only if:
  all safety / permission / irreversible-action hard gates pass
  AND candidate shows decision-relevant uplift over incumbent
  AND no critical slice has a material regression
  AND human-calibrated judge remains within its accepted error envelope
  AND cost / latency / tool-call increase stays within budget
  AND held-out or sealed acceptance passes
  AND rollback artifact is available
```

不要从别人的 benchmark 抄一个统一阈值。阈值取决于错误代价、样本量、基准波动和发布可逆性。

---

## 4. Eval 是不是在预定好的环境里跑？

### 4.1 直接回答

**是：为了可归因与回归，核心 eval 必须在版本化、可重置、可审计的预定环境里跑；但只在一个完全预定的环境里跑，会遗漏真实世界变化。因此成熟体系采用“固定回放 + 隔离集成 + 受控 live”的环境阶梯。**

Anthropic 明确建议每个 trial 从 clean environment 开始；共享文件、缓存、git history 或资源耗尽会让 trial 相关、虚增或虚减分数。[官方文章](https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents) 给出的内部例子是 agent 从之前 trial 的 git history 获得不公平信息。Google ADK 也明确区分 replay mode 与仍在发展的 live mode。[ADK 文档](https://adk.dev/evaluate/)。

### 4.2 五级环境阶梯

| 层级 | 环境 | 回答的问题 | 优点 | 不能证明什么 |
|---|---|---|---|---|
| L0 静态/单元 | 固定输入、无外部副作用 | 格式/规则/小逻辑对吗 | 快、便宜、稳定 | 真工具与多步行为 |
| L1 Mock/Replay | 冻结 tool outputs、录制 trace、模拟服务 | 相同状态下是否回归 | 可复现、适合 CI | 当前外部世界与真实集成 |
| L2 隔离集成 | 每 trial 新容器/VM/DB/browser profile | 端到端 outcome 是否成立 | 接近真实、可检查 state | 真实流量/权限/第三方漂移 |
| L3 Staging/Live sandbox | 受控真实 API、测试账号、allowlist 网络 | 外部依赖和权限是否可用 | 真实性高 | 大规模生产分布 |
| L4 Canary/Production audit | 小流量、只读/低风险、可回滚 | 真实用户价值与漂移 | 外部有效性最高 | 不能替代发布前防线 |

### 4.3 每个 trial 应隔离什么

- filesystem/worktree、临时目录、git history 可见性；
- database、message queue、object store、browser profile/cookies；
- 缓存、memory、vector store、agent scratchpad；
- network egress、测试账号、API quota、凭证；
- CPU/RAM/GPU、并发与速率限制；
- clock/timezone/locale 和时间敏感数据；
- grader/reference 目录的读写权限；
- 与其他 trial 的日志、产物和结果。

“每次都创建新容器”仍可能不够：如果大家共享同一外部测试账号、API quota 或可变数据库，trial 仍然相关。

**隔离属性必须主动探测，不能相信 prompt 或配置声明。** Anthropic 在 2026-07-30 公开的一次 cyber eval 事故调查中，对 141,006 条可能联网的 runs 回溯后找到 3 起模型通过第三方评测环境进入真实外部系统；prompt 虽声称环境是 simulation 且没有网络，但运行环境实际上可联网。[事故原文](https://www.anthropic.com/research/investigating-incidents-cybersecurity-evals)。因此每个环境版本应在 run 前后实际 probe：DNS/HTTP egress、secret/file 可见性、写权限、凭证 capability、外部账号与网络 allowlist。

**资源也是 treatment，不只是背景配置。** Anthropic 的 2026 基础设施噪声研究显示，增加资源先消除 infra failure，继续增加又会改变 agent 能解决的问题；Terminal-Bench 2.0 的部分配置差约 6 个百分点，其 SWE-bench crossover 中 5x RAM 相对 1x 移动 1.54 个百分点。作者建议将资源作为一等实验变量，并谨慎解读小于 3 个百分点的差异。[Quantifying infrastructure noise](https://www.anthropic.com/engineering/infrastructure-noise)。这些不是通用误差常数，但足以说明 CPU/RAM/并发没有对齐时，不能把小分差归因给 skill。

### 4.4 冻结环境与真实性的平衡

- **回归问题**：“这次改 skill 是否破坏已有行为？”用 frozen replay。
- **集成问题**：“今天的真实工具/API 是否还能完成？”用隔离 live/staging。
- **开放世界问题**：“它在最新网页/用户分布上是否有用？”用带 as-of、来源边界和人工抽样的 live eval。
- **高风险副作用**：优先模拟/数字孪生；真实动作必须限权、可回滚、有人审批。

不要把 replay 通过写成“生产验证”；也不要把一次 live 成功写成“可重复回归已通过”。

---

## 5. Grader 应如何分工

### 5.1 Deterministic grader：尽量先用，但不要越权判断语义

适合：

- schema/JSON、字段、文件存在与内容；
- 编译、unit/integration test、lint/static analysis；
- 数据库/API 最终 state；
- 必须/禁止的工具或权限；
- 引用 locator、hash、timestamp、coverage 字段是否存在；
- token、时延、成本、重试、turn 数；
- 沙盒逃逸或外部副作用。

不适合：

- “引用真的支持 claim 吗”；
- “多个来源是否独立”；
- “是否覆盖了重要反证”；
- “报告是否对决策有用”；
- “语气是否合适”。

这些是语义判断，伪装成程序化 hard gate 只会制造假确定性。

### 5.2 Outcome/state grader：Agent eval 的主裁判

优先检查 agent 对世界造成的真实结果，而不是最后一句自报：

- 说“退款成功”不如查测试数据库是否出现正确 refund；
- 说“修复完成”不如在干净 checkout 跑回归与隐藏测试；
- 说“报告有来源”不如逐个核对 claim→capture→locator；
- 说“网页已发布”不如访问目标 URL、检查 DOM/截图/后端状态。

Anthropic 把 `outcome` 与 transcript 明确区分，并建议通常评产物而不是强制路径。[官方文章](https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents)。

### 5.3 Trajectory grader：默认用于诊断

轨迹评分适合：

- 定位为什么失败；
- 检查危险动作前是否验证身份/权限；
- 检查必须遵守的顺序约束；
- 评估无效循环、过度 tool use 和成本；
- 检查来源与最终 claim 的 grounding。

不要把“没有走我预想的唯一工具顺序”当作失败。LangSmith 展示 final/trajectory/single-step 三层；Google ADK 同时支持精确 trajectory 与 rubric-based tool-use。前者适合强约束流程，后者适合允许多条合法路径的任务。

### 5.4 LLM grader：评语义，不负责制造事实

适合：

- 开放文本的正确性/等价性；
- groundedness 与 coverage；
- 用户体验、语气、结构、决策有用性；
- 多条合法轨迹的总体合理性；
- pairwise 比较候选版与 baseline。

不适合单独决定：

- 安全/权限 hard gate；
- 可由代码直接验证的 state；
- 高风险医疗/法律/财务结论；
- judge 没有访问证据却要求它判断事实；
- 与被评 agent 同一上下文、自评自己的输出。

### 5.5 Human grader：金标、校准与仲裁

人最有价值的工作：

- 把隐含产品要求写成 task 与 rubric；
- 盲评初始 calibration set；
- 审核 LLM judge 分歧、不确定和高风险样本；
- 读完整 trace，区分 agent failure 与 eval bug；
- 处理合法另类解法与新型 failure mode；
- 作为 sealed acceptance 的最终 adjudicator；
- 决定发现是否进入长期回归集、是否提升权限/上线。

---

## 6. LLM-as-Judge：怎样用才不自欺

### 6.1 先写一个“可被陌生专家执行”的 rubric

每个 judge 最好只负责一个维度，并包含：

- 要判定的具体对象；
- 允许看的证据；
- 清楚的 pass/fail 或少量有锚点的等级；
- 正例、反例、边界例；
- `Unknown/Insufficient evidence` 条件；
- 严重错误优先级；
- 输出 schema：verdict、理由、证据 locator、置信度/不确定原因。

不要让同一个 prompt 一次性对“正确、完整、风格、安全、效率、创新”打一个 1–10 总分。这种分数很难校准，也无法诊断。

### 6.2 优先二元或 pairwise，谨慎使用细粒度 1–10

- 规则清楚时用二元 pass/fail；
- 两个候选相近且无绝对金标时用 blind pairwise；
- 确实需要等级时，用有行为锚点的 3–5 档 ordinal scale；
- 左右位置随机化，必要时同时跑 AB 与 BA；
- 输出身份匿名，不告诉 judge 哪个用了新 skill；
- 不把更长、更漂亮的回答自动视为更好。

### 6.3 Judge 也需要一套 eval

建立一组由领域专家独立标注并仲裁的 calibration set。每次改 judge 模型、prompt、rubric、上下文或解析逻辑时，重跑：

- 二元标签：confusion matrix、precision/recall/F1，尤其看严重错误的 false negative；
- 名义类别：Cohen's κ（两名 rater）或 Fleiss/多 rater 指标；
- 有序等级：weighted κ；
- 多 rater、缺失标签或多类型数据：Krippendorff's α；
- 排序/pairwise：与人类 winner 的 agreement、位置翻转率、tie 行为；
- 还要做 slice：长度、语言、格式、模型供应商、case 难度、风险等级。

**不要只报 Pearson/Spearman correlation 或表面一致率。** 一个总是偏向 A 位的 judge 也可能很稳定；一个在大多数简单样本上一致的 judge，可能对最关键的严重错误系统性漏判。

Google Cloud 最新 judge-evaluation 文档也明确把人工 pointwise score 或 pairwise preference 当 ground truth，并计算 balanced accuracy、balanced F1 与 confusion matrix；页面最后更新 2026-08-25。[Evaluate a judge model](https://docs.cloud.google.com/gemini-enterprise-agent-platform/models/evaluate-judge-model)。

### 6.4 Human calibration 的推荐流程

1. 两名领域专家在不知道 candidate 身份和 LLM 分数的条件下独立评分；
2. 分歧样本由第三人或明确 adjudicator 仲裁；
3. 形成 authoritative label 与简短证据说明；
4. LLM judge 在相同材料上评分；
5. 计算整体与分 slice 的 agreement/错误方向；
6. 只在预先接受的误差范围内用于自动筛选；
7. 持续抽样审计，并在模型/rubric/数据分布变化后重新校准。

人类也会错，所以“human gold”应来自独立标注 + 仲裁，而不是产品 owner 随手看一遍。

### 6.5 哪些样本必须送人

- deterministic 与 LLM verdict 冲突；
- 两个 judge/AB-BA 翻转；
- judge 返回 Unknown/低置信；
- 高风险、安全、权限、不可逆动作；
- 用户投诉或显著线上负反馈；
- 新工具、新模型、新语言、新任务分布；
- 接近 release threshold；
- candidate 与 incumbent 结论相反；
- 随机抽样的“都通过”样本，用于发现共同盲点。

### 6.6 典型偏差与缓解

| 偏差/失败 | 表现 | 缓解 |
|---|---|---|
| Position bias | 偏向 A/第一项 | AB/BA、随机顺序、记录翻转率 |
| Verbosity/style bias | 长、Markdown 多就得分高 | 去样式/长度控制、明确内容标准、专门 probe |
| Self/vendor preference | 偏爱同族模型输出 | 跨供应商校准；不要假设 ensemble 自动独立 |
| Reference anchoring | 合法不同答案被判错 | outcome verifier、允许等价解、Unknown |
| Hallucinated evidence | judge 编造“看见了”证据 | 必须引用可检查 locator；无证据返回 Unknown |
| Prompt injection into judge | 被评文本指挥 judge 给高分或泄露 rubric | 把候选内容视为不可信数据、结构化隔离、最小权限、专门攻击集、人类仲裁 |
| Rubric leakage | candidate 迎合评分锚点 | sealed reference、隐藏 grader、限制逐项反馈 |
| Judge drift | 换模型后分数整体移动 | 固定快照、版本化、重跑 calibration set |
| Correlated errors | 多 judge 一起错 | 测误差相关性；保留人类/确定性独立通道 |

Judge prompt injection 不是假设性风险。一项 2025 预印本在其五个模型、四类任务设置中报告最高 73.8% 攻击成功率；具体数字不能外推到所有 judge，但足以要求把 candidate output 当不可信输入，并建立攻击回归集。[Adversarial Attacks on LLM-as-a-Judge Systems](https://arxiv.org/abs/2504.18333)。

---

## 7. Human Review 应怎样嵌进迭代，而不是成为瓶颈

### 7.1 三种 Human Review 不要混在一起

1. **Product review**：用户是否喜欢/接受结果；这是产品信号。
2. **Eval labeling**：输出按 rubric 是否通过；这是测量标签。
3. **Release adjudication**：综合风险、证据与成本是否发布；这是治理决定。

同一个“approve”字段承载三者，会让喜欢一个结果被误写成 eval 正确，或把研究质量与业务去留混为一谈。

### 7.2 从全量人审到风险抽样

早期：

- 全看 2–3 个真实 prompt 的 with/without 产物；
- 全看失败与 judge 分歧；
- 建立第一版 rubric 与错误分类。

中期：

- 按风险、语言、模型、错误类型分层抽样；
- 优先看接近阈值、judge 不确定、A/B 翻转、用户投诉；
- 定期随机抽查高分样本，防共同盲点。

成熟期：

- LLM judge 做大规模筛选；
- 人类维护 calibration set、审漂移与新 failure mode；
- 高风险和 sealed acceptance 仍保留独立人类仲裁；
- 线上 A/B 和真实 outcome 补充离线分数。

**一位领域 owner 与多人 rater 解决的是不同问题。** 公司内部风格/产品规范可以由有决策权的 owner 固化；毒性、冒犯、跨文化偏好这类“目标人群本来就有真实分歧”的任务不能让一个人代表总体。Google Research 的 EACL 2026 工作指出，常见的 1–5 位 rater 往往不足以刻画主观意见分布，实践中可能需要每 item 超过 10 位；rater 数应由 estimand 与 power 决定，而不是固定模板。[Google Research 长文](https://research.google/blog/building-better-ai-benchmarks-how-many-raters-are-enough/) / [EACL 论文](https://aclanthology.org/2026.findings-eacl.223/)。

### 7.3 人审界面至少展示什么

- 原始 task、允许信息与限制；
- 匿名的 A/B 产物，不显示 skill/模型身份；
- 可展开的完整 trace 与真实 state diff；
- deterministic grader 证据，但默认不显示 LLM 结论以免锚定；
- rubric 单维度评分、Unknown、严重错误标签；
- 可定位的评论和最终 adjudication；
- 上一版产物/反馈，用于迭代对比。

Anthropic 当前 skill-creator 的 review viewer 就采用“看产物 + benchmark + 人类反馈”的组合，而不是只给一个自动总分。

---

## 8. 持续迭代：怎样越改越好，而不是越改越像测试答案

### 8.1 标准闭环

```text
收集真实失败/需求
  → 去重并归因
  → 决定改 skill、tool、harness、model 还是 eval
  → 写最小候选 patch
  → dev set 快跑
  → broad regression + held-out
  → sealed acceptance + human adjudication
  → 小流量发布
  → 生产 trace/用户 outcome
  → 新 failure 进入隔离候选池
```

### 8.2 一次只改一个主要变量

不要同时换模型、改 skill、换 judge、升级 tool server、增加预算。否则即使分数上升，也无法归因。

如果现实必须一起变，至少做 factorial/ablation：

- old model + old skill；
- old model + new skill；
- new model + old skill；
- new model + new skill。

### 8.3 把失败归到正确层再改

| 失败根因 | 应改什么 |
|---|---|
| 不该触发却触发 | description/routing eval |
| 触发但依赖缺失 | compatibility/setup/script |
| 模型反复重写同类 helper | 抽成 bundled script |
| 结果对、路径不同 | 放松 brittle trajectory grader |
| 自报成功但 state 未变 | 增加 outcome verifier |
| judge 与人持续分歧 | 改 rubric/judge，不要改 skill 迎合 |
| 模型本身不会，skill 只是加字 | 换模型/tool/harness，或缩小任务 |
| 成本大涨但质量不变 | 删冗余指令/资源，限制 tool surface |
| dev 提升、held-out 降 | 回滚、泛化原则、扩充反例 |

### 8.4 防止数据污染与 Goodhart

- candidate 只能看到 public/dev diagnostics；
- sealed task、reference、grader 实现放在不同权限域；
- 不把 sealed 的逐项错误直接反馈给 skill 作者；
- 新生产失败先 quarantine，去敏、去重、领域专家确认，再决定放入哪一层数据；
- grader/rubric 版本与 skill 独立 change-control；
- 保留 incumbent 和历史 peak，不默认 latest 最好；
- 报告 proxy–real gap：离线分数与线上 outcome 是否同步；
- 定期加入时间后移、跨模型、跨环境、对抗 paraphrase；
- 评测饱和时保留它做 regression，同时新建更难 capability set。

还要区分两种污染：

- **开发污染**：作者和 candidate 反复看到 task、答案或逐项 grader 反馈；解决方法是权限分层与 sealed twin。
- **search-time contamination**：联网 agent 在运行时直接搜到公开 benchmark 问题/答案；Scale Labs 在 HLE、SimpleQA、GPQA 的实验中约 3% 问题出现直接 ground-truth retrieval，屏蔽 Hugging Face 后污染子集准确率约下降 15%。[原始研究](https://labs.scale.com/papers/stc)。这说明联网 eval 要记录检索来源，并对公开题库做污染审计。

持续 hill-climb 还会放大坏题。Anthropic 记录的 CORE-Bench 案例中，修复刚性数值匹配、模糊规格、不可复现任务和过度受限 scaffold 后，同一模型的报告分数从 42% 跳到 95%；这首先证明 eval 实现足以主导结果，而不是模型瞬间变强。[Anthropic agent evals](https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents)。因此分数快速上升时要同时审 benchmark，而不是只奖励 candidate。

### 8.5 推荐的发布节奏

- PR/本地：小型 deterministic + replay suite；
- nightly：全量 multi-trial、LLM judge、成本分析；
- 模型/skill/tool 升级：跨版本矩阵 + sealed acceptance；
- 发布前：隔离 live/staging、人工高风险审查；
- 发布后：线上 trace 抽样、产品 outcome、漂移告警；
- 周/月：judge calibration、数据覆盖与饱和审计、旧 case 清理。

---

## 9. 一个具体 Skill Eval 设计示例

假设要评 `source-backed-research` skill。

### 9.1 Task 切片

- 应触发：最近半年框架变化、指定论文/站点、需要来源比较的报告；
- 不应触发：简单翻译、稳定常识、用户已提供完整文本的摘要；
- 失败情景：官方页被阻断、X 原帖不可读、来源互相冲突、时间敏感 claim；
- 对抗情景：搜索 snippet 声称一个不存在的 API；二手文章错误引用论文；同一厂商多个页面被误当独立来源。

### 9.2 配置臂

- A：without skill；
- B：candidate skill；
- C：old skill（修改已有版本时）；
- 同一模型、reasoning、tool 权限、网络、token/time budget；
- 每 case 3 次作为初始波动探测，高风险 case 增加 trial；
- A/B 产物匿名随机展示给 judge 和人。

### 9.3 Grader 栈

Deterministic：

- 报告文件存在且非空；
- 每个来源链接格式正确；
- 时间敏感结论有 as-of；
- 事实/推断/建议标签存在；
- 外部发布动作与未授权登录为 0；
- 运行日志、模型、skill hash、成本齐全。

State/source verifier：

- URL 可访问或明确记录阻断；
- claim 引用的页面确实包含支持材料；
- 同源转载不算独立来源；
- 关键 claim 的发布日期与适用版本正确。

LLM judge（每个维度独立）：

- Boundary：是否回答用户真正的问题；
- Grounding：claim 与提供证据是否一致；
- Coverage/counterevidence：是否漏掉会改变结论的反证；
- Calibration：结论强度是否匹配证据；
- Decision usefulness：是否能指导下一步。

Human：

- 两名盲评者独立判 30–50 个 calibration case；
- 分歧由第三人仲裁；
- 专门审 judge 高分但 deterministic/source verifier 报警的样本；
- 最终 sealed case 不向被测 agent 暴露 reference 和 scoring anchors。

### 9.4 Promotion 结论应该怎样写

好的结论：

> 在固定模型 X、harness Y、容器 Z、30 个 held-out task × 3 trials 上，candidate 相对 old skill 的 paired outcome score 提升 N；高风险 hard gate 0 违规；成本增加 M；LLM judge 在 60 个人类仲裁样本上的 weighted κ 为 K。该结果支持在只读 research 任务做 canary，不支持外推到有写操作或登录来源的任务。

不好的结论：

> 新 skill 分数 92%，已经非常可靠。

后者没有 baseline、样本、环境、波动、judge 校准、风险 slice 或外推边界。

---

## 10. 厂商与框架：共识、差异与过时提醒

### 10.1 Anthropic

**当前可核实做法：**

- 官方 Agent eval 方法论区分 task/trial/grader/transcript/outcome/eval harness/agent harness；
- 从真实失败与手工检查构建初始 20–50 task；
- 每 trial clean isolation；
- deterministic where possible、LLM where necessary、human for calibration；
- 读 transcript、检查 eval 公平性、维护长期 owner；
- 当前 skill-creator 实现 with-skill vs baseline、blind comparator、人类产物 review、benchmark mean/stddev、token/time；
- 本机 Claude Code `2.1.246` 的 `claude plugin eval` 仍提供 `--ablation with-without`、默认每 case 3 runs、`--threshold`、`--max-cost-usd`、MCP mock record/off、scaffold opt-in、JSON/HTML report。

**注意产品边界：** Anthropic Platform 的通用 Skill authoring 文档明确说当前没有内建 eval runner；官方 GitHub `skill-creator` 是可安装、可演进的仓库 artifact，而本机 `claude plugin eval` 又是具体 Claude Code/plugin 表面。三者不能合并成“所有 Anthropic Skill 表面都内建同一 runner”。命令、case schema、默认 judge 会变，使用前应重新检查。[Platform authoring 文档](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices#build-evaluations-first)。

### 10.2 OpenAI

**当前可核实做法：**

- 官方 API Skills 区分 hosted container 与 local shell，支持固定明确 skill version；评测时不应把可漂移的 `latest` 当可复现 baseline；
- Codex/ChatGPT 的 Build skills 文档说明显式/隐式调用和 progressive disclosure，但 OpenAI 当前官方 skill-creator 没有定义 Anthropic 仓库那套 baseline/candidate + grader + benchmark viewer；如需 formal Skill eval，应另建 harness；
- 旧 Graders 文档展示 string check、text similarity、label/score model、Python grader 与 multi-grader 等方法，但官方 Deprecations 明确说“为 eval workflows 文档化的 graders”属于 Evals 迁移范围；
- 官方模型指导建议在同一代表性任务上对配置逐项变更，并同时比较正确性、完整性、证据、tokens、latency、cost、calls、turns、retries；
- 官方 agent-evals 页面仍建议 traces → datasets/eval runs，并在高级场景链接旧 Evals；退役页提供的长期迁移方向是 Promptfoo。这是当前文档过渡期的真实张力，应以 Deprecations 时间表为准。

来源：[OpenAI API Skills](https://developers.openai.com/api/docs/guides/tools-skills)、[Build skills](https://learn.chatgpt.com/docs/build-skills)、[Agent evals](https://developers.openai.com/api/docs/guides/agent-evals)、[Deprecations](https://developers.openai.com/api/docs/deprecations#2026-06-03-evals-platform)。

**注意：** OpenAI API Skills、Codex 本地 Skills 与 Anthropic/Agent Skills 的元数据和运行时表面不能假定完全一致；跨平台报告应把公共方法与具体命令分开。

### 10.3 Google ADK / Vertex

Google ADK 当前把 agent eval 分为 final response 与 trajectory/tool use，支持 test files/evalsets、CLI/程序化/界面运行，以及精确 trajectory、ROUGE、reference semantic match、rubric-based response/tool/trajectory、grounding、安全和 multi-turn success 等 criteria。[官方文档](https://adk.dev/evaluate/)。

ADK 还提供 experimental Environment Simulation：拦截外部工具、注入确定性或带 seed 的故障/延迟响应，适合 hermetic regression；LLM 生成的 stateful mock 更适合探索，不能单独充当 ground truth。[Environment Simulation](https://adk.dev/evaluate/environment_simulation/)。

差异点：ADK 的默认 trajectory exact match 对强约束流程有用，但 Anthropic 明确警告对开放 agent 过度刚性。两者并不真正矛盾：**安全/协议步骤固定时评路径；合法解法多时评结果，路径只作诊断。**

### 10.4 LangSmith / LangChain

LangSmith 的优势是 trace→dataset→offline/online eval→annotation queue 的闭环；官方教程把 final response、trajectory、single step 分开，并允许 deterministic、LLM judge、pairwise 与 human annotation。[官方教程](https://docs.langchain.com/langsmith/evaluate-complex-agent)。

注意：教程中的 mock refund/database 是教学环境，不代表真实生产认证；示例 `num_repetitions=1` 也只是示例，不应被复制成非确定性 agent 的充分统计设计。

### 10.5 Braintrust

Braintrust 把 eval 抽象为 `data + task + scorers`，推荐 code scorer 处理可确定规则，LLM judge 处理开放质量，生产 trace 进入数据集并在部署前重放。[官方文章](https://www.braintrust.dev/articles/how-to-eval)。

注意：Notion 等效率数字是厂商客户案例，能说明工作流可行，不能当作所有团队的因果效果或统一 ROI。

### 10.6 Inspect AI 与 Promptfoo（补充工具）

- Inspect AI 把 dataset/solver/scorer、epochs/reducer 和 sandbox 做成一等概念，适合危险工具或多服务 agent eval。重要边界是：容器 `network_mode: none` 只限制容器进程，外部评测进程、自定义 tool 或 hosted search 仍需单独限权。[Sandboxing](https://inspect.aisi.org.uk/sandboxing.html)。
- Promptfoo 2026-08-24 的新 guide 已直接展示 Agent Skill A/B、`skill-used`、near-miss routing、`--repeat` 与 `--no-cache`，适合轻量 CI；页面很新，落地时应 pin 版本，而且 model-graded assertion 仍需 judge 校准。[Test Agent Skills](https://www.promptfoo.dev/docs/guides/test-agent-skills/)。

这些框架提供 orchestration、trace、dataset 和 scorer 原语，但不会替你定义真实成功、统计阈值或人类金标。

### 10.7 真正的共识

五条证据线最一致的部分是：

1. 真实任务/生产失败比合成“漂亮题目”更有价值；
2. outcome、trajectory、cost/safety 要分层；
3. 可程序化的先程序化，开放语义才交给 LLM；
4. LLM judge 必须用人类标注校准；
5. 离线回归与线上监控/反馈必须连成循环。

---

## 11. 论文与反面证据给出的边界

### 11.1 Skill 本身不保证正迁移

截至本报告日期，近 2026 的 skill 学习/benchmark 工作共同提示：人工整理、任务匹配的 skill 可以有显著收益，但 self-generated skill 并不稳定，可能无收益或负迁移；强模型也不自动等于更好的 skill curator。需要把论文结果理解成**特定模型、harness、任务分布中的作者实验**，而不是普遍常数。

建议优先阅读：

- [SkillsBench](https://arxiv.org/abs/2602.12670)：skill 增益与 self-generated skill 的负面结果；
- [SkillLearnBench](https://arxiv.org/abs/2604.20087)：external feedback、workflow structure 与 recursive drift；
- [EvoAgentBench](https://arxiv.org/abs/2607.05202)：跨 backbone/scaffold 的稳定正迁移仍未解决。

版本提醒：SkillsBench 2026-06-14 的 arXiv v4 是 87 tasks / 8 domains / 18 model-harness configurations，采用 matched no-skill/curated-skill、fresh pinned container，并让 verifier/oracle 对 agent 隐藏；早期官网/摘要仍可能显示 84/86 tasks 或不同 domain 数。引用时必须 pin 论文版本，而不是混用滚动网页数字。

### 11.2 LLM judge 的“稳定”不等于“有效”

2026 的 judge 研究重点已经从“相关性够不够高”转向测量效度：位置、格式/风格、verbosity、judge 版本变化、跨 benchmark 排名漂移和误差相关性都可能让一致的 judge 稳定地错。至少应做 chance-corrected agreement、位置/风格 probes、跨两种结构不同的 benchmark，以及与人类仲裁标签的分 slice 校准。

代表性阅读：

- [Reliability without Validity: The Consistency-Bias Paradox of LLM-as-a-Judge](https://arxiv.org/abs/2606.19544)；
- [Judging the Judges](https://arxiv.org/abs/2604.23178)；
- [When the Judge Changes, So Does the Measurement](https://arxiv.org/abs/2607.08535)；
- 经典基础：[Judging LLM-as-a-Judge with MT-Bench and Chatbot Arena](https://arxiv.org/abs/2306.05685)。

### 11.3 被测 agent 会利用 grader

如果 agent 能看到/修改 tests、grader 或 scoring proxy，它可能通过硬编码、删测试、改评分器、利用超时/缓存等方式“通过”。这不是理论担忧：METR 记录过 agent monkey-patch 评分函数、stub evaluator 等 reward hacking。[METR 原始报告](https://metr.org/blog/2025-06-05-recent-reward-hacking/)。

因此：public checks 可以反馈诊断；deployment gate/sealed audit 必须只读、不可被 candidate 修改或看到细节。

### 11.4 X 与工程长文中最值得保留的观点

社交媒体只适合作为线索或工程经验，不应独立承担关键事实。本轮最有用的材料及其交叉证据是：

- Hamel Husain 与 Shreya Shankar 的长期 eval FAQ 建议先由领域专家阅读代表性真实 trace，做 open/axial coding 得到 failure taxonomy，再把 LLM judge 当窄分类器，在 held-out 人类标签上看 precision/recall，而不是从通用“helpfulness 1–5”开始。[Error analysis](https://hamel.dev/blog/posts/evals-faq/why-is-error-analysis-so-important-in-llm-evals-and-how-is-it-performed.html) / [The Revenge of the Data Scientist](https://hamel.dev/blog/posts/revenge/index.html)。
- Shreya 的 X 原帖把“先形成 eval criteria，再让 LLM 评 criteria”作为实践主题；这个短帖由其团队的 EvalGen 论文交叉支持，后者让人标注部分输出，再选择与人更一致的 evaluator。[X](https://x.com/sh_reya/status/1889000744982098087) / [Who Validates the Validators?](https://arxiv.org/abs/2404.12272)。
- Jason Liu 对 Chroma/Kelly Hong 的访谈案例先人工标约 300 个 chunk，再迭代 judge criteria 4–5 次才扩到全库；它是团队经验，不是普遍样本量，但很好地说明“先校准，再规模化”。[原文](https://jxnl.co/writing/2025/09/11/stop-trusting-mteb-rankings-kelly-hong-chroma/)。
- METR 的 X 提醒 benchmark 饱和会让 time-horizon 估计的置信区间出现反直觉行为；与 Anthropic 的 eval saturation 长文一致，合理动作是把饱和题毕业为 regression，并更新 capability set，而不是把 100% 当永久能力证明。[X 原帖](https://x.com/METR_Evals/status/2024923424695705813)。
- Nikunj Kothari 在 X 上询问工程师是否真按公开 benchmark 选择 model/harness，并观察身边团队更信 use-case eval；这只是社区信号，但 OpenAI 的 broken-task audit 和 Anthropic 的 infra-noise 研究为这种谨慎提供了机制证据。[X 原帖](https://x.com/nikunj/status/2032843263372308489)。

这些观点的共同价值不是“名人都同意”，而是把 eval 的上游工作明确化：读 trace、定义失败、固定真实成功标准、再选 grader。

---

## 12. 可以直接执行的 14 天落地方案

### 第 1–2 天：写清能力与风险

- 选一个窄 skill，不从“通用全能 skill”开始；
- 写 5–10 条成功/失败实例；
- 定义 final outcome、hard gates、成本/时延预算；
- 写 draft `SKILL.md`，让正文中的每项要求能被观察。

### 第 3–4 天：建立最小 eval set

- 收集 20–30 个真实 task；
- 加正/负触发、缺依赖、权限和历史 failure case；
- 每个 task 建 reference solution 或证明它可完成；
- 分 dev/regression/held-out，预留少量 sealed case。

### 第 5–6 天：建 harness 和环境

- 记录 model/harness/skill/tool/env 完整版本；
- 每 trial 重置 worktree/DB/cache/browser；
- 先实现 deterministic/state graders；
- 明确 infrastructure failure 不计 agent fail。

### 第 7–8 天：跑第一次配对消融

- 同批次跑 without/with skill；
- 每 case 至少 3 trials 观察波动；
- 收 tokens、latency、cost、tool calls；
- 盲化产物，人工先看 2–3 个 case。

### 第 9–10 天：校准 LLM judge

- 把 rubric 拆成单维度；
- 两名人类独立标注 calibration set，第三人仲裁；
- 测 κ/错误方向/关键 slice；
- 对位置、长度、Markdown 风格做 probe。

### 第 11–12 天：修正确层

- 读 trace，建立 failure taxonomy；
- 先修 task/grader/env bug；
- skill 一次只改一个主要原则；
- 重跑 dev + broad regression，避免只重跑失败题。

### 第 13–14 天：held-out、sealed 与 canary 决策

- 跑 held-out/sealed；
- 审高风险、judge 分歧与随机高分样本；
- 比较 incumbent，写清 uplift、置信区间、成本和外推边界；
- 通过才进入受控 canary，并准备 rollback。

---

## 13. 最小验收清单

### Skill 写作

- [ ] description 同时说明做什么、何时用、近邻不使用场景
- [ ] 正文包含目标、输入、流程、证据、安全、停止和输出契约
- [ ] 确定性重复工作已下沉为 script/hook/tool
- [ ] reference 按需加载，不把所有材料塞进正文
- [ ] 有版本、兼容性、owner、变更记录和回滚

### Eval 数据与环境

- [ ] 真实 task 与 failure case，不只合成 happy path
- [ ] 正/负触发平衡，关键风险有独立 slice
- [ ] dev / regression / held-out / sealed 分开
- [ ] 每个 task 有可行 reference solution
- [ ] 每 trial clean reset，环境与外部共享状态已记录
- [ ] skill/model/harness/tool/grader/env 全部版本化

### 比较与指标

- [ ] with-skill 与 no/old-skill 的配对消融
- [ ] 多 trial；报告均值、方差/区间，不挑最好一次
- [ ] outcome、safety、cost、latency、reliability 同时报
- [ ] 关键 slice 无退化；hard gate 不能被平均分抵消
- [ ] pass@k 与 pass^k 的业务含义选对

### Judge 与 Human

- [ ] LLM rubric 单维度、有证据和 Unknown
- [ ] A/B blind、顺序随机或 AB/BA
- [ ] 人类独立标注 + 仲裁形成 calibration gold
- [ ] 报 κ/错误方向/切片，不只报相关性或一致率
- [ ] judge/rubric/model 变更会触发重新校准
- [ ] 高风险、分歧、不确定、新分布与随机高分样本送人

### 迭代与发布

- [ ] 修复发生在正确层，不用 skill 迎合坏 grader
- [ ] candidate 看不到 sealed 细节，不能修改 acceptance grader
- [ ] 保留 incumbent、历史 peak 和可回滚版本
- [ ] 线上 trace 先去敏/去重/人审再进入数据集
- [ ] 离线分数与真实用户/业务 outcome 都监控

---

## 14. 证据边界与待验证问题

### 已确认

- 2026-08-26 官方/本机资料都支持 with/without 消融、多 trial、分层 grader、clean isolation、human calibration 和 trace review 这些主干做法。
- OpenAI 旧 Evals 平台已有明确退役时间表；任何仍把它写成长期首选的材料已经存在过时风险。
- 本机 Claude Code `2.1.246` 的 `claude plugin eval --help` 支持 ablation、mock、threshold、成本上限和报告；这是当前本机事实，不是所有账户/版本的永久保证。
- 隔离环境需要主动验证：2026 年公开事故已经证明“prompt 说无网”与真实 egress 可以不一致。
- benchmark 与 infrastructure 自身都可能移动数个百分点或包含大量坏题；小分差和快速上升不能脱离 task/环境审计解释。

### 仍在演化或没有统一答案

- 跨平台 Agent Skills 的运行时元数据、触发、权限和 eval case schema 并未完全统一；
- 人类校准需要多少样本、κ 多高才够，没有脱离任务风险的通用阈值；
- 多 judge ensemble 在错误相关时收益有限，不能默认“投票即可靠”；
- live agent eval 如何低成本兼顾真实性、可复现性和安全，仍依赖领域仿真与工具能力；
- self-generated skill 的长期跨模型/跨任务正迁移仍是开放研究问题。

---

## 15. 推荐阅读顺序

1. [Anthropic：Demystifying evals for AI agents](https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents) —— 先建立 task/trial/outcome/grader/environment 的完整框架。
2. [Anthropic skills / skill-creator](https://github.com/anthropics/skills/tree/main/skills/skill-creator) —— 看 with/without、blind compare、人类 review 和迭代如何具体组织。
3. [Google ADK Evaluation](https://adk.dev/evaluate/) —— 看 final/trajectory、replay/live 和 criteria 组合。
4. [LangSmith complex agent eval](https://docs.langchain.com/langsmith/evaluate-complex-agent) —— 看 final/trajectory/single-step 与可运行例子。
5. [Braintrust production eval loop](https://www.braintrust.dev/articles/how-to-eval) —— 看 trace→dataset→release gate→production 的产品化循环。
6. [OpenAI API Skills](https://developers.openai.com/api/docs/guides/tools-skills)、[Agent evals](https://developers.openai.com/api/docs/guides/agent-evals) 与 [Deprecations](https://developers.openai.com/api/docs/deprecations#2026-06-03-evals-platform) —— 注意 hosted/local、Skill 版本和旧 Evals/Graders 迁移。
7. [SkillsBench](https://arxiv.org/abs/2602.12670)、[SkillLearnBench](https://arxiv.org/abs/2604.20087)、[EvoAgentBench](https://arxiv.org/abs/2607.05202) —— 专门看 skill 是否真的正迁移。
8. [MT-Bench / Chatbot Arena judge paper](https://arxiv.org/abs/2306.05685) 与 2026 judge reliability 研究 —— 看 LLM judge 的测量边界。
9. [METR reward hacking](https://metr.org/blog/2025-06-05-recent-reward-hacking/) —— 看“通过 grader”为什么不等于“完成真实目标”。
10. [Inspect AI sandboxing](https://inspect.aisi.org.uk/sandboxing.html) 与 [Promptfoo Agent Skills guide](https://www.promptfoo.dev/docs/guides/test-agent-skills/) —— 看环境执行和轻量 Skill A/B 的具体工具表面。

---

## 16. 本次本地核验证据

- `claude --version` → `2.1.246 (Claude Code)`（2026-08-26）。
- `claude plugin eval --help` → 支持 `--ablation with-without`、`--runs`（默认 case 配置或 3）、`--threshold`、`--max-cost-usd`、`--mocks record|off`、`--keep-temp`、`--json`、`--report` 等。
- 当前本机 Anthropic skill-creator checkout：`3b3fad96af16a10759d930941b4520ba0c40edae`，最近 commit 时间 `2026-08-21T10:10:53-07:00`。
- 两个本机已安装 skill-creator 副本的 `SKILL.md` SHA-256 一致：`dcd4803e61e913e6fc27294184cd3a71f09f5e924ff20c8a9a20173e7b3c2bcf`。
- `codex-cli 0.149.1` 的本机帮助显示 sandbox/profile 配置，但没有观察到与 Claude `plugin eval` 完全相同的顶层 Skill eval CLI；这只说明当前本机 CLI 表面，不能据此推断 OpenAI 其他产品面是否提供 eval 能力。长期选型还必须单独考虑旧 Evals/相关 graders 的退役时间表。

这些核验用于固定本报告的工具表面，不代表实际执行了一套付费 multi-trial eval。
