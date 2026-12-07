---
title: "独立审计：agentic-software-delivery-research"
summary: "对 agentic-software-delivery-research 的独立审计：需要修订的事实、分类和证据问题。"
publishedAt: "2026-10-05T12:00:00-08:00"
category: "长文"
tags: ["agents","software-factory","research"]
parent: agentic-software-delivery
---
审计时间：2026-10-05。审计读取了 `report.md` 和 Round 1–4 的所有研究笔记，并对 CAID、Agyn、Phoenix、Stripe Minions、StrongDM、METR、Anthropic/个人工作流等关键一手页面做了现场核查。下面只记录需要修订的事实、分类和证据问题；不把前序摘要当作证据。

## 必须修订（高严重度）

1. **七类列表把 runtime 当成 end-to-end workflow**。`report.md` 第 13–21 行及 Round 1/4 把 G “managed long-running agent runtime”列为第七个流程家族，但 Round 1 自己承认它是 substrate，Round 2 又承认 runtime “not a delivery family”。这会让读者把 Durable session/sandbox 与 ticket、PR、发布流程混为一谈。将主分类改为六个交付流程家族，把 runtime、isolation、verification、identity 作为正交实现面；若保留 G，明确标为 enabling substrate，不计入家族数，并同步改所有矩阵、标题和“seven-family map”句子。

2. **“七家族已通过独立验证”与实际采样矛盾**。Round 2 表明确认 A（interactive）和 F（staged batch）是 under-sampled，D 只有 Agyn 的重叠且不是 agent-first 生产案例；Round 2 结论仍写“seven workflow families survive”。把“validated/survive”降级为“taxonomy retained as a hypothesis / partially supported”，并在 report 主结论显式列出 A、D、F 的证据缺口。

3. **D4 标签发生类别错误**。Round 2 将 GitHub PR 观察数据标为“D4-level evidence”，但项目定义的 D4 是某工作流的独立生产证据；AIDev 数据集是横截面观察，无法识别生成工作流、权限或部署结果。Round 4 又把 METR 随机试验和 DORA 调查写成 D4，尽管二者不是生产部署证据。保留“independent observational/controlled evidence”作为证据类型，取消 D4 deployment state；D4 只给有可审计持续生产工作流且有外部复制/审计/遥测的案例。

4. **“没有独立 D4 自治发布证据”表述需要限定检索范围**。结论可成立为“在本轮公开材料检索中未找到”，不能写成行业不存在。尤其遗漏了 StrongDM 的无人工代码审查、Stripe Minions 的 unattended blueprint，以及各组织的本地个人实践。加上检索范围、截止日期和 excluded evidence 表，避免 absence-of-evidence 被读成 evidence-of-absence。

5. **关键组织案例缺失，导致“dark factory/software factory”分类失真**。现有 D 主要依赖 OpenAI Harness，未纳入已核查的一手 StrongDM 页面（明确“code must not be written/reviewed by humans”、spec/scenario 驱动、holdout 情景、Digital Twin Universe、satisfaction 指标）和 Stripe Minions Part 1/2（每周 1,300+ 人工审阅但无人写代码的 PR；blueprint 状态机把 deterministic nodes 与 agent nodes 交错，CI 修复、linters、push 节点）。新增独立案例条目并把 D 拆成至少两种边界：人审代码的 agent-first factory（OpenAI/Stripe）与 outcome/scenario gate、无人代码审查的 dark factory（StrongDM）。不能把两者合并为“human review remains”这一跨案例模式。

6. **“人类通常保留 review/merge/release”被写得过宽**。StrongDM 一手材料明确传统代码审查被移除，人的门槛是规格、场景和外部行为结果；Stripe 是人审 PR 但无人写代码。将当前结论改为“公开案例分化”：A/B/C/E/F 多数仍 PR/政策门；D 内至少存在人审与无人审两条路径；生产 merge/release 仍需按案例逐项查明，不能由“agent-first”标签推断。

## 应修订（中严重度）

7. **缺少个人/本地工作流家族**。用户要求 individual/org diversity，但 A 仅用 OpenAI 内部实践，且 `report.md` 未覆盖 Peter Steinberger 的本地“shipping at inference speed”、Boris Cherny/Anthropic 的 5–10 并行本地/远程 session、worktree、验证和日常维护等可复现个人流程。至少新增“individual/local parallel-session”案例，逐步写清：输入（issue/spec）、本地 worktree/session 分配、验证命令/浏览器、人工决策点、失败恢复与最终交付。将其与组织级 ticket/event factory 分开。

8. **流程重构不够深，缺少可审计的状态、输入/输出和失败分支**。多数条目只有箭头摘要（例如 `issue → agent → PR`），没有每节点的 control-plane owner、execution identity、artifact ID、权限变化、retry/idempotency、人工介入条件和停止状态。Round 3 的 handoff contract 是推理清单，不是任何案例的逐字段重构。每个代表案例至少补一张“触发→持久状态→执行→验证→审查/授权→发布→反馈”表，分别标明事实、推理、未知；对 CAID、Phoenix、Stripe、StrongDM、个人本地工作流各做一张。

9. **来源与主张的粒度不一致**。多处用产品文档（Jules、Copilot、OpenAI Sandbox、Temporal、GitHub）支撑“当前生产流程”或跨案例模式。把 capability（E2/F）与组织运行（C/D3）分列；凡“production”, “self-healing”, “continuous”必须引用具体运行记录、时间窗、任务/事件分母和人工/发布边界。Uber/OpenAI/Sourcegraph 数字保持 self-reported，并在表格中增加 attempt/reject/merge/release 分母状态。

10. **来源日期和版本核查需统一**。CAID arXiv 已在 2026-07-08 修订 v2；现文写“published April 27”并链接 OpenHands 博客，未说明 arXiv v2 与博客版本差异。Agyn 也有 v2。统一记录 publication/submission/revision/access date 和所用版本。Stripe Part 1（2026-02-09）与 Part 2（2026-02-19）应分别引用；StrongDM 页面日期为 2026-02-06。所有当前产品能力加“last verified 2026-10-05”。

11. **METR/DORA 反证需更新并避免过时外推**。现文只列早期 METR 19% slowdown 和 DORA 2025；审计已核查 METR 2026-02-24 uplift-update（研究设计更新/选择效应说明）及后续调查入口。应把早期试验标为工具/任务期特定结果，并补充更新材料及其不确定性；不能把“19%”作为当前总体反证，也不能用 DORA 观察性关系替代 agent workflow 因果效果。

12. **“软件交付”与相邻安全运营案例边界要更明确**。Slack security-investigation 是 event-driven operations 的好案例，但没有 code/PR/merge/release；Round 2 已承认这一点，主报告却把它用于支持完整生命周期家族。将其放在“相邻运维/安全流程”侧栏，不得计入软件交付家族数量或自治发布证据。

13. **标签命名不一致且容易误导**。“agent-first repository/software factory”“dark factory”“software factory”“AI-DLC”在 Round 1 术语表中声明不可互换，但矩阵和正文经常将其合并为 D；“managed runtime”同时被列为家族和 substrate。为每个名字加来源拥有者、最低定义、动作边界和证据状态；没有稳定行业阈值的名称只能作为 quoted label，不作为比较轴。

14. **实现面索引加入了未充分核查的推断**。例如“AWS DevOps Agent production-operations integrations”“actual audit usage”“effective least privilege”等表格措辞容易把能力文档读成生产采用。将每格拆成“文档能力 / 已报告案例 / 未知分母”，并移除把“production operations”产品名当作生产证据的语言。

## 建议补充的案例矩阵（不改变研究范围）

| 案例 | 所属 | 必须重构的边界 | 关键来源 |
| - | - | - | - |
| Stripe Minions | 组织、无人值守 issue/PR | blueprint deterministic/agent nodes、devbox、CI 修复、push、人工 review、每周 merged PR | `stripe.dev/blog/minions-stripes-one-shot-end-to-end-coding-agents`；Part 2 |
| StrongDM Software Factory | 组织、dark factory | spec/scenario/holdout、DTU、satisfaction、无人工写/审代码、结果门槛 | `factory.strongdm.ai/`；`/techniques` |
| Peter Steinberger | 个人/本地 | 并行本地 session、短反馈循环、发布节奏和个人验证 | `steipete.me/posts/2025/shipping-at-inference-speed` |
| Boris Cherny / Anthropic | 个人及组织实践 | 5–10 并行 session、worktree、验证、后台维护；与产品能力分开 | Anthropic best-practices及作者公开 workflow 来源 |
| CAID v2 | 研究原型 | manager/graph/worktree/branch-merge/test；明确 benchmark ≠ production | arXiv:2603.21489v2 |

## 结论

报告的机制与边界方向基本可靠，但当前主报告仍会让读者误以为“七个已验证流程家族”以及“人类 review 是普遍边界”。在修订家族/基底分类、D4 语义、StrongDM/Stripe/个人流程覆盖、深度状态重构和日期版本后，才足以支撑“当前全景”而不把能力文档、组织自报和 runtime substrate 混成同一种证据。
