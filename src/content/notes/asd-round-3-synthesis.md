---
title: "Round 3 synthesis — local mechanisms and boundaries"
summary: "Round 3 综合：跨节点发现（哪些环节被自动化、哪些仍由人或策略控制）与 Round 4 的入口问题。"
publishedAt: "2026-10-05T12:00:00-08:00"
category: "长文"
tags: ["agents","software-factory","research"]
parent: agentic-software-delivery
---
**Status**: complete for the first local-node pass; current as of 2026-10-05.

## Cross-node findings

- The most repeated automation is in execution, tests/evals, routine validation, CI repair, PR preparation, staged rollout, evidence capture, event routing, and maintenance.
- Requirements and acceptance boundaries, risk acceptance, merge/release authority, incident command, and production-facing side effects remain human or policy-controlled in disclosed cases.
- A handoff is more than a prompt: objective, authority, context, evidence requirements, state, and stopping conditions all matter.
- Harness/control plane, execution environment, and release authority are distinct layers. A sandbox or worktree isolates execution; it does not itself authorize merge or deployment.
- Green checks are not equivalent to correctness. Update-PR is not merge; merge is not release; recovery is not rollback.
- Verification and evidence capture are cross-cutting system properties. They must be studied with the workflow rather than treated as a final test step.
- Long-term coherence, clarification/decomposition rates, duplicate side effects, identity correlation, rule overfitting, approval burden, autonomous production release, and broad outcome denominators remain unresolved.

## Round 4 entry

Round 4 should compare mechanisms across workflow families and evidence levels, rather than add more isolated tool descriptions. It should answer which patterns recur, which depend on repository maturity or risk class, which claims have counterevidence, and where evidence is still too weak for a cross-case conclusion.
