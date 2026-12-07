---
title: "Round 1 — Currentness, evidence strength, and comparison rules"
summary: "Round 1 研究笔记：定义本项目如何判断时效性、证据强度、生产与演示声明、指标分母和跨案例比较（截至 2026-10-05）。"
publishedAt: "2026-10-05T12:00:00-08:00"
category: "长文"
tags: ["agents","software-factory","research"]
parent: "agentic-software-delivery"
---

**Status**: research note for the landscape round; current as of 2026-10-05.\
**Purpose**: define how this project should judge freshness, evidence, production claims, metrics, and cross-case comparison. This note does not recommend a future environment.

## Scope of this note

The research topic changes at several different speeds. A model or hosted agent product can change in weeks; a workflow node such as PR review or CI repair can change over months; an organizational operating model and its quality controls usually need longer observation. A single global cutoff would therefore either discard useful structural evidence or present stale product behavior as current.

## Checked facts

### The current stack is changing on a months-scale

- OpenAI described the Codex agent loop on **2026-01-23**, framing the harness as the orchestration layer connecting a model, tools, and a user environment: [Unrolling the Codex agent loop](https://openai.com/index/unrolling-the-codex-agent-loop/).
- OpenAI published its agent-first/harness engineering experience on **2026-02-11**. It reports a five-month internal experiment, an initially empty repository, approximately 1,500 merged pull requests, and a small engineering team. The post explicitly says the system is still learning how architectural coherence evolves over years and how human judgment should be encoded: [Harness engineering](https://openai.com/index/harness-engineering/).
- OpenAI published Symphony on **2026-04-27**, describing a project-management board as a control plane that continuously assigns agents to open tasks while humans review results: [Symphony](https://openai.com/index/open-source-codex-orchestration-symphony/).
- OpenAI announced the Agents API public beta on **2026-09-10**. The post says the harness and infrastructure are continuously improved alongside model launches, supports long sessions and parallel subagents, and that the beta will iterate quickly: [Agents API](https://openai.com/index/introducing-the-agents-api/).

These four dated releases are one vendor’s trajectory, not an industry-wide rate estimate. They do, however, establish direct evidence that major vocabulary, orchestration surfaces, and runtime capabilities can change within roughly eight months.

### Production claims and demonstrated capability are different evidence

- The harness post reports a real internal beta with daily users and external alpha testers, but its throughput and “one-tenth the time” numbers are self-reported by the builder and are not an independent controlled comparison. It also states that long-term architectural coherence remains unknown (same source).
- The Agents API post includes customer quotations about evaluation scores, cost, latency, failed responses, and production workloads. These are vendor-published testimonials; the page does not provide a common protocol, denominators, control groups, or independently auditable logs for those claims. They can establish that a customer or vendor made the claim, not that the result generalizes.
- The 2025 DORA report (published **2025-09-23**) combines survey responses from nearly 5,000 technology professionals and more than 100 hours of qualitative data. It reports that AI adoption is associated with throughput and product-performance gains but also lower delivery stability, and argues that internal platforms, workflow clarity, and organizational conditions mediate results: [DORA Research 2025](https://dora.dev/research/2025/dora-report/) and [Google Cloud announcement](https://cloud.google.com/blog/products/ai-machine-learning/announcing-the-2025-dora-report). This is broad observational evidence, not a randomized estimate of a particular agent workflow.
- METR’s randomized study, covering **February–June 2025** tools and published in **July 2025**, assigned 16 experienced open-source developers to 246 tasks in mature repositories. It found that enabling the then-current AI tools made developers 19% slower on those tasks, despite developers expecting speedups: [paper PDF](https://metr.org/Early_2025_AI_Experienced_OS_Devs_Study-paper.pdf), [arXiv record](https://arxiv.org/abs/2507.09089). This is stronger causal evidence for that population, task mix, and tool vintage; it is not evidence that all later agentic workflows are slower.

### Negative and uncertainty evidence is required

The OpenAI harness post explicitly lists unresolved questions about long-term coherence and the best leverage point for human judgment. DORA reports an instability tradeoff in a large observational sample. METR reports a negative productivity effect in a controlled study. Together these sources show why success stories alone cannot define the field: outcome claims depend on task selection, repository maturity, system controls, model/tool version, and measurement design.

## Evidence taxonomy for this project

Use the following labels on every material record and on every consequential statement:

| Label | What it supports | What it cannot support by itself |
| - | - | - |
| **F — direct fact** | A date, release, stated workflow, observed configuration, code path, or quoted result directly supported by the source | A causal or general claim beyond the source |
| **C — case observation** | A named individual/team/organization used a mechanism in a stated context | That the mechanism works for other contexts |
| **X — cross-case pattern** | Similar mechanism or outcome appears in multiple independent cases with comparable definitions | Causality, universal best practice, or superiority without controls |
| **R — reasoned inference** | An interpretation that follows from several F/C/X records | A source-attributed fact unless separately supported |
| **H — hypothesis** | A testable proposition suggested by evidence | A conclusion or recommendation |
| **U — unknown / insufficient evidence** | A question not resolved by available evidence, including missing denominator, control, duration, or version | Filling the gap with a plausible narrative |

“Independent” means independent enough for the question being asked. Three vendor case studies repeating the same marketing claim are not three independent efficacy replications.

## Freshness and change-rate rules

The project should not use one fixed age cutoff for all content. Every record must capture at least:

- publication date;
- date(s) of the underlying observation or experiment;
- model, agent, orchestrator, and relevant tool versions if stated;
- last verification date;
- whether the source describes a point-in-time release, a continuing practice, or a retrospective;
- currentness status: **current**, **aging**, **historical**, or **unknown**.

Proposed operational windows, subject to revision when Round 1 discovers better evidence:

1. **Fast layer — products, models, APIs, runtimes, and pricing**: treat the last **90 days** as the default currentness window. Recheck older claims when a later release, deprecation, or version change is found. Public-beta or rapidly evolving products require version-pinned evidence even inside this window.
2. **Workflow layer — orchestration, review, CI repair, browser validation, and agent handoffs**: use **6 months** as the default currentness window; preserve older records as evolution evidence unless a newer implementation contradicts them.
3. **Operating-model layer — role boundaries, quality gates, repository practices, and organizational controls**: use **12 months** as the default currentness window, while requiring evidence that the practice was still in use at the last verification date.
4. **Historical layer — older than 12–18 months**: retain only for terminology, lineage, baseline, or a still-reproduced mechanism. Do not use it as evidence of current product capability without a current corroboration.

These are review triggers, not automatic deletion rules. A source older than its window may remain current if the implementation is versioned, maintained, and re-verified; a source inside its window may be stale if superseded.

## Production-vs-demo decision rules

For each case, record the highest supported deployment state:

- **D0 — concept/position**: opinion, forecast, or product vision;
- **D1 — demo/prototype**: a scripted or bounded demonstration, with no sustained user or operational evidence;
- **D2 — pilot/internal trial**: real users or tasks over a defined period, but narrow scope or no reliable baseline;
- **D3 — sustained production practice**: recurring use in a live service or delivery process, with operational ownership and at least one outcome/quality measure;
- **D4 — independently corroborated production evidence**: D3 plus an independent replication, audit, controlled comparison, or inspectable telemetry.

A company may report a D2/D3 case without making it D4. “Production-ready” in product documentation is a capability claim, not proof of production operation. A live internal beta is still a case observation; it does not establish general efficacy.

## Metrics and denominator rules

Record metrics in a way that preserves the unit, denominator, time period, and comparison:

- **Delivery**: lead time, cycle time, deployment frequency, change failure rate, rollback/revert rate, incident rate, and time to restore;
- **Outcome quality**: accepted change rate, escaped defects, test failures, post-release bugs, user-impacting incidents, and maintainability/architectural drift indicators;
- **Human load**: active human minutes, review queue age, review iterations, intervention rate, exception rate, and interruption burden;
- **Agent operation**: task success, first-pass success, retries, handoffs, context compactions, tool failures, and run duration;
- **Economics**: model/tool cost, compute/environment cost, reviewer cost, and cost per accepted outcome.

Never treat PR count, lines changed, token count, or agent utilization as quality or productivity on their own. For every claimed improvement, capture the baseline, population, task mix, exposure period, control/comparator, and whether the result is self-reported or independently measured. If these are missing, mark the result as F (claim made) but keep the efficacy conclusion at U or H.

## Comparison rules and bias controls

1. **Compare like with like before comparing labels.** Match task type, repository maturity, system risk, test/CI maturity, team size, model/tool vintage, autonomy level, and deployment surface.
2. **Separate mechanism from outcome.** “Uses a task-board orchestrator” is a mechanism; “reduced cycle time” is an outcome requiring its own evidence.
3. **Preserve failed and null cases.** Search for incidents, abandoned pilots, slowdowns, rollbacks, quality regressions, and maintenance costs. Do not discard a case because it did not produce a success story.
4. **Track exposure and selection.** A case selected for publication may be unusually successful, unusually novel, or unusually safe to disclose. Record who selected the case and who benefits from the claim.
5. **Do not pool incompatible metrics.** Self-reported developer sentiment, DORA survey correlations, controlled task time, and production incident rates answer different questions.
6. **Use time-sliced comparisons.** If a tool or model changed, compare within the same version era or explicitly label the comparison as cross-era.
7. **Require negative evidence searches.** For every positive case, search for counterevidence from independent evaluations, issue trackers, postmortems, user reports, or controlled studies.
8. **Keep unknowns visible.** A missing baseline or missing denominator is a result about evidence quality, not permission to infer a positive effect.

## Current inferences

- **R1**: For the fast layer, “current” should be treated as a rolling window of months rather than a calendar year. This follows from the dated Jan–Sep 2026 progression in one vendor’s agent loop, harness, orchestration, and managed-runtime surfaces, but the industry-wide rate remains unmeasured.
- **R2**: The report should distinguish “capability is available” from “a workflow reliably operates.” Product release notes establish the former; D2–D4 operational evidence is needed for the latter.
- **R3**: The most durable comparison unit is likely “mechanism + operating conditions + evidence,” not a vendor, model, or slogan. This is an inference from the mismatch between vendor case claims, DORA’s system-level correlations, and METR’s task-specific causal result.

## Retrieval coverage for absence claims

Any statement of the form “no independent D4 evidence was found” is scoped to this project’s reviewed public materials as of 2026-10-05: first-party engineering blogs and product documentation, public repositories, arXiv/research papers, public talks/transcripts, and firsthand practitioner blogs. Secondary reporting may identify leads but is not counted as independent production evidence. The statement does not mean that no such evidence exists privately or elsewhere.

## Unknowns to resolve in later rounds

- Whether the 90-day/6-month/12-month review triggers remain appropriate across non-OpenAI vendors and open-source runtimes.
- How often real production workflows change their autonomy boundary, quality gates, and orchestration logic after model upgrades.
- Which metrics are consistently available in public case reports, and how much reviewer time and maintenance cost are omitted.
- Whether long-running multi-agent workflows show durable quality and reliability gains after novelty and onboarding effects fade.
- How many negative or failed deployments are never published, and therefore how large survivorship bias is.

## Round-1 rule to carry forward

Every later workflow or node note must include: source date, observation date if different, version/context, evidence label, deployment state (D0–D4), metrics with denominators, counterevidence/unknowns, and a last-verified date. The report may say that a source claims an outcome; it must not silently promote that claim into a general fact.
