---
title: "Round 4 — Cross-family mechanism comparison"
summary: "Round 4：跨六个流程家族加 runtime 基底比较反复出现的机制、上下文依赖与真实分歧，并保留证据边界。"
publishedAt: "2026-10-05T12:00:00-08:00"
category: "长文"
tags: ["agents","software-factory","research"]
parent: agentic-software-delivery
---
**Cutoff**: 2026-10-05\
**Inputs**: Round 1 workflow families and field map; Round 3 specification/context/isolation, verification/review/release, and operations/security/cost/governance notes.\
**Purpose**: compare mechanisms recurring across the six workflow families plus an enabling runtime substrate, identify context dependencies and genuine divergences, and preserve evidence boundaries. This is an observed-practice synthesis; it does not recommend a target environment.

## Reading convention

- **F — fact/capability**: directly documented or inspectable.
- **C — case observation**: a named organization or implementation reports using it.
- **X — cross-case pattern**: repeated in multiple cases.
- **R — reasoned inference**: derived from facts/patterns, not directly claimed.
- **H — hypothesis**: plausible but untested.
- **U — unknown**: insufficient evidence.
- **D0–D4**: concept, demo/prototype, pilot/internal trial, sustained production practice, independently corroborated production evidence.

Families: **A** interactive task-to-change; **B** asynchronous issue-to-PR; **C** ticket/control-plane orchestrator; **D** agent-first repository/software factory; **E** event-driven lifecycle factory; **F** staged codebase-wide change/migration; **G** managed long-running agent runtime. See [Round 1 families](/notes/asd-r1-workflow-families).

## Executive finding

The repeated mechanism is not simply “more agents.” It is a chain:

```
objective/specification → durable control object → scoped context and authority
→ isolated execution → typed validation/evidence → policy or human transition
→ durable feedback/recovery state
```

**X/R (D1–D3; no D4 outcome denominator)**: the chain appears with different control objects: conversation/session (A), issue or PR run (B), ticket/workspace (C), repository rules and feedback (D), event/run (E), staged changeset/canary (F), or external run/snapshot (G). The object determines what survives a session, what can be audited, and where approval attaches.

Current public evidence supports automation of execution, routine validation, PR preparation/maintenance, CI repair, staged rollout mechanics, event routing and evidence capture (**X, D1–D3**). It does not support a cross-family claim that agents independently accept risk, merge protected code, release production, or roll back successfully (**U; no D4 evidence located**).

## Mechanism comparison

### 1. Specification and handoff

**Recurring (F/C/X).** A thin objective can be an issue, TODO, PR comment, alert or user prompt. Jules starts from a TODO/issue and returns a PR; GitHub Copilot can be invoked from a PR comment; Uber reports PR, CI, bug, alert and maintenance triggers. (D2–D3; [Jules](https://developers.googleblog.com/en/meet-jules-tools-a-command-line-companion-to-googles-async-coding-agent/), [Copilot](https://github.blog/changelog/2026-03-24-ask-copilot-to-make-changes-to-any-pull-request/), [Uber](https://www.uber.com/gb/en/blog/efficient-software-factory/).)

Richer workflows add a plan, dependency-aware task tree, canary or staged changeset. Symphony describes codebase research and dependency-aware trees; Sourcegraph requires a plan and one-repository preview before fan-out; AWS AI-DLC describes elaboration and human validation at important decisions. (F/C, D2–D3; [Symphony](https://openai.com/index/open-source-codex-orchestration-symphony/), [Batch Changes](https://sourcegraph.com/docs/agentic-batch-changes), [AI-DLC](https://aws.amazon.com/blogs/devops/ai-driven-development-life-cycle/).)

A handoff has at least objective/scope, authority, context, evidence contract and state transition (R from CAID, Agyn, Phoenix, Skill-as-API, Symphony and Sourcegraph notes). No source establishes one standard or a production benefit for structured handoffs (U).

**Genuine divergence.** A can keep scope conversational because the developer is present. C/F externalize it into a ticket graph or canary because work persists or fans out. E derives it from an operational event and runbook, not a product requirement. D treats repository rules, architecture invariants and user feedback as normative specification. G leaves plan/approval semantics to the host application.

**Context dependence (R/H/U).** Thin issues are plausible for bounded low-risk work with strong tests and an available reviewer. Cross-repository fan-out and production remediation require additional ownership and approval evidence in disclosed cases. There is no evidence for a universal “more specification is better” curve.

### 2. Context and harness

OpenAI’s harness case combines repository guidance, mechanical architecture checks, custom linters, CI and feedback into docs/tooling (C, D3 self-report). Runtime material separates harness responsibilities (model calls, routing, approvals, handoffs, tracing, recovery) from sandbox compute (F, D1–D2; [Harness](https://openai.com/index/harness-engineering/), [Sandbox Agents](https://developers.openai.com/api/docs/guides/agents/sandboxes), [Agents SDK](https://openai.com/index/the-next-evolution-of-the-agents-sdk/)).

**X/R**: context includes repository, normative policy, operational state, tools, identity/secrets and temporal freshness. “The agent saw the repository” does not prove it saw authoritative requirements, current deployment state or the correct identity.

A uses human memory and interactive inspection; B uses task text plus a remote snapshot; C uses ticket state and connected sources; D makes repository rules and feedback first-class; E ingests untrusted telemetry; F discovers across heterogeneous repositories; G persists whatever the application supplies. Public cases rarely measure retrieval omissions, stale-rule frequency, context size or maintenance minutes (U).

### 3. Isolation

Worktrees, temporary VMs, cloud workspaces, containers and managed sandboxes recur: CAID worktrees; Jules VMs; Copilot cloud environment; Symphony workspaces; OpenAI snapshots/rehydration; Sourcegraph per-repository/stage workspaces (F/C, D1–D3; Round 3 isolation note).

Isolation can cover process/filesystem, branch/repository, network/package access, secret/cloud identity and durable state. “Sandbox” alone proves none of the latter four (R). Effective authority follows mounted secrets, egress, GitHub App/token scopes and MCP/hosted tools.

A often uses a local process/worktree; B a disposable remote environment; C a durable ticket workspace; D combines harness rules with repository checks; E needs telemetry access without broad production authority; F needs per-repository/stage blast-radius limits; G makes sandbox lifecycle and snapshots runtime primitives but grants no merge authority. Comparative escape or failure rates are U.

### 4. Orchestration and control plane

**X**: each family has a control object:

| Family | Control object | Main failure boundary |
| - | - | - |
| A | human session/conversation | human attention, ephemeral assumptions |
| B | task run and PR | bad scope or review overload |
| C | ticket, workspace and task graph | stale queue/dependency state |
| D | repository rules and feedback artifacts | rule overfit, architecture drift |
| E | event and managed run | duplicate events, retry/alert loops, authority confusion |
| F | plan, canary and changeset stages | canary misrepresentation, partial rollout debt |
| G | durable session/checkpoint/snapshot | duplicate side effects, missing application authority |

**R**: ticket state represents intended work; an event represents observed system state; a PR/changeset is a proposal; runtime durability preserves execution/task state but cannot decide what should be merged or deployed. “One agent per ticket” and “one agent per event” are structurally different.

### 5. Verification and evidence

Current cases automate tests/linters, status checks, code scanning, browser/UI and E2E validation, CI repair, trace grading, canaries, conflict monitoring and operational correlation (F/C, D1–D3; [GitHub checks](https://docs.github.com/en/pull-requests/reference/status-checks), [Trace grading](https://developers.openai.com/api/docs/guides/trace-grading), [Batch Changes](https://sourcegraph.com/docs/agentic-batch-changes), [Uber](https://www.uber.com/gb/en/blog/efficient-software-factory/)).

**X/R**: a green check is one signal, not a correctness oracle. Update-PR is not merge; merge is not release; rehydration is not rollback; deployment history is not recovery. GitHub documents skipped checks reporting success and approvals becoming stale after new pushes. Stronger claims require evidence bound to exact commit, artifact/configuration, environment and health window; public cases rarely disclose full binding (U).

A/B mainly use repository checks and human review; C adds task/restart evidence; D turns rules and feedback into repository gates; E adds telemetry and incident correlation; F uses canary and conflict evidence; G exposes traces/tool calls/checkpoints and leaves outcome semantics to the application. Self-review and generated tests may share model/context blind spots (H/U). METR’s early-2025 randomized study found a 19% slowdown for its tested population, and DORA 2025 reports stability concerns alongside AI adoption; neither is a direct test of 2026 factories.

### 6. Review, merge and release

Agents prepare diffs/PRs, respond to comments, repair CI and monitor staged changes. GitHub branch protection/environments can require reviews, status checks, code-owner approval, deployment reviewers and wait timers. Sourcegraph explicitly leaves merge on the code host; Round 3 cases retain risk acceptance and production release as human/policy transitions (F/C/X, D1–D3; [Protected branches](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches), [Environments](https://docs.github.com/en/actions/reference/workflows-and-actions/deployments-and-environments), [Sourcegraph](https://sourcegraph.com/docs/agentic-batch-changes)).

A/B stop at a reviewable proposal. C can advance tickets and yield multiple PRs but merge remains external in disclosed material. D reports many merged PRs without exact merge authority or independent quality denominator. E connects review/repair to operations but does not establish production mutation. F makes staged publication explicit while merge remains repository policy. G has no inherent merge/release authority.

“Agent can update a PR” is a capability fact. “Agent can autonomously merge protected code” requires identity, current checks, approvals, branch rules and audit. “Agent can autonomously deploy and roll back” additionally requires artifact-bound deployment, a health predicate and rollback records. No independent D4 evidence was located in the reviewed public materials for safe autonomous end-to-end release (F/U).

### 7. Operations, recovery and feedback

E starts from alerts, tickets, webhooks and deployment signals. Uber reports managed agents for review, self-healing CI, visual E2E, on-call triage and maintenance. AWS DevOps Agent integrates telemetry and ticketing for investigation/recovery recommendations. D feeds bugs/review findings into docs/tooling. F monitors conflicts/CI during rollout. G provides checkpoint/rehydration (F/C, D2–D3; [AWS DevOps Agent](https://docs.aws.amazon.com/devops-agent/latest/userguide/working-with-devops-agent-production-operations-index.html), [Uber](https://www.uber.com/gb/en/blog/efficient-software-factory/), [Agents SDK](https://openai.com/index/the-next-evolution-of-the-agents-sdk/)).

Rollback changes release artifact/configuration; recovery restores service/data; resumption rehydrates an interrupted agent run. Public material often uses “recovery” without enough detail to classify it; no denominator exists for rollback success or restore time (R/U).

A/B have post-merge feedback but no event-triggered loop in the documented shape. C loops ticket status and agent health. D turns feedback into executable repository constraints. E is intrinsically event-driven and must handle noisy/adversarial telemetry. F treats rollout/conflict signals as feedback. G supplies execution recovery, not business recovery.

### 8. Identity, security, cost and governance

Current controls converge on separate agent identity, least privilege, network restrictions, non-default secret access, attribution, tracing, budgets and gates before irreversible changes (F/X, D1–D3; [GitHub security](https://github.blog/ai-and-ml/github-copilot/how-githubs-agentic-security-principles-make-our-ai-agents-as-secure-as-possible/), [OpenAI safe Codex](https://openai.com/index/running-codex-safely/), [Google governance](https://docs.cloud.google.com/gemini-enterprise-agent-platform/govern), [AWS guidance](https://docs.aws.amazon.com/prescriptive-guidance/latest/govern-architect-agentic-ai/cross-cutting-concerns.html)).

A often inherits a developer boundary; B/C use delegated repository/workspace credentials; D centralizes rules; E separates event-reader from production-action authority; F scopes multi-repo credentials; G delegates identity/approval to its host application. Safety equivalence is unproven (U).

Token/request spend is incomparable without accepted-outcome, retry, human-review and incident denominators (R/U). Uber usage counts and OpenAI merged-PR/lines figures are scale observations, not cost-per-accepted-change.

## Cross-family mechanism matrix

Legend: ✓ explicitly documented/observed; \~ partial/family-dependent; — not inherent; ? insufficient evidence. Cells are not prevalence estimates.

| Mechanism | A | B | C | D | E | F | G substrate |
| - | -: | -: | -: | -: | -: | -: | -: |
| Objective/specification object | \~ | ✓ | ✓ | ✓ | ✓ | ✓ | \~ |
| Durable control state | \~ | \~ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Structured decomposition | \~ | \~ | ✓ | \~ | \~ | ✓ | \~ |
| Explicit context/policy package | \~ | \~ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Isolated execution | \~ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Typed/evidence-producing validation | \~ | ✓ | ✓ | ✓ | ✓ | ✓ | \~ |
| Agent PR maintenance | \~ | ✓ | ✓ | ✓ | ✓ | ✓ | — |
| Autonomous merge/release inherent | — | — | — | ? | ? | — | — |
| Event/operations feedback | \~ | \~ | \~ | ✓ | ✓ | \~ | \~ |
| Recovery/rehydration | \~ | \~ | ✓ | ? | \~ | \~ | ✓ |
| Identity/least privilege documented | \~ | ✓ | \~ | ✓ | ✓ | \~ | ✓ |

The six delivery families share a mechanism stack; G is an enabling substrate rather than a delivery family. No family carries all controls automatically. “—” and “?” denote current evidence boundaries, not impossibility.

## Context dependencies

| Variable | Effect on mechanisms | Evidence/status |
| - | - | - |
| Repository maturity | strong rules/tests make thin tasks and gates legible; legacy hidden coupling increases plan/canary/review need | OpenAI harness C/D3; Sourcegraph F/D2; transfer U |
| Change blast radius | A/B can bound one change; F stages repos; E needs incident authority and kill/rollback controls | Sourcegraph/GitHub F; rates U |
| Task decomposability | C/F benefit from graphs/stages; ambiguous work remains human-intensive | Symphony C/D3; CAID D1; correction rates U |
| Validation strength | deterministic tests/UI/E2E/telemetry improve inspectability; weak/flaky tests weaken green evidence | GitHub F; Uber C; METR/DORA counterevidence |
| Human availability | A uses synchronous clarification; B/C/E/F shift work async and persist questions | Round 1/3; comparison rates U |
| Runtime/identity risk | VM/worktree/sandbox vary in egress, secrets and identity | GitHub/OpenAI F; comparative risk U |
| Organization maturity | branch protection, ownership, incident command and trace retention determine whether outputs can advance | GitHub F; OpenAI/Uber C |
| Model/tool volatility | tool/model/rule changes can alter reliability and cost; currentness is version-specific | Uber C; OpenAI runtime F; longitudinal evidence U |

These are reasoned context dependencies, not universal performance laws.

## Genuine divergences versus packaging

Structural differences are: control-plane object; trigger semantics; fan-out/blast radius; feedback direction; and location of authority (X/R). Session, ticket, event, staged changeset and durable runtime state have different ownership and recovery semantics.

Likely packaging differences until stronger evidence exists: Slack versus Linear versus GitHub as surface; worktree versus VM when all five isolation dimensions are equivalent; “multi-agent,” “skills” and “specialized agents” when handoff/authority are the same; and “software factory,” “AI-DLC” and “dark factory” labels without an explicit autonomy boundary (R/U). The Round 1 field map found no stable industry threshold for the labels.

## Individual and small-team evidence

The personal cases add evidence to family A and to the specification-driven repeated-loop pattern without establishing organizational prevalence. Simon Willison’s current guide combines first-run tests, red/green TDD, real API/browser checks, screenshots and Showboat evidence before human landing. Armin Ronacher’s 2025 historical baseline emphasizes long tasks, Docker isolation, simple observable interfaces and manual integration; Geoffrey Huntley’s Ralph loop emphasizes specs, fix plans, fresh stateless iterations and human tuning/stop decisions. These are mechanism observations, not D3/D4 outcome evidence, and their tool/model details have different freshness risks.

## Evidence gaps and carry-forward questions

1. In production, how often do agent PRs merge automatically versus return to humans?
2. Which handoff fields predict accepted outcomes, and what clarification/decomposition correction rates occur by repository type?
3. How often do self-review and generated tests share blind spots?
4. What are rates of duplicate side effects, event storms, stale plans and identity misattribution?
5. Can checks, artifact digests, deployment records and health windows be correlated for an agent-authored change?
6. What are human active minutes, queue age, cost per accepted change and rollback/time-to-restore by family?
7. How do model/tool/rule changes alter mechanisms over 90 days or six months?
8. Which patterns transfer from greenfield to legacy, multi-repo or regulated systems?
9. How often do canaries represent the long tail of repository ownership/dependencies/runtime configurations?
10. What evidence distinguishes a production action from an agent proposal awaiting a gate?

## Boundary for the next round

**X/R**: the families are compositions of a common mechanism stack under different control objects and authority boundaries. The strongest commonality is the split between agent execution/evidence preparation and human or policy-controlled acceptance of durable risk. The strongest divergence is where progress state lives and what event grants authority to act. The evidence is sufficient for a targeted validation pass, but not for prevalence, universal safety or superior outcomes. The unresolved transitions and denominators above are research gaps, not design recommendations.

## Sources

Primary internal notes:

- [Round 1 terminology and field map](/notes/asd-r1-terminology-field-map)
- [Round 1 workflow families](/notes/asd-r1-workflow-families)
- [Round 3 specification/context/isolation](/notes/asd-round-3-spec-context)
- [Round 3 verification/review/release](/notes/asd-round-3-verification-delivery)
- [Round 3 operations/security/cost/governance](/notes/asd-round-3-ops-governance)
- [Round 3 synthesis](/notes/asd-round-3-synthesis)

External sources are linked inline above. The Round 1 and Round 3 source registers record publication/access dates and the underlying first-party URLs.
