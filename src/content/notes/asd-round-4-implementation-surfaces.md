---
title: "Round 4 — Implementation-surface index"
summary: "Round 4：连接 agentic 软件交付流程的实现面索引，是机制地图，不是产品排名或环境推荐。"
publishedAt: "2026-10-05T12:00:00-08:00"
category: "长文"
tags: ["agents","software-factory","research"]
parent: agentic-software-delivery
---
**Research cut**: 2026-10-05\
**Inputs**: Rounds 1–3, plus the first-party platform and runtime documentation cited below.\
**Purpose**: index the implementation surfaces that connect an agentic software-delivery workflow. This is a mechanism map, not a product ranking or a recommendation for our future environment.

## Reading convention

Evidence labels follow the project rules:

- **F — direct fact/capability**: the primary source documents a mechanism, boundary, or configuration.
- **C — case observation**: a named team or organization reports using the mechanism.
- **X — cross-case pattern**: the same mechanism appears across independent cases.
- **R — reasoned inference**: an interpretation from the observed mechanisms.
- **U — unknown**: public material does not establish prevalence, reliability, or outcome quality.

A documented capability is not proof of a production workflow. Deployment-state labels (D0–D4) remain attached to the underlying case; most platform documentation here is capability evidence (usually D1–D2), while internal company reports are case observations (often D2–D3).

## How to read the index

A **surface** is an implementation boundary through which work, state, authority, side effects, or evidence crosses. The same product can occupy different surfaces in different deployments. For example, Slack may be only a trigger and notification surface; a queue or issue/session system may own durable state; GitHub may retain merge authority; and a sandbox may only constrain execution.

The surfaces are grouped into eight analytical planes:

1. trigger and intake;
2. control and durable state;
3. execution and isolation;
4. verification and evidence production;
5. integration and release authority;
6. operations and recovery;
7. identity, policy, and credentials;
8. observability, audit, and economics.

The planes are analytical categories, not a claim that vendors use these names.

## Surface matrix

| Plane | Surface / examples | Enables | Boundary that must remain explicit | Evidence in current sources |
| - | - | - | - | - |
| Trigger / intake | Chat events, slash commands, workflow steps (Slack) | Human request, alert, or event can start a run; status can be returned to a conversational surface | Event receipt is not durable task ownership or repository/release authority; acknowledgement, authentication, deduplication, and queueing still belong to the receiving service | **F** Slack Events API, slash-command, and Workflow Builder docs; production adoption and idempotency rates **U** |
| Trigger / intake | Issue and project objects, webhooks, agent delegation (Linear) | A named issue can persist intent, owner/delegate, status, comments, and event delivery; webhook signatures and delivery IDs support authenticated routing | A webhook is transport, not automatically the source of truth after a PR, deployment, or incident exists; preview APIs do not establish long-lived operational reliability | **F** Linear webhooks and Agent Interaction docs; agent-session production prevalence **U** |
| Trigger / intake | Code-host issues, pull-request events, scheduled/event workflows (GitHub) | Repository events can trigger CI, agent jobs, review requests, or maintenance workflows | An event can be replayed, duplicated, or run with different token privileges; `pull_request_target` and untrusted code require an explicit security boundary | **F** GitHub Actions and security guidance; duplicate-event and workflow-level failure denominators **U** |
| Trigger / intake | Webhooks, schedules, alert/ticket connectors | External monitoring, support, deployment, or timer events can enter the same work queue as coding requests | Trigger validity and freshness do not prove diagnosis or safe remediation; the initiating identity and authority window must be carried forward | **F/C** AWS DevOps Agent production-operations integrations; autonomous remediation frequency and false-positive rates **U** |
| Control / durable state | Ticket/session state, delegated agent session | Work can survive a chat message or process lifetime; state can expose waiting, error, completion, owner, and delegation | Visible status does not prove that downstream code-host or deployment state is synchronized; cancellation and revocation semantics must be checked | **F** Linear Agent Interaction; **F** OpenAI session/state APIs; cross-system source-of-truth behavior **U** |
| Control / durable state | Orchestrator queue and dependency graph | Routes work to agents, limits concurrency, records dependencies, retries, and exposes a control-plane object | Routing does not itself grant tool permissions; retries can duplicate external side effects unless idempotency and execution identity are explicit | **F/C** OpenAI Symphony; Sourcegraph Agentic Batch Changes; duplicate-side-effect rates **U** |
| Control / durable state | Durable workflow/event-history runtime (for example Temporal) | Persists events and workflow state, supports retries, timers, task queues, and resumption after worker loss | Resuming a workflow is not rollback or recovery of an external side effect; replay/versioning and compensation must be designed separately | **F** Temporal Events/Event History, Tasks, and Durable AI docs; sustained agent recovery outcomes **U** |
| Control / durable state | Staged changeset / canary control object | Gives a multi-repository or high-blast-radius operation a preview, pause, expansion, and rollback decision point | A plan or canary is a review surface; it does not prove every generated change is semantically correct or merge-authorized | **F/C** Sourcegraph Agentic Batch Changes; broad correctness and partial-rollout recovery **U** |
| Execution / isolation | Local repository, branch, and worktree | Agent can inspect and modify a bounded checkout while preserving branch-level review semantics | Filesystem isolation alone does not constrain network, credentials, child processes, or production APIs; worktree isolation is not a release gate | **F** Git/worktree mechanics and GitHub branch model; effective least-privilege operation in agent deployments **U** |
| Execution / isolation | CI runner, ephemeral VM/container, or managed sandbox | Executes code, tests, builds, browser checks, and tool calls in a disposable or scoped environment | Sandbox boundaries depend on mounts, network egress, token injection, MCP/tool behavior, and runner configuration; a green run proves only the checks that ran | **F** GitHub runner/action controls; OpenAI Sandbox Agents docs; escape/exfiltration and environment-drift rates **U** |
| Execution / isolation | Devbox/remote development environment | Gives long-running agents reproducible dependencies, larger compute, and a remotely reachable workspace | Reproducibility and persistence can increase blast radius; environment identity, secret scope, lifecycle cleanup, and cost attribution remain separate concerns | **F/C** first-party managed-runtime and harness material; public denominator for failed or abandoned environments **U** |
| Execution / isolation | Tool gateway / MCP server / browser or API connector | Extends an agent beyond the repository to issue systems, CI, browsers, cloud APIs, and internal services | Tool description is not permission; a connector can receive prompt/log injection and may perform irreversible side effects unless policy, identity, and approval are enforced outside the model | **F** OpenAI tool/MCP and agent-safety docs; custom-server security and bypass rates **U** |
| Verification / evidence | CI checks, tests, linters, type checks, security scanners | Converts a proposed change into machine-readable status and artifacts | “Checks passed” is bounded by test scope and trust in the runner; it is not semantic correctness, user acceptance, or release approval | **F/X** GitHub required-status-check and Actions docs; escaped-defect and false-green rates **U** |
| Verification / evidence | Agent evals, graders, trace-based evaluation | Replays or scores agent trajectories, tool use, task completion, and failure classes | Evaluation results depend on task set, grader quality, version, and reward design; they do not automatically measure production outcomes | **F** OpenAI agent-evaluation and tracing docs; durable correlation to accepted changes **U** |
| Verification / evidence | Code review, independent review, review bot, visual/E2E validation | Adds a second perspective, human inspection, or runtime evidence before integration | Review approval is not a server-side security boundary; a reviewer may verify style or tests without verifying production behavior | **F/C/X** GitHub review/protection docs; Uber visual E2E and review automation case; reviewer burden and defect escape **U** |
| Integration / release | Pull request and branch protection/ruleset | Packages change, discussion, checks, required reviewers, and merge conditions into an auditable object | PR creation/update is not merge; branch protection and required checks may be configured differently per repository; author and approver identity must be distinguished | **F** GitHub protected branches, rulesets, and auto-merge docs; cross-repo policy consistency **U** |
| Integration / release | Merge queue / auto-merge | Serializes eligible changes and merges after policy/check conditions are satisfied | Auto-merge remains conditional on repository policy; it does not imply automatic deployment, rollback, or production authority | **F** GitHub auto-merge and merge-queue docs; frequency of truly autonomous merges **U** |
| Integration / release | Deployment environment, required reviewer, wait timer, custom protection rule | Holds secrets and deployment authority behind environment-specific gates; records deployment history | A deployment approval may gate one environment only; a passed gate must correspond to the exact commit/artifact/configuration/health window deployed | **F** GitHub environments and deployment-control docs; human approval workload and gate bypass incidence **U** |
| Integration / release | Feature flags, canary, staged rollout, kill switch | Limits blast radius and permits controlled exposure or disablement after merge/deploy | A flag or canary is not an undo of external side effects; rollback, data recovery, and compensating actions remain distinct | **F/C** Sourcegraph staged changes and AWS operations docs; recovery success denominators **U** |
| Operations / recovery | Metrics, logs, traces, deployment history, topology maps | Provides context for diagnosis, blast-radius assessment, and post-change comparison | Observability can be stale, incomplete, or injected by an untrusted source; correlation does not prove causal diagnosis | **F/C** AWS DevOps Agent and OpenAI AI-native engineering materials; MTTR/false-diagnosis rates **U** |
| Operations / recovery | Incident/ticket/runbook system | Converts alert or operator report into a durable investigation, escalation, and prevention record | Incident state can diverge from deploy state and agent state; command authority and production mutation must be separately assigned | **F** AWS DevOps Agent operations docs; real autonomous incident-handling prevalence **U** |
| Operations / recovery | Checkpoint, snapshot, rehydration, retry | Restarts an interrupted agent run in a fresh environment while retaining selected context/state | Resumption preserves workflow intent but does not reverse a prior code, deployment, or external side effect; retries need idempotency and a new execution identity | **F** OpenAI Agents SDK state/snapshot/rehydration docs; duplicate side-effect and recovery rates **U** |
| Identity / policy | OAuth scopes, GitHub Apps, delegated agent identity | Assigns a bounded principal to repository, issue, CI, or deployment operations; supports attribution and revocation | Initiator, agent, service account, and deploy actor can be conflated; token possession alone does not establish authorization or approval | **F** Slack OAuth, GitHub Apps, Linear delegation docs; cross-system identity correlation **U** |
| Identity / policy | Branch policy, environment protection, required reviewers/status checks | Enforces repository and release conditions outside the model’s text output | UI approval can be bypassed through an API or mis-scoped workflow; policy must be server-side and tested against untrusted code paths | **F** GitHub protected branches, environments, and agentic-security guidance; policy drift and bypass incidence **U** |
| Identity / policy | Network allow-list, secret withholding, token lifetime, default-deny tool policy | Reduces exfiltration and irreversible side effects; supports revocation after a run | Allow-lists and secret policies age with dependencies; MCP servers, nested agents, and operator workarounds can reopen the path | **F** GitHub coding-agent/security docs; OpenAI safe-runtime docs; escape/exfiltration rates **U** |
| Observability / audit | PR timeline, CI logs, deployment records, issue/session history | Makes the requested change, checks, approvals, and deployment sequence inspectable after the run | Records may be split across systems, mutable, or retained for different periods; a trace without commit/artifact identity cannot prove what shipped | **F** GitHub, Linear, and Slack platform records; cross-system audit completeness **U** |
| Observability / audit | Agent traces, OpenTelemetry events, tool-call logs | Captures prompts, turns, tool approvals/results, handoffs, latency, errors, and policy decisions for debugging and governance | Execution telemetry is not accepted-outcome telemetry; retention, redaction, sampling, and reviewer access determine evidentiary value | **F** OpenAI Agents tracing and safe-runtime docs; AWS cross-layer observability guidance; actual audit usage **U** |
| Observability / economics | Token/model/tool/compute spend attribution | Relates cost to agent, run, environment, workflow, or accepted change; supports budgets and anomaly detection | Token spend alone is not cost per accepted outcome; reviewer time, rollback, incidents, and platform overhead can dominate | **F** AWS cross-cutting and platform-operations guidance; public cost-per-accepted-change denominators **U** |

## Cross-surface hand-offs that must be preserved

The implementation surface is only useful when the hand-off carries enough identity and evidence to connect one plane to the next. Across the Round 1–3 cases, the minimum hand-off fields are:

- **intent and scope**: task/incident ID, repository, target branch, risk class, and stopping condition;
- **authority**: initiating human or system, delegated agent identity, scopes, approval state, and expiry/revocation status;
- **execution identity**: run/session ID, environment/worktree/runner, model and tool versions, network and secret policy;
- **artifact identity**: commit, PR, build artifact, deployment ID, flag/canary cohort, or rollback target;
- **evidence**: tests/evals/reviews, trace/event IDs, logs, check results, and timestamps;
- **recovery semantics**: whether an action is retry, resumption, rollback, recovery, compensation, or escalation;
- **cost and outcome**: run duration, model/tool/compute spend, human active time, accepted result, failure, revert, or incident.

**R — inference**: If these fields cannot be correlated, a workflow may appear end-to-end automated while its actual authorization, verification, and release path remains unproven. This follows from the Round 2 distinction between control and execution planes and Round 3’s separation of release, recovery, and resumption.

## What this index establishes

1. **X**: Current implementations compose several surfaces rather than placing the entire workflow in one agent product. Trigger, durable state, execution, verification, release authority, operations, identity, and evidence are separable concerns.
2. **X**: Chat and webhooks are common ingress mechanisms; issue/session systems and orchestrator queues provide more durable task state; code hosts and deployment environments commonly retain merge/release gates.
3. **X**: Sandboxes, worktrees, runners, and devboxes constrain execution but do not authorize merge or production change.
4. **X**: Verification and observability are cross-cutting. CI status, traces, review, deployment records, and incident history each cover different evidence; none alone proves accepted product outcome.
5. **X**: Least privilege, server-side policy, separate identities, bounded network/secret access, and post-run attribution recur as the main disclosed control mechanisms.
6. **U**: Public evidence does not provide a common denominator for deployment prevalence, human interruption burden, duplicate side effects, policy bypass, escaped defects, rollback/recovery success, or cost per accepted outcome.

## Sources and dates

All links below are first-party capability or case sources accessed **2026-10-05**. Publication dates are included where the source states them.

- Slack: [Events API](https://api.slack.com/apis/connections/events-api), [slash commands](https://api.slack.com/tutorials/your-first-slash-command), [Workflow Builder](https://api.slack.com/workflows).
- Linear: [Webhooks](https://linear.app/developers/webhooks), [Agent Interaction](https://linear.app/developers/agent-interaction), [Agents getting started](https://linear.app/developers/agents).
- GitHub: [protected branches](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches), [auto-merge](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/automatically-merging-a-pull-request), [deployments and environments](https://docs.github.com/en/actions/deployment/targeting-different-environments/using-environments-for-deployment), [control deployments](https://docs.github.com/en/actions/managing-workflow-runs-and-deployments/managing-deployments/control-deployments), [securely using `pull_request_target`](https://docs.github.com/en/actions/reference/security/securely-using-pull_request_target), [agentic security principles](https://github.blog/ai-and-ml/github-copilot/how-githubs-agentic-security-principles-make-our-ai-agents-as-secure-as-possible/).
- OpenAI: [Sandbox Agents](https://developers.openai.com/api/docs/guides/agents/sandbox), [guardrails and human review](https://developers.openai.com/api/docs/guides/agents/guardrails-human-review), [agent evaluations](https://developers.openai.com/api/docs/guides/agents/evals), [tracing](https://developers.openai.com/api/docs/guides/agents-api/tracing), [safe Codex runtime](https://openai.com/index/running-codex-safely/), [Agents SDK state and rehydration](https://openai.com/index/the-next-evolution-of-the-agents-sdk/).
- Sourcegraph: [Agentic Batch Changes](https://sourcegraph.com/docs/agentic-batch-changes).
- Temporal: [Events and Event History](https://docs.temporal.io/encyclopedia/event-history), [Tasks](https://docs.temporal.io/tasks), [Durable AI](https://temporal.io/blog/durable-ai).
- AWS: [DevOps Agent production operations](https://docs.aws.amazon.com/devops-agent/latest/userguide/working-with-devops-agent-production-operations-index.html), [cross-cutting agentic-AI concerns](https://docs.aws.amazon.com/prescriptive-guidance/latest/govern-architect-agentic-ai/cross-cutting-concerns.html), [platform operations](https://docs.aws.amazon.com/prescriptive-guidance/latest/agent-ops-maturity-roadmap-for-enterprise-ai/platform-operations.html).
- Uber: [Running a Software Factory Efficiently at Uber Scale](https://www.uber.com/gb/en/blog/efficient-software-factory/), Aug. 27, 2026 (self-reported case observation).

## Open questions carried forward

- Which surface is the authoritative source of task state after a change leaves the issue/session system?
- How often do public workflows correlate agent identity, human identity, commit, artifact, deployment, and incident records end to end?
- How often are chat/webhook triggers deduplicated and replay-safe in production?
- What is the measured human active time when review moves from code inspection to evidence and policy inspection?
- Do sandbox and MCP boundaries hold under nested agents, browser automation, custom runners, and evolving network policies?
- What is the denominator for autonomous merge, release, remediation, rollback, and successful recovery?
