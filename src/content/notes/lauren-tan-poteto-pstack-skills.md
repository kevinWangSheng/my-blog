---
title: "Lauren Tan（@poteto）开源 Agentic 工程工具链与 pstack 技能体系调研"
summary: "pstack 技能体系（/poteto-mode、/statechart、/interrogate、/unslop）、Superlinear Podcast 拆解及 noodle / brainmaxxing / how 仓库。"
publishedAt: "2026-11-20T12:00:00-08:00"
category: "视频精炼"
tags: ["coding-agents","review","video-notes"]
parent: "lauren-tan-poteto"
---

> **调研范围**：
>
> - **(A) `pstack` (Potato Stack**)：官方 Cursor 插件（位于 `github.com/cursor/plugins`）及跨平台社区移植版（如 `ahmedbenaw/pstack`、`michael-denyer/pstack-claude`）
> - **(B) Superlinear Podcast**：第 15 期（2026-10-29）与第 16 期 *“Adapting Poteto’s (Creator of pstack) /statechart Skill: Catch Bugs Before Coding*”（2026-11-05）
> - **(C) `github.com/poteto` 生态项目**：`noodle`、`brainmaxxing`、`how`

---

## 1. 核心定位与设计哲学

**`pstack`** 是由 Lauren Tan（`@poteto`，Cursor 工程师、React 核心团队成员）打造的开源 AI 编程 Agent 工作流插件与工程技能包。它最初以官方插件形式发布于 Cursor 生态（`github.com/cursor/plugins` 下的 `pstack` 目录，支持在 Cursor 中通过 `/add-plugin pstack` 安装），随后被社区广泛移植到 Claude Code、Codex、Pi、GitHub Copilot、Gemini、OpenCode 等多类 Agent Harness 中。

`pstack` 的核心工程信条可以概括为一句话：**“If you want to go fast, go deep first.”（欲速则先深耕**）。 它的目标是将 AI 编程助手从“盲目生成大量代码（AI slop）”的模式，转变为严格遵守软件开发生命周期（SDLC）的**自验证（Self-Verifying）工程团队**：

- **先调查、再设计、后编码、必验证**：拒绝让 Agent 凭猜测直接改代码，强制执行根因分析、契约建模、最小改动和运行时实证。
- **消除人类作为验证瓶颈**：Agent 必须在交付前通过真实运行环境、测试和对抗性多模型评审来自证正确性，从而支持开发者安全地并行运行多个云端/本地 Agent（**Fearless Parallelism**）。

---

## 2. `pstack` 的具体架构组成

无论是 Cursor 原版还是社区跨平台移植版（如 `michael-denyer/pstack-claude` 与 `ahmedbenaw/pstack`），`pstack` 都采用<strong>模块化、按需加载（On-Demand Context Loading）</strong>的 Markdown 技能架构，以避免臃肿的全局系统提示词耗尽上下文窗口。完整仓库通常包含约 **67 个技能/参考目录**（分为面向用户的公开技能与工程原则叶节点文件）：

### 2.1 目录与插件结构

- **`plugins/pstack/skills/`**（在跨平台移植版中映射至 `.claude/skills/` 或 `~/.agents/skills/`）：

  - **`poteto-mode/`**：核心总控路由器技能，内含 `playbooks/` 子目录（存放 20+ 份任务剧本 Markdown 文件，包括用于扩展体系本身的元剧本 `authoring-a-skill.md`）。
  - **独立技能目录（21+ 个捆绑技能**）：每个技能目录包含一份自包含的 `SKILL.md`，定义触发时机、执行步骤、输入输出格式和模型约束。
  - **工程原则参考文件（约 21–24 条，常以 `principle-*` 命名**）：结构化沉淀的工程铁律。

- **宿主胶水层（如 `plugins/pstack/pi/` 或各平台的扩展/Hook 脚本**）：负责将 Cursor 原语（如任务列表、子 Agent 调度、多模型路由、worktree 隔离）翻译为目标 Harness（Claude Code / Codex / Pi 等）的原生能力。

- **`tools/`（移植仓库特有**）：包含与上游 Cursor 仓库同步的脚本以及 `forks.json`（显式追踪跨平台策略差异与补丁）。

### 2.2 四大核心构件

1. **路由器（`/poteto-mode`**）：唯一的前门入口，负责意图识别、原则加载、剧本匹配、子 Agent 调度与验证门控。
2. **任务剧本（Playbooks，约 22–23 份**）：规定某类工程任务<strong>“下一步做什么、何时切换阶段”</strong>，将步骤原样写入 Todo/Task List，防止 Agent 临场发挥跳过关键环节。
3. **专业技能（Skills，21+ 个**）：规定<strong>“具体某项子工作该怎么做”</strong>，由 Playbook 在特定节点按需调用，也可单独通过斜杠命令触发。
4. **子 Agent（Subagents）与模型路由（`/setup-pstack`**）：通过 `/setup-pstack` 为不同角色（重度推理、编码、代码评审）绑定不同前沿模型与推理预算；运行时将隔离的子任务派发给 `poteto-agent` 等专用子 Agent，防止主会话上下文被污染。

---

## 3. 核心技能与工作流深挖

### 3.1 `/poteto-mode`：基于 Playbook 的模式路由与门控执行

用户无需记忆几十个子命令，只需开启新会话并输入 `/poteto-mode [需求/问题]`，路由器会自动完成以下闭环：

1. **读取核心原则**并分析任务类型，匹配最窄适用的 Playbook：

   - **Bug 修复 / 科学调试（Bug fix**）：先在运行中的应用中稳定复现 $\rightarrow$ 定位根因 $\rightarrow$ 先写失败测试（TDD）$\rightarrow$ 施加最小补丁 $\rightarrow$ 验证原始症状消失。
   - **新功能开发（Feature**）：需求/状态建模 $\rightarrow$ 调用 `/architect` 或 `/arena` 敲定设计形状 $\rightarrow$ 拆分为带门控的小块任务派发子 Agent 实现 $\rightarrow$ 端到端验证。
   - **重构（Refactoring**）：严格保持行为契约不变——先用特征测试（Characterization Tests）钉死现有行为，再执行“先减后加”，杜绝顺手做推测性清理。
   - **性能排查（Perf issue / Profiling**）：基于实测慢点与运行时指标（配合 `/benchmark-checklist`）诊断瓶颈，而非凭直觉做微优化。
   - **大型开放式任务（`figure-it-out`**）：当没有更窄的 Playbook 匹配时（如跨模块大型迁移），启用扩展设计剧本。
   - **长周期/多 PR 交付**：涵盖架构规划、原型探索、多 PR 编排以及无人值守的过夜/多日运行监控（Babysitting）。

2. **强制显式引用原则**：Agent 在关键决策点必须指明所依据的工程原则，形成可审计的决策链。

### 3.2 `/statechart`：在写代码前用形式化验证拦截 Edge Cases

在 **Superlinear Podcast**（由 Brandon Kase 与 Christine Yip 主持）第 15 期（2026-10-29）及第 16 期 *“Adapting Poteto’s (Creator of pstack) /statechart Skill: Catch Bugs Before Coding*”（2026-11-05）中，两位主播深度拆解并实践了 `pstack` 中的 `/statechart` 技能：

- **要解决的痛点**：传统的需求评审（grilling）、UI 原型乃至单元测试，极易遗漏并发与异步交错下的隐蔽边界条件——例如网络请求失败、用户连续点击重试导致重复任务、后台 Worker 与前端状态竞争等。而 AI 编程 Agent 会毫不犹豫地按照一份存在逻辑漏洞的 Spec 一次性生成“看似完美”的缺陷代码。

- **工作机制（TLA+ / Quint + TLC + Mermaid**）：

  1. 在编写任何生产代码之前，`/statechart` 引导 Agent 将目标功能的状态、用户操作流、异步事件与状态迁移建模为形式化规格（如 **TLA+** 或 **Quint**）。
  2. 开发者与 Agent 共同定义高层次的**产品承诺/不变量（Product Promises / Invariants**）（例如：“用户在任何状态下都必须能安全退出当前视图”或“网络重试绝不能创建重复的后台 Job”）。
  3. 调用模型检测器（如 **TLC**）穷举所有可能的状态交错路径，一旦发现违反不变量的场景，直接输出<strong>最短反例路径（Shortest-Path Counterexample）</strong>并用自然语言解释。
  4. 将状态空间与反例路径自动投影渲染为可读的 **Mermaid 状态图（Statechart**），把隐藏的并发 Bug 提前转化为清晰的产品与架构决策。

- **局限性与清醒认知**：播客也指出形式化验证在 Agent 工作流中的现实边界——**模型漂移（Model Drift**）。证明模型正确并不自动保证实际业务代码与模型完全一致，随着代码演进，需要配合测试或约束机制防止代码偏离已验证的状态机。

### 3.3 反“AI 废话”与抗熵增检查（`/unslop`、`/deslop`、`/no-comments`）

`pstack` 对 AI 生成物的“信噪比”有着极高洁癖，覆盖代码与自然语言两个层面：

- **`/unslop` 与 `/deslop`**：专门用于检测并剥离典型的 AI 写作腔（如空洞的企业套话、过度堆砌的破折号、机械式过渡句和废话填充）。在 `poteto-mode` 激活时，所有面向人类的文本界面——包括对话回复、Commit Message、PR 描述与技术文档——都会经过 `unslop` 规则过滤，强制保持直接、高信息密度的人类工程表达。
- **`/no-comments`**：在 Code Review 或合并前的收尾阶段运行，清除 diff 中多余的对话式注释、复述代码逻辑的“噪音注释”以及 AI 习惯性留下的解释性废话，仅保留真正必要的协议说明或外部依赖约束注释。

### 3.4 实证验证与多模型对抗闭环

`pstack` 用一系列组合技能取代“编译通过即完工”的低标准：

- **`/prove-it-works`**：强制 Agent 在真实运行环境（而非仅仅通过静态类型检查、Linter 或 Mock 单元测试）中执行端到端流程，拿出可验证的运行时证据或交互产物，才允许将任务标为完成。
- **`/arena`（多方案擂台赛**）：针对复杂实现或存在争议的设计，并行拉起多个独立 Agent 候选者解决同一份 Brief，由裁判挑选最优基底，并将落选方案中的亮点“嫁接”整合进最终方案。
- **`/architect`**：在动笔写复杂功能前强迫 Agent 先对齐数据结构、类型定义、模块边界与 API 契约（常在底层调用 `/arena` 对比不同架构形态）。
- **`/interrogate`（多模型对抗评审**）：将当前 Diff、设计意图与工程规则同步发送给隔离 worktree 中的多个不同 AI 模型进行并行审查，再由 Lead Reviewer 合并去重，将意见明确归类为“必须修改项（Actionable）”、“权衡考虑项（Considerations）”与“附带理由的驳回项（Explicit Dismissals）”。
- **`/swarm`**：将可并行的探索或实施工作扇出（fan-out）给多个子任务并行推进。
- **`/how` & `/why` & `/teach` & `/recall`**：用于先深入理解现有系统架构与历史演变意图，再动手修改。

### 3.5 认知负荷控制与代表性工程原则

`pstack` 内置的 20+ 条核心工程原则，本质上是对抗 AI 过度工程化（Over-engineering）与保护人类维护者认知带宽的制度化约束：

- **Laziness Protocol（懒惰协议**）：站在人类维护者视角对抗 AI 爱写样板代码的本能——优先删代码、压低 Diff 体积、保持扁平层级、将重复逻辑收口到单一事实来源（Single Source of Truth），反对无必要的抽象层。
- **Subtract Before You Add（先减后加**）：在现有代码库上叠加新功能之前，必须先显式删除死代码路径、废弃适配器和历史包袱。
- **Fix Root Causes（根治病因**）：强制深挖系统根因，拒绝打补丁式或症状掩盖式的权宜修复。
- **Prove It Works（用实证说话**）：构建通过不等于功能可用，无运行时证据不得宣称成功。
- **Encode Lessons in Structure（将教训沉淀为结构**）：不要指望靠临时 Prompt 提醒让 Agent 记住教训，而应把运行时踩过的坑转化为 Linter 规则、类型约束、元数据标记或自动化检查。

---

## 4. `github.com/poteto` 生态中的其他开源 Agent 工具

除 `pstack` 外，Lauren Tan 在个人 GitHub 上开源了多个相互呼应的 Agentic 工程工具，共同构成了一套从**单点认知**、**跨会话记忆**到**无人值守多 Agent 编排**的完整拼图：

<table><thead><tr><th>项目</th><th>仓库 / 文档</th><th>核心定位</th><th>关键机制与架构</th></tr></thead><tbody><tr><td><strong><code>poteto/brainmaxxing</code></strong></td><td><a href="https://github.com/poteto/brainmaxxing">github.com/poteto/brainmaxxing</a></td><td><strong>极简持久化记忆与技能自我进化</strong>（适配 Claude Code 与 Obsidian）</td><td>以本地 Markdown 文件夹（<code>brain/</code>）作为持久化记忆库，同时是一个原生 <strong>Obsidian Vault</strong>（包含 <code>index.md</code>、<code>principles.md</code> 及自带 16 条默认原则的 <code>principles/</code>、<code>codebase/</code>、<code>plans/</code>）。内置核心闭环技能：<strong><code>/reflect</code></strong>（会话结束或纠偏后提炼教训写入记忆）、<strong><code>/meditate</code></strong>（定期审计技能与记忆矛盾、修剪过时笔记）、<strong><code>/ruminate</code></strong>（深度挖掘历史聊天日志中被遗漏的模式），以及 <strong><code>/plan</code></strong> 与 <strong><code>/review</code></strong>。无数据库、无云锁定，人类可直接用 Obsidian 图谱审查和编辑 Agent 记忆。</td></tr><tr><td><strong><code>poteto/noodle</code></strong></td><td><a href="https://github.com/poteto/noodle">github.com/poteto/noodle</a><br><a href="https://poteto.github.io/noodle">poteto.github.io/noodle</a></td><td><strong>“能自己运行自己的技能”——自主多 Agent 编排框架</strong></td><td>采用<strong>厨房编制隐喻（Kitchen Brigade）</strong>：主厨（Scheduler）读取 Backlog 与项目状态（<code>.noodle/mise.json</code> 及如 GitHub 等 Backlog Adapter），生成任务单（<code>.noodle/orders-next.json</code>）；执行层为每个任务在独立 <strong>Git Worktree</strong> 中拉起 Agent（支持 Claude Code / Codex CLI）运行指定 <code>SKILL.md</code>；合并层支持 <code>auto</code> / <code>supervised</code> / <code>manual</code> 三种模式及实时事件流/Web UI。支持单一信源跨工具编译技能并通过 CI 防止配置漂移，且可选集成 <code>brainmaxxing</code> 作为跨会话记忆。</td></tr><tr><td><strong><code>poteto/how</code></strong></td><td><a href="https://github.com/poteto/how">github.com/poteto/how</a></td><td><strong>软件架构深度探索与解释技能</strong></td><td>根据问题复杂度自动切换探索模式：面对跨文件、跨服务的复杂架构提问时，自动将问题拆解为多个并行探索视角，拉起多个 Explorer 子 Agent 并发搜集代码证据并综合输出（后来也被吸纳为 <code>pstack</code> 核心理解类技能之一）。</td></tr></tbody></table>

### 生态协同关系（如何拼入同一套工作流）

1. **记忆层（`brainmaxxing`**）：解决 Agent “失忆”和反复犯错问题，通过 `reflect` / `meditate` / `ruminate` 让项目知识与团队原则随时间复利增长。
2. **单任务执行与质量门控层（`pstack` + `how`**）：解决单个任务内的工程纪律问题——用 `/how` 摸清现状、`/statechart` 前置验证边界、`/architect` 与 `/arena` 敲定设计、`/prove-it-works` 与 `/interrogate` 兜底验证、`/unslop` 与 `/no-comments` 控制信噪比。
3. **跨任务自治编排层（`noodle`**）：把规范化的 `SKILL.md` 和 `brainmaxxing` 记忆接入 Backlog 调度循环，利用 Git Worktree 隔离实现多 Agent 并发拉取任务、自动执行与合入。

---

## 5. 跨工具链的实用工程借鉴（Harness-Agnostic Takeaways）

无论团队当前使用的是 **Cursor、Claude Code、Codex、GitHub Copilot 还是自研内部 Agent（如 Grok Bot**），`pstack` 与 `poteto` 生态中最值得直接吸收、且与特定 IDE 无关的 6 个工程模式如下：

1. **用“路由器 + Playbook + 按需加载 `SKILL.md`”替代巨型 `CLAUDE.md` / `.cursorrules`**
   - 不要把所有场景的规则塞进每次会话必读的全局提示词。将高频任务（修 Bug、做重构、查性能、加功能）沉淀为独立的 Playbook，让主控提示词仅负责路由并强制把 Playbook 步骤复制到 Task List 中逐项打卡。
2. **在复杂状态/异步需求上引入轻量化 `/statechart` 前置建模**
   - 对涉及重试、并发、审批流、支付/任务状态机的功能，要求 Agent 在写代码前先列出“产品不变量（Promises）”并产出 Mermaid 状态图（高风险场景可进一步结合 TLA+/Quint + TLC 跑反例检查），把并发 Bug 拦截在设计阶段。
3. **落地“实证门控（Prove It Works）”与“先减后加（Subtract Before You Add**）”
   - 在团队的 PR / Agent 交付规范中明确禁止“仅凭单测或编译通过宣称完成”，要求附上真实运行日志、接口响应或端到端复现前后对比；同时在重构/加功能前强制增加“识别并清理死代码”的前置步骤。
4. **把多模型评审（`/interrogate`）与方案擂台（`/arena`）引入关键路径**
   - 对高风险 Diff 或架构选型，利用不同模型家族的盲区互补特性，在隔离 Worktree 中做并行对抗评审，要求汇总者按“必须修复 / 权衡建议 / 驳回及理由”三级分类，显著降低人类 Code Review 的噪音。
5. **全链路强制执行 Anti-Slop（`/unslop` + `/no-comments`**）
   - 将去废话规则应用到 Agent 生成的 PR 描述、Commit Message、设计文档与代码注释中，并用 **Laziness Protocol** 约束 Diff 最小化，直接保护团队审阅者的认知带宽。
6. **建立基于纯文本/Git 的反思闭环（`reflect` + `Encode Lessons in Structure`**）
   - 借鉴 `brainmaxxing` 的做法，每次人类纠正 Agent 后触发一次轻量反思：短期规律沉淀进仓库内可人工审计的 Markdown 记忆库，长期高频错误则升级为 Linter / 类型检查 / CI 门禁，真正做到“错一次、永不复发”。

---

## 6. 参考来源（已核验）

- **Cursor Official Plugins (`pstack` 上游仓库**)：<https://github.com/cursor/plugins>

- **社区跨平台移植仓库（Claude Code / Codex / Pi / Copilot / Gemini / OpenCode**）：

  - <https://github.com/michael-denyer/pstack-claude>
  - <https://github.com/ahmedbenaw/pstack>
  - <https://github.com/hacknotfound/pstack-vscode>

- **Lauren Tan (`@poteto`) 开源工具仓库与文档**：

  - `noodle`：<https://github.com/poteto/noodle> | 文档：<https://poteto.github.io/noodle>
  - `brainmaxxing`：<https://github.com/poteto/brainmaxxing>
  - `how`：<https://github.com/poteto/how>

- **Superlinear Podcast（Brandon Kase & Christine Yip**）：<https://superlinear.fm>

  - Episode 15: *“Coding Agents Just Changed Formal Verification Forever | Poteto’s Skill, Bend2, Drifting Models*”（2026-10-29）
  - Episode 16: *“Adapting Poteto’s (Creator of pstack) /statechart Skill: Catch Bugs Before Coding*”（2026-11-05）

- **技术社区拆解与分析**：<https://flaviocopes.com> （关于 `pstack` 与 `/poteto-mode` 工作流深度解析）
