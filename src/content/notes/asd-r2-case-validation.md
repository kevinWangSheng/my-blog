---
title: "Round 2 — Independent case validation"
summary: "Round 2 研究：用研究团队、开源实现和工程团队的当前案例检验 Round 1 的六类流程家族划分（截至 2026-10-05）。"
publishedAt: "2026-10-05T12:00:00-08:00"
category: "长文"
tags: ["agents","software-factory","research"]
parent: "agentic-software-delivery"
---

**Research slice**: validation of the Round 1 workflow-family map as of 2026-10-05. This note adds current cases from research groups, open implementations, and engineering teams. It does not select a future environment or recommend an operating model.

**Round 1 taxonomy under test**: Six end-to-end delivery families A–F (interactive task-to-change; asynchronous issue-to-PR; ticket/control-plane orchestrator; agent-first repository/software factory; event-driven lifecycle factory; staged codebase-wide change) plus G as an enabling runtime substrate.

**Evidence labels and deployment states**: this note uses Round 1’s F (direct fact), C (case observation), X (cross-case pattern), R (reasoned inference), H (hypothesis), and U (unknown) labels. D0 means concept/position, D1 demo/prototype, D2 pilot/internal trial, D3 sustained production practice, and D4 independently corroborated production evidence. A benchmark or paper is not promoted to D3 merely because it uses the word “production.”

## Cases

### 1. CAID: branch-and-merge multi-agent execution

- **Source/date**: Jiayi Geng, Carnegie Mellon University, *Effective Strategies for Asynchronous Software Engineering Agents*, published April 27, 2026; paper `arXiv:2603.21489`; [case description and code link](https://www.openhands.dev/blog/asynchronous-software-engineering-agents).
- **Observed mechanism (F/C)**: A manager agent constructs a dependency graph, creates an isolated Git worktree for each engineer agent, assigns structured JSON instructions, merges completed branches, updates the plan after integration, and runs tests. Communication is through commits and structured messages rather than free-form agent chat. The evaluation covers long-horizon Commit0 and PaperBench tasks; the post reports gains over a single-agent baseline and an ablation in which removing worktree isolation reduces performance.
- **Round 1 mapping**: It is closest to **C** because a manager and durable task graph control execution, and to **G** because isolated workspaces and parallel execution are enabling substrate. It is not a ticket-control-plane case in the narrow Linear sense: the control object is a dependency graph plus branch/merge state.
- **Deployment state**: **D1** (research prototype/benchmark evaluation). The source demonstrates an implementation and reports benchmark outcomes; it does not establish a sustained production delivery process.
- **Counterevidence/limits (U)**: The experiment does not show human review, release authority, live incident feedback, or long-term repository maintenance. Reported gains may depend on benchmark decomposition and extra compute. The source is hosted by OpenHands, so it is not an independent operational replication of OpenHands’ own product claims.

### 2. Agyn: role-based autonomous engineering team

- **Source/date**: Nikita Benkovich and Vitalii Valkov, *Agyn: A Multi-Agent System for Team-Based Autonomous Software Engineering*, arXiv, February 1, 2026; [paper](https://arxiv.org/abs/2602.01465).
- **Observed mechanism (F/C)**: An open-source platform configures specialized coordinator, research, implementation, and review agents, each with isolated sandboxes and structured communication. The described methodology goes from analysis and task specification through PR creation and iterative review without human intervention. The paper reports a post-hoc SWE-bench 500 evaluation and says the system was designed for production use rather than tuned for the benchmark.
- **Round 1 mapping**: This overlaps **D** in its organizational framing, but differs from D’s agent-first greenfield repository factory: Agyn starts from issue-level work and models a team method for autonomous issue resolution. It also overlaps **C** when a task graph or coordinator is used.
- **Deployment state**: **D1** for the publicly evidenced system. “Designed for real production use” is a design claim; the paper does not provide a sustained production denominator, review queue, release record, or independent operational audit.
- **Counterevidence/limits (U)**: No evidence establishes autonomous merge or deployment, post-release quality, human exception handling, or transfer from benchmark issues to legacy repositories. The result is not evidence that organizational role simulation is superior in production.

### 3. Phoenix: safety-gated issue-to-PR webhook pipeline

- **Source/date**: Kipngeno Koech et al., *Phoenix: Safe GitHub Issue Resolution via Multi-Agent LLMs*, arXiv, June 18, 2026; [paper](https://arxiv.org/abs/2606.20243).
- **Observed mechanism (F/C)**: Six specialized agents (planner, reproducer, coder, tester, failure analyst, and PR agent) are coordinated by a label-driven GitHub webhook state machine. Every change is checked against a baseline test run before PR creation. The system reports a 24-instance SWE-bench Lite slice on a production webhook path and a 42-issue pilot across 14 repositories. It explicitly never merges to the default branch autonomously; all output is an auditable PR for human review.
- **Round 1 mapping**: **B** (issue-to-PR delegation) plus **E** (event/webhook trigger), with a stronger safety-gate variant. It also shows that a “multi-agent” label does not by itself define a family: the decisive boundaries are webhook state, baseline-aware verification, and human merge authority.
- **Deployment state**: **D2** (bounded pilot/internal trial). The paper gives real webhook execution and a multi-repository pilot but not a sustained organization-wide production series.
- **Counterevidence/limits (F/U)**: Manual inspection found roughly half of resulting PRs well targeted and the other half at incorrect paths; the authors attribute this to planner localization and describe WAF filtering, token expiry, permission boundaries, and flaky CI as deployment failures. The curated 24-instance slice is explicitly not directly comparable with full SWE-bench leaderboards. There is no evidence of autonomous release or rollback.

### 4. OpenHands verification stack: continuous review and QA overlay

- **Source/date**: Xingyao Wang and Calvin Smith, *The Verification Stack*, June 22, 2026; [engineering report](https://www.openhands.dev/blog/20260506-the-verification-stack).
- **Observed mechanism (F/C)**: An agent-level critic can stop or retry a run before code is pushed. A repository-level code-review agent and QA agent run on each PR; QA starts the application, exercises APIs/CLI/browser behavior, and posts commands, outputs, screenshots, and a verdict. The `/iterate` loop reads CI and review comments, fixes the branch, and repeats until checks pass before marking a draft PR ready.
- **Round 1 mapping**: Primarily **E** (event-triggered PR automation) and a cross-cutting verification layer that can attach to **A**, **B**, or **C**. It does not constitute a new end-to-end factory by itself because merge and deployment authority remain in the repository process and high-risk PRs are routed to human architect review.
- **Deployment state**: **D3** for the reported repository practice: six months, 1,000+ reviews across 900+ PRs and 38 releases, with 90% of PRs using the automated review process in some capacity. All outcome numbers are first-party and self-reported.
- **Counterevidence/limits (F/U)**: The report claims mean time to merge fell 58% and coverage rose nearly 25%, but gives no independent control group. Maintainability Index decreased while the repository grew substantially. The source does not establish defect escape, reviewer time, or transfer to other repositories. OpenHands is both the builder and the reporting organization, so this is not an independent efficacy replication.

### 5. AIDev empirical study: agent-authored PRs are not uniformly accepted

- **Source/date**: Mohammed Latif Siddiq et al., *Security in the Age of AI Teammates: An Empirical Study of Agentic Pull Requests on GitHub*, arXiv, January 1, 2026; [paper](https://arxiv.org/abs/2601.00477).
- **Observed mechanism (F/C)**: The study analyzes more than 33,000 curated agent-authored PRs from popular GitHub repositories, including 1,293 manually validated security-related PRs. Security-related agentic PRs have lower merge rates and longer review latency than non-security PRs; rejection correlates more with complexity and verbosity than with the security label itself.
- **Round 1 mapping**: This is outcome evidence around **B** and **E** (agent-authored PRs and review flows), not a named orchestrator implementation. It validates PR/review as a meaningful control boundary while challenging any assumption that a larger autonomous PR stream automatically improves delivery.
- **Deployment state**: **Not applicable as a single deployment.** It is an independent observational dataset of live repository activity and provides **independent observational evidence for the existence and review outcomes of agent-authored PRs; it is not a D4 deployment state**, not D4 proof of any one workflow’s efficacy.
- **Counterevidence/limits (U)**: Agent identity and repository selection are dataset-dependent; causal attribution to agent use is unavailable. The study does not identify each repository’s autonomy policy, test maturity, or whether agents were used interactively or asynchronously. It cannot decide which Round 1 family produced a given PR.

### 6. Slack multi-agent security investigation: event-driven operations outside coding

- **Source/date**: Slack Engineering, *Managing context in long-run agentic applications*, April 13, 2026; [engineering report](https://slack.engineering/managing-context-in-long-run-agentic-applications/).
- **Observed mechanism (F/C)**: Slack describes teams of agents investigating security alerts through distinct phases, with a Director, domain Experts, a Critic, a Timeline, and structured artifacts that carry state between invocations instead of forwarding the entire message history. The Critic can inspect tool calls/results and identify evidence gaps; the workflow keeps a durable journal and review trail.
- **Round 1 mapping**: **E** as an event-driven lifecycle workflow, but in security operations rather than software delivery. It is relevant to the lifecycle boundary because alerts trigger a multi-agent investigation and findings feed human action; it does not demonstrate code change, PR, merge, or release.
- **Deployment state**: **D3** for Slack’s reported operational practice, though the page does not provide a denominator for all alerts or an independent audit.
- **Counterevidence/limits (U)**: It is an adjacent operations case, not evidence that the same control plane works for coding. The report’s own model-scored credibility distribution is not an independent measure of correctness. This case argues for keeping incident/operations workflows in the lifecycle map without treating them as coding workflow families.

### 7. Skill-as-API: confidential agent-to-agent review protocol

- **Source/date**: Ziwei Zhao et al., *Skill-as-API: Confidential Multi-Agent Coordination for Agentic Software Engineering*, arXiv, September 1, 2026; [paper](https://arxiv.org/abs/2609.01677).
- **Observed mechanism (F/C)**: The open-source protocol keeps a skill body in its owner’s process while exposing only name, description, typed I/O schemas, and trust tier. A software-engineering case study coordinates three agents for pull-request review while preserving proprietary prompts.
- **Round 1 mapping**: **G** as a coordination/runtime substrate, with a review use case adjacent to **E**. It does not add an end-to-end workflow family; it exposes a missing control-plane dimension in Round 1: inter-agent trust and disclosure boundaries can be independent of task scheduling.
- **Deployment state**: **D1** (protocol implementation and case study). The paper reports latency and a bounded review scenario, not sustained production delivery.
- **Counterevidence/limits (U)**: No evidence shows review quality, merge outcomes, or resistance to prompt injection under live load. The case is too narrow to infer that confidential skill coordination is required in ordinary factories.

### 8. EvoClaw: continuous software-evolution benchmark

- **Source/date**: Gangda Deng and Zhaoling Chen, *EvoClaw: Evaluating AI Agents on Continuous Software Evolution*, OpenHands guest research blog, March 23, 2026; [benchmark description](https://www.openhands.dev/blog/evoclaw-benchmark).
- **Observed mechanism (F/C)**: EvoClaw evaluates repeated, dependent tasks over an evolving codebase, emphasizing regression accumulation, dependency changes, and technical debt rather than isolated issue resolution.
- **Round 1 mapping**: It is not a deployed workflow. It is evidence for a possible **continuous-evolution/maintenance loop** that cuts across **D** and **E**, where each accepted change changes the context for the next task. It tests a gap in Round 1’s case coverage: most public systems stop at a PR or benchmark task rather than measuring months of sequential evolution.
- **Deployment state**: **D1** (benchmark/research artifact).
- **Counterevidence/limits (U)**: A benchmark does not establish real incident ownership, release authority, or human review economics. The benchmark’s existence does not prove that continuous evolution is a separate industry workflow family; Round 3 should decide whether it is a family or a longitudinal evaluation dimension.

## Family validation matrix

| Round 1 family | Independent/current cases | Validation result | Needed refinement |
| - | - | - | - |
| A Interactive task-to-change | Simon Willison, Armin Ronacher and Geoffrey Huntley personal workflows (added after this validation slice) | **Retained provisionally; personal evidence now supports mechanism shape, not organizational prevalence** | Keep individual/local sessions distinct from organizational factories; record date and stale-risk |
| B Async issue-to-PR | Phoenix; AIDev PR population | **Supported, with safety and acceptance caveats** | Record whether the agent stops at PR, how baseline tests are handled, and review latency/merge denominators |
| C Ticket/control-plane orchestrator | CAID dependency graph; Agyn coordinator | **Supported but broader than ticket systems** | Generalize control-plane object to ticket, graph, or durable task state; do not equate all managers with Linear-style orchestration |
| D Agent-first repository/software factory | OpenAI; Stripe Minions; StrongDM (added after this validation slice); Agyn/EvoClaw overlap | **Retained provisionally with divergent action boundaries** | Separate human-reviewed agent-first factory from StrongDM company-claimed no-human-code-review path; release authority remains unknown |
| E Event-driven lifecycle factory | Phoenix webhooks; OpenHands PR automations; Slack security alerts | **Supported across coding and adjacent operations** | Keep event-driven coding and incident investigation as related but distinct use cases; document escalation and deduplication |
| F Staged codebase-wide change | Sourcegraph current docs; no additional independent current implementation in this slice | **Retained provisionally; under-sampled** | Seek non-Sourcegraph migration/batch-change reports and open-source fleet tools |
| G Enabling runtime substrate | CAID worktrees; Skill-as-API | **Supported as substrate, not a delivery family** | Keep runtime, isolation, inter-agent trust, and durable state as orthogonal dimensions |
| Candidate H: role-based parallel multi-agent branch-and-merge | CAID and Agyn | **Candidate distinction, not yet a settled family** | Round 3 should test whether this is a genuine end-to-end family or an execution pattern inside C/D |
| Candidate I: continuous software-evolution loop | EvoClaw | **Evaluation dimension, not yet a settled family** | Require sustained production cases before promoting it to a family |

## Counterevidence and unknowns that change the taxonomy

1. **“Multi-agent” does not identify a workflow family (X/R).** CAID, Agyn, and Phoenix all use multiple agents but differ in their control object (dependency graph, organizational roles, or webhook labels), human boundary, and release authority. The Round 1 control-plane distinction survives and should be made explicit in the family definitions.
2. **The verification layer may be more durable than the generation layer (X/R).** OpenHands’ D3 report, Phoenix’s baseline comparison, and the AIDev review-outcome study all place tests, review, and evidence between an agent’s change and acceptance. This supports adding verification as a cross-cutting axis; it does not justify a new end-to-end family.
3. **Autonomous merge remains unverified in this slice (U).** Phoenix explicitly forbids autonomous default-branch merges; OpenHands routes high-risk PRs to human architects; AIDev observes review outcomes but not authority policies. Public claims of “autonomous” should therefore be recorded with their exact action boundary.
4. **Longitudinal maintenance is under-evidenced (U/H).** EvoClaw identifies regression accumulation as the evaluation problem, but no case here supplies sustained production denominators for architectural drift, rollback, or reviewer load over months.
5. **Family F is still a sampling gap, not a disconfirmed family (U).** The lack of an independent current case in this slice cannot be treated as evidence that staged multi-repository change is rare or ineffective.
6. **Adjacent operations should remain in scope but not be conflated with coding (R).** Slack’s security investigation validates event-driven, artifact-carrying, multi-agent operations; it does not validate code-generation or release behavior.

## Round-2 conclusion for the next layer

**X/R**: The Round 1 six-family taxonomy is retained provisionally. B/C/E have stronger current case support; A remains under-sampled, D is only partially represented by overlapping cases, and F remains under-sampled. The runtime remains an enabling substrate, not a family. Two refinements are required before node decomposition:

- Treat **control-plane object** (session, issue/ticket, dependency graph, event, staged changeset) and **action boundary** (suggest, edit, PR, merge, release, production mutation) as separate axes. “Multi-agent” is an implementation descriptor, not a family label.
- Treat **verification and evidence flow** as a cross-cutting layer. Current cases repeatedly use baseline-aware tests, PR review, runtime QA, or structured evidence before human/repository authority is exercised.

**U**: Candidate H (role-based parallel branch-and-merge) and candidate I (continuous evolution) need more cases before they can be promoted from patterns/evaluation dimensions to new workflow families. No case in this round supplies independent evidence that an end-to-end lights-out merge-and-release loop is a stable production category.
