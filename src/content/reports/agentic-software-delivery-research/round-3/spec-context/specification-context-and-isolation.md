# Round 3 — Specification, context, handoffs, and execution isolation

**Research slice:** local nodes that determine whether an agent receives a bounded, understandable task and can execute it in a reproducible, permissioned workspace. The slice covers requirements/specification, decomposition, repository knowledge and policy context, harness design, inter-agent handoffs, and worktree/devbox/sandbox isolation.

**Currentness:** assessed against the Round 1 and Round 2 records at the project cutoff, **2026-10-05**. This note uses only the workflow families and control-plane distinctions established in those rounds. It describes observed practices and evidence gaps; it does not select or recommend a future environment.

**Evidence labels:** F = direct fact; C = named case observation; X = cross-case pattern; R = reasoned inference; H = testable hypothesis; U = unknown/insufficient evidence. **D0–D4** indicate concept, demo/prototype, pilot/internal trial, sustained production practice, and independently corroborated production evidence. A product document can establish a mechanism without establishing D3/D4 operation.

## What this node study is about

The local nodes are often described as separate features, but the cases show a causal chain:

```text
goal / signal
  → specification and acceptance boundary
  → decomposition and assignment
  → context and policy package
  → isolated execution workspace
  → structured handoff / evidence
  → next agent, reviewer, or repository gate
```

The chain is not necessarily serial. An issue can be decomposed after repository research; a reviewer can send work back into the same workspace; an alert can create a new task without a product specification. The useful comparison unit is therefore **mechanism + control-plane object + execution boundary + evidence**, rather than a product name.

## Specification and acceptance boundary

### Observed mechanisms

- **Issue or TODO as a thin objective.** Google Jules can start from a TODO or GitHub issue and return a pull request; the public description does not require a separately versioned design specification ([Google, *Meet Jules Tools*, 2025-10-02](https://developers.googleblog.com/en/meet-jules-tools-a-command-line-companion-to-googles-async-coding-agent/)). **F/C, D2 capability/early product evidence.**
- **Intent-driven elaboration.** AWS AI-DLC describes an AI-led planning stage in which the system asks questions, proposes a plan and waits for human validation at important decisions. Its `Units of Work`, `Mob Elaboration`, and `Mob Construction` terms are AWS-specific method vocabulary ([AWS, *AI-driven development life cycle*, 2025-07-31](https://aws.amazon.com/blogs/devops/ai-driven-development-life-cycle/)). **F/C, D2 method/pilot evidence.**
- **Plan and dependency-aware task tree.** Symphony describes an agent inspecting a codebase and connected work sources, producing a plan, then generating a dependency-aware task tree for execution ([OpenAI, *Symphony*, 2026-04-27](https://openai.com/index/open-source-codex-orchestration-symphony/)). **F/C, D3 internal practice claim / D2 open specification.**
- **Research, canary, then staged scope.** Sourcegraph Agentic Batch Changes documents repository research, an explicit plan, a one-repository preview/canary, and staged changesets before broad rollout ([Sourcegraph, *Agentic Batch Changes*, accessed 2026-10-05](https://sourcegraph.com/docs/agentic-batch-changes)). **F, D2 capability evidence.**

### Boundaries and failure modes

- **F/X:** The sources put humans at problem selection, ambiguity resolution, architecture/risk tradeoffs, and acceptance of the plan or canary. An agent accepting an issue proves intake, not requirements comprehension. (Round 2 node map; AWS, Symphony, Sourcegraph.)
- **R:** A plan is only a control artifact when its scope, assumptions, acceptance tests, and authority to fan out are persisted and later compared with the produced changes. Public material often describes a plan but does not state whether it is immutable, versioned, or trace-linked to tests.
- **Failure modes observed or explicitly exposed:** underspecified issues; wrong repository/path selection; hidden dependencies; an agent-generated task tree that creates duplicate or incompatible work; a canary that is not representative; broad fan-out before a human sees the first result.
- **U:** Public cases rarely report clarification rate, plan-rejection rate, decomposition correction rate, or the fraction of tasks whose acceptance criteria were generated rather than supplied by a human. They also do not establish whether a richer specification improves accepted outcomes across repository types.

### Comparison by workflow family

| Family | Specification/control object | Typical human boundary | Evidence state |
|---|---|---|---|
| A Interactive session | Prompt, issue, conversation and local plan | Continuous clarification; developer decides when scope is sufficient | F/C, D2–D3 mechanism evidence |
| B Async issue-to-PR | Issue/TODO/PR comment plus remote run | Submit objective, review returned diff and checks | F/C, D2 mechanism evidence |
| C Ticket orchestrator | Ticket state plus persisted plan/task tree | Approve or revise scope, priority and dependencies | F/C, D2–D3 self-reported practice |
| D Agent-first factory | Product intent, repository rules and feedback artifacts | Specify intent and architectural invariants; handle exceptions | C, D3 self-reported internal case |
| E Event-driven factory | Alert/PR/CI event plus generated remediation objective | Set event policy and escalation; resolve risk/incident meaning | C, D2–D3 cases |
| F Staged batch change | Broad objective, plan, canary and changeset stages | Approve canary and each rollout boundary | F, D2 product evidence |
| G Runtime substrate | Application task and external durable state | Application chooses whether a plan/approval is required | F, D1–D2 capability evidence |

The family comparison supports **X** that “specification” is not one artifact: it may be an issue, a plan, a task graph, a canary, or an event-derived objective. It remains **U** how often these artifacts are authoritative after execution begins.

## Decomposition, assignment, and handoffs

### Mechanisms

- Symphony maps each open work item to a dedicated workspace and can produce dependency-aware subtasks. The ticket remains the work-control surface while agents execute in their assigned workspaces ([OpenAI, 2026-04-27](https://openai.com/index/open-source-codex-orchestration-symphony/)). **F/C, D3 claim.**
- CAID uses a manager agent, a dependency graph, isolated Git worktrees, structured JSON instructions, branch completion/merge, plan updates, and tests. The source reports benchmark results and an ablation where removing worktree isolation reduces performance ([Geng et al., *Effective Strategies for Asynchronous Software Engineering Agents*, 2026-04-27](https://www.openhands.dev/blog/asynchronous-software-engineering-agents)). **F/C, D1 research prototype.**
- Agyn models coordinator, research, implementation, and review roles with isolated sandboxes and structured communication ([Benkovich & Valkov, *Agyn*, 2026-02-01](https://arxiv.org/abs/2602.01465)). **F/C, D1 prototype; production-use language is a design claim.**
- Phoenix uses a label-driven GitHub webhook state machine, six named roles, a baseline test run, and a PR-only output boundary ([Koech et al., *Phoenix*, 2026-06-18](https://arxiv.org/abs/2606.20243)). **F/C, D2 bounded pilot.**
- Skill-as-API keeps a skill body inside its owner process and exposes name, description, typed I/O, and trust tier. Its PR-review case demonstrates a disclosure boundary between agents ([Zhao et al., *Skill-as-API*, 2026-09-01](https://arxiv.org/abs/2609.01677)). **F/C, D1 protocol/case study.**

### Handoff contract

Across these cases, a useful handoff has at least five observable parts (**R**, derived from the cited implementations):

1. **Objective and scope** — what the receiving agent is asked to change or investigate.
2. **Dependencies and authority** — prerequisites, allowed repositories/branches, and whether the receiver may edit, create a PR, or only report.
3. **Context package** — files, history, artifacts, tool schemas, policy, and secrets scope actually made available.
4. **Evidence contract** — tests, baseline comparison, screenshots, review criteria, or expected structured output.
5. **State transition** — how success, failure, retry, escalation, cancellation, and partial completion are recorded.

The cases expose different subsets of this contract. CAID and Agyn make role and communication structure explicit; Phoenix makes state transitions and baseline checks explicit; Skill-as-API makes disclosure and trust explicit; Symphony makes durable task ownership explicit. No cited case supplies a common handoff standard or proves that structured handoffs outperform free-form collaboration in production (**U**).

### Handoff failure modes

- **Lost assumptions:** the next agent receives a task tree or diff without the original product rationale or rejected alternatives.
- **Stale plan:** a merge or runtime observation invalidates downstream subtasks, but the queue continues from the old dependency graph.
- **Duplicate side effects:** retries or parallel workers repeat an external action because idempotency is not part of the handoff.
- **Authority confusion:** a reviewer can propose a fix but the orchestrator treats a passing review as permission to merge or deploy.
- **Disclosure leakage:** a specialized agent receives credentials, proprietary prompts, or unrelated repository context merely because the manager forwarded its whole transcript.
- **False independence:** two agents are called “independent” while sharing the same context, model, generated tests, or unverified upstream claims.

The public evidence supports the existence of the mechanisms; it does not give rates for these failures (**U**).

## Repository context, knowledge, and policy

OpenAI’s harness engineering case reports repository-readable guidance, mechanical architecture rules, custom linters/structural tests, CI feedback, and feeding user bugs/review findings back into documentation and tooling ([OpenAI, *Harness engineering*, 2026-02-11](https://openai.com/index/harness-engineering/)). **F/C, D3 self-reported internal practice.** This is stronger than merely placing more text in a prompt: the repository and toolchain are made part of the agent’s operating environment.

OpenAI’s runtime materials separate the harness from sandbox compute. The harness owns model calls, tool routing, handoffs, approvals, tracing, recovery, and run state; the sandbox owns filesystem/process/package/port access, snapshots, and mounted data ([OpenAI, *Sandbox Agents*, accessed 2026-10-05](https://developers.openai.com/api/docs/guides/agents/sandboxes); [Agents SDK, 2026-04-15](https://openai.com/index/the-next-evolution-of-the-agents-sdk/)). **F, D1–D2 capability evidence.**

The control-plane review also records an important distinction: Slack, Linear, GitHub, CI and alerting systems provide event/interaction or state primitives, but their capability does not show that the resulting agent has repository or deployment authority. **F/R, D2 capability evidence; U on operating practice.**

### Context dimensions to record

For each case, context should be recorded as separate dimensions, not one “context quality” score (**R**):

- **Repository context:** source tree, history, generated files, dependency graph, neighboring services, branch state.
- **Normative context:** specification, `AGENTS.md`/rules, architecture invariants, security policies, ownership and review rules.
- **Operational context:** CI results, runtime logs, screenshots, alerts, deployment state, user feedback.
- **Tool context:** available commands, MCP/tool schemas, browser or cloud capabilities, rate limits and side-effect descriptions.
- **Identity context:** agent identity, delegated human identity, repository/cloud scopes, secret mounts and audit principal.
- **Temporal context:** commit/version, model/tool version, stale caches, prior failed attempts, and the freshness of retrieved artifacts.

**U:** The public cases rarely measure retrieval omissions, stale-rule frequency, context size, or the human time needed to maintain repository guidance. “Agent saw the repository” is therefore not evidence that it saw the authoritative context.

## Execution isolation and harness boundaries

### Worktrees and branch isolation

CAID creates an isolated Git worktree per engineer agent, uses branch completion and merges, and reports a performance drop when isolation is removed. **F/C, D1.** This makes concurrent edits separable and gives a concrete handoff artifact (branch/commit), but the benchmark does not show conflict behavior in a live multi-team repository or establish that worktree isolation is sufficient for dependency, credential, or network isolation.

Symphony maps each ticket to a dedicated workspace and restarts crashed or stalled agents. **F/C, D2–D3.** The workspace is durable at task level, but the source does not fully specify filesystem, network, or credential isolation.

### VM, container, and managed sandbox

Jules uses a temporary VM for an asynchronous task and returns a PR; GitHub Copilot coding agent documents a cloud development environment that runs repository tests and pushes PR updates; OpenAI’s sandbox guidance documents snapshots/resumable state and controlled external access. **F/C, D2 capability and product evidence.** These are distinct guarantees:

1. process/filesystem separation;
2. repository/branch separation;
3. network and package-install controls;
4. secret and cloud-identity separation;
5. durable state and recovery after workspace loss.

**R:** Calling an environment a “sandbox” proves none of the other four properties unless the case specifies them. The Round 2 control-plane note explicitly records **sandbox ≠ least privilege**: mounted secrets, egress, GitHub App scopes, cloud identity and hosted tools/MCP paths determine effective authority.

### Harness versus execution plane

The harness/sandbox split provides an analytical boundary (**R**): durable approval, identity, billing, audit, and recovery state can remain outside a resettable workspace. An execution failure need not erase the business/task state. However, approval must be attached to the exact side effect and identity being authorized. OpenAI’s guardrail guidance states that agent-level input/output checks do not automatically protect every agent in a manager workflow; checks must be placed at the side-effecting tool boundary ([OpenAI, *Guardrails and human review*, accessed 2026-10-05](https://developers.openai.com/api/docs/guides/agents/guardrails-approvals)). **F/R, D2 capability guidance.**

Temporal’s event history and durable workflow documentation adds a second boundary: business/task state (“what should happen”) versus execution history (“what happened, including retries and approvals”). **F/R, D2 capability evidence; U on adoption in software factories.** [Temporal, *Events and Event History* and *Durable AI*, accessed 2026-10-05](https://docs.temporal.io/encyclopedia/workflow/workflow-execution/event).

## Cross-family mechanism matrix

| Mechanism | A Interactive | B Async PR | C Ticket orchestrator | D Agent-first factory | E Event-driven | F Staged batch | G Runtime substrate |
|---|---|---|---|---|---|---|---|
| Explicit spec/plan | conversational, often ephemeral | issue/PR objective; variable | persisted plan/task tree | intent + repository rules | event-derived objective | plan + canary | app-defined |
| Decomposition | human steers | one task per run | scheduler/task graph | agent-authored task flow | specialized event handler | staged fan-out | subagents/parallel sandboxes |
| Context source | local repo + human | repo + task | ticket, repo, connected sources | repo rules, tests, feedback | event payload + operational systems | multi-repo research | app-provided state |
| Handoff artifact | conversation/diff | PR/run | ticket state/workspace/PR | rule/tool change + PR | event/run/result | changeset stage | checkpoint/snapshot |
| Isolation | local process/worktree | temporary VM/cloud workspace | dedicated persistent workspace | harness + repo constraints | managed agent environment | per-repo/stage workspace | sandbox/snapshot |
| Main failure boundary | human interruption | bad scope or review overload | stale queue/dependency state | architectural drift/rule overfit | event loops/alert storms | incomplete fan-out/conflicts | duplicate side effect on retry |
| Evidence state in current records | C/D2–D3 | F/C/D2 | C/D2–D3 | C/D3 self-report | C/D2–D3 | F/D2 | F/D1–D2 |

This matrix supports **X** that specification, context, handoff, and isolation are cross-cutting mechanisms rather than properties of one workflow family. It also supports **R** that the control-plane object determines which handoff state survives an agent session: conversation, PR, ticket, event, staged changeset, or external durable run.

## Evidence boundary and unresolved questions

### What the evidence supports

- **F/X:** Current systems expose multiple ways to specify and decompose work: issue, intent-driven plan, dependency graph, event state machine, and staged canary.
- **X:** Worktree/VM/container/sandbox isolation appears repeatedly across asynchronous and multi-agent cases, but the documented guarantees differ.
- **X/R:** Context engineering includes executable rules, structural checks, tool schemas, and operational evidence—not only prompt text.
- **X/R:** A handoff becomes auditable when it carries objective, authority, context, evidence requirements, and a durable state transition.
- **F/R:** Harness and execution-plane separation is an explicit runtime design in current platform documentation; its production safety depends on identity, egress, mounted data and side-effect guards.

### Failure and counterevidence requirements for later rounds

Later case work should actively search for: wrong plans, planner localization errors, stale context, worktree merge conflicts, credentials denied or overbroad, sandbox escapes, duplicated actions after retry, rule overfitting, and architectural drift. Phoenix already reports incorrect paths, WAF filtering, token expiry, permission boundaries and flaky CI in a bounded pilot; OpenAI’s harness account explicitly leaves long-term coherence unresolved. These are **C/F, D2–D3 case limits**, not general rates.

### Unknowns

1. What proportion of production workflows maintain a versioned specification that remains authoritative through merge and release?
2. How often do agents ask for clarification versus silently choosing an interpretation, and how does that vary by workflow family?
3. Are task graphs and structured JSON handoffs more reliable than conversation in sustained production, after accounting for task complexity and engineering effort?
4. How frequently do parallel worktrees cause semantic conflicts that ordinary Git conflict detection cannot catch?
5. Which context omissions most predict failed or reverted changes: repository files, rules, history, operational logs, or identity/tool constraints?
6. How do hosted tools, MCP servers, browser automation and self-hosted runners alter the effective sandbox boundary?
7. How are agent identity, delegated human authority, secrets, and audit records correlated across Slack/Linear/GitHub/CI/cloud systems?
8. What are the rates of retry-induced duplicate side effects, stale checkpoints, and replay failures after model/tool version changes?
9. Does feedback-to-rule automation improve accepted outcomes or merely accumulate brittle instructions and test burden?
10. What human time moves upstream from code editing into specification, context curation, policy maintenance, and exception handling?

## Source register

- OpenAI, *Harness engineering*, 2026-02-11 — [https://openai.com/index/harness-engineering/](https://openai.com/index/harness-engineering/). **C, D3 self-reported internal case.**
- OpenAI, *An open-source spec for Codex orchestration: Symphony*, 2026-04-27 — [https://openai.com/index/open-source-codex-orchestration-symphony/](https://openai.com/index/open-source-codex-orchestration-symphony/). **F/C, D2–D3 claim.**
- Google, *Meet Jules Tools*, 2025-10-02 — [https://developers.googleblog.com/en/meet-jules-tools-a-command-line-companion-to-googles-async-coding-agent/](https://developers.googleblog.com/en/meet-jules-tools-a-command-line-companion-to-googles-async-coding-agent/). **F/C, D2 capability/early product.**
- AWS, *AI-driven development life cycle*, 2025-07-31 — [https://aws.amazon.com/blogs/devops/ai-driven-development-life-cycle/](https://aws.amazon.com/blogs/devops/ai-driven-development-life-cycle/). **F/C, D2 method evidence.**
- Sourcegraph, *Agentic Batch Changes*, accessed 2026-10-05 — [https://sourcegraph.com/docs/agentic-batch-changes](https://sourcegraph.com/docs/agentic-batch-changes). **F, D2 capability evidence.**
- Geng et al., *Effective Strategies for Asynchronous Software Engineering Agents*, 2026-04-27 — [https://www.openhands.dev/blog/asynchronous-software-engineering-agents](https://www.openhands.dev/blog/asynchronous-software-engineering-agents). **F/C, D1 prototype.**
- Benkovich & Valkov, *Agyn*, 2026-02-01 — [https://arxiv.org/abs/2602.01465](https://arxiv.org/abs/2602.01465). **F/C, D1 prototype.**
- Koech et al., *Phoenix*, 2026-06-18 — [https://arxiv.org/abs/2606.20243](https://arxiv.org/abs/2606.20243). **F/C, D2 bounded pilot.**
- Zhao et al., *Skill-as-API*, 2026-09-01 — [https://arxiv.org/abs/2609.01677](https://arxiv.org/abs/2609.01677). **F/C, D1 protocol/case.**
- OpenAI, *Sandbox Agents* and *Guardrails and human review*, accessed 2026-10-05 — [https://developers.openai.com/api/docs/guides/agents/sandboxes](https://developers.openai.com/api/docs/guides/agents/sandboxes), [https://developers.openai.com/api/docs/guides/agents/guardrails-approvals](https://developers.openai.com/api/docs/guides/agents/guardrails-approvals). **F, D1–D2 capability guidance.**
- OpenAI, *The next evolution of the Agents SDK*, 2026-04-15 — [https://openai.com/index/the-next-evolution-of-the-agents-sdk/](https://openai.com/index/the-next-evolution-of-the-agents-sdk/). **F, D1–D2 capability evidence.**
- Temporal, *Events and Event History* and *Durable AI*, accessed 2026-10-05 — [https://docs.temporal.io/encyclopedia/workflow/workflow-execution/event](https://docs.temporal.io/encyclopedia/workflow/workflow-execution/event). **F, D2 capability evidence.**

## Node conclusion for Round 3 synthesis

**X:** Specification, decomposition, context/harness, handoffs, and isolation are coupled local nodes that cross all Round 1 workflow families. The decisive differences are the authoritative control object, the persistence of the handoff, and the exact action/identity boundary—not the number of agents.

**R:** The most informative case record for these nodes should follow one work item from objective through handoff and workspace execution, preserving the plan, context sources, permissions, retries, branch/PR artifacts, validation evidence, and human decisions. This is a research-record requirement, not a recommendation for the user’s future system.

**U:** Current public material cannot yet quantify which specification format, context strategy, handoff protocol, or isolation level produces better accepted outcomes across repositories. It also cannot establish safe autonomous merge/release authority or long-term architectural coherence. Those gaps should remain explicit in the Round 3 synthesis and in later evidence collection.
