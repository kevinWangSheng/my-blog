---
title: "Round 1 — End-to-end workflow families"
summary: "Round 1 研究：从工作接入到实现、验证、集成发布、运维和反馈，归纳当前 agentic software delivery 的六类端到端流程家族与一个运行时基底（截至 2026-10-05）。"
publishedAt: "2026-10-05T12:00:00-08:00"
category: "长文"
tags: ["agents","software-factory","research"]
parent: "agentic-software-delivery"
---

**Research slice**: current (2026-10-05) end-to-end shapes for agentic software delivery, from work intake through implementation, validation, integration/release, operations and feedback. This file describes observed practices; it does not recommend a target environment.

**Evidence convention**

- **E3 (first-party production/practice report)**: the owning organization describes a workflow used on real software and gives operational detail. Metrics remain self-reported unless independently verified.
- **E2 (first-party product/documentation)**: a vendor documents a current capability and intended workflow; this proves the mechanism exists, not broad production outcomes.
- **E1 (first-party experiment/prototype)**: a time-bounded experiment or early product path with limited generalization.

## A common reference lifecycle

Across the cases below, the recurring objects are a work item (issue/ticket/request), an execution workspace, a change proposal (usually a PR/MR/changeset), validation signals, a human or policy decision, and post-merge/runtime feedback. The same stages are connected differently by each family:

```
work signal → scope/plan → isolated execution → code + tests → checks/review
           → change proposal → merge/release → runtime/user signal → new work
```

This is a comparison scaffold, not a claim that every system implements every stage.

## Family A — Interactive task-to-change loop (human steers one or a few agents)

```
human issue/goal
  → interactive agent session (inspect repo, plan, edit, run tests)
  → human steering / clarification
  → diff or PR
  → existing CI + human review
  → merge/release by normal team process
```

**Boundary.** The human selects work, supplies context, and supervises sessions; the agent performs repository exploration, edits and local validation. The loop is session-centered rather than queue-centered.

**Evidence.** OpenAI’s January 2026 description of the Codex agent loop says the harness orchestrates user, model and tools; it scans files, edits, runs tests and repeats tool calls. OpenAI’s later Symphony report describes the ceiling of this model: engineers typically managed only three to five sessions before context switching became painful. ([Unrolling the Codex agent loop](https://openai.com/index/unrolling-the-codex-agent-loop/), Jan. 23, 2026; [Symphony](https://openai.com/index/open-source-codex-orchestration-symphony/), Apr. 27, 2026.)

**Evidence level**: E3 for the underlying Codex engineering practice; E2/E1 for the generic product description. The source supports the workflow shape and human-attention bottleneck, not a universal throughput claim.

**What this family covers well**: bounded feature/bug tasks, pair-like development, fast feedback when a developer is present.

**Observed limits/open questions**: how much context a human must supply; whether session-local validation catches cross-repository effects; review load as session count grows; how work resumes after a stalled session.

## Family B — Asynchronous issue-to-PR delegation (human starts; agent returns a change)

```
issue / TODO / CLI command
  → remote agent task
  → temporary VM or cloud workspace
  → agent plans, edits, tests
  → PR returned to repository
  → human reviews and normal CI/merge process
```

**Boundary.** The agent runs asynchronously in an isolated environment. The human chooses or submits the task and reviews the returned PR; the documented flow stops short of autonomous merge/release.

**Evidence — Google Jules.** Google describes Jules as an asynchronous coding agent integrated with existing repositories. It starts a task in a temporary VM, performs work, and sends back a pull request; nothing runs until the user asks it to. The CLI can create sessions from TODO lines or GitHub issues and can run multiple remote sessions. ([Meet Jules Tools](https://developers.googleblog.com/en/meet-jules-tools-a-command-line-companion-for-googles-async-coding-agent/), Oct. 2, 2025.)

**Evidence level**: E2 (first-party product documentation; current mechanism described, but no independent production outcome).

**Evidence — GitHub Copilot coding agent.** GitHub documents a cloud development environment where Copilot can change a PR, run the repository’s tests and linter, and push updates. A PR comment can request fixing failing GitHub Actions, addressing a review comment, or adding a test. The documented integration leaves repository merge policy in place. ([Ask @copilot to make changes to a pull request](https://github.blog/changelog/2026-03-24-ask-copilot-to-make-changes-to-any-pull-request/), Mar. 24, 2026.)

**Evidence level**: E2.

**What this family covers well**: backlog cleanup, tests, dependency bumps, small features and bug fixes where a PR is a natural handoff.

**Observed limits/open questions**: task quality and scoping; what happens when the agent needs clarification while away; whether temporary environments reproduce production dependencies; human review cost when many PRs arrive.

## Family C — Ticket/control-plane orchestrator (one persistent agent per open work item)

```
issue tracker state machine (e.g., Linear)
  → scheduler assigns each open task an agent workspace
  → agent runs continuously; restart on crash/stall
  → plan → task tree/dependencies → one or more PRs or analysis artifacts
  → human reviews results / advances ticket state
  → merge/release handled by repository process
```

**Boundary.** The project-management board, rather than a terminal session, is the control plane. Work is decoupled from a single session and from a single PR: an issue can produce multiple PRs or no code change. Humans review outcomes; orchestration handles persistence, retries and assignment.

**Evidence.** OpenAI’s Symphony specification says every open task gets an agent, each Linear issue maps to a dedicated workspace, the orchestrator continuously watches ticket status, restarts crashed/stalled agents, and can have an agent analyze the codebase/Slack/Notion, produce a plan, then generate a dependency-aware task tree. The report states a 500% increase in landed PRs on some teams, which is an organization-reported result. ([An open-source spec for Codex orchestration: Symphony](https://openai.com/index/open-source-codex-orchestration-symphony/), Apr. 27, 2026.)

**Evidence level**: E3 for OpenAI’s internal workflow and E2 for the open-source specification; throughput result is self-reported.

**What this family adds over B**: durable task state, automatic assignment, crash recovery, and a queue-level view of work. It is suitable for long-running and decomposable work.

**Observed limits/open questions**: ticket state becomes a correctness boundary; unclear ownership when an issue spans repos; policy for agent-generated task trees; how human review scales when all open work is continuously active.

## Family D — Agent-first repository/software factory (humans specify and govern; agents generate and maintain the product)

```
human intent / product feedback
  → agent-authored plan, repository scaffolding and code
  → agent-authored tests, CI, docs, observability and tooling
  → mechanical architecture checks + automated tests + runtime use
  → high-throughput PR stream / deployment
  → user bugs and review feedback encoded as rules/docs/tooling
  → next agent tasks
```

**Boundary.** The primary human work is specifying intent, designing the harness and feedback loops, and deciding architectural/quality rules. Agents write the application and the surrounding engineering system. Human code authorship can be zero, while human review and governance remain.

**Evidence.** OpenAI reports a five-month internal product experiment beginning with an empty repository in August 2025: all application logic, tests, CI, docs, observability and internal tooling were written by Codex; humans never directly wrote code. The product shipped, deployed, broke and was fixed, had internal users and external alpha testers, and produced roughly 1,500 merged PRs with a small team. Architecture rules were enforced with custom linters and structural tests; user-facing bugs and review comments were fed back into documentation or tooling. ([Harness engineering](https://openai.com/index/harness-engineering/), Feb. 11, 2026.)

**Evidence level**: E3 (detailed first-party internal practice), but metrics and claims are self-reported and the experiment is a new product rather than a legacy system.

**What this family covers well**: greenfield products with strong repository conventions, high-volume small changes, systems where architecture and tests can be made legible to agents.

**Observed limits/open questions**: long-term architectural drift; transfer to legacy/multi-repo systems; the true human time spent on specification and guardrail maintenance; whether “no human-written code” is a useful operational property outside this experiment.

## Family E — Event-driven lifecycle factory (agents triggered by CI, PRs, alerts and maintenance signals)

```
human request OR automated event (PR, failed CI, alert, bug, maintenance)
  → specialized managed agent
  → repository/production context + isolated tools
  → review, remediation, validation or proposed change
  → human review/escalation and repository/paging controls
  → merge/release/incident action through existing systems
  → new events
```

**Boundary.** Work is initiated by operational events as well as humans. Agents are specialized by function (review, CI repair, E2E/visual validation, alert triage, debugging, maintenance). The source describes human reviews/escalations, so this is event-driven automation with human control rather than a proven lights-out production pipeline.

**Evidence.** Uber reports that, by August 2026, over 70% of PRs were attributed to local or cloud agents, with 3,600+ skills and 30K+ skill executions/day. It says an increasing share of sessions are initiated by managed agents handling code review, self-healing CI failures, E2E PRs with visual validation, on-call triage, incoming bugs and maintenance, with human reviews/escalations. Uber also notes workload mix and model upgrades continuously change, and reports a 7x rise in weekly active users and 9.4x rise in requests from February to August 2026. ([Running a Software Factory Efficiently at Uber Scale](https://www.uber.com/gb/en/blog/efficient-software-factory/), Aug. 27, 2026.)

**Evidence level**: E3 for Uber’s internal deployment; all scale/usage numbers are self-reported.

**What this family adds**: closes the loop from software delivery into operations and maintenance; allows specialized agents to be invoked by system signals, not only tickets.

**Observed limits/open questions**: event deduplication and cascading loops; authorization for production-facing actions; whether “self-healing” means proposing a PR or directly changing production; incident accountability and auditability; cost and alert-noise controls.

## Family F — Staged codebase-wide change / migration factory

```
natural-language change objective
  → codebase-wide research + explicit scope/plan
  → canary change in one repository
  → human diff review and test
  → draft changesets/PRs across repositories in stages
  → CI/merge-conflict monitoring and agent remediation
  → human/repository approval and merge
```

**Boundary.** The agent operates over many repositories, but rollout is intentionally staged. Humans approve the plan, inspect a canary, and decide whether to fan out. The documented system does not merge changesets from the conversation.

**Evidence.** Sourcegraph’s current Agentic Batch Changes documentation says the agent researches repositories, proposes a plan, previews one repository, rolls out in controlled stages, opens changesets, watches CI and merge conflicts, and iterates. It supports dependency/CVE upgrades, framework migrations, docs/`AGENTS.md` refreshes and monorepo splits. The workflow includes canary review and pauses between stages; merge remains on the code host or supported merge view. ([Agentic Batch Changes](https://sourcegraph.com/docs/agentic-batch-changes), accessed Oct. 5, 2026.)

**Evidence level**: E2 (first-party current product documentation).

**What this family covers well**: repetitive or cross-cutting changes where one repository is insufficient and staged evidence reduces blast radius.

**Observed limits/open questions**: completeness of cross-repository discovery; canary representativeness; ownership and review routing; behavior when repositories diverge; credentials and CI-log access; how “all repositories” is defined.

## Enabling substrate G — Managed long-running agent runtime (not an end-to-end workflow family)

```
application/task request
  → durable agent session + tools + sandbox
  → checkpoints / snapshots / rehydration
  → optional subagents and parallel sandboxes
  → application-defined review, PR, release and feedback steps
```

**Boundary.** This substrate is an infrastructure shape rather than an end-to-end engineering policy. It matters because it changes which workflow families are feasible: agents can run for hours/days, survive sandbox loss, and fan out. The runtime does not itself establish merge or production authority.

**Evidence.** OpenAI’s April 2026 Agents SDK announcement documents a model-native harness, native sandbox execution, separation of harness and compute, externalized state, snapshotting/rehydration, routing subagents to isolated environments, and parallelizing work across containers. The September 2026 Agents API describes managed Codex-harness runs for long-running tasks with saved progress; SDK and Responses API options leave more orchestration in the customer application. ([The next evolution of the Agents SDK](https://openai.com/index/the-next-evolution-of-the-agents-sdk/), Apr. 15, 2026; [Introducing the Agents API](https://openai.com/index/introducing-the-agents-api/), Sep. 10, 2026.)

**Evidence level**: E2. The sources prove runtime capabilities, not that any one runtime yields safe autonomous delivery.

## Cross-family comparison

| Family | Work trigger | Execution unit | Main human boundary | Integration/release posture | Feedback source |
| - | - | - | - | - | - |
| A Interactive | human prompt/issue | session | steer continuously | normal repo process | tests, review, user |
| B Async delegation | issue/TODO/PR comment | remote task + VM | submit and review PR | normal repo process | tests/CI/review |
| C Ticket orchestrator | open ticket state | durable issue workspace | review/advance ticket | repo process; issue may yield many PRs | ticket state, agent status |
| D Agent-first factory | intent + product feedback | agent team + repository | specify/govern rules | high-throughput PR/deploy loop | tests, linters, runtime users |
| E Event-driven factory | PR/CI/alert/bug/maintenance event | specialized managed agent | review/escalate | existing repo/paging controls | operational events |
| F Staged batch | broad change objective | plan/canary/changeset stages | approve stages and canary | draft PRs; human/repo merge | CI, conflicts, reviewers |
| G Runtime substrate | application task | durable session/sandbox | application-defined | no inherent merge authority | checkpoints/tool outputs |

## What is established vs still uncertain

**Established by current first-party material**: there is no single end-to-end “agentic SDLC” shape. At least six materially different workflow families are publicly described: interactive session, async task-to-PR, ticket-controlled persistent agents, agent-first repository factory, event-driven lifecycle automation, and staged multi-repository change. Runtime durability/parallelism is an enabling substrate shared by several families.

**Cross-case inference (not a direct source claim)**: the differentiator is less “single vs multi-agent” than the control-plane object and handoff: session, task/ticket, event, or staged changeset. Human work shifts from typing code toward selecting scope, defining constraints, reviewing evidence, and managing exceptions, but the exact boundary varies by family.

**Still uncertain**:

1. How many of these families operate continuously in production beyond vendor-authored examples.
2. Whether reported throughput is causal, comparable, or mostly due to greenfield repositories and unusually strong harness investment.
3. How autonomous merge, release, rollback and production mutation are actually authorized in practice; public descriptions generally stop at human review/escalation.
4. Failure rates, defect escape, review burden and total cost by workflow family; public material is sparse and mostly self-reported.
5. Whether an organization uses one family globally or composes several (for example, ticket orchestration plus event-driven CI repair plus staged migrations).
6. How these patterns transfer to legacy systems, regulated environments, multi-repository dependencies and low-test-coverage codebases.

## Scope note for the next round

Round 2 should test and refine these families with more independent cases, especially non-vendor engineering reports and open-source implementations. It should preserve the control-plane distinction and record each case’s task type, repository maturity, autonomy boundary, release authority, operational feedback, and evidence date before comparing outcomes.
