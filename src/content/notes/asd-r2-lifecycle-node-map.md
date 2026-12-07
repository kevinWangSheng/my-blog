---
title: "Round 2 — Lifecycle node map"
summary: "Round 2 研究：描绘 agentic 软件交付流程中反复出现的生命周期节点与控制面，以及一手实践与独立研究的差别（截至 2026-10-05）。"
publishedAt: "2026-10-05T12:00:00-08:00"
category: "长文"
tags: ["agents","software-factory","research"]
parent: "agentic-software-delivery"
---

**Status**: working synthesis, current as of 2026-10-05\
**Input**: Round 1 field map and workflow-family synthesis\
**Purpose**: map the nodes and control surfaces that recur across agentic software-delivery workflows. This note is descriptive. It does not select a preferred workflow or prescribe our future environment.

## How to read this map

The lifecycle below is a comparison scaffold, not a claim that every system has the same stages or that the stages are strictly serial. A real workflow may skip a stage, revisit one, run several in parallel, or be triggered by a production event rather than a human request.

Evidence labels follow the project rules:

- **F — direct fact**: the source directly documents a date, mechanism, configuration, or reported result.
- **C — case observation**: a named organization or team used the mechanism in a stated context.
- **X — cross-case pattern**: a mechanism appears in multiple sufficiently independent cases. This is not a prevalence estimate.
- **R — reasoned inference**: interpretation from several records.
- **H — hypothesis**: testable but unconfirmed.
- **U — unknown**: the public evidence does not resolve the question.

Deployment states are retained where relevant: **D0** concept/position, **D1** demo/prototype, **D2** pilot/internal trial, **D3** sustained production practice, and **D4** independently corroborated production evidence. Most public vendor material remains D2–D3 and self-reported; a capability document alone is not production evidence.

## Reference lifecycle and control surfaces

```
signal/intake
  → intent, requirements and specification
  → decomposition, prioritization and assignment
  → context/knowledge preparation
  → execution in an environment
  → tests, evaluation and runtime validation
  → review and change proposal
  → merge and release
  → operations, monitoring and incident response
  → feedback, maintenance and learning
       ↺ creates new work
```

Three control surfaces recur across the Round 1 families:

1. **Work control plane**: issue/ticket, chat command, PR, alert, or a staged changeset. OpenAI’s Symphony makes the project board the durable control plane; Uber describes agents being started by PR, CI, alert, bug and maintenance events. (F/C, D2–D3) [Symphony](https://openai.com/index/open-source-codex-orchestration-symphony/), [Uber Software Factory](https://www.uber.com/gb/en/blog/efficient-software-factory/)
2. **Execution control plane**: an interactive session, temporary VM, container/sandbox, or persistent workspace. Google Jules, GitHub Copilot coding agent, Sourcegraph Agentic Batch Changes and OpenAI’s runtime materials each describe isolated execution, but with different persistence and authority. (F/C, D1–D3) [Jules Tools](https://developers.googleblog.com/en/meet-jules-tools-a-command-line-companion-for-googles-async-coding-agent/), [Copilot coding agent](https://github.blog/changelog/2026-03-24-ask-copilot-to-make-changes-to-any-pull-request/), [Agentic Batch Changes](https://sourcegraph.com/docs/agentic-batch-changes)
3. **Evidence/authority control plane**: tests, static checks, review, policy, deployment gates, paging and rollback. Current public descriptions consistently show these signals surrounding agent actions; they rarely establish autonomous production authority. (X, with U on prevalence)

The same tool can occupy different surfaces. Slack, Linear, GitHub, CI, an alert manager or a custom queue is not itself a workflow family; the relevant fact is which state it owns, what can trigger an agent, and what action it is allowed to authorize.

## Node map

| Node | Typical input and output | Automation observed in current cases | Human-heavy boundary observed in current cases | Evidence and case links | Open questions / comparison cautions |
| - | - | - | - | - | - |
| **1. Intake, intent and requirements** | User request, product goal, issue, bug, alert or maintenance signal → a bounded objective and acceptance context | Agents can ingest issues, TODOs, PR comments, chat or operational events; Symphony agents can inspect codebase/Slack/Notion before planning; Jules can start from TODOs or GitHub issues. (F/C, D2–D3) | Choosing the actual problem, resolving ambiguity, setting risk tolerance and deciding what “done” means remain human responsibilities in the documented cases. The quality of the ticket/spec is a recurring dependency, but public outcome data is sparse. (X/R; U on prevalence) | [Symphony](https://openai.com/index/open-source-codex-orchestration-symphony/), [Jules Tools](https://developers.googleblog.com/en/meet-jules-tools-a-command-line-companion-to-googles-async-coding-agent/), [AWS AI-DLC](https://aws.amazon.com/blogs/devops/ai-driven-development-life-cycle/) | “Agent accepted a ticket” does not show that requirements were understood. Compare task type, ambiguity, product risk and whether acceptance criteria were pre-existing or generated by the agent. |
| **2. Specification, planning and acceptance criteria** | Objective and repository context → plan, design/spec, testable acceptance criteria, constraints | Agents can inspect repositories, create plans/task trees and propose staged changes. Symphony describes plan and dependency-aware task-tree generation; Sourcegraph describes research, plan and canary preview; AWS AI-DLC uses intent-driven stages and human validation. (F/C, D2–D3) | Humans commonly approve scope, architecture, tradeoffs and acceptance criteria. The public cases do not establish reliable autonomous product or architectural judgment. (X for human gate; U for quality) | [Symphony](https://openai.com/index/open-source-codex-orchestration-symphony/), [Agentic Batch Changes](https://sourcegraph.com/docs/agentic-batch-changes), [AI-DLC](https://aws.amazon.com/blogs/devops/ai-driven-development-life-cycle/) | A generated plan may be an intermediate artifact or a binding contract. Record whether plan review is explicit, whether requirements are versioned, and whether downstream tests trace to the spec. |
| **3. Decomposition, prioritization and assignment** | Spec/issue → subtasks, dependencies, owners, queue state and execution order | Ticket orchestrators assign an agent workspace per open task and can generate dependency-aware task trees; event-driven systems route specialized work to review, CI, E2E or maintenance agents; staged batch systems fan out after a canary. (F/C, D2–D3) | Humans set priorities, resolve cross-team ownership and approve fan-out/risk boundaries. Agent-created decomposition can create hidden coupling or queue churn; public data on correction rate is U. | [Symphony](https://openai.com/index/open-source-codex-orchestration-symphony/), [Uber Software Factory](https://www.uber.com/gb/en/blog/efficient-software-factory/), [Agentic Batch Changes](https://sourcegraph.com/docs/agentic-batch-changes) | Do not treat “many agents” as decomposition quality. Compare dependency visibility, duplicate work, cancellation/reprioritization, and whether task state survives agent failure. |
| **4. Context, repository knowledge and policy preparation** | Repository, docs, rules, history, design constraints, secrets policy and tool permissions → agent-accessible context | Harness-oriented cases encode repository conventions, linters, structural tests, docs and feedback rules; agents may search code and connected knowledge sources before acting. Product runtimes expose tool/sandbox context and checkpoints. (F/C, D2–D3 for harness case; D1–D2 for capabilities) [Harness engineering](https://openai.com/index/harness-engineering/), [Agents SDK](https://openai.com/index/the-next-evolution-of-the-agents-sdk/) | Deciding what knowledge is authoritative, what may be exposed, and which rules are enforceable remains human/platform work. Context completeness, retrieval errors and stale rules are not well measured publicly. (R/U) | [Harness engineering](https://openai.com/index/harness-engineering/), [Agents API](https://openai.com/index/introducing-the-agents-api/) | Separate context delivery from model interpretation. Record repository maturity, `AGENTS.md`/rules, connected systems, secret scope, and whether the agent can modify the rules it relies on. |
| **5. Execution and code/documentation/tooling changes** | Plan and context → edits, commits, tests, docs, CI or observability changes | Interactive agents inspect, edit and run tools; async agents work in temporary VMs; agent-first factory reports agents writing application logic plus tests, CI, docs, observability and tooling; long-running runtimes support checkpoints and parallel sandboxes. (F/C, D2–D3 for cases; D1–D2 for product capabilities) [Codex loop](https://openai.com/index/unrolling-the-codex-agent-loop/), [Harness engineering](https://openai.com/index/harness-engineering/), [Jules Tools](https://developers.googleblog.com/en/meet-jules-tools-a-command-line-companion-to-googles-async-coding-agent/), [Agents SDK](https://openai.com/index/the-next-evolution-of-the-agents-sdk/) | Human steering varies by family: continuous for interactive sessions, task submission/review for async delegation, governance/rules for agent-first factories. Design judgment and exception handling remain human-heavy in public accounts. (X/C) | [OpenAI harness](https://openai.com/index/harness-engineering/), [GitHub coding agent](https://github.blog/news-insights/product-news/github-copilot-meet-the-new-coding-agent/) | Lines changed, token use, or number of sessions do not measure accepted value. Compare task complexity, edit scope, retries, human minutes and post-merge outcomes. |
| **6. Workspace and environment isolation** | Task → reproducible workspace with repository, dependencies, credentials and permitted tools | Temporary VMs, containers/sandboxes, dedicated issue workspaces, snapshots and rehydration are explicitly documented by Jules, GitHub, Symphony and OpenAI runtimes. (F/C, D1–D3) | Human/platform owners define image/dependency reproducibility, network and credential boundaries, data access, cleanup and escape handling. Public material rarely gives incident rates or exact isolation guarantees. (X/R; U on effectiveness) | [Jules Tools](https://developers.googleblog.com/en/meet-jules-tools-a-command-line-companion-to-googles-async-coding-agent/), [Copilot coding agent](https://github.blog/changelog/2026-03-24-ask-copilot-to-make-changes-to-any-pull-request/), [Symphony](https://openai.com/index/open-source-codex-orchestration-symphony/), [Agents API](https://openai.com/index/introducing-the-agents-api/) | Distinguish process isolation, repository isolation and credential isolation. A sandbox capability does not prove safe production access. Record environment lifetime, network policy and whether state can be rehydrated after failure. |
| **7. Tests, evaluations and runtime validation** | Change/workspace → unit/integration/E2E/security/visual/performance checks, eval traces and runtime evidence | Agents can run repository tests and linters, add tests, repair CI, invoke E2E/visual validation and use runtime signals. GitHub documents test/linter runs and PR-comment repair; Uber reports self-healing CI and E2E/visual agents; OpenAI reports tests, custom linters and structural checks. (F/C, D2–D3) | Choosing independent oracles, judging test adequacy, handling flaky/insufficient tests and accepting residual risk remain human-heavy. METR’s controlled 2025 result and DORA’s observational instability finding show that agent capability or adoption does not by itself establish better outcomes. (F/R/U) [METR study](https://metr.org/Early_2025_AI_Experienced_OS_Devs_Study-paper.pdf), [DORA 2025](https://dora.dev/research/2025/dora-report/) | [GitHub PR changes](https://github.blog/changelog/2026-03-24-ask-copilot-to-make-changes-to-any-pull-request/), [Uber Software Factory](https://www.uber.com/gb/en/blog/efficient-software-factory/), [Harness engineering](https://openai.com/index/harness-engineering/) | “Tests passed” is a signal, not proof of behavior. Record independence from implementation, coverage/quality, real environment fidelity, flake rate, baseline and escaped defects. |
| **8. Review, critique and change proposal** | Diff/artifact plus validation signals → review comments, proposed fixes, draft PR/MR or accepted change proposal | Agents perform code review, respond to review comments, propose fixes and open PRs; Uber reports managed review agents; GitHub documents PR comment requests; Jules and Copilot return PRs. (F/C, D2–D3) | Ownership, architecture judgment, security/privacy review and risk acceptance remain human gates in public cases. “Agent review” is not independent merely because it is a separate prompt/model; independence and disagreement rates are U. | [Uber Software Factory](https://www.uber.com/gb/en/blog/efficient-software-factory/), [GitHub PR changes](https://github.blog/changelog/2026-03-24-ask-copilot-to-make-changes-to-any-pull-request/), [Jules Tools](https://developers.googleblog.com/en/meet-jules-tools-a-command-line-companion-to-googles-async-coding-agent/) | Capture reviewer identity, model/version, access to tests and original plan, review iterations, false positives/negatives and whether humans actually read the diff. |
| **9. PR/MR integration, merge and policy enforcement** | Approved proposal plus checks → branch update, merge decision, audit trail | Agents can push updates, address review comments, repair CI and keep a PR moving. Most public workflows leave merge policy with the repository process or human. (F/C, D2–D3; X for “merge remains guarded” in available cases) | Merge authority, protected-branch exceptions, approval count, security gates and conflict resolution are human/policy-heavy. Public sources provide little independently verified evidence for autonomous merge at scale. (X/U) | [GitHub coding agent](https://github.blog/news-insights/product-news/github-copilot-meet-the-new-coding-agent/), [GitHub PR changes](https://github.blog/changelog/2026-03-24-ask-copilot-to-make-changes-to-any-pull-request/), [Agentic Batch Changes](https://sourcegraph.com/docs/agentic-batch-changes) | Separate “agent can update a PR” from “agent can merge.” Record branch protections, required checks, human approval, merge queue behavior, rollback path and auditability. |
| **10. Release, deployment and rollback** | Merged change → artifact, rollout, canary, deployment decision and rollback | CI/CD can be triggered by normal repository processes; staged batch workflows and agent-first factory accounts describe staged rollout and deployed products. Public material more often shows proposal/release integration than direct agent authority. (C/F, D2–D3; U on autonomous release prevalence) [Harness engineering](https://openai.com/index/harness-engineering/), [Agentic Batch Changes](https://sourcegraph.com/docs/agentic-batch-changes/) | Production authorization, change windows, canary interpretation, rollback and communications remain strongly human/policy-bound in available evidence. “Deployed” in a case report does not specify who authorized it. (X/U) | [Harness engineering](https://openai.com/index/harness-engineering/), [AI-DLC](https://aws.amazon.com/blogs/devops/ai-driven-development-life-cycle/) | Compare deployment surface and risk class. Record whether the agent only prepares a release, invokes a pipeline, or can mutate production directly; preserve rollback evidence and denominator. |
| **11. Operations, monitoring and alert/incident intake** | Metrics, logs, traces, user reports, alerts and incidents → triage task or operational action | Uber reports agents handling on-call triage, incoming bugs and maintenance; event-driven factories accept alerts as work triggers; Microsoft’s lifecycle guidance includes operations for agent products. (F/C, D2–D3) | Incident command, severity assessment, customer communication, production access and final remediation decisions remain human-heavy. The evidence does not establish safe direct production mutation. (X/U) | [Uber Software Factory](https://www.uber.com/gb/en/blog/efficient-software-factory/), [Microsoft agent lifecycle](https://learn.microsoft.com/en-us/microsoft-copilot-studio/guidance/architecture/deployment-lifecycle) | “Self-healing” may mean diagnosis, a PR, a restart or a production change. Record exact action, authorization, blast radius and whether the agent can create cascading events. |
| **12. Incident response and recovery** | Alert/incident context → diagnosis, mitigation, fix, postmortem and follow-up work | Public cases show automated triage/debugging and CI remediation more clearly than autonomous incident closure. Durable runtimes can preserve context and restart stalled work. (F/C, D2–D3 for triage; U for closure) | Severity, mitigation authority, safety tradeoffs, rollback, stakeholder communication and postmortem ownership remain human-dominant in disclosed workflows. (X/U) | [Uber Software Factory](https://www.uber.com/gb/en/blog/efficient-software-factory/), [Agents API](https://openai.com/index/introducing-the-agents-api/) | Search separately for postmortems and failed remediations; vendor success stories under-sample incidents. Record whether the task ended in advice, PR, pipeline action or production mutation. |
| **13. Feedback, learning and rule/tool updates** | Review comments, defects, incidents, user feedback, traces and eval failures → updated docs, tests, rules, skills or task backlog | OpenAI’s harness case says user-facing bugs and review comments were fed back into documentation/tooling; event-driven factories turn new signals into agent tasks; runtimes preserve traces/checkpoints. (F/C, D2–D3) | Deciding which feedback represents a general rule, avoiding overfitting, approving policy changes and maintaining the rule corpus remain human/platform work. Long-term effects are explicitly unresolved in the harness case. (X/R/U) | [Harness engineering](https://openai.com/index/harness-engineering/), [Uber Software Factory](https://www.uber.com/gb/en/blog/efficient-software-factory/) | Record feedback latency, rule ownership, rollback of bad rules, duplicate/cascading triggers and whether the feedback is tied to accepted outcomes rather than activity volume. |
| **14. Maintenance, dependency and cross-repository change** | Upgrade/CVE/deprecation/drift signal → plan, canary, staged changesets, PRs and follow-up | Sourcegraph documents research, canary, staged rollout, CI/conflict monitoring and agent iteration for dependency upgrades, CVEs, framework migrations, docs refreshes and monorepo splits. Uber reports maintenance agents. (F/C, D2–D3) | Scope completeness, compatibility judgment, ownership routing and merge/release authority remain human-controlled in the public workflow. (C/U) | [Agentic Batch Changes](https://sourcegraph.com/docs/agentic-batch-changes), [Uber Software Factory](https://www.uber.com/gb/en/blog/efficient-software-factory/) | Cross-repository coverage and canary representativeness are critical. Compare monorepo vs polyrepo, dependency graph quality, conflict rate and rollback/partial-rollout handling. |
| **15. Cost, quota, security and governance across all nodes** | Work and agent actions → identity, authorization, budgets, telemetry, audit and policy decisions | Runtimes expose sandbox/tool boundaries, durable state, subagent routing and (in product material) usage/cost controls; Uber explicitly discusses model/workload mix and cost optimization. (F/C, D2–D3) | Setting least privilege, budget ceilings, data handling, model/provider policy, audit retention and exception approval remains human/platform governance. Public cost and security denominators are sparse. (X/U) | [Agents SDK](https://openai.com/index/the-next-evolution-of-the-agents-sdk/), [Agents API](https://openai.com/index/introducing-the-agents-api/), [Uber Software Factory](https://www.uber.com/gb/en/blog/efficient-software-factory/) | This is a cross-cutting control layer, not a single lifecycle step. Record identity per run, credential scope, egress, budget, stop conditions, trace retention, policy bypasses and cost per accepted outcome. |

## First-party practice versus independent research

The first-party cases provide the clearest evidence for **what a workflow or product actually exposes**: task intake, isolated execution, tests, PR updates, event routing, durable state and stated human gates. They are generally C/F at D1–D3, and their outcome numbers are self-reported. (X across the case set for mechanisms; not an efficacy estimate.)

Independent research currently measures different units:

- **METR’s randomized study** tested tools available in February–June 2025 with 16 experienced open-source developers on 246 mature-repository tasks and found a 19% slowdown for that task population. It is stronger causal evidence for task-level productivity in that tool era than vendor testimonials, but it does not isolate a full software-factory node or current 2026 runtimes. (F, D2 study context; limited external validity.) [METR paper](https://metr.org/Early_2025_AI_Experienced_OS_Devs_Study-paper.pdf)
- **DORA 2025** combines a large survey and qualitative work. It associates AI adoption with throughput/product-performance gains alongside lower delivery stability, and identifies internal platforms, workflow clarity and organizational conditions as mediators. It is system-level observational evidence, not a controlled comparison of an agentic lifecycle or a specific node. (F/R.) [DORA Research 2025](https://dora.dev/research/2025/dora-report/)
- **SASE’s research roadmap** treats agentic software engineering as a research area spanning agents, human/agent collaboration, artifacts, evaluation and engineering environments. It supports the need for a node-and-control-surface taxonomy, but is a conceptual roadmap rather than evidence that a workflow operates in production. (F, D0/D1.) [SASE roadmap](https://arxiv.org/abs/2509.06216)

Thus, the current evidence asymmetry is itself a finding: first-party material is rich in mechanisms and thin in comparable outcomes; independent research is stronger on selected causal or system-level questions and thin on long-running, node-level production telemetry. (R/X; U on general efficacy.)

## Observed automation boundary

The public evidence supports a **capability map**, not a reliable prevalence ranking. Across the cases reviewed in Round 1, the following distinctions are defensible:

### More commonly automated in disclosed workflows (X, capability/use pattern)

- repository search, file inspection and tool invocation;
- code/documentation/test/CI edits within an isolated workspace;
- unit-test/linter execution and collection of check results;
- draft PR creation and iterative PR updates;
- routine review-comment or failed-CI remediation;
- repetitive, staged, cross-repository changes after a plan/canary;
- routing work from tickets, PRs, alerts or maintenance events;
- checkpointing, retrying and restarting long-running execution.

“More commonly” here means repeated across the current public cases, not measured industry prevalence. (X; D1–D3 depending on the item.)

### Usually human-heavy or policy-heavy in disclosed workflows (X/U)

- deciding the user/product problem and acceptable risk;
- resolving ambiguous requirements and architecture tradeoffs;
- approving broad scope or cross-repository fan-out;
- judging whether tests are an adequate oracle;
- security/privacy review and credential/data access decisions;
- merge approval and protected-branch exceptions;
- production release authority, rollback and incident command;
- deciding whether a failure should become a general rule or tooling change.

The boundary is not fixed. An agent may perform a task mechanically while a human still owns the state transition that makes the result authoritative. Public material rarely reports how much active human time each gate consumes. (R/U.)

### Not established

- the prevalence of autonomous merge, autonomous production deployment or autonomous rollback;
- comparative defect escape, review burden, incident rate or total cost by node;
- whether separate agents provide independent review rather than correlated errors;
- whether event-triggered agents improve operations after alert noise and cascading-loop costs;
- whether the same node boundary transfers from greenfield, well-tested repositories to legacy or regulated systems.

## Node-level evidence gaps for later rounds

1. **Requirements and planning**: find non-vendor cases with acceptance criteria, rejected plans and clarification loops, not only successful task descriptions.
2. **Context/harness**: inspect concrete repositories, rules, retrieval configuration and failure reports; separate context delivery from model reasoning.
3. **Validation**: collect independent evals, escaped-defect data, flaky-test rates and human review minutes; METR and DORA provide useful negative/context evidence but not a current factory comparison.
4. **Review and merge**: search for real branch-protection configurations, audit logs and autonomous-merge incidents; PR update capability is not merge authority.
5. **Release/operations**: classify “self-healing” actions precisely and seek postmortems or rollback records.
6. **Feedback loops**: measure whether rules/tests/tooling actually improve later accepted outcomes or only increase activity.
7. **Cross-cutting governance**: obtain public evidence on identity, credentials, budgets, trace retention and kill switches; product capability pages alone do not prove safe operation.

## Round 2 conclusions

- **F/C**: Current first-party cases expose a recurring lifecycle skeleton from signal/intake through execution, validation, change proposal and runtime feedback, but each workflow family makes a different object authoritative: session, ticket, event or staged changeset.
- **X**: Execution, routine validation, PR preparation and event routing are the most repeatedly automated portions of the disclosed workflows. Requirements, risk acceptance, merge/release authority and incident command remain human or policy gates in the available cases.
- **R**: The meaningful unit for later comparison is **node + control surface + authority boundary + evidence**, not “agent count” or product label.
- **U**: Public evidence is insufficient to estimate industry prevalence, causal quality gains, autonomous production authority, or human-time savings at any node.

This map is therefore a taxonomy and evidence index for later node studies. It does not rank nodes, select a target architecture, or imply that a more automated boundary is preferable.

## Sources used

- [OpenAI — Unrolling the Codex agent loop](https://openai.com/index/unrolling-the-codex-agent-loop/) (2026-01-23)
- [OpenAI — Harness engineering](https://openai.com/index/harness-engineering/) (2026-02-11)
- [OpenAI — Symphony](https://openai.com/index/open-source-codex-orchestration-symphony/) (2026-04-27)
- [OpenAI — The next evolution of the Agents SDK](https://openai.com/index/the-next-evolution-of-the-agents-sdk/) (2026-04-15)
- [OpenAI — Agents API](https://openai.com/index/introducing-the-agents-api/) (2026-09-10)
- [Google — Meet Jules Tools](https://developers.googleblog.com/en/meet-jules-tools-a-command-line-companion-to-googles-async-coding-agent/) (2025-10-02)
- [GitHub — Copilot coding agent](https://github.blog/news-insights/product-news/github-copilot-meet-the-new-coding-agent/) (2025-05-19)
- [GitHub — Ask Copilot to make changes to any pull request](https://github.blog/changelog/2026-03-24-ask-copilot-to-make-changes-to-any-pull-request/) (2026-03-24)
- [AWS — AI-driven development life cycle](https://aws.amazon.com/blogs/devops/ai-driven-development-life-cycle/) (2025-07-31)
- [Sourcegraph — Agentic Batch Changes](https://sourcegraph.com/docs/agentic-batch-changes) (accessed 2026-10-05)
- [Uber — Running a Software Factory Efficiently at Uber Scale](https://www.uber.com/gb/en/blog/efficient-software-factory/) (2026-08-27)
- [Microsoft — Agent development lifecycle](https://learn.microsoft.com/en-us/microsoft-copilot-studio/guidance/architecture/deployment-lifecycle) (2026)
- [METR — Early-2025 AI experienced open-source developer study](https://metr.org/Early_2025_AI_Experienced_OS_Devs_Study-paper.pdf) (2025-07)
- [DORA Research 2025](https://dora.dev/research/2025/dora-report/) (2025-09-23)
