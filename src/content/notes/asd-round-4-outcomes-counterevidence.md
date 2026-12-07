---
title: "Round 4 — Outcomes, counterevidence, and generalization limits"
summary: "Round 4：现有证据在生产率、质量、review 负担、成本、可靠性、安全、自主性和维护上能与不能证明什么。"
publishedAt: "2026-10-05T12:00:00-08:00"
category: "长文"
tags: ["agents","software-factory","research"]
parent: agentic-software-delivery
---
**Status**: first cross-case synthesis complete; research cut 2026-10-05.\
**Inputs**: [Round 1 synthesis](/notes/asd-r1-synthesis), [Round 2 synthesis](/notes/asd-r2-synthesis), and [Round 3 synthesis](/notes/asd-round-3-synthesis) plus their evidence notes.\
**Purpose**: compare what the available evidence does and does not establish about productivity, quality, review burden, cost, reliability, security, autonomy, and maintenance. This note records outcomes and evidence limits; it does not recommend a future environment.

## How to read the claims

The project evidence labels are retained: **F** direct fact, **C** named case observation, **X** repeated cross-case pattern, **R** reasoned inference, **H** testable hypothesis, and **U** unknown or insufficient evidence. Deployment state is **D0** concept, **D1** demo/prototype, **D2** pilot/internal trial, **D3** sustained production practice, and **D4** independently corroborated production evidence.

An outcome claim is only comparable when its unit, denominator, exposure period, task mix, version/context, and comparator are known. A count of merged PRs, generated lines, tokens, or agent runs is an operational-volume measure; it is not by itself a productivity, quality, or safety outcome.

## Evidence ledger

| Source and population | Reported result | Denominator/comparator | Evidence interpretation |
| - | - | - | - |
| METR randomized study, 16 experienced open-source developers, 246 tasks (tools used Feb–Jun 2025; published Jul 2025) | AI-enabled condition was 19% slower on the study tasks, despite developers expecting a speedup | Randomized task-level comparison; specific repositories, participants, and tool vintage | **F; independent controlled evidence for this study only, not a deployment state.** Strong causal counterevidence against universal speedup. It does not estimate 2026 factories or other populations. [paper](https://metr.org/Early_2025_AI_Experienced_OS_Devs_Study-paper.pdf) |
| METR 2026 follow-up design update and survey | Early-2026 estimates are affected by developers/tasks selecting out of AI-disallowed conditions; later self-reports show larger value uplift but are hard to calibrate | Selection effects, self-report and task substitution make magnitude uncertain | **F/C, current measurement caveat.** This supersedes any simple use of the 2025 slowdown as a current overall estimate. [update](https://metr.org/blog/2026-02-24-uplift-update/) [survey](https://metr.org/blog/2026-05-11-ai-usage-survey/) |
| DORA Research 2025, nearly 5,000 technology professionals plus 100+ hours qualitative data | AI adoption associated with throughput and product-performance gains but lower delivery stability; platform and organizational conditions mediate results | Observational survey; no random assignment to a particular agent workflow and no universal treatment effect | **F/C; independent observational survey evidence, not a deployment state.** Supports a system-level tradeoff signal, not causal proof for a workflow. [DORA](https://dora.dev/research/2025/dora-report/) |
| OpenAI harness engineering internal case | Roughly 1,500 merged PRs and \~1M generated lines over five months; “one-tenth the time” estimate | No task-level baseline, rejected/attempted PR denominator, defect denominator, review minutes, or independent control | **C, D2–D3 self-report.** Demonstrates scale and a mechanism; efficacy, quality, cost, and long-term coherence remain unproven. [case](https://openai.com/index/harness-engineering/) |
| Sourcegraph Agentic Batch Changes beta | Nearly 1,000 beta changesets merged; classic product customers merged hundreds of thousands | Beta attempts, closed/rejected changesets, repository count, escaped defects, reviewer time and cost not disclosed | **C, D2.** Evidence of use and staged mechanics, not a success rate or safety estimate. [case](https://sourcegraph.com/blog/introducing-agentic-batch-changes) |
| GitLab governance survey/article, >1,500 developers and technology leaders | 73% concerned about long-term maintainability; 86% agree unguided AI can compound technical debt | Survey population and wording reported; no link to a specific workflow or causal mechanism | **F/C, observational counterevidence.** Measures concern and perceived risk, not observed defect or maintenance rates. [article](https://about.gitlab.com/blog/govern-agentic-ai-mcps-code-assistants/) |

Within the reviewed public materials and the 2026-10-05 cutoff, no case supplies a complete denominator for **agent-authored changes attempted → accepted → released → escaped defect → rollback**, while also reporting human active minutes and cost. That absence is itself a cross-case evidence finding (**X/U**), not evidence that those rates are favorable.

## Outcome-by-outcome synthesis

### Productivity and throughput

**Supported**: Agent systems can increase execution volume or shorten parts of a task path in particular contexts. OpenAI reports high merged-PR volume in an agent-first repository; Sourcegraph reports beta changeset volume; GitHub, Jules, and similar products document asynchronous issue-to-PR and CI-repair mechanisms (**F/C, D1–D3**). Across cases, automation is most consistently placed in execution, routine validation, PR preparation, event routing, and maintenance (**X**, Rounds 2–3).

**Counterevidence**: METR’s randomized result is a measured slowdown for experienced developers on mature-repository tasks. DORA’s observational relationship combines higher throughput with lower delivery stability. These findings rule out the claim that adding an agent or increasing autonomy automatically improves delivery speed (**F** within scope; **R** against universalization).

**What cannot be generalized**: Public reports do not support a common percentage improvement. “One-tenth the time,” merged-PR counts, and changeset counts use incompatible units and omit exposure and rejection denominators. Current evidence supports the narrower statement that throughput effects are task-, repository-, tool-, and workflow-dependent (**X/R; U on pooled effect size**).

### Quality and correctness

**Supported**: Current workflows add executable tests, linters, code scanning, visual/E2E checks, baseline runs, canaries, trace graders, and repository rules. These mechanisms produce inspectable signals and can catch some classes of regression (**F/X**). Protected branches and deployment environments can require checks, approvals, and environment predicates (**F**).

**Counterevidence and limits**: A green check can be skipped, attached to the wrong commit, flaky, too weak, or generated by the same agent that authored the change. Self-review may share model, context, and blind spots. Public cases do not report review precision/recall, escaped defects, independent-oracle disagreement, or post-release defect rates (**F/R/U**). DORA’s stability tradeoff and GitLab’s maintainability concerns are system-level counter-signals; they do not identify which gate failed.

**Generalization boundary**: It is defensible to say that verification/evidence capture is a recurring mechanism and a cross-cutting property (**X**). It is not defensible to say that a specific test stack, agent reviewer, or “self-healing” loop guarantees correctness (**U/H**).

### Review burden and human time

**Supported**: Agents can prepare PRs, respond to review comments, repair CI, run checks, and route events. Human or policy gates remain visible around requirements and risk acceptance, protected-branch merge, release authority, and incident command (**F/X**, Rounds 2–3).

**Unknown**: No reviewed case reports active reviewer minutes, queue age, number of review iterations, intervention rate, exception rate, or whether automation shifted work upstream into specification, context curation, and policy maintenance. More PRs can increase review load even when coding time falls. Therefore “agent reduces human work” is currently **U/H**, not a cross-case fact.

### Cost and economics

**Supported**: Current platform guidance exposes token, model, tool, latency, environment, and trace-cost telemetry; products expose budgets, retries, and run state (**F**). Cost is therefore measurable as a mechanism.

**Unknown**: No public cross-case denominator combines model/tool spend, sandbox/CI cost, reviewer time, retries, rework, incidents, and accepted outcomes. Token cost alone cannot establish economic benefit: a cheap run that creates a manual incident can cost more than a costly run that prevents one (**R/U**). The report cannot infer cost per accepted change or cost per recovered incident from available evidence.

### Reliability, recovery, and long-running operation

**Supported**: Durable task/run state, snapshots, resumable execution, dedicated workspaces, retries, staged canaries, and event-driven diagnosis are documented or reported in current systems (**F/C, D1–D3**). The repeated pattern is to automate diagnosis, validation, routing, and bounded maintenance while retaining production-facing decisions behind policy or human gates (**X**).

**Counterevidence and limits**: Resumption/rehydration, retry, rollback, and service recovery are different operations. A resumed run can duplicate an external side effect; a deployment history does not prove a successful rollback. Public material gives no denominator for duplicate actions, stale checkpoints, failed recoveries, time to restore, or autonomous incident resolution (**R/U**).

**Generalization boundary**: The evidence supports capability and boundary claims, not an end-to-end reliability rate. “Long-running” describes runtime support; it does not prove durable business-state correctness or safe production mutation.

### Security and governance

**Supported**: Repeated current controls include separate agent identity, least privilege, allow-listed network access, non-default secret exposure, token revocation, attribution, protected branches, environment reviewers, and side-effect guardrails (**X/F**). Event, control, execution, and release planes are analytically distinct; a sandbox does not itself establish least privilege (**R**).

**Counterevidence and limits**: Public material rarely reports policy-bypass, secret-exfiltration, sandbox-escape, prompt-injection, over-broad credential, or approval-workaround rates. Logs, tickets, repository files, CI output, and MCP tools are untrusted inputs; documented filters and policies are capabilities, not measured prevention rates (**F/U**). Governance surveys show concern, not incident prevalence.

### Autonomy and release authority

**Supported**: The action boundary can be described as suggestion → edit → PR → merge → release → production change. Current disclosed cases repeatedly automate the left and middle portions and retain requirements/risk acceptance, protected-branch authority, release, rollback, and incident command as human or policy-controlled transitions (**X/R**).

**Unknown**: Within the reviewed public materials and the 2026-10-05 cutoff, we found no independent D4 evidence for broad autonomous production merge/release with artifact-bound checks, agent identity, health-window evidence, rollback records, and incident denominators. Auto-merge capability in a platform is not evidence that agents commonly use it safely; a prompt-level pause is not equivalent to a server-enforced gate (**F/R/U**).

### Maintenance and long-term coherence

**Supported**: OpenAI’s harness case describes repository rules, structural tests, CI, and feedback becoming part of the development environment; Uber describes code review, CI repair, visual validation, alerts, bugs, and maintenance agents (**C, D2–D3**). Multi-repository systems such as Agentic Batch Changes expose research, canary, staged rollout, conflict/CI iteration, and changeset tracking (**F/C, D2**).

**Counterevidence and limits**: OpenAI explicitly leaves long-term architectural coherence unresolved. GitLab’s survey records maintainability concern. Public cases do not report architectural drift, dependency health, test brittleness, documentation debt, partial-rollout repair debt, or maintenance cost over a sufficiently long exposure period (**C/U**). Current evidence cannot establish that more generated changes preserve coherence over years.

## What recurs versus what depends on context

### Recurrent patterns (cross-case, not superiority claims)

1. A durable control object—session, ticket, dependency graph, event, staged changeset, or external run state—organizes work and handoff (**X**).
2. Verification and evidence capture sit across the workflow rather than only at a final test node (**X**).
3. Isolation appears repeatedly, but its guarantees differ across worktree, VM, container, sandbox, network, secret, and identity boundaries (**X/R**).
4. Automation is strongest in execution, routine validation, PR preparation, event routing, staged rollout mechanics, and maintenance (**X**).
5. Human/policy boundaries cluster around requirements and acceptance, risk, merge/release authority, irreversible production actions, rollback, and incident command (**X**).
6. Public evidence is dominated by vendor/host case reports and capability documentation; independent outcome replication is sparse (**X/U**).

### Context-dependent patterns

- Interactive versus asynchronous work changes clarification cost, context freshness, and review timing.
- New, well-tested repositories differ materially from mature or heterogeneous repositories; METR’s result is an explicit reminder that repository/task mix matters.
- A staged multi-repository canary limits blast radius but does not establish semantic correctness across all repositories.
- Rich repository rules and structural tests may improve observability in an agent-first codebase, but the long-term maintenance cost and transferability are unknown.
- Event-driven operations can shorten diagnosis paths while adding alert noise, stale-context, prompt-injection, retry-loop, and authorization risks.
- Autonomous boundaries are risk-class dependent; the same mechanism can be acceptable for a draft PR and unacceptable for an irreversible production mutation.

## Claims that must not be generalized from the current evidence

The following statements are **not established**:

- “Agents make software developers faster” without task/population/version qualifiers.
- “More agents or more parallelism improves quality.”
- “Agent review is independent of the coding agent or catches human-missed defects.”
- “Passing CI means the product behavior is correct.”
- “A sandbox means least privilege or safe credentials.”
- “A PR update, merge, deployment, retry, recovery, and rollback are the same success event.”
- “Autonomous merge/release is common, safe, or independently validated.”
- “Generated code preserves architectural coherence or lowers technical debt over long horizons.”
- “A vendor case-study metric transfers to another repository, risk class, organization, or model era.”
- “Token spend, lines changed, utilization, or merged-PR count is cost-effective productivity.”

## Evidence gaps that define the next collection target

The next evidence pass should seek records with exact identifiers and denominators, rather than more capability descriptions:

1. Attempts → accepted → merged → released → escaped-defect → rollback counts for agent-authored changes.
2. Human active minutes, review iterations, queue age, intervention and escalation rates.
3. Independent review defect labels, false-positive/false-negative rates, and disagreement with authoring agents.
4. Exact commit/artifact/configuration binding across CI, deployment, health windows, and rollback/postmortem records.
5. Longitudinal architectural, dependency, test, documentation, and maintenance indicators.
6. Model/tool/rule version changes and how they alter outcome rates across the 90-day and 6-month windows.
7. Security and governance incidents: prompt injection, credential scope, policy bypass, duplicate side effects, and audit-correlation failures.
8. Cost per accepted outcome, including model, environment, CI, reviewer, rework, and incident costs.

These are evidence targets, not design requirements for our future environment.

## Bottom line for the research record

The current evidence supports a **mechanism-and-boundary** conclusion: agentic software delivery systems can execute and coordinate more of the software lifecycle, and current implementations repeatedly add durable control objects, isolated execution, verification signals, and policy gates. It does **not** support a general efficacy or safety conclusion. Productivity, quality, cost, reliability, security, autonomy, and maintenance outcomes remain conditional on task mix, repository maturity, model/tool era, control-plane design, human workload, and measurement quality. The strongest negative or cautionary evidence (METR slowdown, DORA stability tradeoff, maintainability concerns, and unresolved long-term coherence) must remain alongside vendor success cases.

## Source register

The detailed primary-source register is retained in the Round 1–3 notes. Key outcome sources used here:

- METR, *Measuring the Impact of Early-2025 AI on Experienced Open-Source Developer Productivity* (2025-07) — <https://metr.org/Early_2025_AI_Experienced_OS_Devs_Study-paper.pdf>
- DORA, *DORA Research 2025* — <https://dora.dev/research/2025/dora-report/>
- OpenAI, *Harness engineering* (2026-02-11) — <https://openai.com/index/harness-engineering/>
- Sourcegraph, *Introducing Agentic Batch Changes* (2026-09-14) — <https://sourcegraph.com/blog/introducing-agentic-batch-changes>
- GitLab, *How to govern agentic AI, MCPs, and AI code assistants* (2026-07-31) — <https://about.gitlab.com/blog/govern-agentic-ai-mcps-code-assistants/>
- GitHub Docs, *Status checks*, *Protected branches*, and *Deployments and environments* — <https://docs.github.com/en/pull-requests/reference/status-checks> ; <https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches> ; <https://docs.github.com/en/actions/reference/workflows-and-actions/deployments-and-environments>
