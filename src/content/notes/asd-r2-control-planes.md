---
title: "Round 2 — Control planes and human/agent boundaries"
summary: "Round 2 研究：各流程家族如何接收工作、保存状态、执行工具、执行权限、等待人工、产出审计证据，以及如何把发布权交给人或策略系统（2026-10-05 核实）。"
publishedAt: "2026-10-05T12:00:00-08:00"
category: "长文"
tags: ["agents","software-factory","research"]
parent: "agentic-software-delivery"
---

**Status**: current evidence note, Round 2; verified 2026-10-05.\
**Scope**: how current workflow families receive work, persist state, execute tools, enforce permissions, pause for people, produce audit evidence, and hand release authority to humans or policy systems.\
**This note does not select or design a future environment.** It records mechanisms and the strength/limits of the evidence.

## Working distinction

A **control plane** is the surface that owns task state, routing, policy, approvals, or recovery. An **execution plane** is where the agent-directed work actually runs: a local process, worktree, VM/container, cloud sandbox, CI runner, or production-facing tool. A chat message, issue, pull request, or event can be the *trigger* without being the authoritative control plane.

This distinction is useful because the same workflow family can move its control plane: a user prompt can create an issue; an issue can create a durable agent session; the session can produce a PR; branch protection and deployment environments can still retain merge/release authority.

## Lifecycle mapping

| Lifecycle stage | Observed control-plane objects | Agent boundary visible in current sources | Evidence status |
| - | - | - | - |
| Intent / intake | Slack slash command or event, Linear issue/delegation, GitHub issue/PR, project-management ticket | User or system supplies text/context; app decides whether to enqueue work | **F** platform mechanics; **U** how often these triggers drive production engineering |
| Plan / scope | Agent session state, Sourcegraph plan + canary, ticket status, orchestration queue | Agent proposes scope; human can revise/approve before publication or expansion | **F/C** in first-party docs; efficacy/general adoption **U** |
| Execute / modify | Worktree, CI runner, VM/container, managed sandbox, tool/MCP calls | Tool permissions, repository scope, network/filesystem mounts, credential policy constrain side effects | **F** capability/configuration; real least-privilege operation **U** |
| Verify | Test/CI checks, code review, guardrails, independent review, observability gates | Agent can read/repair failures; policy or reviewer decides whether evidence is sufficient | **F** checks/gates; quality impact **U** |
| Integrate / merge | Protected branch/ruleset, required reviews/status checks, merge queue, auto-merge | Agent may open/update PR and enable auto-merge, but merge is conditional on repository policy | **F** GitHub mechanics; deployment outcomes by workflow **U** |
| Release / deploy | GitHub environment, required reviewer, wait timer, custom protection rule, deployment history | Secrets are withheld until protection passes; external system may approve/reject | **F** platform mechanics; actual human workload **U** |
| Operate / recover | Alert/event stream, issue/ticket state, durable workflow event history, checkpoints/snapshots | Agent receives event, retries or resumes; high-risk mutation may pause for approval | **F** runtime/control capabilities; sustained production reliability **U** |
| Audit / feedback | PR timeline, CI logs, deployment records, trace, event history, agent-session activities | Evidence can be inspected after the run; retention, completeness, and cross-system correlation vary | **F** available records; whether teams actually audit them **U** |

## Trigger and intake surfaces

### Slack / chat as trigger or human-facing control surface

Slack’s Events API delivers subscribed events to an app, requires acknowledgement, scopes visibility through OAuth permissions, and recommends decoupling ingestion from processing with a queue. Slash commands send an HTTP POST to an app-defined endpoint; Workflow Builder supports no-code triggers and custom steps. These are concrete **event/interaction ingress mechanisms**, not proof that the resulting agent has repository or deployment authority ([Slack Events API](https://api.slack.com/apis/connections/events-api), [Slash commands](https://api.slack.com/tutorials/your-first-slash-command), [Workflow Builder](https://api.slack.com/workflows)).

- **F — direct fact**: Slack can route a user command or subscribed event to an app, and the app’s OAuth scopes limit the events it can receive.
- **F — direct fact**: Slack requires a fast acknowledgement (the Events API guidance says HTTP 2xx within three seconds) and recommends queueing work after receipt.
- **R — inference**: Chat is best classified as a trigger and conversational status surface unless a separate service makes it authoritative for task state and side effects.
- **U — unknown**: Public Slack docs do not show how engineering organizations bind a chat-triggered agent to durable task identity, idempotency, repository authorization, or release approval in production.

### Issue/project systems as durable intake and status surface

Linear exposes organization/team webhooks for issue, comment, project and related changes. It signs payloads, includes delivery IDs/timestamps, retries failed deliveries, and recommends signature/timestamp verification. Its Agent Interaction API creates an `AgentSession` when a human delegates or mentions an agent; session states communicate working, waiting, error, or completion, and the issue remains human-owned while the agent acts as delegate ([Linear webhooks](https://linear.app/developers/webhooks), [Agent Interaction](https://linear.app/developers/agent-interaction), [Agents getting started](https://linear.app/developers/agents)).

- **F**: Linear provides a durable issue object plus signed event delivery and visible agent-session lifecycle.
- **F**: In the Agents preview, assigning an issue to an app sets the app as `delegate`, preserving a human owner; access can later be changed or revoked by workspace admins.
- **R**: An issue tracker can act as a control plane when task identity, status, delegation, and event delivery are durable there; a webhook alone is only an event transport.
- **U**: The public preview docs do not establish adoption, reliability under missed/duplicate events, or whether issue state is treated as the source of truth after a PR or deployment exists.

## Planning, staged rollout, and change control

Sourcegraph Agentic Batch Changes provides a concrete staged control model for broad changes: the agent researches repositories, proposes scope and a canary, runs on one repository, shows a diff, publishes a draft changeset, pauses between stages, and then expands. It can monitor CI and conflicts and iterate, but the docs say merge occurs on the code host or supported changeset view; the agent cannot merge from the conversation ([Agentic Batch Changes](https://sourcegraph.com/docs/agentic-batch-changes)).

- **F/C**: A plan, canary, draft publication, human checkpoint, staged expansion, and CI/conflict hooks are documented product behavior (D1/D2 capability/pilot posture; the docs do not provide independent production rates).
- **F**: Fetching CI logs and automatic fixes require explicit changeset hooks and credentials; detecting a failed check does not automatically configure remediation ([configuration](https://sourcegraph.com/docs/agentic-batch-changes/configuration)).
- **R**: Separating “detect failure” from “authorize remediation” is a recurring control boundary: observation does not itself grant write access.
- **U**: The docs do not disclose false-positive rates, canary representativeness, human review time, or the fraction of rollouts halted after the canary.

## Repository and PR authority

GitHub protected branches/rulesets can require pull-request reviews, code-owner review, status checks, signed commits, conversation resolution, and up-to-date branches. Auto-merge is conditional: it merges only after required reviews and checks pass, and can be disabled by later pushes or base-branch changes ([protected branches](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches), [standardizing pull requests](https://docs.github.com/en/pull-requests/reference/managing-and-standardizing-pull-requests), [auto-merge](https://docs.github.com/en/pull-requests/how-tos/merge-and-close-pull-requests/automatically-merging-a-pull-request)).

- **F**: Repository policy can retain merge authority outside the agent. Required checks must pass on the current commit; stale approvals/checks may not satisfy the rule ([status checks troubleshooting](https://docs.github.com/en/pull-requests/how-tos/merge-and-close-pull-requests/troubleshooting-required-status-checks)).
- **F**: A GitHub App is installed with explicit organization/repository permissions and selectable repository scope; permissions can later be reviewed, reduced, suspended, or revoked ([using GitHub Apps](https://docs.github.com/en/apps/using-github-apps/about-using-github-apps), [reviewing installed apps](https://docs.github.com/en/apps/using-github-apps/reviewing-and-modifying-installed-github-apps)).
- **R**: “Agent can create/update a PR” and “agent can merge protected code” are separate authority claims. Auto-merge is a policy-mediated action, not evidence of unrestricted agent merge authority.
- **U**: Public docs do not tell us how many agent-authored PRs are actually auto-merged, how often human review catches defects, or whether an agent identity is distinguishable from a human identity in every deployment.

## CI/CD, release gates, credentials, and rollback

GitHub Actions environments can require named reviewers, wait timers, branch/tag restrictions, and custom GitHub-App protection rules. Jobs cannot start, and environment secrets cannot be accessed, until required protection rules pass. Custom rules can consult observability, ITSM, security, or code-quality systems. Concurrency groups can serialize deployment jobs. Deployment history and workflow logs remain inspectable ([Deployments and environments](https://docs.github.com/en/actions/reference/workflows-and-actions/deployments-and-environments), [control deployments](https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/control-deployments), [deployment management](https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments)).

- **F**: The platform separates “job is eligible to run” from “job can access environment secrets”; both are gated by environment protection.
- **F**: A custom external protection app can approve/reject based on health metrics, a vulnerability scan, an approved ticket, or other configured conditions.
- **R**: Release authority can be decomposed into branch merge, deployment eligibility, secret release, and external health approval; a system may automate one without automating the others.
- **U**: The documentation establishes available gates and records, not the quality of the gate predicates, rollback correctness, or human response time.
- **U**: “Rollback” is not implied by deployment history or a wait timer. A report must find case-specific rollback mechanisms and evidence rather than treating a recorded deployment as reversible.

## Harness, sandbox, and execution-plane boundaries

OpenAI’s current sandbox guidance explicitly separates the harness (control plane around the model) from sandbox compute (execution plane). The harness owns model calls, tool routing, handoffs, approvals, tracing, recovery, and run state; the sandbox owns filesystem access, commands, packages, ports, snapshots, and mounted data. The guidance says auth, billing, audit logs, human review, and recovery state can remain outside the container while the sandbox uses narrow credentials and mounts ([Sandbox Agents](https://developers.openai.com/api/docs/guides/agents/sandboxes)).

- **F**: A documented runtime split exists between orchestration/policy state and model-directed compute.
- **F**: The sandbox supports snapshots/resumable state and controlled access to external systems; this is a capability description, not a production deployment result.
- **R**: The split gives a useful analysis boundary: a compromised or reset execution workspace need not own the durable approval, identity, billing, and audit state.
- **U**: The public guide does not establish isolation strength against all tool/MCP paths, nor how organizations reconcile sandbox identity with repository and cloud identities.

OpenAI’s Agents SDK guardrail/approval guide makes the side-effect boundary explicit: guardrails validate input/output/tool behavior; a human approval can interrupt before a sensitive tool call, return resumable state, and later resume the same run. It warns that agent-level input/output guardrails do not automatically cover every agent in a manager workflow, so checks must be placed at the side-effecting tool boundary ([Guardrails and human review](https://developers.openai.com/api/docs/guides/agents/guardrails-approvals)).

- **F**: Approval can be a first-class interruption with a resumable run state, rather than a new conversational turn.
- **F**: Coverage depends on attachment point; a guardrail on one agent does not necessarily protect every handoff or hosted tool.
- **R**: “Human-in-the-loop” is only meaningful when the approval is attached to the exact side effect and identity/policy context being authorized.
- **U**: This is SDK behavior and guidance; no public evidence here shows how often real software factories use or audit these approval interruptions.

## Durable orchestration, recovery, and audit

Temporal documents durable Workflow Execution: external events, timers, signals, and activity results are appended to an Event History; workers replay that history to recover state after crashes; the append-only history also serves as an audit log ([Events and Event History](https://docs.temporal.io/encyclopedia/workflow/workflow-execution/event), [Tasks](https://docs.temporal.io/tasks)). Temporal’s AI documentation explicitly describes multi-day waits for a human approval and resumption after crashes, but this is a platform capability and example ecosystem, not evidence that software delivery teams use it for agent factories ([Durable AI](https://docs.temporal.io/ai)).

- **F**: Durable orchestration can preserve workflow state across worker failure and human wait periods.
- **F**: An event history can reconstruct workflow progress and support debugging/audit.
- **R**: Long-running agent workflows need at least two different records: business/task state (what should happen) and execution history (what did happen, including retries and approvals). Conflating them makes recovery and accountability ambiguous.
- **U**: Public docs do not establish how model nondeterminism, prompt/tool versioning, secret rotation, or duplicate side effects are handled in real software-delivery deployments.

## Control-plane comparison by workflow family

| Round-1 family | Likely authoritative object | Typical trigger surface | Human boundary visible in sources | Release authority observed |
| - | - | - | - | - |
| A Interactive session | conversation/session plus local repo state | prompt, IDE/CLI | continuous steering; tool approval varies | normal repository process |
| B Async task-to-PR | task/run + branch/PR | issue, PR comment, delegated task | review PR and checks | code host policies |
| C Ticket-controlled persistent agents | issue/ticket + durable agent session | ticket assignment/status/webhook | inspect plan/status; intervene on escalation | external repo/deploy policy |
| D Agent-first repository factory | repository rules + agent/harness state | intent/spec/product feedback | govern rules, review evidence, handle exceptions | varies; public evidence often incomplete |
| E Event-driven lifecycle factory | event/alert + orchestrator state | CI failure, alert, bug, maintenance event | policy-defined escalation | existing CI/deploy/incident controls |
| F Staged batch change | plan + canary + changesets | broad change objective | approve scope/canary/rollout stages | code host merge; docs explicitly retain this boundary |
| G Enabling runtime substrate | durable run/session + external app state | application task/API | application-defined approval and release policy | none inherent in runtime |

The table is a **cross-case analytical mapping (R)**, not a vendor taxonomy. Several implementations compose multiple objects; e.g., an issue can trigger a durable run that creates a PR, while GitHub environments retain deployment authority.

## Evidence gaps and anti-overclaim rules

1. **Capability ≠ operation.** Docs prove that Slack, Linear, GitHub, Sourcegraph, OpenAI, or Temporal expose a control primitive. They do not prove that an organization uses it continuously or safely.
2. **Approval ≠ review quality.** A required reviewer or guardrail proves a pause/decision point exists, not that the reviewer inspected the right evidence or caught defects.
3. **Audit record ≠ complete auditability.** PR timelines, traces, deployment history, and event histories may be retained separately; public docs do not establish cross-system correlation, retention periods, or tamper resistance.
4. **Sandbox ≠ least privilege.** A sandbox can isolate files/processes, but effective authority also depends on mounted secrets, network egress, GitHub App scopes, cloud identity, and tool/MCP implementation.
5. **Auto-merge ≠ autonomous release.** Protected-branch auto-merge and environment-gated deployment are distinct controls; a case must identify both before claiming end-to-end autonomy.
6. **Recovery ≠ rollback.** Resuming an agent run after a crash is different from reverting a code/deployment side effect. Keep those mechanisms separate.
7. **Vendor repetition is not independent replication.** Several products may describe similar control surfaces because the mechanism is common or because the language is copied; neither establishes outcome superiority.

## Unknowns carried to later rounds

- How many current production workflows use chat as the authoritative task/control plane versus as a notification surface.
- Whether issue/session state remains the source of truth after code-host and deployment state diverge.
- How agent identities, human identities, and delegated authority are represented in audit logs across Slack/Linear/GitHub/CI/cloud systems.
- Real rates of approval interruption, escalation, rejected side effects, auto-merge, rollback, and credential-denial events.
- Whether sandbox and harness boundaries survive hosted tools, MCP servers, browser automation, and self-hosted runners.
- How teams prove that a release gate evaluated the same commit, artifact, configuration, and health window that was actually deployed.
- How durable runtimes prevent duplicate external side effects during retry/resume and how model/tool version changes affect replay.
- How much human review time is shifted from code inspection to plan, policy, evidence, and exception management.

## Source register

- Slack, *Events API*; *Slash commands*; *Workflow Builder* — first-party platform docs, accessed 2026-10-05; E2 capability evidence.
- Linear, *Webhooks*; *Developing the Agent Interaction*; *Getting started with Agents* — first-party developer docs, accessed 2026-10-05; E2 capability / preview evidence.
- Sourcegraph, *Agentic Batch Changes*; *Configuration and administration* — first-party product docs, accessed 2026-10-05; E2 capability and staged-control evidence.
- GitHub, *Protected branches*; *Managing and standardizing pull requests*; *Automatically merging a pull request*; *Deployments and environments*; *Control deployments*; *Using GitHub Apps* — first-party docs, accessed 2026-10-05; E2 platform-policy evidence.
- OpenAI, *Sandbox Agents*; *Guardrails and human review*; *Evaluate agent workflows* — first-party API docs, accessed 2026-10-05; E2 runtime/approval/tracing capability evidence.
- Temporal, *Events and Event History*; *Tasks*; *Durable AI* — first-party docs, accessed 2026-10-05; E2 durable-execution capability evidence.

## Round-2 status

This note validates that control planes and boundaries are **orthogonal to workflow-family labels**. The strongest current public evidence describes available mechanisms and explicit product boundaries; it is much weaker on sustained production adoption, reviewer workload, failure rates, and autonomous release/rollback outcomes. Those gaps should remain visible in the synthesis rather than being filled by product language.
