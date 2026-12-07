---
title: "Round 3 node study — event-driven operations, security, cost, and governance"
summary: "Round 3 节点研究：事件驱动运维、安全、成本与治理四个平面上观察到的机制与边界，不推荐未来环境。"
publishedAt: "2026-10-05T12:00:00-08:00"
category: "长文"
tags: ["agents","software-factory","research"]
parent: agentic-software-delivery
---
**Research cut**: 2026-10-05. **Inputs**: Round 1 field map and Round 2 workflow/control-plane synthesis only. **Purpose**: record observed mechanisms and boundaries; this note does not recommend a future environment.

## Reading convention

Evidence labels follow the project rules: **F** direct fact/capability, **C** case observation, **X** repeated cross-case pattern, **R** reasoned inference, **H** hypothesis, **U** unknown. Deployment state is **D0** concept/position, **D1** demo/prototype, **D2** pilot/internal trial, **D3** sustained production practice, and **D4** independently corroborated production evidence. Vendor documentation proves a capability or control exists; it does not prove that the control was effective in every deployment.

## The four planes and their hand-offs

The Round 2 material identifies a control-plane object (session, ticket, dependency graph, event, or staged changeset) and an action boundary (suggestion, edit, PR, merge, release, or production change). Operations adds a useful four-plane view. This is an analytical decomposition, not a claim that vendors use these names.

| Plane | Typical trigger/object | Observed actions | Boundary/evidence question |
| - | - | - | - |
| **Trigger plane** | Alert, webhook, support ticket, schedule, issue/PR event, deployment signal | Starts an investigation, maintenance run, or new coding session; routes it to an agent | Was the event authenticated, deduplicated, and scoped? AWS DevOps Agent documents alerts/webhooks/tickets as starts (F, D2–D3 capability/case); duplicate-alert behavior and missed-event rates are U. |
| **Control plane** | Run/session, incident, ticket state, policy, approval, budget, dependency graph | Assigns identity, tools, environment, retry/checkpoint policy, escalation and stop conditions | Is the authoritative state durable and auditable across systems? OpenAI Agents SDK documents externalized state, snapshots and rehydration (F, D1–D2 capability); sustained recovery rates are U. |
| **Execution plane** | Isolated VM/container/sandbox, repository/workspace, observability and ticketing tools | Agent investigates, edits, runs tests/queries, proposes a fix, or executes a bounded remediation | Are credentials, network and data scopes isolated from generated code? GitHub and OpenAI document restrictions/sandboxing (F, D2–D3); escape and exfiltration incidence is U. |
| **Release plane** | Draft PR, deployment, staged rollout, feature flag, rollback/kill switch | Human/policy approval, merge, deploy, canary, rollback, recovery, or escalation | Does an agent action have authority to change durable production state? Public cases retain repository protections and human gates; prevalence of autonomous production release is U. |

**R**: A failure can cross planes: a trigger may be correct while execution is unsafe, or an execution fix may be correct while release authority is mis-scoped. Therefore “the agent succeeded” cannot be assessed from model output alone; the event, control, execution, and release records must correlate. (R, based on X across Round 2 control-surface cases.)

## Event-driven operations and incident handling

### Observed workflow

AWS DevOps Agent’s production-operations documentation describes a loop from detection through investigation, recovery, and prevention. It integrates CloudWatch, Datadog, Dynatrace, Grafana, New Relic, Splunk, ServiceNow, PagerDuty, Slack and webhooks; it correlates metrics, logs, traces, code changes, and deployment history through a topology map (F, D2–D3 capability/case). The documented sequence is: alert/ticket trigger → agent investigation and blast-radius assessment → operator review/remediation → post-incident systemic recommendations. [AWS DevOps Agent — Production operations](https://docs.aws.amazon.com/devops-agent/latest/userguide/working-with-devops-agent-production-operations-index.html), accessed 2026-10-05.

OpenAI’s AI-native engineering guide describes agents parsing logs, surfacing anomalous metrics, identifying suspect changes, and proposing hotfixes, while engineers retain critical decisions for novel incidents, sensitive production changes, or low-confidence cases (F/C, D2–D3 for the described practice). [Building an AI-native engineering team, “Deploy & maintain”](https://cdn.openai.com/business-guides-and-resources/building-an-ai-native-engineering-team.pdf), accessed 2026-10-05.

AWS’s agentic-AI guidance treats distributed traces, tool calls, inter-agent handoffs, anomaly detection, runbooks, and escalation as operations concerns. It recommends coordination metrics (message rate, execution frequency, latency and error rate per agent pair) and a response runbook for coordination anomalies (F, D1–D2 guidance). [Agentic AI Lens — Monitor and detect coordination anomalies](https://docs.aws.amazon.com/wellarchitected/latest/agentic-ai-lens/agentsec06-bp04.html), accessed 2026-10-05.

### Boundary and failure modes

- **F/C**: Agents can be triggered by events and can investigate across telemetry and deployment history; the sources do not show that they should be allowed to alter production automatically.
- **X**: Publicly described operations loops put event ingestion and diagnosis before a human/policy-controlled production action. This is a repeated boundary, not a prevalence estimate.
- **Failure modes**: duplicate or stale alerts; topology/context drift; an agent confidently correlating the wrong deploy; remediation that fixes a symptom while expanding blast radius; prompt injection through logs/tickets; a retry storm that creates more events; and a run that outlives the incident’s authority window.
- **U**: public evidence rarely gives false-positive/negative rates, mean time to detect/resolve by agent involvement, or the denominator of incidents handled autonomously.

## Rollback, recovery, and resumption are different operations

The terms are often collapsed in marketing and need to remain separate in this report:

1. **Rollback** changes the release plane back to a prior known artifact/configuration (for example, reverting a deployment, disabling a flag, or restoring a previous changeset). It may stop new damage but does not restore lost external state.
2. **Recovery** restores service or data availability after an incident (failover, restore, replay, repair, traffic shift, or a compensating change). Recovery can use a new artifact; it is not synonymous with code rollback.
3. **Resumption/rehydration** restarts an interrupted agent run from durable state in a fresh execution environment. OpenAI’s Agents SDK explicitly describes externalized state, snapshotting and rehydration after sandbox loss (F, D1–D2 capability). [The next evolution of the Agents SDK](https://openai.com/index/the-next-evolution-of-the-agents-sdk/), Apr. 15, 2026.

**R**: A “retry” or rehydration can preserve the same intent while changing execution identity; it should not be counted as a rollback or as proof the production incident was recovered. Public cases do not provide a shared taxonomy or rates for these outcomes (U).

## Cross-repository and maintenance operations

Sourcegraph Agentic Batch Changes documents repository research, a plan, a one-repository preview, staged rollout, changeset creation, CI/conflict monitoring, and iteration across many repositories. It lists dependency/CVE upgrades, framework migrations, documentation/`AGENTS.md` refreshes, and monorepo splits as use cases. Canary review and pauses between stages are explicit; merge remains in the code host or supported merge view (F, D1–D2 product capability). [Agentic Batch Changes](https://sourcegraph.com/docs/agentic-batch-changes), accessed 2026-10-05.

Round 1 also records that Uber reports managed agents handling code review, self-healing CI, visual E2E PR validation, on-call triage, incoming bugs, and maintenance, with human reviews/escalations (C, D3 self-reported). [Running a Software Factory Efficiently at Uber Scale](https://www.uber.com/gb/en/blog/efficient-software-factory/), Aug. 27, 2026.

**X/R**: Safe multi-repository maintenance is repeatedly presented as staged execution plus CI/conflict feedback rather than one all-at-once edit. That controls blast radius; it does not establish that generated changes are semantically correct across repositories. Unknowns include partial rollout recovery, dependency graph drift, ownership conflicts, and the cost of manually validating thousands of changes.

## Credentials, identity, network, and policy

GitHub’s coding-agent description states that agents push only to branches they created, the requesting developer cannot approve the resulting PR, internet access is allow-listed, and Actions workflows do not run without human approval (F, D2–D3 product control). [Meet the new coding agent](https://github.blog/news-insights/product-news/github-copilot-meet-the-new-coding-agent/), May 19, 2025; [Configure internet access](https://github.blog/changelog/2025-07-15-configure-internet-access-for-copilot-coding-agent/), Jul. 16, 2025.

GitHub’s agentic security principles add two important boundaries: sensitive data and CI secrets are not automatically passed to the agent, and tokens are revoked after a session; agent actions are attributed to both initiator and agent. It also warns that approvals are not a server-side security boundary and that irreversible changes require a human gate (F, D2–D3 product policy). [Agentic security principles](https://github.blog/ai-and-ml/github-copilot/how-githubs-agentic-security-principles-make-our-ai-agents-as-secure-as-possible/), Nov. 25, 2025.

OpenAI describes managed configuration, constrained execution, network policies, agent-native logs, and OpenTelemetry events for prompts, tool approvals, tool results, MCP use, and network allow/deny decisions. It uses those logs for security triage and rollout tuning (F/C, D3 internal practice; self-reported). [Running Codex safely at OpenAI](https://openai.com/index/running-codex-safely/), May 8, 2026.

Google’s agent-governance documentation models agent identity, an agent/tool registry, explicit IAM policies, content-security filters, and semantic policies; default-deny connections are described as a governance control (F, D1–D2 product capability). [Govern your agents](https://docs.cloud.google.com/gemini-enterprise-agent-platform/govern), accessed 2026-10-05.

GitHub’s `pull_request_target` guidance is a concrete CI failure boundary: checking out and executing untrusted PR code with privileged secrets can create a “pwn request”; the safer `pull_request` event or explicit policy is recommended, with enforcement scheduled for Nov. 2, 2026 for affected public repositories (F, D3 platform policy). [Securely using pull_request_target](https://docs.github.com/en/actions/reference/security/securely-using-pull_request_target), accessed 2026-10-05.

**X**: Current controls converge on least privilege, separate agent identity, network restrictions, non-default secret access, attribution, and an approval or policy boundary before irreversible state changes. **U**: public material does not establish how reliably these policies survive custom MCP servers, supply-chain changes, nested agents, or operator workarounds.

## Cost, observability, and governance

AWS guidance says agent observability must correlate end-to-end traces across agents, models, tools and knowledge bases; track latency, success, resource use, tokens and cost by agent/environment/model; and monitor quality, guideline compliance and adoption/business value (F, D1–D2 guidance). [Cross-layer concerns](https://docs.aws.amazon.com/prescriptive-guidance/latest/govern-architect-agentic-ai/cross-cutting-concerns.html), accessed 2026-10-05. Its platform-operations guidance likewise separates a central observability account and records reasoning-step latency, tool-call success, model error rates and spend attribution (F, D1–D2). [Platform operations](https://docs.aws.amazon.com/es_es/prescriptive-guidance/latest/agent-ops-maturity-roadmap-for-enterprise-ai/platform-operations.html), accessed 2026-10-05.

OpenAI’s tracing documentation describes session/turn/step traces with inputs, outputs, duration and status, and exportable traces (F, D1–D2 capability). [Agents API tracing](https://developers.openai.com/api/docs/guides/agents-api/tracing), accessed 2026-10-05. These traces are execution evidence; they do not by themselves prove accepted product outcomes, quality, or a safe autonomy level.

Google Cloud’s 2025 security/governance report claims organizations with formal governance are more likely to adopt agentic AI, while its 2026 infrastructure report identifies security, governance and operations as major scaling challenges (C, D2 survey/self-reported). These are signals about adoption concerns, not causal evidence. [CSA State of AI Security & Governance 2025](https://cloud.google.com/resources/content/csa-the-state-of-ai-security-and-governance), 2025; [State of AI infrastructure](https://cloud.google.com/blog/topics/ai-infrastructure/state-of-ai-infrastructure-report-agent-governance-and-security), Aug. 24, 2026.

**R**: Cost needs to be joined to accepted outcomes and human attention, not reported as token spend alone. A cheap run that creates a manual incident or rollback can be economically worse; a costly run that prevents a high-blast-radius failure may be justified. No public cross-case denominator currently supports a common cost-per-accepted-change or cost-per-recovered-incident metric (U).

## Governance boundaries and failure modes (cross-node)

1. **Authorization confusion**: a “suggestion” UI may be bypassed through an API; GitHub explicitly states approvals are convenience, not a security control (F).
2. **Identity confusion**: a human initiator, agent identity, service account, and deployment actor can be conflated unless each event is attributed (F/X).
3. **Prompt/log injection**: incident tickets, repository files, CI output and telemetry are untrusted inputs to an agent; current public controls describe filters and scoped access but not complete prevention (F/U).
4. **Policy drift**: allow-lists, branch protections, network rules, model versions, and MCP tools change faster than runbooks; stale policy can make an apparently safe workflow unsafe (R/U).
5. **Audit gaps**: traces may exist without retention, cross-system correlation, immutable evidence, or an operator who reviews them (F/U).
6. **Autonomous remediation loops**: a remediation agent can repeatedly trigger deploy/alert/repair cycles; bounded retries, budgets, circuit breakers, and a human escalation path are not consistently disclosed (H/U).
7. **Recovery ambiguity**: rehydrating an agent run, rolling back code, and recovering service/data are different actions; public case reports frequently use “recovery” without enough detail to classify it (R/U).

## What this node establishes and does not establish

**Established (F/X)**: event-driven agent operations are being integrated with observability, ticketing and communication systems; durable run state and isolated execution are explicit runtime capabilities; security controls cluster around identity, least privilege, network/secret restrictions, attribution and gates before irreversible actions; cost/quality/trace telemetry is treated as cross-cutting rather than a post-hoc dashboard.

**Observed but self-reported (C, mostly D2–D3)**: OpenAI and Uber describe internal agent-first development and operations; AWS, GitHub, Google and OpenAI document product capabilities and controls. These sources show mechanisms and stated boundaries, not independent evidence that autonomous remediation or release is broadly reliable.

**Unknown (U)**: population prevalence; incident rates; rollback versus recovery success; false-positive/negative rates; secret-exfiltration or policy-bypass rates; cost per accepted outcome; maintenance correctness across repositories; and how often humans actually inspect agent traces.

## Implications for the next round (not design recommendations)

The next synthesis should compare these operations/security mechanisms against the six Round 1 workflow families plus the runtime substrate and record, for each case: trigger identity, durable control object, execution scope, production authority, rollback/recovery semantics, telemetry retention, cost denominator, and escalation owner. It should preserve the difference between a documented capability (D1/D2), a self-reported internal practice (D3), and independent operational evidence (D4).
