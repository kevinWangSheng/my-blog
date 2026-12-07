---
title: "Matt Pocock 访谈与 Lauren Tan（@poteto）高吞吐 PR / Auto-Merge / 运行时验证实践调研笔记"
summary: "Matt Pocock 直播访谈调研：原子化 PR 结构、Auto-Merge 流水线、git patch-id 校验、信任阶梯与社区质疑。"
publishedAt: "2026-11-20T12:00:00-08:00"
category: "视频精炼"
tags: ["coding-agents","review","video-notes"]
parent: "lauren-tan-poteto"
---

> **调研范围**：Matt Pocock 直播访谈《LIVE: Poteto (creator of pstack) on shipping 1,000’s of PR’s a month at SpaceX》（2026 年秋）、Lauren Tan（`@poteto`，SpaceX AI / Grok Bot 首席工程师，前 Cursor / Meta React 核心团队成员，`pstack` 作者）的开源工具链 `pstack` 及同期围绕 PR Review、Auto-Merge 与运行时验证（Runtime Verification）的 X 平台讨论与社区深度拆解。

---

## 1. 核心数据、PR 结构拆解与并行/过夜运行机制

### 1.1 真实吞吐量与稳定性指标

在 Matt Pocock 的访谈以及同期演讲（如 *“All Code Is Slop (Except Mine)“*）与 X 讨论中，Lauren Tan 披露的工程产出数据如下：

| 指标维度 | 具体数据 / 范围 | 说明与上下文 |
| :- | :- | :- |
| **个人月度 PR 吞吐量** | **\~1,000 → 2,000–2,500+ → 3,000+ PRs/月** | 随着验证基础设施和信任阶梯成熟逐步爬坡；爆火讨论多围绕单月 \~2,500 PRs（后续部分阶段突破 3,000 PRs/月） |
| **团队月度 PR 吞吐量** | **\~11,000 PRs/月** | SpaceX AI 内部 **Grok Bot** 团队（基于内部 Next.js/Electron 应用框架 **Dune**）多位工程师协同的整体产出 |
| **合并后回滚率（Revert Rate**） | **\~0.5%**（约每 200 个 PR 回滚 1 个） | 尽管处于极高吞吐与大量 Auto-Merge 状态，线上/主干回滚率仍维持在极低且稳定的水平 |
| **验证 Token 占比** | **\~70%** 的每日 Token 消耗 | 绝大部分算力并非用于“写代码”，而是用于 Agent 自验证循环、运行时检查与独立验证者审查 |
| **过夜自动合并量** | **每晚约 \~20 个 PR**（典型示例） | 工程师下班后启动后台队列，次日醒来时约 20 个已通过验证的 PR 已安全合入主干 |

### 1.2 PR 类型拆解：不是“2,500 个庞大新功能”

Lauren 在访谈与讨论中明确澄清，数千个 PR **绝非** 2,500 个宏大、高风险的全新产品功能。为了控制爆炸半径（blast radius），系统强制实行 **原子化 PR（Atomic PRs**） 策略，且将自动化精准限定在特定类别：

- **自动化主力类别（Agent 舰队高频产出**）：

  - **代码库园艺与维护（Code Gardening & Maintenance**）：依赖升级、死代码清理、模式迁移、技术债偿还。
  - **重构（Refactoring**）：小步快跑的结构性清理与规范对齐。
  - **性能优化（Performance Optimization**）：带明确基准 verdict（faster / slower / no measurable difference / inconclusive）的微调。
  - **Bug 修复（Bug Fixes**）：具备明确复现路径与回归测试的缺陷修复。

- **人类主导类别**：高层产品特性定义、核心架构/API 边界设计以及用户体验（UX）决策，仍严格由人类工程师把控。

### 1.3 过夜运行与“无畏并行（Fearless Parallelism）”如何运作

在 `pstack` 体系下，工程师不再守着单个对话窗口逐轮微调（babysitting），而是转向异步并行调度：

1. **隔离执行环境**：借助 `git worktrees`、云端后台 Subagent（cloud subagents）或沙箱环境，同时拉起多个彼此隔离的 Agent 实例并行处理队列中的不同任务。
2. **协调者—执行者编排**：通过 `/poteto-mode`（`poteto-agent`）作为统一入口，读取底层工程原则并将目标匹配至对应 Playbook（如 Bug 修复、特性规划、重构、多阶段计划、PR 看护等），自动拆解 Todo 列表并派发给次级云端 Agent。
3. **端到端无人值守流转**：夜间 Agent 自行拉取任务、修改代码、跑完清理与验证闭环、经独立验证者签核并满足 CI 条件后自动合入主干，无需人类熬夜点 Approve。

---

## 2. 没有人类逐行 Diff Review 后，什么取代了传统 PR Review？

当 PR 吞吐量达到数千个/月时，人类逐行阅读 Diff 必然成为系统性瓶颈。Lauren 的核心判断是：**代码生成的瓶颈从来不是“写”，而是“验证”（Verification is Critical Infrastructure**）。取代传统人工逐行 Review 的是三层机制的组合：

### 2.1 倒置信任金字塔（Inverted Trust Pyramid）与“代码库即约束系统”

Lauren 提出，**高吞吐是高信任的副产品，而信任不能靠写长篇提示词（Prompt Engineering）或冗长的 `agents.md` 散文文档强求**，必须依靠由下至上的确定性工程约束：

1. **底层基座：架构、API 设计与静态约束（最高杠杆**）

   - 在 SpaceX 内部框架 **Dune** 等代码库中，通过严格的类型系统、框架层封装和 Lint 规则，**从结构上直接禁止易错模式**（例如在 React 中直接禁止使用 `useEffect`，以及限制非受控 API 与冗余注释）。
   - 核心原则是 **“Make the easy thing the right thing**”——让 Agent 在数学和语法上根本写不出劣质或危险代码。

2. **中层：确定性测试、运行时验证与形式化验证**

   - 给 Agent 配备“手和眼睛”：项目专属验证技能（`/create-verification-skill` / `verify-<app>`）、Feature Maps、Playwright / Chrome DevTools Protocol (CDP) 等浏览器与运行态驱动能力，使 Agent 能亲自启动应用、走通真实用户路径、检查日志与 UI。
   - 在关键逻辑上甚至引入属性测试（Property-based Testing）与形式化验证工具（如 **TLA+**、**Lean**）。

3. **顶层（最薄弱、尽量减少依赖）：散文文档与提示词**
   - Agent 往往会忽略或遗忘冗长的自然语言规范，因此不依赖散文约束来兜底质量。

### 2.2 “纠错即代码”（Corrections-as-Code）

每当人类在抽检中发现 Agent 犯错，或系统出现回滚时，**绝不仅仅在 PR 里留一句评论或往 `agents.md` 加一行提醒**；而是立即将这次人工纠错转化为一条**确定性的 Lint 规则、类型约束或自动化测试**，固化进代码库中，使同一类错误在未来永久不可能再次发生。

### 2.3 权力分立：编写者与验证者彻底解耦

人类不再信任编写代码的 Agent 自称“已经修好了”，而是通过独立的验证者 Agent/Swarm、真实运行态证据与严格 CI 门禁构成的客观证明链来替代主观人工扫 Diff。

---

## 3. Auto-Merge 自动化合入流水线拆解

在 `pstack` 的自动化 Playbook（包括 `autopilot-full.md`、`autopilot-stack.md`、`shipping.md` 以及指南 `06-verify-and-ship.md`）中，一个 PR 从编码到自动合入主干必须跨越以下严格关卡：

```
flowchart LR
    A["Writer Agent 编码"] --> B["代码卫生清理<br/>/deslop & /no-comments"]
    B --> C["证据产物生成<br/>Fail-before/Pass-after & 运行态取证"]
    C --> D["独立 Verifier Swarm 审查<br/>对抗审查 / Fuzzing / 假阳性校验"]
    D --> E["Rebase 主干 &<br/>git patch-id 等价校验"]
    E --> F["CI 全绿 + Head SHA<br/>匹配已验证 Verdict"]
    F --> G["触发 gh pr merge --auto<br/>自动合入主干"]
```

### 3.1 编写者 Agent vs. 独立验证者群（Verifier Swarm）

- **铁律（Separation of Powers**）：**编写 PR 的 Agent 绝对不允许在自己的 Verdict 上签字放行**。
- **对抗式审查与多模型交叉验证**：引入独立的验证者 Subagent 群组（或跨模型独立运行），借助 `/interrogate`、安全/漏洞假阳性校验（`fp-check`）等技能，以怀疑和挑刺的视角审视 Diff、规划与边界条件，专门寻找隐藏回归与过度设计。
- **Fuzzing 模糊测试群组**：在全自动驾驶（full-autopilot）循环中，后台 Verifier Swarm 会对真实运行中的应用进行动态 Fuzzing（注入异常输入、高频自动化交互），在合入前主动把边缘 Bug 逼出来。
- **代码洁癖预处理**：在进入最终验证前，流水线会自动执行去“AI 味/废话代码”（`/deslop`）与去除多余注释（`/no-comments`）等清理步骤。

### 3.2 证据产物（Proof / Evidence Artifacts）：“It Compiles” 不是证据

`pstack` 的核心原则 **Prove It Works**（见 `06-verify-and-ship.md`）明确规定：**“能编译通过”或 Agent 口头宣称“测试已通过”均不构成有效证据**。PR 必须附带可检查的客观产物：

- **Fail-Before / Pass-After 铁证**：对于 Bug 修复与回归问题，Agent 必须提供**修复前复现失败**与**修复后执行通过**的完整对比输出。
- **真实表面验证（Real-Surface Validation**）：通过项目级 `verify-<app>` 技能驱动真实 UI 选择器或业务逻辑链路，产出确切的命令输出、Exit Code、测试 Diff、运行时日志/Traces、截图（Screenshots）乃至修复前后的对比录屏（Before-and-after Videos）。
- **结构化 Verdict**：性能与审查面板必须给出明确结论状态（如 `faster` / `slower` / `no measurable difference` / `inconclusive`，或漏洞可利用性/假阳性判定），拒绝模糊表态。

### 3.3 Rebase 检查、`git patch-id` 校验与严格 CI 门禁

在高频并行合入场景下，主干变动极快，极易出现“验证的是旧代码、合入的是新冲突”的漏洞。`shipping.md` 与 `autopilot-stack.md` 对此做了严密设计：

1. **强制 Rebase 主干**：PR 在准备合入前必须 Rebase 到最新的目标分支（trunk），确保与上游最新变更兼容。
2. **`git patch-id` 内容等价性校验**：Rebase 或 Restack 会改变 Commit SHA。流水线计算 PR 的 `git patch-id`，只有当 Rebase 后的 `patch-id` 与已通过验证的 Verdict 对应的补丁内容在功能上完全等价时，先前的审查/测试 Verdict 才继续有效；一旦发生实质改动，必须重新验证。
3. **精准武装 Auto-Merge（`gh pr merge --auto`**）：Playbook 严格规定，只有在**当前 Head SHA 与已签核的 Verdict 严格匹配**且**所有 CI 检查全绿**的前提下，才允许执行 `gh pr merge --auto`，从机制上杜绝未验证代码溜进主干。

---

## 4. 信任阶梯（The Trust Ladder）与“米其林厨房”心智模型

### 4.1 信任阶梯（Earn Trust, Delegate More）

在社区对 `pstack` 心智模型的拆解中（如 Barnaby Robson 的深度长文 *“On pstack: the skills behind 2500 PRs a month, and the mental models behind the skills*”），**信任阶梯（The Trust Ladder**） 是核心模型之一：自主权与 Auto-Merge 权限**不是默认赋予的，而是逐级挣来的**。跳过前置阶梯直接开全自动，只会制造失控的“AI 垃圾代码（agent slop）”。

| 阶梯层级 | 阶段名称 | 人类角色与工作形态 | 晋级下一级的先决条件 |
| :- | :- | :- | :- |
| **Rung 1** | **保姆式监护（Babysitting / Low-Trust**） | 逐轮 Prompt、逐行人工 Review、手动充当 Agent 与错误信息之间的“传话筒” | 吞吐被人类注意力锁死；必须先打破“人肉复制粘贴报错”的循环 |
| **Rung 2** | **验证驱动（Verification / Agent-Driven Proof**） | 停止轻信 Agent 的口头承诺，强制其运行验证脚本与真实应用，提交硬核证据产物 | 建立独立的 Verifier 机制，做到“写代码者不自证清白” |
| **Rung 3** | **人类在环旁（Human-Near-the-Loop**） | 不再逐轮干预，转而观察流程；Agent 提交带完整证据的小型、序列化 PR，人类仅在关键门禁点介入 | 具备清晰的原子化拆分、自动化门禁与低误报的阻塞上报机制 |
| **Rung 4** | **无人值守与过夜自动合并（Unattended / Overnight Auto-Merge**） | Agent 夜间自主拉取队列、编码、通过严格 Lint 与 Verifier Swarm、自动合入主干 | 代码库已高度约束化（强类型/强 Lint/架构护栏），错误在结构上难以发生且极易秒级回滚 |

### 4.2 “米其林星级厨房”（Michelin Kitchen）隐喻

Lauren 用**米其林星级厨房**来类比高吞吐 Agent 工程团队：

- 米其林厨房之所以能在高峰期极高频率出菜且保持顶级水准，**不是靠主厨（人类工程师）手忙脚乱地亲自切每一根菜、尝每一勺汤**；
- 而是靠高度标准化的工位分工、严苛的备菜与质检流程（mise en place + 传菜口把关），让每个环节的纪律与约束保证出品质素。人类工程师的角色就是**行政总厨（Head Chef**）——设计菜单、定立厨房规矩、搭建质检台，而不是亲自沦为流水线上的“人肉粘合剂”。

---

## 5. 人类工程师的真实角色：从“逐行审代码”到“系统治理者”

放权给 Auto-Merge 并不意味着人类工程师撒手不管，而是将人类的稀缺注意力转移到了杠杆率最高的治理动作上：

1. **次日清晨批量抽检（Sampling Audits of Commit History**）：
   - 人类不再在合并前同步卡死每一个 PR，而是转向**异步审计**——每天早上醒来后，批量浏览昨晚自动合入的 Commit History 与 Diff，进行重点抽样检查（spot-checking）。
2. **秒级回滚 + 永久加固（Revert & Corrections-as-Code**）：
   - 一旦抽检发现异常或不符合品味的实现，立即回滚该原子化 PR（得益于 PR 极小，回滚几乎无痛），随后把发现的问题抽象为新的 Lint 规则、类型约束或验证脚本写入代码库，永久封堵该类错误。
3. **架构、API 边界与产品方向把控**：
   - 负责系统整体架构、公共接口设计、核心业务抽象以及用户体验决策，为 Agent 舰队铺设清晰的“黄金路径（Golden Path）”。
4. **关键阻塞排障（Unblocking Flagged Escalations**）：
   - 当 Agent 遇到无法自行解决的复杂合并冲突、环境故障或持续性 CI 阻塞时，由人类介入裁决与疏通。

---

## 6. 社区质疑、边缘失效模式与 Lauren 的回应

Lauren 公布单月 2,500+ PR 且免人工逐行 Review 的工作流后，在 X/Twitter、Hacker News、Reddit 及各类技术博客引发了激烈争论。以下汇总了主要质疑点、真实风险与她的核心回应：

| 质疑 / 失效模式 | 批评者与社区的担忧 | Lauren Tan (@poteto) 的立场与回应 |
| :- | :- | :- |
| **“垃圾代码大炮”（Slop Cannon**） | Matt Pocock 及业界均警示：若缺乏刹车机制，并行 Agent 只会以极高速度向代码库倾倒低质量、表面敷衍、无人能读懂的“AI 垃圾代码” | **完全认同风险存在**，这正是她强调 *“All Code Is Slop (Except Mine*)” 与倒置信任金字塔的原因。解决之道不是禁止自动化，而是把 **\~70% 的算力投入验证闭环**，并通过 `/deslop`、独立 Verifier Swarm 与强 Lint 充当硬刹车 |
| **同义反复的“假测试”（Tautological Tests**） | 担心编写代码的 Agent 为了凑绿灯，写出只验证自己错误实现的无意义单元测试 | 严格执行 **Fail-before / Pass-after** 复现要求、**真实表面运行时验证**（真实驱动 UI/CDP/Playwright）以及**独立 Verifier / Fuzzing Swarm**，不接受编写者自说自话的测试结论 |
| **破窗效应与隐性技术债累积** | 批评者认为跳过人工 Code Review 会让微小的架构腐化和“破窗”在数千个 PR 中悄然放大，最终压垮代码库 | **吞吐量必须建立在约束之后，而非之前**：先爬升信任阶梯、把易错模式在框架/Lint 层直接封死，再配合原子化小 PR、次日清晨 Commit 抽检以及 **Corrections-as-Code**，将每一次偏离都转化为更紧的护栏；**\~0.5% 的低回滚率**是该体系有效运转的实证 |
| **盲目照搬 Auto-Merge 的失败案例** | 很多团队在没有强约束和测试护栏的老旧代码库上直接套用多 Agent 自动合并，结果灾难频发 | 明确强调 **Volume 是 Trust 的副产品**：不能跳级，必须从 Rung 1 逐步建设代码库约束和项目专属验证技能（`/create-verification-skill`），只有当环境让“犯大错在结构上不可能”时，才有资格解锁 Rung 4 过夜自动合并 |
| **高昂的 Token 与算力成本** | 独立 Verifier Swarm + Fuzzing + 运行态验证消耗巨大（约 70% Token 用于验证） | 将验证视为 **Critical Infrastructure（关键基础设施**） 而非额外开销——相比人类资深工程师陷入逐行 Review 泥潭的时间成本与线上故障成本，用算力换取确定性与工程杠杆是高度划算的 |

---

## 7. 已验证参考来源

> 注：以下链接均为本次检索返回并交叉验证的原始出处（含重定向索引链接与对应公开载体信息）：

1. **YouTube — Matt Pocock 直播访谈**

   - 标题：*LIVE: Poteto (creator of pstack) on shipping 1,000’s of PR’s a month at SpaceX*
   - 来源：[youtube.com (Groundings Redirect)](https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQEx5bXecbspUqr_bH7ZyGrLi9f5Ra6n72QozMk8jpOMoDCNr-YNULuifPcugZqiM08VAJ-Kd_OTZNKzVbVDKwW4W3mYydvXFp9ozumKVf1Lkxs1BFw0p0gfBKYLLmE4MbBa)

2. **Barnaby Robson 深度拆解文章**

   - 标题：*On pstack: the skills behind 2500 PRs a month, and the mental models behind the skills*（涵盖 Michelin Kitchen 与 The Trust Ladder 心智模型）
   - 来源：[barnabyrobson.org (Groundings Redirect)](https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQGjtI12K16QxEFwfJGirYF8kjyQhkUgkP8ve_dsS7HkgQZwhkoeMhN5efKuSzz2bS3MZg8M8qvSs4AlwUq8ySLoPt2vPfonUCyiIdlFzy-IY6CheIRmLljo-Yw=)

3. **GitHub — `pstack` 开源插件与 Playbook（`cursor/plugins` 及相关仓库**）

   - 包含 `/poteto-mode`、`shipping.md`、`autopilot-full.md`、`autopilot-stack.md`、`06-verify-and-ship.md`、`patch-id` 校验与 `gh pr merge --auto` 规则
   - 来源：[github.com — shipping / patch-id / auto-merge](https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQFrTf2SW5uYO2BY8DZ5Ai-asyBh18erBbXd06NorMcb60qXvrwwCXzbUmxw15ohVg_JVY5kQ9bVfgG1_C0kBUqUK9mAD8Onssxvx5l3tqXgUUqqkif37TymEljX4rb4HYwWW6Mba0GFviGQwxfnhmRqeI_iSPYGrJWWDeQuId8nsz31p348Bodpb59SgVu3Lyc=) | [github.com — 06-verify-and-ship](https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQGn9Rao9VPSkYcjeZfNUNeqZOK7NkFo3a4uKx-UHoOx74KqQwnqCI4OWM2ltU_MovK8x_OT7l7OxSB2E3z_JKDywrx6VxO-5hTYBk3RLHX2W8vwmFEsfslBIg11zmLMp-yMONJL7vjL4LqJdBrPBsA1owQA2ZCKhIkYF-EnuwFqR96OFxMkL-wz)

4. **Tenten Skills Atlas 实战剖析**

   - 涵盖 *pstack 实战手册*、*Lauren Tan 的多 Agent 信任工程*、Verifier Swarm 与过夜自动合并抽检机制
   - 来源：[tenten.co (Groundings Redirect)](https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQFHJUPJid9SJ1EZLVoIT3T7z3zM99DyhFWDCcvNE3aMNMI3P49f6lBQK6RgamF7qRCoo34S-EANYhL4O8NNdg7sP7eJ-X1gE7xeCNUTlfE8jgXPYAFplR_l43NfUyeQGPNQC-KjB3pNMYem0e2-s9Lqzg==)

5. **The New Stack / BigGo / Frank’s World / TeamDay — 演讲与指标报道**

   - 涵盖 *“All Code Is Slop (Except Mine)“*、Grok Bot 团队 \~11,000 PRs/月、\~0.5% 回滚率、\~70% 验证 Token 占比、Dune 框架禁用 `useEffect` 与 TLA+/Lean 形式化验证
   - 来源：[thenewstack.io](https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQE5KOo3mEKybyycxkGdEs3ZamwYsbNMNKEU-kUm4Do4ylJ2WBo6JvMY_P8GQGmUmLaaAZ-PMmfL7nrm4bkru8-pJiF37xEbYy8kG40rz9Xn33jtDRmOcafDqvMDtvwTeIWVlUm-1pu_5pWdwFOYATiEiTBk_QiH) | [biggo.com](https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQGwSObsMkQ3CsxN2MZfgiwBSSro8868ss9LXDLfSAedVR1j6rbCnapTS2M82vOHwGX-xB1t-sx2l3-iowDdy6QaMI2OUDAV338XYl4hsOQtvaj53UVGQdZzFgESyW2L6PmZKzTa) | [franksworld.com](https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQFMYL5vdiX6T6gb2lcTlhNOx4TCEXZm0ynGc4IEmD5_eQVgYtl38hI6c2HT2cTvO-3zco79ZJKSMhVPNWucyfsLsnGIRHfff-Y-lLXLloghMW5LTriA3hav9sUby7sHnoXDv8zaDIqK1Oryp_nc6bi450phmn5x8Z3K6T49rI2vs8IrPuzXlkNqpF-7cZiDBKcVdgDEFB32RWcygjodGoGX-w==) | [teamday.ai](https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQFRK6RgUTF2-WSH1bwuIEH0gUdWkVV68Rmg4SddK-I_wDtai3GogoDWpTFcR6x_fFwa0aVjTt6GCoZFfcPEq86w1dRS4Ke-1WQBV6zUB9J_4K3oGsV433Mu3QHClSq_y3s=)

6. **Dhwani.io / ThoughtfulBits / AtlasNote — 访谈与工作流笔记**

   - 涵盖“Corrections-as-Code”、协调者与并行云端 Agent、以及与 Matt Pocock 关于“Slop Cannon”的讨论
   - 来源：[dhwani.io](https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQHHEEJBb3R-0KDq8lS7Os_G5jJ3OFhujGLtjIkyiOI4mVXUE_1cwlkvedQ-B3k4LNnurfqXIxf47Ny_-fqp7mMDPewPnVlgx8IoUn708XztsHpQV9-gQnp29cZl_JSULsGIIg==) | [thoughtfulbits.ai](https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQHd6Om7SaCVncYqLvqL0decgOnjR4Nh70QH8ftxjlpMc3j3MO0JVHPfAfCc56RohvWTxNvDAaHQH0k8KPUkT1SA7RuLeJxAYdHnWGKaadR7OP4kkSlOF5cE8JP8FeoFVocTVb1VYA==) | [atlasnote.ai](https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQFyLkimGNZDnICkjDjjriwK56nJpC_P-zn8fPdZyCzcwc4uTi-WK38sZZzmxc3pd_KnW8peuVxOGb3VjbNu3FcdTg3FeUxM8kWZod32rgwcRyq4YAqLCuPJi9AHTMfLX-s6nJxkFcE6ONqVxw3lTdYB-r9WKq3Zhahu)
