---
title: "Round 2 synthesis — workflow validation and control surfaces"
summary: "Round 2 小结：六类流程家族暂时保留，新增控制面对象与动作边界两条横切轴，并给出 Round 3 的入口。"
publishedAt: "2026-10-05T12:00:00-08:00"
category: "长文"
tags: ["agents","software-factory","research"]
parent: "agentic-software-delivery"
---

**Status**: complete for the second research pass; current as of 2026-10-05.

## Findings

- The six-family taxonomy is retained provisionally: B/C/E have stronger current case support, while A/D/F remain partial or under-sampled. The runtime is an enabling substrate, not a delivery family. No additional family has enough evidence to promote yet.
- Two cross-cutting axes are required in later analysis: the **control-plane object** (session, ticket, dependency graph, event, staged changeset) and the **action boundary** (suggestion, edit, PR, merge, release, production change).
- Verification and evidence flow is a cross-cutting layer across all workflow families, not merely a testing node.
- Repeated automation is strongest in execution, routine validation, PR preparation, event routing, and maintenance. Requirements/risk acceptance, merge and release authority, and incident command remain human or policy gates in disclosed cases.
- “Production” wording frequently overstates evidence. Prototypes and pilots must retain D1/D2 classifications; vendor or host-published case studies are mechanism evidence, not independent efficacy replication.
- Role-based parallel multi-agent work and continuous software evolution remain candidate patterns, not separate workflow families.

## Round 3 entry

Round 3 should deepen the highest-information local nodes without presuming a preferred design: specification and decomposition; context/harness and execution isolation; verification/evals; review/merge/release authority; event-driven operations and recovery; and cross-cutting security/cost/governance. Each node study must compare multiple workflow families and retain unknowns.
