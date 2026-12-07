---
title: "最终复审：agentic-software-delivery-research"
summary: "对修订后的 agentic-software-delivery-research 的最终复审：仍需处理的高、中严重度问题与已核实的修订。"
publishedAt: "2026-10-05T12:00:00-08:00"
category: "长文"
tags: ["agents","software-factory","research"]
parent: agentic-software-delivery
---
复审时间：2026-10-05。已重读修订后的 `report.md`、Round 1–4、`cases/factories.md`、`cases/individuals-and-small-teams.md`，运行本地相对链接检查，并核查 Stripe Minions、StrongDM Software Factory、METR 2026 更新和 Stripe Sessions keynote 页面。上一轮指出的 runtime 计数、D4 误用、StrongDM/Stripe 缺失、METR 更新和个人案例缺口，主报告大多已修正；以下是仍需处理的问题。

## 高严重度

1. **runtime 在 Round 4 仍被语义上列作 family**。`round-4/mechanism-comparison/cross-family-mechanism-comparison.md` 第 17 行仍写 `Families: ... G managed long-running agent runtime`，后文又以 `A/B/C/D/E/F/G` 的 family 语言描述；Round 3 verification 表也保留 `G Managed long-running runtime`。虽然标题和正文说“六家族 + substrate”，矩阵和 family 清单仍会让读者把 runtime 当成第七种交付流程。统一改成“六个端到端家族 + enabling substrate G”，所有 family matrix、legend、结论和交叉引用都改为“substrate/dimension”，不要称 G 为 family。

2. **Round 2 的“six-family map survives independent-case check”仍然超出证据**。`round-2/synthesis.md` 第 7 行和 `case-validation` 第 100 行使用 “survive/check”，但现有案例验证主要覆盖 B（Phoenix/AIDev）、C（CAID/Agyn）和 E（Phoenix/OpenHands/Slack）；A 明确 under-sampled，F 明确 under-sampled，D 的 Agyn 不是 agent-first repository factory，且新增 Stripe/StrongDM/个人案例没有回填 Round 2 validation matrix。应改成“taxonomy retained provisionally; B/C/E better supported; A/D/F remain partial or under-sampled”，并将新案例逐一映射到 family、action boundary、deployment state 和反证，而不是让主报告新增案例与分轮结论脱节。

3. **新增个人案例没有进入横向综合，导致“full/local workflows”仍是附录式覆盖**。`report.md` 只列 Simon Willison、Armin Ronacher、Geoffrey Huntley 的文件，Round 4 mechanism comparison、node map 和 family validation 仍主要由 OpenAI/Uber/Sourcegraph/研究原型构成。至少在 Round 4 加入个人/小团队的 A（interactive task-to-change）证据和 Ralph 的“specification + repeated stateless loop”机制，并明确它们是个人实践样本、不是组织普及率；否则“individual/org diversity”存在于文件索引而非研究结论。

4. **Stripe 的 production 语句需要拆分并绑定来源**。`cases/factories.md` 同时引用 Part 1/2 的“merged PRs each week”和 Sessions keynote 的“ship over 1,000 PRs to production every week”。现场核查确认 keynote 确实这样说，但 Part 2 只保证“merged … human-reviewed”，并未公开部署链路。应在表格中分成“merged PR volume（Part 2）”与“keynote self-report of production shipping”，注明二者不是同一指标；不要把 keynote 的 production 用语升级为独立生产证据或自动部署证据。

## 中严重度

5. **StrongDM 的“无人工 review”边界已补充，但仍需更醒目地区分公司规则、运行证据和发布权限**。`factories.md` 已指出没有 PR/merge/deploy 链路，这是正确的；应在主报告的动作边界表中把 StrongDM 标为“公司自述：无人代码审查；发布权限未知”，否则主报告句子“以规格、场景和外部行为结果作为门槛”容易被读成已验证的生产发布门槛。StrongDM 一手页面确实写明 `code must not be written/reviewed by humans`、scenario/satisfaction/DTU，但这些是公司案例观察，不是 D4。

6. **METR 更新已加入，但 Round 3 verification 的证据表仍只展示早期 19% slowdown**。Round 4 outcomes 已列 2026-02-24 update 和 2026-05-11 survey；Round 3 第 97、110 行仍将 19% 作为唯一量化反证。至少加一行“METR 2026 experiment-design update / 349-person self-report survey”，标明选择效应、speed/value 不同、self-report 不能与 RCT 合并，并在该节点结论中明确 19% 不是当前总体现象。

7. **“独立 D4”措辞虽已限定检索范围，仍缺少明确的检索覆盖声明**。主报告写“本轮截至 2026-10-05 的公开材料检索中”，但没有列出检索对象、排除标准或最后核查日期。由于 StrongDM/Stripe/个人案例均为主体自述，建议在报告或 evidence note 加一小段“检索覆盖：一手厂商/组织工程博客、arXiv、平台文档、个人作者博客；排除二手报道作为独立生产证据；未查到 artifact-bound release + rollback denominator”。这能防止“未找到”被误读为“行业不存在”。

8. **新案例的当前性标签仍不统一**。Armin 与 Geoffrey 主要是 2025 历史材料，Simon 的指南持续更新但具体访谈日期有限；`report.md` 把它们放在“本轮补充”下，却没有在案例索引给每个案例的 `source date / observation date / last verified / stale-risk`。给个人案例加同一字段；Armin/Ralph 归为历史机制样本，不应支撑 2026 产品能力或普及判断。

9. **本地链接检查通过，但交叉引用的 G 语义仍未闭合**。`report.md` 的 Round 2/3/4 链接均存在；Round 4 implementation index 也无缺失相对链接。然而链接有效不等于分类一致：读者从 `report.md → round-4 mechanism comparison` 仍会看到 G 进入 family matrix。修完第 1 项后重新跑全文 `rg`，确保“seven/seven-family/Family G”仅保留在历史审计或解释性对照中。

## 已核实的正向修订

- `report.md` 已把主分类改为六个端到端家族，并明确 runtime/隔离/验证/身份是正交实现面。
- D4 误用已从 AIDev 描述中删除；METR RCT 和 DORA 被表述为研究/观察证据而非部署状态。
- StrongDM 和 Stripe 已有独立案例文件；StrongDM 的无人工写/审代码规则、场景/holdout、satisfaction、DTU 与未知发布链路记录准确。
- Stripe Part 2 的 blueprint、devbox、Toolshed、deterministic nodes、CI retry 和人工 review 边界与一手页面一致；Sessions 2026 keynote 的“over 1,000 PRs to production”页面可访问，但应按第 4 项拆开。
- METR 2026-02-24 update 明确记录选择效应、任务替换和并发 agent 计时问题；2026-05-11 survey 明确是 349 人 self-report、value 与 speed 不可混用。Round 4 对这些限制的概述基本准确。
- 主报告新增的相对 Markdown 链接均指向现存文件。

## 结论

修订版已从“七类流程 + 过宽 D4/人审结论”明显改善到“六类暂定交付家族 + runtime substrate + 分化的人类边界”。发布前仍必须闭合三件事：把所有 Round 3/4 矩阵中的 G 改为 substrate、把 Round 2 的“validated/survives”降级并整合新增案例、把 Stripe production 产量与 merged PR 口径拆开。完成后，主要剩余限制是公开案例自报、个人流程历史性和缺少自治发布/回滚分母，而不是分类或链接错误。
