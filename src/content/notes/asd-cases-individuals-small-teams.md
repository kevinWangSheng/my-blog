---
title: "个人与小团队的 agent 软件开发工作流（截至 2026-10-05）"
summary: "只记录能追溯到作者本人博客、指南或仓库的做法：Simon Willison、Armin Ronacher、Geoffrey Huntley 三个案例及横向比较。"
publishedAt: "2026-10-05T12:00:00-08:00"
category: "长文"
tags: ["agents","software-factory","research"]
parent: "agentic-software-delivery"
---

本文只记录能追溯到作者本人博客、指南或仓库的做法。每个案例区分已核实事实、工作流抽象（推断）、未知项；不把二手“教程”当作作者实践。

## 案例一：Simon Willison——测试先行、自动测试后做真实运行

**来源与时点**。 Willison 的《Agentic Engineering Patterns》是持续更新的 2026 指南；页面明确列出 Git、subagents、red/green TDD、首次运行测试、agentic manual testing 等章节。2026-03-14 的 Pragmatic Summit 访谈中，他说每次 coding session 先告诉 agent 如何运行测试（Python 通常是 `uv run pytest`），再要求 red-green TDD。

**逐步流程（事实 + 可复现顺序）**。

1. 人类给出目标，并先发四词指令“First run the tests”（或 `uv run pytest`）。Agent 先发现测试入口、数量和失败基线，并阅读相关测试。
2. 对新行为要求“Use red/green TDD”：先写测试，确认测试确实失败（red），再写最小实现直到通过（green）。
3. 自动测试通过后，要求 agent 做“manual testing”：库用 `python -c` 试边界；JSON API 启动开发服务器后用 `curl` 探索；Web UI 用 Playwright、Rodney 等真实浏览器并查看截图。
4. 将手工发现的问题回写为永久测试，再次 red/green 修复。
5. 让 agent 用 Showboat 记录 `note`、`exec`（命令及真实输出）、`image`（截图）形成可审计 Markdown 证据。
6. 人类查看 diff、截图和 Showboat 文档后决定是否合并/发布；指南强调“测试全绿不等于按预期工作”，人眼验收仍是落地边界。

**角色、工具、合并边界**。 Agent 负责探索、实现、运行测试和浏览器操作；人类负责需求取舍、代码审查、视觉判断与最终 landing。Git 用于记录和回滚；subagent 可把探索、测试、审查拆成新上下文，独立文件可并行，但根 agent 汇总后再改动。合并边界是“自动测试 + 真实手工运行 + 人类检查证据”均通过，而非单纯生成代码。

**核实事实**。 指南明确指出代码必须执行后才能信任；自动测试无法发现服务器启动崩溃或 UI 缺失；Showboat 的 `exec` 记录实际命令输出，防止只写“看起来成功”。

**推断**。 这是适合个人/小团队的“短提示编码纪律”：把复杂 QA 流程压缩为固定短语和可执行工具，减少上下文切换。

**未知/限制**。 指南没有给出统一的 PR 模板、团队审批人数或测试覆盖率阈值；不同项目的浏览器工具和 CI 仍需自行配置。

来源：

- [red/green TDD](https://simonwillison.net/guides/agentic-engineering-patterns/red-green-tdd/) — 测试先写、先确认失败
- [first run the tests](https://simonwillison.net/guides/agentic-engineering-patterns/first-run-the-tests/) — 先跑测试的理由
- [agentic manual testing](https://simonwillison.net/guides/agentic-engineering-patterns/agentic-manual-testing/) — curl、Playwright/Rodney、Showboat
- [subagents](https://simonwillison.net/guides/agentic-engineering-patterns/subagents/) — 探索、并行、专业 subagent
- [Pragmatic Summit interview](https://simonwillison.net/2026/mar/14/pragmatic-summit/) — 2026 访谈中的个人实践

## 案例二：Armin Ronacher——全权限长任务 + 简单、快速、可观测的代码库

**来源与时点**。 Ronacher 的《Agentic Coding Recommendations》发表于 2025-06-12；截至 2026-10-05 其博客仍可访问，且 2026 年文章继续讨论 agent。该文作者自己警告会快速过时，因此这里将其标为历史基线并记录未证实的后续变化。

**逐步流程（作者描述）**。

1. 选择 Claude Code Sonnet，以 `claude --dangerously-skip-permissions`（别名 `claude-yolo`）运行；把开发环境放入 Docker 以隔离风险。作者通常把任务交给 agent 后等待完成，很少中断，IDE 只做最终编辑。
2. 让 agent 通过普通 shell 工具工作；仅在 CLI 不可靠时加入 MCP（例：Playwright MCP），数据库优先直接用 `psql`。把常用动作放进 Makefile。
3. `make dev` 启动服务时用 pidfile 防止重复启动，同时把服务输出写入日志文件；agent 通过 `make tail-log` 读取精简日志。调试登录流程时，把邮件链接写入 debug 日志，agent 可自行完成浏览器流程。
4. 选简单、稳定、易缓存的技术（作者偏好 Go 后端、plain SQL、长而清晰的函数名、避免继承和“聪明”抽象），减少 agent 误解和生态版本漂移。
5. 设计可并行的 checkout/容器，分割文件系统、数据库、Redis 等共享状态；任务完成后由人类审查和整合。复杂度到阈值时再重构组件库。
6. 对依赖升级保持保守；若自动化不再被重复使用就删除（其 2025-07-30 复盘明确这条规则）。

**角色、工具、合并边界**。 Agent 是长任务执行者；人类负责选择技术、隔离环境、观察日志、最终编辑和合并。Makefile、pidfile、日志和简单 CLI 是 agent 的“可观察接口”。并行 checkout 解决代码隔离，但作者明确表示共享状态的优雅方案尚未成熟；合并前必须人工处理数据库/缓存等外部状态冲突。

**核实事实**。 原文明确写出全权限命令、Docker 缓解、MCP 只在 CLI 不可靠时使用、日志文件和重复服务保护、Go/plain SQL/避免复杂模式、并行化仍是开放问题。

**推断**。 该实践把优化重点从 prompt 技巧移到“代码库和工具设计”：更快的编译、短日志、稳定依赖直接降低 agent 循环成本。

**未知/变化**。 2025 年的 Sonnet、`--dangerously-skip-permissions` 和 MCP 判断不能直接视为 2026 推荐；作者没有公布当前模型、权限策略或团队合并制度，需现场重新验证。

来源：

- [Agentic Coding Recommendations](https://lucumr.pocoo.org/2025/6/12/agentic-coding/)
- [things that did not work](https://lucumr.pocoo.org/2025/7/30/things-that-didnt-work/) — 重复自动化失败即删除
- [2026 archive](https://lucumr.pocoo.org/2026/) — 作者仍在更新，但未重述旧流程

## 案例三：Geoffrey Huntley——Ralph：规格驱动的无状态重复循环

**来源与时点**。 Huntley 在 2025-07-14 的原始文章《Ralph Wiggum as a “software engineer”》定义方法；其博客首页在 2026 仍维护。Ralph 是技术（不是产品）：`while :; do cat PROMPT.md | claude-code ; done`。文章同时披露他用该循环长期构建 CURSED 编程语言，并链接 YC 黑客松“一夜交付 6 个仓库”的现场报告（后者是外部团队案例，不能冒充 Huntley 自己的结果）。

**逐步流程（原文 + 其示例）**。

1. 人类先写规格（`specs/`）和当前计划（`fix_plan.md`）；规格中的验收标准是 agent 的长期“路标”。
2. 启动 shell 循环，每次给 agent 新鲜上下文；agent 读取规格、源码、标准库和计划，完成一个增量。
3. 要求“实现后运行该单元测试；缺失功能按规格补齐；不要 placeholder”。编译/测试错误会在下一轮作为环境反馈重新看到。
4. 用多轮循环生成或更新 TODO/fix plan：先让 agent 研究源码与规格、按优先级生成计划，再切换到 build 模式逐项实现。发现错误时调整 prompt、标准库或规格（Huntley 称之为“调音”）。
5. 人类持续观察规格和 TODO；计划失真或完成后可删除并让下一轮重新生成。最终由人类停止循环、审查代码和测试，再决定交付。

**角色、工具、合并边界**。 人类是规格作者、提示调音者和最终审查者；agent 是重复实现者和测试执行者；shell 是唯一编排器。原始 Ralph 不提供完成判定、PR 合并或并行工作树，停止点由人类判断（后来的产品化实现才加入 completion check、重试和状态持久化）。适合 greenfield；Huntley 的原文声称可替代大量外包，但这是作者观点，不是独立评估。

**核实事实**。 循环本身极简且每轮新上下文；错误不会自动“学习”，而是通过规格、标准库、提示和 TODO 的外部文件反馈。文章明确承认非确定性是 Achilles heel，需要相信 eventual consistency，并警告 placeholder 偏差。

**推断**。 Ralph 与 Simon 的紧密人类反馈不同：它把监督频率降到规格/计划调音和周期性审查，牺牲即时可解释性换取长时间无人值守吞吐。

**未知/后续变化**。 2026 社区实现常加入 PRD/JSON、状态和 completion check，但这些不是原始 Ralph；Huntley 没有给出通用安全边界、成本上限、并行合并协议或生产事故统计。不能把“6 仓库一夜”或 50,000 美元合同 297 美元成本当作已独立验证的生产指标。

来源：

- [Ralph](https://ghuntley.com/ralph/) — 原始定义、CURSED、规格/TODO/测试提示
- [Geoffrey Huntley](https://ghuntley.com/) — 2026 博客首页
- [RepoMirror report](https://github.com/repomirrorhq/repomirror/blob/main/repomirror.md) — Huntley 文中链接的 YC 现场报告

## 横向比较与证据缺口

| 维度 | Willison | Ronacher | Huntley Ralph |
| - | - | - | - |
| 人类介入 | 高频：测试、截图、diff、最终 landing | 低频：长任务后最终编辑/审查 | 低频：规格与 prompt 调音、周期审查 |
| 主要反馈 | 红绿测试 + 真实运行 + Showboat 证据 | 快速工具、日志、稳定代码 | 编译/测试错误 + specs/fix_plan 外部状态 |
| 并行 | subagent，独立文件可并行 | checkout/容器并行，状态分割困难 | 原始方法无并行/合并协议 |
| 合并/停止 | 人类确认测试和视觉证据后 landing | 人类最终编辑、处理共享状态后合并 | 人类停止循环并审查；无内建完成判定 |
| 适用面 | 维护中的个人项目、小团队 PR | 个人/小团队、可隔离开发环境 | 主要是 greenfield 长任务 |

共同缺口是：没有一个案例提供跨团队的受控实验、长期缺陷率、总成本或安全事件统计；“更快/更便宜”均是个人报告或宣传性案例。截止日期前应把这些流程视为可复核的实践样本，而非普遍生产标准。
