---
title: "Agentic Software Delivery：当前实践、流程家族与控制边界"
summary: "四轮研究：从术语与领域地图，到端到端流程家族、生命周期节点、控制平面，再到跨家族机制比较与反面证据。"
publishedAt: "2026-10-06T12:00:00-08:00"
category: "长文"
tags: ["agents","software-factory","research"]
interactive: "/notes/interactive/agentic-software-delivery-research/agentic-software-delivery-research.html"
---
**研究状态**： 当前阶段报告（截至 2026-10-05）\
**研究范围**： 完整软件生命周期，研发交付为主轴；需求、测试、发布、运维、安全、权限、成本和组织协作作为相关层。\
**报告用途**： 描述和比较当前实践。报告不包含我们未来环境的设计方案。

## 结论摘要

当前没有一个全行业统一的总称。本报告使用 **agentic software delivery operating models** 作为中性工作分类；它不是已被行业正式采纳的术语。

公开实践目前可以保留为六类端到端交付流程家族的工作假设；独立案例对异步 issue-to-PR、控制面编排和事件驱动流程支持较强，但交互式个人流程、agent-first 工厂和跨仓库分阶段变更仍然采样不足。另有一个正交的 runtime/执行基底层：

1. 交互式任务到变更；
2. 异步 Issue 到 PR；
3. 以 ticket、依赖图或项目管理系统为控制面的持续 agent；
4. agent-first 仓库或 software factory；
5. 由 PR、CI、告警和维护事件触发的生命周期工厂；
6. 分阶段的跨仓库或代码库范围变更。

长运行 agent runtime、worktree/devbox/sandbox 隔离、verification/evidence、identity/policy 和 observability 是支撑上述流程的正交实现面，不计入端到端流程家族。

这六类流程不是六种互斥产品，而是围绕不同控制平面对象和动作边界组合出的流程形态。关键横向坐标是：

- 控制平面对象：session、ticket、dependency graph、event、staged changeset；
- 动作边界：建议、编辑、PR、merge、release、生产变更；
- 状态位置：会话、任务系统、代码库、运行时、部署系统；
- 人类责任：需求和风险接受、受保护分支、发布、回滚、事故指挥。

当前公开证据反复支持 agent 执行、测试和评估、CI 修复、PR 准备、分阶段变更、事件路由、维护和证据采集。公开案例在动作边界上已经分化：Stripe 等流程仍保留人工 PR 审阅/批准，StrongDM 明确主张不由人写或审代码，而以规格、场景和外部行为结果作为门槛。生产 merge/release 仍须逐案例核查；在本轮截至 2026-10-05 的公开材料检索中，没有找到足以证明广泛安全自治发布的独立 D4 证据。

## 术语和层级

| 层级 | 常见术语 | 本报告中的含义 |
| - | - | - |
| 任务执行 | coding agent / agentic coding | agent 独立完成一个编码或修复任务 |
| 工程方法 | agentic software engineering | 围绕 agent 重新组织工程活动、环境和反馈 |
| 生命周期 | agentic SDLC / AI-DLC | agent 参与需求、设计、实现、测试、运维的端到端流程 |
| 系统支撑 | harness engineering / agent runtime | 工具循环、上下文、状态、执行环境、隔离和恢复 |
| 协作结构 | multi-agent software engineering | 多个 agent 的分工、并行、交接和审查 |
| 组织模型 | software factory / AI software factory | 可持续运行的任务、agent、环境、门禁和交付系统 |
| 高自治主张 | dark factory / lights-out | 强调减少或取消人工逐步操作；定义和证据边界不稳定 |

这些术语不能互换。比如一个 agent 能更新 PR，不等于它能合并；能合并不等于能发布；能发布也不等于能安全回滚。

## 共同机制链

跨流程家族反复出现的机制链是：

```text
目标/需求
  → 规格与验收边界
  → 任务分解与 handoff contract
  → 上下文、规则和权限装配
  → 隔离执行环境
  → agent 执行与工具调用
  → 测试、评估和外部验证
  → review 与证据采集
  → PR/changeset
  → 受保护的 merge/release 边界
  → 运行反馈、维护和规则更新
```

这里的 handoff 不只是 prompt。当前材料显示，有效交接至少涉及目标、权限、上下文、证据要求、当前状态、停止条件和失败处理。

Harness、控制平面、执行环境和发布权是不同层。worktree、容器、VM 或 sandbox 可以隔离执行，但不会自动赋予 merge 或 release 权限。验证和证据流也是跨流程层，而不是仅仅在最后执行一次测试。

## 人类和 agent 的边界

公开案例中的自动化最集中在：

- 代码和配置执行；
- 测试、lint、扫描、浏览器和 E2E 验证；
- CI 修复和 PR 准备；
- 分阶段变更和 canary；
- 事件路由、维护和证据整理。

公开案例中仍经常由人或服务器策略控制的边界包括：

- 需求解释和风险接受；
- 生产副作用授权；
- 受保护分支的最终合并（但 StrongDM 的 dark-factory 路径公开声称不采用传统人工代码审查）；
- 发布和回滚；
- 事故指挥与责任归属。

这描述的是不同公开案例中的分化边界，不是“人类 review 必然存在”，也不是不可改变的技术限制。

## 结果证据和反证

目前没有公开案例同时提供完整的：

`agent 变更尝试 → 接受 → 发布 → 缺陷逃逸 → 回滚`\
以及人工主动时间、重试、返工、基础设施成本和安全事件的统一分母。

因此，当前证据不支持一个普遍的生产力百分比，也不支持“更多自治必然更快、更安全或更便宜”。METR 2025 年的受控研究在特定工具、任务和成熟仓库条件下观察到速度下降；METR 2026 年又指出更广泛采用带来了选择效应，使后续估计难以解释，不能把早期 19% 直接外推到当前。DORA 的观察性材料同时显示吞吐和交付稳定性之间存在张力。OpenAI、Uber 等案例说明了机制和真实使用场景，但其效率、成本和规模数字仍主要是主体自报，不能直接外推。

当前最稳妥的跨案例结论是：

> Agentic 软件交付系统正在把更多执行、验证、协调和维护工作交给 agent，同时增加持久任务状态、隔离执行、证据采集和策略门禁；结果仍取决于任务类型、代码库成熟度、模型和工具版本、控制平面、人类工作量以及测量质量。

## 证据规则

- **F：事实**，来源直接支持的日期、配置、机制或结果；
- **C：案例观察**，特定主体在特定环境中的做法；
- **X：跨案例模式**，多个可比案例重复出现；
- **R：推理**，由多个事实或案例推导；
- **H：假设**，待验证命题；
- **U：未知**，证据不足或缺失分母。

部署状态另标为 D0（概念）、D1（演示/原型）、D2（试点）、D3（持续生产实践）、D4（独立佐证的生产证据）。产品页面中的“production-ready”不自动等于 D3 或 D4。

## 时效规则

不同层以不同速度变化：

- 产品、模型、API、runtime：默认 90 天复查窗口；
- 工作流节点和编排方式：默认 6 个月；
- 组织操作模型、质量门禁和仓库制度：默认 12 个月。

这些是复查触发器，不是自动删除规则。旧材料可以继续作为历史、来源或机制证据，但不能在没有重新验证时代表当前产品能力。

## 案例覆盖补充

本轮补充了两类此前采样不足的材料：Stripe Minions 与 StrongDM Software/Dark Factory 的组织级实践，以及 Simon Willison、Armin Ronacher、Geoffrey Huntley 等个人/小团队工作流。它们显示 agent-first 工厂内部存在不同动作边界：有人审 PR、无人写代码，或连传统人工代码审查都取消，改用规格、场景、holdout 和外部行为结果作为门槛。它们扩大了案例覆盖，但并没有解决生产 merge/release、成本、缺陷逃逸和长期维护的证据缺口。

## 报告边界和未解决问题

本轮没有解决以下问题，也没有用推测填补：

- 长期架构一致性和维护成本；
- agent 澄清和任务分解的实际人工比例；
- 多 agent 重复副作用和跨仓库冲突；
- review 队列、人工主动时间和异常处理成本；
- 大规模自治 merge/release 的独立生产证据；
- 统一的成本—接受结果分母；
- 不同风险等级和代码库成熟度下的迁移条件；
- 当前流程家族的真实普及率。

这些是研究结论中的证据缺口，不是未来环境的设计建议。

## 分轮研究材料

- [Round 1：术语与领域地图](/notes/asd-r1-terminology-field-map)
- [Round 1：端到端流程家族](/notes/asd-r1-workflow-families)
- [Round 1：当前性与证据规则](/notes/asd-r1-evidence-rules)
- [Round 1 综合](/notes/asd-r1-synthesis)
- [Round 2：独立案例验证](/notes/asd-r2-case-validation)
- [Round 2：控制平面和边界](/notes/asd-r2-control-planes)
- [Round 2：生命周期节点地图](/notes/asd-r2-lifecycle-node-map)
- [Round 2 综合](/notes/asd-r2-synthesis)
- [Round 3：规格、上下文和隔离](/notes/asd-round-3-spec-context)
- [Round 3：验证、review 和发布](/notes/asd-round-3-verification-delivery)
- [Round 3：运维、安全、成本和治理](/notes/asd-round-3-ops-governance)
- [Round 3 综合](/notes/asd-round-3-synthesis)
- [Round 4：跨流程机制比较](/notes/asd-round-4-mechanism-comparison)
- [Round 4：结果和反证](/notes/asd-round-4-outcomes-counterevidence)
- [Round 4：实现面索引](/notes/asd-round-4-implementation-surfaces)
- [组织级 Software/Dark Factory 案例](/notes/asd-cases-factories)
- [个人与小团队工作流案例](/notes/asd-cases-individuals-small-teams)
- [独立审计与修订清单](/notes/asd-review)
- [修订后最终复核](/notes/asd-final-review)

## 研究状态

当前阶段的领域、流程、节点、实现面和证据边界已经完成一轮闭环。后续应作为持续更新任务维护，优先复查快速变化的产品/runtime、补充独立生产证据、追踪上述未知项，而不是把缺失证据写成设计结论。

## 把文字连成结构：当前可以确定的流程图

图中深蓝线表示跨多个案例反复出现的结构；金色虚线表示需要策略、人工或系统边界才能成立的转移；颜色差异表示不同流程的控制对象或动作边界。它们是研究归纳，不是某一家公司的唯一实现。

### 共同机制链 · 跨流程重复出现

<figure class="svg-figure"><svg viewBox="0 0 1120 250" role="img" aria-label="从目标到反馈的共同软件交付机制链"><rect x="0" y="0" width="1120" height="250" rx="8" fill="#fffdf9"></rect><defs><marker id="asd-f1-arrow-navy" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="#1f3d5d"></path></marker><marker id="asd-f1-arrow-gold" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="#be8a2c"></path></marker></defs><path d="M95 108 H1030" fill="none" stroke="#1f3d5d" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" marker-end="url(#asd-f1-arrow-navy)"></path><g><rect x="20" y="70" width="135" height="76" rx="7" fill="#e5edf4" stroke="#1f3d5d" stroke-width="1.2"></rect><text x="87" y="94" text-anchor="middle" font-family="IBM Plex Mono, ui-monospace, monospace" font-size="10" font-weight="600" fill="#1f3d5d">01</text><text x="87" y="116" text-anchor="middle" font-family="IBM Plex Sans, -apple-system, sans-serif" font-size="11" font-weight="600" fill="#202b35">目标 / 需求</text><text x="87" y="134" text-anchor="middle" font-family="IBM Plex Sans, -apple-system, sans-serif" font-size="10" fill="#68747c">issue · spec · alert</text></g><g><rect x="180" y="70" width="135" height="76" rx="7" fill="#f4e9c9" stroke="#be8a2c" stroke-width="1.2"></rect><text x="247" y="94" text-anchor="middle" font-family="IBM Plex Mono, ui-monospace, monospace" font-size="10" font-weight="600" fill="#1f3d5d">02</text><text x="247" y="116" text-anchor="middle" font-family="IBM Plex Sans, -apple-system, sans-serif" font-size="11" font-weight="600" fill="#202b35">分解 / handoff</text><text x="247" y="134" text-anchor="middle" font-family="IBM Plex Sans, -apple-system, sans-serif" font-size="10" fill="#68747c">state · authority · stop</text></g><g><rect x="340" y="70" width="135" height="76" rx="7" fill="#e5edf4" stroke="#1f3d5d" stroke-width="1.2"></rect><text x="407" y="94" text-anchor="middle" font-family="IBM Plex Mono, ui-monospace, monospace" font-size="10" font-weight="600" fill="#1f3d5d">03</text><text x="407" y="116" text-anchor="middle" font-family="IBM Plex Sans, -apple-system, sans-serif" font-size="11" font-weight="600" fill="#202b35">上下文 / 隔离</text><text x="407" y="134" text-anchor="middle" font-family="IBM Plex Sans, -apple-system, sans-serif" font-size="10" fill="#68747c">harness · devbox · VM</text></g><g><rect x="500" y="70" width="135" height="76" rx="7" fill="#e5efe6" stroke="#587b61" stroke-width="1.2"></rect><text x="567" y="94" text-anchor="middle" font-family="IBM Plex Mono, ui-monospace, monospace" font-size="10" font-weight="600" fill="#1f3d5d">04</text><text x="567" y="116" text-anchor="middle" font-family="IBM Plex Sans, -apple-system, sans-serif" font-size="11" font-weight="600" fill="#202b35">执行 / 工具</text><text x="567" y="134" text-anchor="middle" font-family="IBM Plex Sans, -apple-system, sans-serif" font-size="10" fill="#68747c">agent · shell · MCP</text></g><g><rect x="660" y="70" width="135" height="76" rx="7" fill="#e5efe6" stroke="#587b61" stroke-width="1.2"></rect><text x="727" y="94" text-anchor="middle" font-family="IBM Plex Mono, ui-monospace, monospace" font-size="10" font-weight="600" fill="#1f3d5d">05</text><text x="727" y="116" text-anchor="middle" font-family="IBM Plex Sans, -apple-system, sans-serif" font-size="11" font-weight="600" fill="#202b35">验证 / 证据</text><text x="727" y="134" text-anchor="middle" font-family="IBM Plex Sans, -apple-system, sans-serif" font-size="10" fill="#68747c">test · UI · CI · trace</text></g><g><rect x="820" y="70" width="135" height="76" rx="7" fill="#f4e9c9" stroke="#be8a2c" stroke-width="1.2"></rect><text x="887" y="94" text-anchor="middle" font-family="IBM Plex Mono, ui-monospace, monospace" font-size="10" font-weight="600" fill="#1f3d5d">06</text><text x="887" y="116" text-anchor="middle" font-family="IBM Plex Sans, -apple-system, sans-serif" font-size="11" font-weight="600" fill="#202b35">提案 / 授权</text><text x="887" y="134" text-anchor="middle" font-family="IBM Plex Sans, -apple-system, sans-serif" font-size="10" fill="#68747c">PR · review · policy</text></g><g><rect x="980" y="70" width="120" height="76" rx="7" fill="#f3e1de" stroke="#a84b40" stroke-width="1.2"></rect><text x="1040" y="94" text-anchor="middle" font-family="IBM Plex Mono, ui-monospace, monospace" font-size="10" font-weight="600" fill="#1f3d5d">07</text><text x="1040" y="116" text-anchor="middle" font-family="IBM Plex Sans, -apple-system, sans-serif" font-size="11" font-weight="600" fill="#202b35">反馈 / 维护</text><text x="1040" y="134" text-anchor="middle" font-family="IBM Plex Sans, -apple-system, sans-serif" font-size="10" fill="#68747c">ops · rules · docs</text></g><path d="M887 162 V208 H407 V162" fill="none" stroke="#be8a2c" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="5 5" marker-end="url(#asd-f1-arrow-gold)"></path><text x="647" y="230" text-anchor="middle" font-family="IBM Plex Sans, -apple-system, sans-serif" font-size="10" fill="#68747c">运行反馈可回到上下文和规则，而不是只停在一次 PR</text></svg></figure>

<div class="tags"><span class="pill" data-tone="blue">跨案例共同结构</span><span class="pill" data-tone="amber">策略 / 授权边界</span><span class="pill" data-tone="green">执行与验证</span><span class="pill" data-tone="red">反馈与长期维护</span></div>

### 六类流程如何接入

<figure class="svg-figure"><svg viewBox="0 0 540 330" role="img" aria-label="六类端到端流程家族接入共同机制链"><rect x="0" y="0" width="540" height="330" rx="8" fill="#fffdf9"></rect><defs><marker id="asd-f2-arrow-family" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="#1f3d5d"></path></marker></defs><rect x="205" y="18" width="130" height="35" rx="6" fill="#e5edf4" stroke="#1f3d5d" stroke-width="1.2"></rect><text x="270" y="40" text-anchor="middle" font-family="IBM Plex Sans, -apple-system, sans-serif" font-size="11" font-weight="600" fill="#202b35">共同交付链</text><path d="M270 54 V298" fill="none" stroke="#d8d0c4" stroke-width="1"></path><g><rect x="15" y="72" width="150" height="30" rx="5" fill="#f4e9c9" stroke="#be8a2c" stroke-width="1.2"></rect><text x="90" y="92" text-anchor="middle" font-family="IBM Plex Sans, -apple-system, sans-serif" font-size="11" font-weight="600" fill="#202b35">A 交互式 session</text><path d="M165 87 H205" fill="none" stroke="#1f3d5d" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" marker-end="url(#asd-f2-arrow-family)"></path></g><g><rect x="15" y="112" width="150" height="30" rx="5" fill="#f4e9c9" stroke="#be8a2c" stroke-width="1.2"></rect><text x="90" y="132" text-anchor="middle" font-family="IBM Plex Sans, -apple-system, sans-serif" font-size="11" font-weight="600" fill="#202b35">B 异步 issue → PR</text><path d="M165 127 H205" fill="none" stroke="#1f3d5d" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" marker-end="url(#asd-f2-arrow-family)"></path></g><g><rect x="15" y="152" width="150" height="30" rx="5" fill="#e5efe6" stroke="#587b61" stroke-width="1.2"></rect><text x="90" y="172" text-anchor="middle" font-family="IBM Plex Sans, -apple-system, sans-serif" font-size="11" font-weight="600" fill="#202b35">C ticket / graph</text><path d="M165 167 H205" fill="none" stroke="#1f3d5d" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" marker-end="url(#asd-f2-arrow-family)"></path></g><g><rect x="15" y="192" width="150" height="30" rx="5" fill="#f3e1de" stroke="#a84b40" stroke-width="1.2"></rect><text x="90" y="212" text-anchor="middle" font-family="IBM Plex Sans, -apple-system, sans-serif" font-size="11" font-weight="600" fill="#202b35">D software factory</text><path d="M165 207 H205" fill="none" stroke="#1f3d5d" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" marker-end="url(#asd-f2-arrow-family)"></path></g><g><rect x="15" y="232" width="150" height="30" rx="5" fill="#e5efe6" stroke="#587b61" stroke-width="1.2"></rect><text x="90" y="252" text-anchor="middle" font-family="IBM Plex Sans, -apple-system, sans-serif" font-size="11" font-weight="600" fill="#202b35">E event-driven</text><path d="M165 247 H205" fill="none" stroke="#1f3d5d" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" marker-end="url(#asd-f2-arrow-family)"></path></g><g><rect x="15" y="272" width="150" height="30" rx="5" fill="#e5efe6" stroke="#587b61" stroke-width="1.2"></rect><text x="90" y="292" text-anchor="middle" font-family="IBM Plex Sans, -apple-system, sans-serif" font-size="11" font-weight="600" fill="#202b35">F staged batch</text><path d="M165 287 H205" fill="none" stroke="#1f3d5d" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" marker-end="url(#asd-f2-arrow-family)"></path></g><text x="365" y="95" font-family="IBM Plex Sans, -apple-system, sans-serif" font-size="10" fill="#68747c">控制对象不同：</text><text x="365" y="115" font-family="IBM Plex Sans, -apple-system, sans-serif" font-size="11" font-weight="600" fill="#202b35">session · ticket · graph</text><text x="365" y="135" font-family="IBM Plex Sans, -apple-system, sans-serif" font-size="11" font-weight="600" fill="#202b35">event · changeset · repo</text><text x="365" y="178" font-family="IBM Plex Sans, -apple-system, sans-serif" font-size="10" fill="#68747c">动作边界不同：</text><text x="365" y="198" font-family="IBM Plex Sans, -apple-system, sans-serif" font-size="11" font-weight="600" fill="#202b35">建议 → 编辑 → PR</text><text x="365" y="218" font-family="IBM Plex Sans, -apple-system, sans-serif" font-size="11" font-weight="600" fill="#202b35">→ merge → release</text><text x="365" y="258" font-family="IBM Plex Sans, -apple-system, sans-serif" font-size="10" fill="#68747c">runtime / sandbox / identity</text><text x="365" y="278" font-family="IBM Plex Sans, -apple-system, sans-serif" font-size="10" fill="#68747c">是正交支撑层，不是 G 家族</text></svg></figure>

### 控制与授权：四个平面必须分开

<figure class="svg-figure"><svg viewBox="0 0 540 330" role="img" aria-label="触发面控制面执行面发布面关系图"><rect x="0" y="0" width="540" height="330" rx="8" fill="#fffdf9"></rect><defs><marker id="asd-f3-arrow-navy" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="#1f3d5d"></path></marker><marker id="asd-f3-arrow-gold" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="#be8a2c"></path></marker></defs><rect x="35" y="25" width="470" height="58" rx="7" fill="#e5edf4" stroke="#1f3d5d" stroke-width="1.2"></rect><text x="55" y="50" font-family="IBM Plex Mono, ui-monospace, monospace" font-size="10" font-weight="600" fill="#1f3d5d">TRIGGER PLANE</text><text x="55" y="70" font-family="IBM Plex Sans, -apple-system, sans-serif" font-size="11" font-weight="600" fill="#202b35">Slack · Issue · PR · webhook · alert</text><path d="M270 83 V104" fill="none" stroke="#1f3d5d" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" marker-end="url(#asd-f3-arrow-navy)"></path><rect x="35" y="108" width="470" height="58" rx="7" fill="#f4e9c9" stroke="#be8a2c" stroke-width="1.2"></rect><text x="55" y="133" font-family="IBM Plex Mono, ui-monospace, monospace" font-size="10" font-weight="600" fill="#1f3d5d">CONTROL PLANE</text><text x="55" y="153" font-family="IBM Plex Sans, -apple-system, sans-serif" font-size="11" font-weight="600" fill="#202b35">ticket · session · state · policy · approval</text><path d="M270 166 V187" fill="none" stroke="#1f3d5d" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" marker-end="url(#asd-f3-arrow-navy)"></path><rect x="35" y="191" width="470" height="58" rx="7" fill="#e5efe6" stroke="#587b61" stroke-width="1.2"></rect><text x="55" y="216" font-family="IBM Plex Mono, ui-monospace, monospace" font-size="10" font-weight="600" fill="#1f3d5d">EXECUTION PLANE</text><text x="55" y="236" font-family="IBM Plex Sans, -apple-system, sans-serif" font-size="11" font-weight="600" fill="#202b35">worktree · devbox · VM · sandbox · CI</text><path d="M270 249 V270" fill="none" stroke="#be8a2c" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="5 5" marker-end="url(#asd-f3-arrow-gold)"></path><rect x="35" y="274" width="470" height="40" rx="7" fill="#f3e1de" stroke="#a84b40" stroke-width="1.2"></rect><text x="55" y="299" font-family="IBM Plex Mono, ui-monospace, monospace" font-size="10" font-weight="600" fill="#1f3d5d">RELEASE PLANE</text><text x="220" y="299" font-family="IBM Plex Sans, -apple-system, sans-serif" font-size="11" font-weight="600" fill="#202b35">merge · deploy · rollback · incident command</text></svg></figure>

### 同一类“factory”并不等于同一条人工边界

<figure class="svg-figure"><svg viewBox="0 0 1120 235" role="img" aria-label="Stripe 与 StrongDM 人工边界对比"><rect x="0" y="0" width="1120" height="235" rx="8" fill="#fffdf9"></rect><defs><marker id="asd-f4-arrow-case" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="#1f3d5d"></path></marker><marker id="asd-f4-arrow-gold" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="#be8a2c"></path></marker></defs><text x="60" y="25" font-family="IBM Plex Mono, ui-monospace, monospace" font-size="10" font-weight="600" fill="#1f3d5d">STRIPE · CASE OBSERVATION</text><path d="M80 78 H1020" fill="none" stroke="#1f3d5d" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" marker-end="url(#asd-f4-arrow-case)"></path><g><rect x="40" y="50" width="150" height="56" rx="6" fill="#e5edf4" stroke="#1f3d5d" stroke-width="1.2"></rect><text x="115" y="74" text-anchor="middle" font-family="IBM Plex Sans, -apple-system, sans-serif" font-size="11" font-weight="600" fill="#202b35">Slack / issue</text><text x="115" y="92" text-anchor="middle" font-family="IBM Plex Sans, -apple-system, sans-serif" font-size="10" fill="#68747c">输入</text></g><g><rect x="220" y="50" width="150" height="56" rx="6" fill="#e5efe6" stroke="#587b61" stroke-width="1.2"></rect><text x="295" y="74" text-anchor="middle" font-family="IBM Plex Sans, -apple-system, sans-serif" font-size="11" font-weight="600" fill="#202b35">devbox + blueprint</text><text x="295" y="92" text-anchor="middle" font-family="IBM Plex Sans, -apple-system, sans-serif" font-size="10" fill="#68747c">agent + deterministic</text></g><g><rect x="400" y="50" width="150" height="56" rx="6" fill="#e5efe6" stroke="#587b61" stroke-width="1.2"></rect><text x="475" y="74" text-anchor="middle" font-family="IBM Plex Sans, -apple-system, sans-serif" font-size="11" font-weight="600" fill="#202b35">lint / CI repair</text><text x="475" y="92" text-anchor="middle" font-family="IBM Plex Sans, -apple-system, sans-serif" font-size="10" fill="#68747c">有限反馈</text></g><g><rect x="580" y="50" width="150" height="56" rx="6" fill="#f4e9c9" stroke="#be8a2c" stroke-width="1.2"></rect><text x="655" y="74" text-anchor="middle" font-family="IBM Plex Sans, -apple-system, sans-serif" font-size="11" font-weight="600" fill="#202b35">PR</text><text x="655" y="92" text-anchor="middle" font-family="IBM Plex Sans, -apple-system, sans-serif" font-size="10" fill="#68747c">代码由 agent 写</text></g><g><rect x="760" y="50" width="150" height="56" rx="6" fill="#f4e9c9" stroke="#be8a2c" stroke-width="1.2"></rect><text x="835" y="74" text-anchor="middle" font-family="IBM Plex Sans, -apple-system, sans-serif" font-size="11" font-weight="600" fill="#202b35">人审 / approve</text><text x="835" y="92" text-anchor="middle" font-family="IBM Plex Sans, -apple-system, sans-serif" font-size="10" fill="#68747c">公开边界</text></g><text x="60" y="145" font-family="IBM Plex Mono, ui-monospace, monospace" font-size="10" font-weight="600" fill="#1f3d5d">STRONGDM · COMPANY-CLAIMED DARK FACTORY</text><path d="M80 198 H1020" fill="none" stroke="#be8a2c" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="5 5" marker-end="url(#asd-f4-arrow-gold)"></path><g><rect x="40" y="170" width="150" height="56" rx="6" fill="#e5edf4" stroke="#1f3d5d" stroke-width="1.2"></rect><text x="115" y="194" text-anchor="middle" font-family="IBM Plex Sans, -apple-system, sans-serif" font-size="11" font-weight="600" fill="#202b35">seed / spec</text><text x="115" y="212" text-anchor="middle" font-family="IBM Plex Sans, -apple-system, sans-serif" font-size="10" fill="#68747c">意图与场景</text></g><g><rect x="220" y="170" width="150" height="56" rx="6" fill="#e5efe6" stroke="#587b61" stroke-width="1.2"></rect><text x="295" y="194" text-anchor="middle" font-family="IBM Plex Sans, -apple-system, sans-serif" font-size="11" font-weight="600" fill="#202b35">agent + DTU</text><text x="295" y="212" text-anchor="middle" font-family="IBM Plex Sans, -apple-system, sans-serif" font-size="10" fill="#68747c">scenario / holdout</text></g><g><rect x="400" y="170" width="150" height="56" rx="6" fill="#e5efe6" stroke="#587b61" stroke-width="1.2"></rect><text x="475" y="194" text-anchor="middle" font-family="IBM Plex Sans, -apple-system, sans-serif" font-size="11" font-weight="600" fill="#202b35">satisfaction</text><text x="475" y="212" text-anchor="middle" font-family="IBM Plex Sans, -apple-system, sans-serif" font-size="10" fill="#68747c">外部行为结果</text></g><g><rect x="580" y="170" width="150" height="56" rx="6" fill="#f3e1de" stroke="#a84b40" stroke-width="1.2"></rect><text x="655" y="194" text-anchor="middle" font-family="IBM Plex Sans, -apple-system, sans-serif" font-size="11" font-weight="600" fill="#202b35">code review</text><text x="655" y="212" text-anchor="middle" font-family="IBM Plex Sans, -apple-system, sans-serif" font-size="10" fill="#68747c">公司规则：无人审</text></g><g><rect x="760" y="170" width="150" height="56" rx="6" fill="#f4e9c9" stroke="#be8a2c" stroke-width="1.2"></rect><text x="835" y="194" text-anchor="middle" font-family="IBM Plex Sans, -apple-system, sans-serif" font-size="11" font-weight="600" fill="#202b35">merge / release ?</text><text x="835" y="212" text-anchor="middle" font-family="IBM Plex Sans, -apple-system, sans-serif" font-size="10" fill="#68747c">公开链路未知</text></g></svg></figure>

**读图**：StrongDM 的“无人 review”是公司公开规则和案例观察；它不自动证明发布权限也无人控制。Stripe 的 merged PR 与 keynote 的 “to production” 口径也必须分开。

## Round 4 synthesis — current evidence and generalization limits

The cross-case pass is complete for the current snapshot. Six end-to-end workflow families remain a useful working taxonomy, while runtime, isolation, verification, identity/policy, and observability remain orthogonal implementation surfaces.

The strongest recurring finding is a split between agent execution/evidence preparation and the authority boundary for durable risk. That boundary is not uniform: Stripe reports human PR review/approval, while StrongDM describes a dark-factory path that removes human code writing and review and instead relies on specifications, scenarios, holdouts, and external behavior outcomes. Merge/release controls are not disclosed enough to generalize either path.

The evidence supports capability and named-case claims more strongly than pooled outcome claims. No public case in the reviewed cutoff supplies a common denominator for attempted changes, accepted changes, releases, escapes, rollback, human active time, and total cost. METR's 2025 controlled result remains a dated task/context result; its 2026 follow-up explains selection and task-substitution effects that make simple current extrapolation invalid.

The report therefore closes this research pass with explicit unknowns rather than a universal efficacy or safety conclusion. Ongoing updates should prioritize personal/local workflows, independent production evidence, autonomous merge/release boundaries, longitudinal maintenance, and denominators for human time, failures, cost, and accepted outcomes.
