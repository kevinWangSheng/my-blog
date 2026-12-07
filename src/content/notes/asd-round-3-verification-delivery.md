---
title: "Round 3 — Verification, review, PR preparation, merge and release authority"
summary: "Round 3 节点研究：tests/evals、外部运行时验证、agent review、PR 准备、合并权限、发布门禁、回滚声明与证据捕获。"
publishedAt: "2026-10-05T12:00:00-08:00"
category: "长文"
tags: ["agents","software-factory","research"]
parent: agentic-software-delivery
---
**Status**: node study; current as of 2026-10-05\
**Input**: Round 1 workflow families and evidence rules; Round 2 control-plane and lifecycle maps.\
**Scope**: tests/evals, external runtime/UI/API validation, agent review, PR/MR preparation, merge authority, release gates, rollback claims and evidence capture.\
**Boundary**: descriptive comparison only. This note does not select or recommend a future environment.

Evidence labels are the project labels: **F** direct fact, **C** named case observation, **X** cross-case pattern, **R** reasoned inference, **H** hypothesis, **U** unknown/insufficient evidence. Deployment states are **D0** concept, **D1** demo/prototype, **D2** pilot/internal trial, **D3** sustained production practice, and **D4** independently corroborated production evidence.

## Main findings

1. **The public workflows automate evidence production more often than evidence acceptance.** Running tests, linters, scanners, trace graders, browser/UI checks, CI repair and PR updates are repeatedly documented. Deciding that a test suite is an adequate oracle, accepting residual risk, merging protected code, releasing to production and rolling back remain human or policy gates in the disclosed workflows. (X, D1–D3; efficacy and prevalence U.)
2. **“Agent review” has several non-equivalent meanings.** It can be a pre-PR self-review, an agent responding to human review comments, a separate review agent, or a policy/check that blocks a merge. A second model prompt is not demonstrated independence; public sources rarely report reviewer agreement, false negatives, or defect escape. (F/C; X for mechanism variety; U for independence.)
3. **A green check is a typed signal, not a proof of correctness.** GitHub status checks can be required, but a skipped check reports success and a check can be manually set by a writer with repository API access. Code scanning may be required, but only findings in changed lines appear in pull-request context. (F; [GitHub status checks](https://docs.github.com/en/pull-requests/reference/status-checks), [code scanning alerts](https://docs.github.com/en/code-security/concepts/code-scanning/code-scanning-alerts), accessed 2026-10-05.)
4. **Merge and release authority are separate transitions.** Branch protection can require reviews, code-owner approval, status checks, conversation resolution and deployment success. Environment protection can withhold secrets until reviewers, timers or custom rules pass. An agent updating a PR, enabling auto-merge or preparing a deployment is therefore not evidence that it can authorize production. (F, R.)
5. **Staged rollout is the strongest disclosed pattern for broad changes.** Sourcegraph Agentic Batch Changes plans scope, tests a canary, publishes drafts, pauses at checkpoints and reacts to CI/conflicts; its docs explicitly retain merge authority on the code host and state that conversation pauses are agent instructions rather than server-enforced approval gates. (F/C, D1–D2 capability/early beta; outcome generalization U.)
6. **The strongest quantitative evidence remains case-specific and self-reported.** OpenAI reports roughly 1,500 merged PRs in a five-month internal experiment; Sourcegraph reports nearly 1,000 Agentic Batch Changes changesets merged during beta and older Batch Changes customers merging hundreds of thousands of changesets. These establish reported scale, not a denominator-based quality or causal productivity effect. METR’s randomized study (16 experienced developers, 246 tasks, early-2025 tools) found a 19% slowdown for that population, a relevant negative counterexample but not a current factory estimate. (F/C, D2–D3; D4 absent for these claims.)

## What is actually automated

| Stage | Repeatedly documented automation | Authority still visible outside the agent | Evidence state |
| - | - | - | - |
| Test/eval setup | Run repository tests/linters; add tests; collect CI; grade traces against criteria; compare workflow revisions | Choosing independent oracles, test adequacy, flaky-test policy, risk threshold | F/C; X for capability pattern; quality impact U |
| External validation | Browser/UI or E2E checks, security/code scans, deployment checks, runtime health predicates | Deciding whether the environment represents production and whether a signal is sufficient | F/C; production prevalence U |
| Agent review | Self-review before PR, review-comment response, CI-failure diagnosis, proposed fixes, security-review suggestions | Human architecture/security/privacy judgment and acceptance of residual risk | F/C; reviewer independence and catch rate U |
| PR/MR preparation | Create draft/ready PR, update branch, rebase/resolve conflicts, attach checks and summaries | Code-owner review, required approvals, branch rules, merge-queue policy | F/C; merge authority generally policy-controlled |
| Merge | Conditional auto-merge once configured reviews/checks/deployments pass | Protected branch rules, stale approval behavior, bypass permissions | F; autonomous-merge prevalence U |
| Release/deploy | Trigger pipeline, stage/canary, evaluate custom protection rule, withhold secrets until gate | Environment reviewers, change windows, health/rollback decision, incident command | F/C; autonomous release/rollback outcomes U |
| Evidence capture | Trace/logs, check annotations, PR timeline, deployment history, audit events, durable workflow history | Cross-system correlation, retention, tamper resistance, whether teams actually audit | F; audit completeness U |

The recurring pattern is **automated preparation and observation, policy-mediated state transitions**. This is an analytical cross-case pattern, not a measured prevalence claim. (X/R.)

## Validation and evaluation mechanisms

### Repository checks and CI signals

GitHub documents status checks from CI, tests, code scanning or deployment systems. Required checks must pass before a protected branch can merge, but skipped checks are reported as `Success`; checks can be created through APIs by actors with write permissions. GitHub retains checks data for 400 days, then archives and later deletes it. (F, platform capability; D1/E2.) These are concrete failure modes for evidence interpretation: a workflow can appear green because a job was skipped, because a check was attached to the wrong commit, or because a writer could set a status. The docs do not report false-pass rates or how organizations audit these paths. (U.)

GitHub code scanning maps alerts to pull requests when the relevant lines are in the diff; depending on branch rules, the scan can be required for merge. This gives a typed security signal and merge gate, but not full-repository proof or absence of logic flaws. (F/R.)

### Trace and workflow evaluation

OpenAI’s agent-evals documentation (accessed 2026-10-05) separates three surfaces: inspect traces while debugging, apply structured graders to traces, and move to repeatable datasets/eval runs for regression and prompt/workflow comparison ([Evaluate agent workflows](https://developers.openai.com/api/docs/guides/agent-evals), [Trace grading](https://developers.openai.com/api/docs/guides/trace-grading)). Trace records include model calls, tool calls, guardrails and handoffs; graders can score tool choice, handoff timing, instruction adherence and safety behavior. (F, D1/E2.) This establishes a mechanism for evaluating agent behavior beyond final text, not a software-delivery outcome or independent oracle. (R/U.)

The OpenAI cookbook example uses a manually reviewed dataset, model graders and a stated 0.7 summary threshold; it demonstrates an evaluation workflow, not a production software-factory denominator ([AgentKit walkthrough](https://developers.openai.com/cookbook/examples/agentkit/agentkit_walkthrough), accessed 2026-10-05). (F, D1.)

### Runtime/UI/API validation

Public product cases expose several forms of external validation:

- GitHub Copilot coding agent runs tests and linters in its cloud development environment and can be asked from a PR comment to fix failing Actions or address review comments; GitHub Mobile now starts a fix task from a failed check and returns the result for human inspection before merge ([PR changes](https://github.blog/changelog/2026-03-24-ask-copilot-to-make-changes-to-any-pull-request), 2026-03-24; [Mobile fix](https://github.blog/changelog/2026-07-23-github-mobile-fix-failing-actions-checks-with-copilot-cloud-agent), 2026-07-23). (F/C, D2 capability/early adoption.)
- Sourcegraph Agentic Batch Changes monitors CI and conflicts, iterates changesets, and supports a one-repository canary before fan-out. It can read live checks and branch state before asking for help; the September 2026 changelog also records fixes for attempt-limit notifications, locked workspaces and insufficient PR-read permissions ([docs](https://sourcegraph.com/docs/agentic-batch-changes), [September 21 updates](https://sourcegraph.com/changelog/2026-09-21)). (F/C, D1–D2.)
- Uber’s software-factory account describes dedicated agents for code review, CI repair, E2E/visual validation, alerts and maintenance. It is a named internal practice report, but public metrics do not provide per-agent precision/recall, escaped defects, denominator or independent audit. (C, D2–D3 self-report; [Uber Software Factory](https://www.uber.com/gb/en/blog/efficient-software-factory/), 2026-08-27.)
- OpenAI’s harness account states that tests, custom linters, observability and review feedback are encoded in the repository; humans steer while agents execute. It reports daily internal users, external alpha testers, roughly 1,500 merged PRs over five months and approximately one million lines generated, but says long-term architectural coherence and how to encode human judgment remain unresolved. (C, D2–D3 self-report; [Harness engineering](https://openai.com/index/harness-engineering/), 2026-02-11.)

“External validation” therefore ranges from a deterministic test command to a browser run or production health predicate. The evidence does not justify treating all green signals as equivalent. (R.)

## Review and PR preparation by workflow family

| Round-1 family or substrate | Review/PR behavior visible | Merge/release boundary | What remains unknown |
| - | - | - | - |
| A Interactive task-to-change | Agent runs local checks and prepares a diff/PR while a human steers and reviews | Normal repository process | Review time, defect escape, whether human re-runs tests independently |
| B Async issue-to-PR | Remote agent returns a PR; Copilot/Jules can update existing work and respond to CI/review comments | Human review and code-host policy | Clarification rate, environment fidelity, auto-merge rate |
| C Ticket/control-plane orchestrator | Persistent agent plans, updates artifacts/PRs and can restart; humans inspect results | Repo/deploy policy external to ticket agent | Whether ticket state remains authoritative after PR/deploy divergence |
| D Agent-first repository factory | Custom tests/linters/structural rules and review feedback become repository tooling; self-review and automated checks scale baseline attention | Public OpenAI account leaves humans steering/risk judgment; exact merge policy undisclosed | Long-term architecture, correlated review errors, active human minutes |
| E Event-driven lifecycle factory | CI failure, alert, bug or maintenance event starts diagnosis/repair/review agents | Existing CI, incident and release controls | Trigger noise, loops, production mutations, rollback correctness |
| F Staged batch change | Plan → canary → draft changeset → staged rollout → CI/conflict iteration → tracked merge status | Docs explicitly say merge on code host/changeset view; pauses may be prompt-level rather than server-enforced | Canary representativeness, halted-rollout rate, merged/attempted denominator |
| G Enabling runtime substrate | Traces, handoffs, approvals and resumable runs can be evaluated; runtime can produce artifacts to an application | Application-defined repository/release policy; runtime alone has no merge authority | Durable side-effect deduplication, cross-system audit and production adoption |

## Merge and release gates

### Branch and merge authority

GitHub protected branches/rulesets can require pull-request reviews, code-owner review, status checks, conversation resolution, signed commits, merge queues and successful deployments. Required approval can be dismissed or become stale after a new push; the most recent reviewable push may need approval from someone other than the pusher ([About protected branches](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches), accessed 2026-10-05). (F.)

GitHub auto-merge is conditional on configured policy; it does not bypass required checks or approvals. A subsequent push or changed merge base can invalidate prior evidence. (F/R.) Thus **agent can update PR** and **agent can cause a merge once repository policy permits** are separate claims. (R.)

Sourcegraph’s Agentic Batch Changes docs make the boundary explicit: after reviewer approval and green CI, merge occurs on the code host or supported changeset view, and the agent cannot merge from the conversation. Its configuration docs state that code-host branch protection, required checks and review rules remain unchanged; only the batch-change owner can approve actions/publish. (F, D1–D2.)

### Release gates and deployment evidence

GitHub Actions environments support required reviewers, wait timers, branch/tag restrictions and custom protection rules. Jobs cannot access environment secrets until protection passes; self-review can be disabled and up to six reviewers/teams can be configured ([Deployments and environments](https://docs.github.com/en/actions/reference/workflows-and-actions/deployments-and-environments), accessed 2026-10-05). (F.) Custom rules can consult health metrics, security scans or ticket systems, but documentation does not establish that the predicate was evaluated against the artifact actually deployed or that rollback succeeded. (U.)

The Round 2 control-plane note correctly separates branch merge, deployment eligibility, secret release and external health approval. This node study adds that each transition has a different evidence object: PR checks and approvals, deployment job/environment record, artifact digest/configuration and runtime health window. Collapsing them into a single “passed CI” label loses authority and provenance. (R.)

### Rollback versus recovery

Resuming a failed agent run or retrying a CI job is not a rollback. Public runtime documentation describes snapshots/checkpoints and durable history; release platforms describe deployment history and gates. These are different mechanisms. A case must provide a concrete revert/roll-forward or traffic-shift record before “rollback” can be claimed. (R/U.) No public source reviewed here supplies a denominator for rollback success or time to restore in an agent-driven release workflow. (U.)

## Metrics and denominators

| Source / date | Reported metric | Denominator/comparator | Evidence interpretation |
| - | - | - | - |
| OpenAI Harness engineering, 2026-02-11 | \~1,500 merged PRs over five months; \~1M lines; estimated \~1/10 handwritten time | No task-level baseline, acceptance rate, defects, review minutes or control group; internal team and alpha users | C, D2–D3; scale/operation claim, not causal efficacy or quality proof |
| Sourcegraph Agentic Batch Changes launch, 2026-09-14 | Nearly 1,000 changesets created by Agentic Batch Changes merged in beta; classic Batch Changes customers merged hundreds of thousands, largest single change >2,200 changesets | Attempts, rejected/closed changesets, defects, reviewer time and repository count for the beta are not disclosed | C, D2; merged-outcome count, useful scale evidence but incomplete denominator |
| GitLab governance article, 2026-07-31 | Survey: >1,500 developers/technology leaders; 73% concerned about long-term maintainability; 86% agree unguided AI can compound technical debt | Survey population and question wording are disclosed in article; no causal link to a review/release mechanism | F/C, observational governance evidence, not workflow efficacy |
| METR randomized study, Jul 2025 (tools Feb–Jun 2025) | 16 experienced open-source developers, 246 tasks; AI-enabled condition 19% slower | Randomized task-level comparison for a specific tool vintage/population; not a 2026 factory or review gate | F, stronger causal counterevidence for its scope; external validity limited |
| METR 2026 update, Feb–May 2026 | Follow-up experiment affected by AI adoption selection/task substitution; survey of 349 technical workers reports self-reported value uplift | Not comparable to the 2025 RCT; self-report and concurrent-agent timing are difficult to interpret | F/C, current measurement caveat; not deployment evidence |
| GitHub checks docs, accessed 2026-10-05 | Check data retained 400 days, then archived/deleted after 10 days; skipped checks report success | Platform retention/semantics, no observed false-pass rate | F, operational evidence-capture boundary |

Metrics repeatedly absent from public agent-factory reports are: PRs attempted versus merged, review rejection/defect catch rate, escaped defects after agent approval, time and retries per accepted change, human active minutes, flaky-check rate, percentage of release gates requiring intervention, rollback rate/time to restore, and cost per accepted outcome. (U.)

## Failure modes and counterevidence

1. **Skipped or stale evidence**: skipped GitHub jobs can report success; new commits or merge-base changes can dismiss/revoke old approvals. (F.)
2. **Wrong commit/artifact**: checks may run on a different commit than the one deployed; public docs expose the need for current status but do not prove cross-system artifact binding. (R/U.)
3. **Agent self-review correlation**: self-review and code-generation share model/context, so apparent two-step review may reproduce the same blind spot. No public rates found for independent catch or disagreement. (H/U.)
4. **Prompt-level approval illusion**: Sourcegraph documents pauses that are instructions, not server-enforced gates. A user may authorize publication broadly while the agent’s conversational state changes; capability is not policy enforcement. (F/R.)
5. **Over-broad credentials**: Agentic Batch Changes acts with the user’s repository permissions and configured publish credential; GitHub Apps and CI tokens can have write scopes. Least-privilege operation and real revocation behavior are not established by product docs. (F/U.)
6. **Canary misrepresentation**: one repository or project may not represent all dependency, test, owner or runtime variants in a staged batch rollout. Public docs do not give halted-rollout or escaped-defect rates. (R/U.)
7. **Flaky/insufficient tests**: green tests can be weak, flaky or coupled to implementation; passing checks do not prove product behavior. DORA’s 2025 observational report links AI adoption with throughput/product-performance gains alongside lower delivery stability; METR’s 2025 randomized study found a slowdown in its task population, while its 2026 update warns that selection effects make current speed estimates difficult to interpret. (F; counterevidence.)
8. **Release/recovery conflation**: a retry or resumed workflow can duplicate an external side effect; deployment history does not prove rollback. Durable execution documentation establishes state recovery, not idempotent production mutation. (R/U.)
9. **Audit fragmentation**: PR, CI, deployment, trace and incident records can live in separate systems with different identities and retention. Public docs establish that each record exists, not that teams correlate them for every agent run. (F/U.)
10. **Selection and survivorship bias**: OpenAI, Uber, GitHub, Sourcegraph and GitLab publish successful or capability-focused narratives; failed pilots, rejected PRs and incidents are under-observed. (R/U.)

## What is proposal versus operation

| Claim type | Evidence that would support it | Current status in reviewed material |
| - | - | - |
| Agent can run tests/lint and create/update a PR | Product docs, reproducible demo or code path | **F** for GitHub Copilot/Jules/Sourcegraph mechanisms; D1–D2 capability/early practice |
| Agent can repair CI or address review comments | Documented trigger + resulting branch update | **F/C** for GitHub Copilot and Sourcegraph; outcome quality U |
| Agent review catches defects missed by humans | Paired review protocol, labeled defects and denominator | **U**; no independent rate found |
| Agent can autonomously merge protected code | Branch rules, identity, approval and merge audit records | **F** that platforms support conditional auto-merge; **U** for agent prevalence and quality |
| Agent can autonomously deploy and roll back production | Artifact-bound deployment logs, health predicate, rollback records and incident denominator | **U** in reviewed current cases; “deployed” narratives do not specify authority |
| Agent factory improves delivery outcomes | Baseline, exposure, task mix, accepted outcomes, defects, human time and independent comparison | **U/H**; self-reported counts are not sufficient |

## Unknowns carried forward

- How many agent-authored PRs are auto-merged after policy gates, versus merely prepared for humans.
- Whether agent review is independent in model, context, tool access and incentive, and its false-negative/false-positive rates.
- Whether tests and runtime/UI checks are generated or selected by the same agent that wrote the code, and how often an independent oracle disagrees.
- How teams bind exact commit, artifact digest, configuration, deployment environment and health window across CI and release records.
- Human active minutes and queue age for review, gate approvals, CI repair and exception handling.
- Escaped-defect, rollback, incident and time-to-restore denominators for agent-driven releases.
- Whether staged canaries predict failure across heterogeneous repositories and whether partial rollouts leave durable repair debt.
- How often prompt-level pauses are bypassed, ignored or misinterpreted compared with server-enforced approvals.
- Whether trace/check/audit retention is sufficient for a long-running workflow and can be correlated across delegated human and agent identities.
- How model/tool/rule updates alter review reliability and release-gate behavior over a 90-day/6-month window.

## Round-3 carry-forward

The local-node evidence supports a narrower statement than “agents can safely merge and release.” Current public cases repeatedly automate **validation execution, review preparation, PR maintenance, staged rollout mechanics and evidence collection**. They generally retain **risk acceptance, protected-branch authority, production release, rollback and incident command** as human or policy-controlled transitions. Sourcegraph’s staged batch flow and GitHub’s branch/environment rules make the separation explicit; OpenAI/Uber case reports show the operational ambition but disclose insufficient denominators for efficacy. (X/R; D1–D3, no D4 for autonomous end-to-end release.)

The next research pass should seek independent or inspectable evidence for the missing transitions: actual agent-identity merge logs, release artifacts tied to checks, review defect labels, rollback/postmortem records and human-time denominators. Those are evidence gaps, not recommendations about what the target system should be.

## Source register (all accessed 2026-10-05)

- OpenAI, *Harness engineering: leveraging Codex in an agent-first world*, 2026-02-11 — <https://openai.com/index/harness-engineering/>
- OpenAI, *Evaluate agent workflows* — <https://developers.openai.com/api/docs/guides/agent-evals>
- OpenAI, *Trace grading* — <https://developers.openai.com/api/docs/guides/trace-grading>
- OpenAI Cookbook, *AgentKit walkthrough* — <https://developers.openai.com/cookbook/examples/agentkit/agentkit_walkthrough>
- GitHub, *Ask @copilot to make changes to any pull request*, 2026-03-24 — <https://github.blog/changelog/2026-03-24-ask-copilot-to-make-changes-to-any-pull-request/>
- GitHub, *Fix failing Actions checks with Copilot cloud agent*, 2026-07-23 — <https://github.blog/changelog/2026-07-23-github-mobile-fix-failing-actions-checks-with-copilot-cloud-agent/>
- GitHub Docs, *Status checks* — <https://docs.github.com/en/pull-requests/reference/status-checks>
- GitHub Docs, *About protected branches* — <https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches>
- GitHub Docs, *Deployments and environments* — <https://docs.github.com/en/actions/reference/workflows-and-actions/deployments-and-environments>
- GitHub Docs, *Code scanning alerts* — <https://docs.github.com/en/code-security/concepts/code-scanning/code-scanning-alerts>
- Sourcegraph, *Agentic Batch Changes* — <https://sourcegraph.com/docs/agentic-batch-changes>
- Sourcegraph, *Agentic Batch Changes configuration* — <https://sourcegraph.com/docs/agentic-batch-changes/configuration>
- Sourcegraph, *September 21st updates*, 2026-09-21 — <https://sourcegraph.com/changelog/2026-09-21>
- Sourcegraph, *Introducing Agentic Batch Changes*, 2026-09-14 — <https://sourcegraph.com/blog/introducing-agentic-batch-changes>
- Uber, *Running a Software Factory Efficiently at Uber Scale*, 2026-08-27 — <https://www.uber.com/gb/en/blog/efficient-software-factory/>
- GitLab, *How to govern agentic AI, MCPs, and AI code assistants*, 2026-07-31 — <https://about.gitlab.com/blog/govern-agentic-ai-mcps-code-assistants/>
- METR, *Measuring the Impact of Early-2025 AI on Experienced Open-Source Developer Productivity*, 2025-07 — <https://metr.org/Early_2025_AI_Experienced_OS_Devs_Study-paper.pdf>
- DORA, *DORA Research 2025* — <https://dora.dev/research/2025/dora-report/>
