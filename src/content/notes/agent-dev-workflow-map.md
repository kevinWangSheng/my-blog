---
title: "Agent 协作开发地图"
summary: "3~10 人小团队用 coding agent 时，需求 → spec → 拆分 → 设计 → 实现 → 测试 → review → CI/CD 每一步做什么、规则放哪，附逐文件核实的开源例子。"
publishedAt: "2026-09-04T12:00:00-08:00"
category: "长文"
tags: ["agents","coding-agents","workflow"]
---
*调研成品 · 2026-09-01 · 增补 2026-09-04 · 14 份证据笔记 / 400+ 条核实过的 URL / 100+ 个逐文件核实的真实开源案例*

场景假设:**3~10 人小团队,通用 Web 全栈(TS/React + 任意后端)**,以 Claude Code 为示例工具但机制通用(Codex/Cursor 有对应物)。内容具体到执行层:每个环节做什么动作、用什么工具(MCP / skill / CLI 怎么选)、给出可直接抄的样例。点击下图节点跳到对应章节。
证据分级:〔已核实〕一手来源+日期 · 〔推断〕综合判断 · 〔争议〕存在对立证据。工具形态截至 2026-09(保质期约半年),**流程内核比工具名单更长寿**。2026-09-04 增补三节参考层(整套工作流框架 / 大厂怎么做 / 软件工厂),并给 01~10 各节补了逐文件核实的新案例,标 〔2026-09-04〕。

<div style="overflow-x:auto;margin:1.25rem 0">
<svg id="adwm-flow" viewBox="0 0 1160 530" style="display:block;width:100%;min-width:680px;height:auto" role="img" aria-label="开发流程总览图:主线七个环节、agent 产品支线三个环节、横切规范层、参考层三节"><style>#adwm-flow text{font-family:system-ui,-apple-system,"PingFang SC","Microsoft YaHei",sans-serif}#adwm-flow .nlabel{font-size:14px;font-weight:600;fill:#1b2330}#adwm-flow .nhint{font-family:ui-monospace,Menlo,monospace;font-size:9.5px;fill:#5c6774}#adwm-flow .nnum{font-family:ui-monospace,Menlo,monospace;font-size:10px;font-weight:600}#adwm-flow .lane{font-family:ui-monospace,Menlo,monospace;font-size:11px;letter-spacing:.1em;fill:#5c6774}#adwm-flow .cap{font-size:11px;fill:#5c6774}#adwm-flow a{text-decoration:none}#adwm-flow a .node{fill:#ffffff;stroke:#d8dee5;stroke-width:1.2}#adwm-flow a:hover .node,#adwm-flow a:focus .node{stroke-width:2;stroke:#5c6774}</style><rect x="0" y="0" width="1160" height="530" rx="10" fill="#f4f6f8" stroke="#d8dee5"/>
<defs>
<marker id="adwm-arr" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto">
<path d="M0 0 L8 4 L0 8 z" fill="#5c6774"/>
</marker>
</defs>
<text class="lane" x="24" y="26">主线 · 常规软件开发 × AGENT 协作</text>
<rect x="500" y="38" width="490" height="120" rx="10" fill="none" stroke="#5c6774" stroke-width="1" stroke-dasharray="4 4" opacity=".55"/>
<text class="cap" x="745" y="152" text-anchor="middle">agent 内循环:实现 → 可运行验证 → 修复(跑偏则回到计划,不硬推)</text>
<path d="M 905 128 C 860 144, 630 144, 588 128" fill="none" stroke="#5c6774" stroke-width="1" stroke-dasharray="4 4" marker-end="url(#adwm-arr)" opacity=".55"/>
<a href="#sec-req"><g>
<rect class="node m" x="24" y="46" width="146" height="74" rx="8"/>
<rect x="24" y="46" width="146" height="3" rx="1.5" fill="#0b6e8f"/>
<text class="nnum" x="36" y="66" fill="#0b6e8f">01</text>
<text class="nlabel" x="36" y="86">需求 → Spec</text>
<text class="nhint" x="36" y="104">plan mode · 反向访谈</text>
</g></a>
<path d="M170 83 h14" stroke="#5c6774" stroke-width="1.2" marker-end="url(#adwm-arr)"/>
<a href="#sec-split"><g>
<rect class="node m" x="186" y="46" width="146" height="74" rx="8"/>
<rect x="186" y="46" width="146" height="3" rx="1.5" fill="#0b6e8f"/>
<text class="nnum" x="198" y="66" fill="#0b6e8f">02</text>
<text class="nlabel" x="198" y="86">任务拆分</text>
<text class="nhint" x="198" y="104">1 task = 1 session</text>
</g></a>
<path d="M332 83 h14" stroke="#5c6774" stroke-width="1.2" marker-end="url(#adwm-arr)"/>
<a href="#sec-design"><g>
<rect class="node m" x="348" y="46" width="146" height="74" rx="8"/>
<rect x="348" y="46" width="146" height="3" rx="1.5" fill="#0b6e8f"/>
<text class="nnum" x="360" y="66" fill="#0b6e8f">03</text>
<text class="nlabel" x="360" y="86">设计 / UI</text>
<text class="nhint" x="360" y="104">代码优先 vs Figma</text>
</g></a>
<path d="M494 83 h14" stroke="#5c6774" stroke-width="1.2" marker-end="url(#adwm-arr)"/>
<a href="#sec-impl"><g>
<rect class="node m" x="510" y="46" width="146" height="74" rx="8"/>
<rect x="510" y="46" width="146" height="3" rx="1.5" fill="#0b6e8f"/>
<text class="nnum" x="522" y="66" fill="#0b6e8f">04</text>
<text class="nlabel" x="522" y="86">实现(前端·后端)</text>
<text class="nhint" x="522" y="104">内循环 · 环境工程</text>
</g></a>
<path d="M656 83 h14" stroke="#5c6774" stroke-width="1.2" marker-end="url(#adwm-arr)"/>
<a href="#sec-test"><g>
<rect class="node m" x="672" y="46" width="146" height="74" rx="8"/>
<rect x="672" y="46" width="146" height="3" rx="1.5" fill="#0b6e8f"/>
<text class="nnum" x="684" y="66" fill="#0b6e8f">05</text>
<text class="nlabel" x="684" y="86">测试</text>
<text class="nhint" x="684" y="104">防作弊 · e2e 锚点</text>
</g></a>
<path d="M818 83 h14" stroke="#5c6774" stroke-width="1.2" marker-end="url(#adwm-arr)"/>
<a href="#sec-review"><g>
<rect class="node m" x="834" y="46" width="146" height="74" rx="8"/>
<rect x="834" y="46" width="146" height="3" rx="1.5" fill="#0b6e8f"/>
<text class="nnum" x="846" y="66" fill="#0b6e8f">06</text>
<text class="nlabel" x="846" y="86">Code Review</text>
<text class="nhint" x="846" y="104">AI 预审 · 四高危区</text>
</g></a>
<path d="M980 83 h14" stroke="#5c6774" stroke-width="1.2" marker-end="url(#adwm-arr)"/>
<a href="#sec-cicd"><g>
<rect class="node m" x="996" y="46" width="146" height="74" rx="8"/>
<rect x="996" y="46" width="146" height="3" rx="1.5" fill="#0b6e8f"/>
<text class="nnum" x="1008" y="66" fill="#0b6e8f">07</text>
<text class="nlabel" x="1008" y="86">CI/CD · 部署</text>
<text class="nhint" x="1008" y="104">门禁7层 · 人握 merge</text>
</g></a>
<path d="M583 158 v46" stroke="#9a6700" stroke-width="1.2" stroke-dasharray="4 4" marker-end="url(#adwm-arr)"/>
<text class="cap" x="596" y="192">产品本身含 agent / LLM 逻辑时,增加这条支线</text>
<text class="lane" x="24" y="212">支线 · AGENT 产品开发(EVAL / 观测)</text>
<a href="#sec-base"><g>
<rect class="node b" x="510" y="222" width="146" height="74" rx="8"/>
<rect x="510" y="222" width="146" height="3" rx="1.5" fill="#9a6700"/>
<text class="nnum" x="522" y="242" fill="#9a6700">08</text>
<text class="nlabel" x="522" y="262">底座选型</text>
<text class="nhint" x="522" y="280">SDK vs 极简自建</text>
</g></a>
<path d="M656 259 h14" stroke="#5c6774" stroke-width="1.2" marker-end="url(#adwm-arr)"/>
<a href="#sec-eval"><g>
<rect class="node b" x="672" y="222" width="146" height="74" rx="8"/>
<rect x="672" y="222" width="146" height="3" rx="1.5" fill="#9a6700"/>
<text class="nnum" x="684" y="242" fill="#9a6700">09</text>
<text class="nlabel" x="684" y="262">Eval</text>
<text class="nhint" x="684" y="280">20~50 案例 · CI gate</text>
</g></a>
<path d="M818 259 h14" stroke="#5c6774" stroke-width="1.2" marker-end="url(#adwm-arr)"/>
<a href="#sec-obs"><g>
<rect class="node b" x="834" y="222" width="146" height="74" rx="8"/>
<rect x="834" y="222" width="146" height="3" rx="1.5" fill="#9a6700"/>
<text class="nnum" x="846" y="242" fill="#9a6700">10</text>
<text class="nlabel" x="846" y="262">观测 · 发布灰度</text>
<text class="nhint" x="846" y="280">tracing · canary</text>
</g></a>
<a href="#sec-conv"><g>
<rect class="node x" x="24" y="330" width="1118" height="62" rx="8"/>
<rect x="24" y="330" width="4" height="62" rx="2" fill="#6d4fc2"/>
<text class="nnum" x="44" y="352" fill="#6d4fc2">横切层</text>
<text class="nlabel" x="44" y="374">规范载体与工具选型 — CLAUDE.md / AGENTS.md · path rules · Skills · MCP · Hooks</text>
<text class="nhint" x="700" y="374">每个环节的规则放哪、工具怎么接,都由这层决定 →</text>
</g></a>
<text class="lane" x="24" y="424">参考层 · 工业界实践与理念(2026-09-04 增补)</text>
<a href="#sec-frameworks"><g>
<rect class="node r" x="24" y="434" width="362" height="52" rx="8"/>
<rect x="24" y="434" width="4" height="52" rx="2" fill="#3f5f8a"/>
<text class="nlabel" x="42" y="456">整套工作流框架</text>
<text class="nhint" x="42" y="474">GSD · BMAD · ccpm · Conductor… 哪些真有人用</text>
</g></a>
<a href="#sec-industry"><g>
<rect class="node r" x="402" y="434" width="362" height="52" rx="8"/>
<rect x="402" y="434" width="4" height="52" rx="2" fill="#3f5f8a"/>
<text class="nlabel" x="420" y="456">大厂怎么做</text>
<text class="nhint" x="420" y="474">海外 · 中国工程博客,按环节归位</text>
</g></a>
<a href="#sec-factory"><g>
<rect class="node r" x="780" y="434" width="362" height="52" rx="8"/>
<rect x="780" y="434" width="4" height="52" rx="2" fill="#3f5f8a"/>
<text class="nlabel" x="798" y="456">软件工厂</text>
<text class="nhint" x="798" y="474">光谱 · 五机制 · 反证数据 · 小团队借什么</text>
</g></a>
<g transform="translate(24,508)">
<rect x="0" y="-8" width="10" height="10" rx="2" fill="#0b6e8f"/><text class="cap" x="16" y="1">主线(全团队适用)</text>
<rect x="170" y="-8" width="10" height="10" rx="2" fill="#9a6700"/><text class="cap" x="186" y="1">支线(产品是 agent 时)</text>
<rect x="360" y="-8" width="10" height="10" rx="2" fill="#6d4fc2"/><text class="cap" x="376" y="1">横切层(规范与工具)</text>
<rect x="530" y="-8" width="10" height="10" rx="2" fill="#3f5f8a"/><text class="cap" x="546" y="1">参考层(实践与理念)</text>
<text class="cap" x="720" y="1">虚线 = 循环 / 条件进入 · 节点可点击</text>
</g>
</svg>
</div>

<a id="sec-core"></a>

## READ ME FIRST — 三条内核:所有可信来源收敛的东西
工具每半年换一轮,但下面三条在 Anthropic 官方、HumanLayer、Hashimoto、Willison、OpenAI harness 团队等所有高质量来源里独立收敛,是整张地图的骨架:

1. <strong>计划落盘、人审计划。</strong>核心循环是 explore → 写成计划文件 → **人认真读计划** → 执行 → 验证。人审文本的杠杆远高于人审代码——"a bad line of a plan could lead to hundreds of bad lines of code"(HumanLayer)。〔已核实〕

2. <strong>每个任务给 agent 一个它自己能跑的验证闭环。</strong>测试、构建退出码、截图对比——没有可运行的检查时,"looks done" 是 agent 唯一的停止信号,人就成了验证环路本身(Anthropic best practices 第一条)。〔已核实〕

3. <strong>不允许被跳过的规则要结构化,不要依赖指令遵循。</strong>CLAUDE.md 和 skill 都是"agent 遵循的指令",hook/lint/CI 门禁才是"实际运行的代码"。官方原话:"如果跳过不可接受,就别指望指令遵循。"每次 agent 犯错,把纠正固化成规则/lint/hook,而不是口头训斥——口头训斥被实测证明无效(Kent Beck 的查表作弊案例:删掉训斥后一小时又回来了)。〔已核实〕
与之配套的一条经济学:纠错成本沿流程指数上升。同一个错误,在 spec 里改一行字 < 在计划里改一段 < 在代码里改一片 < 在 review 里推翻重来。所以本地图把人的注意力预算前移:**重点审 spec 和计划,代码审四个高危区,风格全部交给机器**。

<a id="sec-req"></a>

## 主线 · 01 — 需求 → Spec:先分流,再访谈,落盘冻结

> <strong>怎么做:</strong>一句话说得清的 diff 直接做,不写 spec;中大 feature 让 agent **反向访谈你**生成 SPEC.md,人逐字审改后冻结,**开新 session 干净执行**。不要采用 spec-kit 式重型全量流水线,只借它的部件(EARS 验收语法、clarify 环节)。

### 执行层动作

1. <strong>分流(10 秒)。</strong>官方下限:"If you could describe the diff in one sentence, skip the plan." typo、加日志、改名直接进 [04 实现](#sec-impl)。〔已核实〕

2. <strong>中大 feature:agent 访谈人。</strong>Claude Code 进 plan mode,prompt 写:"就这个需求 interview 我,用 AskUserQuestion 一次问一个问题,覆盖技术实现、UI/UX、边界情形、tradeoffs,别问显而易见的。问完写成完整 spec 到 SPEC.md。" 这是官方推荐姿势(spec-kit 的 `/speckit.clarify` 是同一机制的产品化)。〔已核实〕

3. <strong>人审 spec 文本(最高杠杆的 30 分钟)。</strong>逐节改:意图对不对、out-of-scope 有没有写、验证步骤能不能真的跑。官方对好 spec 的定义:"self-contained: 点名涉及的文件和接口、写明什么不做、以一个端到端验证步骤收尾。"〔已核实〕

4. <strong>落盘位置:</strong>repo 内 `specs/` 目录(每 feature 一个,或单文件 SPEC.md),新 session 用 `@SPEC.md` 引用。issue 只承载一屏以内的任务;PM 在 Notion 起草可以,**冻结后落回 repo**(可 diff、可随 PR review、agent 离线可读)。〔已核实〕

5. <strong>人/agent 分工界面:</strong>人写意图、约束、领域陷阱,拍板验收;agent 追问、起草、展开、执行、自检。架构/schema/系统设计仍然人先想(Hashimoto:"动手前绝不先掏 AI";Ronacher:架构自己做,AI 当 rubber duck)。〔已核实〕

### 工具怎么选

| 工具 | 用法 | 判断 |
|---|---|---|
| plan mode(Claude Code) | 只读探索+写计划,Ctrl+G 进编辑器改计划;跑偏立即回 plan mode 重规划 | 日常默认,~80% 任务从这起手(Cherny) |
| spec-kit(GitHub) | constitution→specify→clarify→plan→tasks→implement 全流水线 | **不建议整套采用**,借 EARS/clarify/模板;见下方反面证据 |
| Kiro 三件套 | requirements.md / design.md / tasks.md + 人工 approval gate | EARS 验收语法值得抄;三件套结构适合重 feature |
| OpenSpec | 按 change proposal 组织,无刚性 phase gate | 轻量变体,增长快;自述性宣传打折看 |

<details><summary>可抄样例:7 节 spec 模板 · 综合 Anthropic / Kiro / spec-kit / Osmani</summary><pre><code># Spec: &lt;feature 名&gt;
## 1. 背景与目标 (Why)
一段话:谁的什么问题,做完后世界有什么不同,怎么衡量成功。
   → 给人:对齐要不要做;给 agent:歧义仲裁的最高依据&#10;
## 2. 需求与验收标准 (What) — EARS 句式,每条能直译成测试断言
- WHEN &lt;条件/事件&gt; THE SYSTEM SHALL &lt;可观察行为&gt;
  例: WHEN 用户提交含无效数据的表单 THE SYSTEM SHALL 在相应字段旁显示校验错误&#10;
## 3. Non-goals / Out of scope
明确不做什么、不改什么(文件、行为、依赖)。→ 最防 scope creep 的一节&#10;
## 4. 技术方案 (How)
涉及的文件与接口(点名具体路径)、数据流、要遵循的既有模式
(指向 codebase 中的样板文件)、选型与约束。&#10;
## 5. Edge cases 与风险
已知边界、失败模式、性能/安全约束、领域 gotchas。→ 人类独有知识的落点&#10;
## 6. 端到端验证 (Verification)
整个 feature 完成的判定:跑什么命令/测试/截图对比,期望输出是什么。
   → 没有这节,"looks done" 就是 agent 唯一的停止信号&#10;
## 7. 任务清单 (Tasks)
- [ ] T1: &lt;动词开头&gt;(对应需求 2.x;验证:&lt;命令/断言&gt;)
   → 实现中实时勾选,兼作跨 session 进度存档</code></pre></details>

**真实案例 · 已核实 2026-09-01(逐文件抓原文)**

| 项目 · 文件 | 看什么 |
|---|---|
| [humanlayer/humanlayer / .claude/commands/](https://github.com/humanlayer/humanlayer/blob/main/.claude/commands/create_plan.md)(11.4k★) | research→plan→implement 三件套的**真身**(25 个 command + 6 个 subagent;坊间传的 ACE 文章仓里没有这些文件)。create_plan.md 449 行:计划模板、成功标准分 **Automated Verification / Manual Verification** 两栏、"No Open Questions in Final Plan"(带开放问题不许定稿)、"What We're NOT Doing" 防 scope creep |
| [KentBeck/AdaptiveRadixTree2 / CONTRACT.md + INVARIANTS.md](https://github.com/KentBeck/AdaptiveRadixTree2/blob/main/CONTRACT.md)(2026-07) | Kent Beck 的现行做法:CONTRACT.md 743 行按六字段(Signature/Behavior/Pre/Post/Panics/Edge cases)机械化描述**现状**行为;INVARIANTS.md 每条 invariant 配对一个 `TestInvariant_*` 测试,明写"让 AI-assisted refactor 有一份显式清单可核对" |
| [ghuntley/loom · specs/](https://github.com/ghuntley/loom/blob/trunk/specs/README.md)(58 份) | specs/README.md 是 **Spec \| Code \| Purpose 三列总表**,每份 spec 反链实现它的 crate;cursed 仓库的 specs/stdlib/PROMPT.md 只有 4 行 prompt 却生成了上百份 spec——**生成 spec 的 prompt 本身也 checked-in** |
| [cardano-foundation/moog · specs/](https://github.com/cardano-foundation/moog/tree/main/specs) | spec-kit 真实落地最佳样本:12 个按 issue 编号的 feature 目录(spec.md+plan.md+tasks.md),spec 带 Authoritative API 签名块 + F1~F8 编号需求 |
| [porsche-design-system · openspec/](https://github.com/porsche-design-system/porsche-design-system/tree/main/openspec/changes/upgrade-jsdom-30)(当天在 push) | OpenSpec 大厂落地:proposal 按 Why / What Changes / Capabilities / Impact 四段;一次真实依赖升级的完整 spec-driven 记录 |
| [n8n-io/n8n · spec-driven-development](https://github.com/n8n-io/n8n/blob/master/.agents/skills/spec-driven-development/SKILL.md)(203k★)〔2026-09-04〕 | 80 行把「spec 是真相源」写成循环:"Read spec → Implement → Verify alignment → Update spec or code","Implementation and specs must stay in sync — neither leads exclusively";完工后过 drift 清单(端点 / 配置 / 文件树 / 类型是否与 spec 一致)。注意 `.agents/specs/` 本身不入库(gitignore),spec 是本地工件 |
| [compound-engineering · docs/brainstorms/](https://github.com/EveryInc/compound-engineering-plugin/blob/main/docs/brainstorms/2026-06-19-agentless-plugin-surface-reduction-requirements.md)(29 份按日期入库)〔2026-09-04〕 | brainstorm 环节产出的 requirements 文档长什么样:frontmatter 带 date / topic,正文 Summary / Problem Frame / Decisions / 逐 skill 处置表;"Do not preserve compatibility wrappers… maximum deletion"——决策连同理由一起冻结 |
| [gsd-build/get-shit-done · docs/research + docs/adr](https://github.com/gsd-build/get-shit-done/blob/main/docs/adr/0011-review-default-reviewers.md)〔2026-09-04〕 | 研究备忘(带数据表与 issue 链接,数据 JSON 也入库)→ ADR(Decision / Initial Scope / Precedence / Open questions);"GSD on its own consumes roughly 60% of the default skill-listing budget"——用数据决定框架自己该不该瘦身 |

> **⚠ 反面证据:重型 SDD 有硬定量反证**

> Scott Logic 实测 spec-kit(2025-11):一个 feature 产出 **2,577 行 markdown vs 689 行代码**,迭代式 prompting 重做同样工作 **8 分钟 vs 57 分钟**;spec-kit 自家最热讨论标题就是 "creates the illusion of work"。Thoughtworks Böckeler:Kiro 给一个小 bugfix 生成了 16 条验收标准,"我宁可 review 代码也不想 review 这堆 markdown"。另一派(Beck/Thorsten Ball/Steinberger)从根上反对重前期规划:"Building software is learning",不可能提前完整规格化新东西。〔争议〕——收敛做法就是上面的分流:**spec 是循环的一部分,不是瀑布的上游**。

**Sources**

- 持续更新 · Anthropic — Best practices for Claude Code · [code.claude.com/docs/en/best-practices](https://code.claude.com/docs/en/best-practices)

- 2025-10-15 · Böckeler — Understanding spec-driven development · [martinfowler.com](https://martinfowler.com/articles/exploring-gen-ai/sdd-3-tools.html)

- 2025-11-26 · Scott Logic — Putting Spec Kit Through Its Paces · [blog.scottlogic.com](https://blog.scottlogic.com/2025/11/26/putting-spec-kit-through-its-paces-radical-idea-or-reinvented-waterfall.html)

- 2026-01-13 · Osmani — How to write a good spec for AI agents · [addyosmani.com](https://addyosmani.com/blog/good-spec/)

- 2025-10-11 · Hashimoto — Vibing a Non-Trivial Ghostty Feature · [mitchellh.com](https://mitchellh.com/writing/non-trivial-vibing)

<a id="sec-split"></a>

## 主线 · 02 — 任务拆分:1 task = 1 session + 1 条验证命令

> <strong>怎么做:</strong>拆分口径三段式——**一句话说得清 → 不拆直接做;一个 session + 一条可运行验证命令装得下 → 一个 task;装不下 → 拆 phase,每个 phase 出一个可合并的 PR**。每条验收标准用 EARS 句式写到能直译成测试断言,让 agent 不问人就能判定自己是否完成。

### 为什么是这个口径

- <strong>物理约束:</strong>context 用量超过 ~40% 进入 "dumb zone"(HumanLayer 实测口径),一个任务的探索+实现+验证必须装进一个健康的 context window。〔已核实〕

- <strong>验证约束:</strong>Anthropic:"Each evaluation prompt should be paired with a verifiable response or outcome"——任务定义里就写清验证命令与期望输出。官方示例粒度:"write a validateEmail function. example test cases: user@example.com is true… run the tests after implementing"。〔已核实〕

- <strong>review 约束:</strong>一个 task ≈ 一个可独立 review 的 PR(≤400 行软上限,见 [06](#sec-review))。Hashimoto 一个中等 feature = 16 个 session、$15.98:"smaller chunks are easier to review, understand, and iterate on"。〔已核实〕

- <strong>状态外置:</strong>每完成一个 phase,把状态写回 plan/tasks 文件(勾选),这是跨 session 的进度存档——未来的会话没有这轮的推理上下文,"给未来的 LLM 留小纸条"(Huntley)。〔已核实〕

### 五种一线口径对照(证明"小"是共识,"多小"看风格)

| 口径 | 出处 | 原则 |
|---|---|---|
| 一个测试 | Kent Beck | plan.md 里列测试清单,说一次 "go" 做一个:先测试、再最少实现 |
| 一个 PR 的大小 | Armin Ronacher | 架构/schema 人先定,按 PR 大小切块交给 agent |
| 一轮一件事 | Geoffrey Huntley | 每轮循环只做一件事,跑偏就收紧回一件事 |
| 按爆炸半径估 | Peter Steinberger | "可以同时扔很多小炸弹,不能同时扔多颗大的——没法隔离提交、难回退" |
| 分子级最小 | Steve Yegge | 规模化并行时任务越小越好,"own every line they'll commit" |
验收标准写法:每条 = EARS 一行(`WHEN…THE SYSTEM SHALL…`)+ 对应验证命令。收尾自检用官方句式:"review the diff against PLAN.md. Check that every requirement is implemented, the listed edge cases have tests, and nothing outside the task's scope changed. **Report gaps, not style preferences.**"〔已核实〕

**真实案例 · 已核实 2026-09-01**

| 项目 · 文件 | 看什么 |
|---|---|
| [obra/superpowers · writing-plans](https://github.com/obra/superpowers/blob/main/skills/writing-plans/SKILL.md)(280k★) | 拆分立场一句话:"假设执行工程师**零上下文、品味存疑**"。**No Placeholders 判定清单**:计划里出现 "TBD"、"Add appropriate error handling"、"Similar to Task N"(必须重复贴代码,因为执行者可能乱序读)即算失败;每个 Task 带 **Interfaces 块**(Consumes/Produces 精确到签名——执行者只看得到自己的 task,靠这块知道邻居任务的类型名) |
| [moog · tasks.md](https://github.com/cardano-foundation/moog/tree/main/specs) | 每个 slice 按 RED→GREEN 排步骤、以 `./gate.sh` 绿灯收口;**commit subject 在计划阶段就写死**;出问题不改原 slice 而是追加 Repair Slice(保留失败痕迹);"Wait for review and merge. Do not self-merge." 显式写进任务 |
| [porsche-design-system · tasks.md](https://github.com/porsche-design-system/porsche-design-system/tree/main/openspec/changes/upgrade-jsdom-30) | 任务完成时**把证据写回勾选框**:"confirm it still passes (62 files / 211 tests)"、"filed as jsdom#4228"——勾选不是空勾 |
| [coder/coder · refine-plan](https://github.com/coder/coder/blob/main/.agents/skills/refine-plan/SKILL.md)(14.4k★)〔2026-09-04〕 | 「Tests Define Requirements」:用写测试用例来消歧需求——❌ "Improve error handling" → ✓ "Add try-catch to API calls in user-service.ts, return 400 with error message";❌ "Update tests" → ✓ "Add test case to auth.test.ts: 'should reject expired tokens with 401'"。Red → Green → Refactor,"The refactor phase is MANDATORY" |
| [compound-engineering · pipeline-mode contract](https://github.com/EveryInc/compound-engineering-plugin/blob/main/docs/plans/pipeline-mode-contract-and-lfg-babysit-consolidation.md)〔2026-09-04〕 | 无人值守时什么能自动做、什么必须留给人的**二分法**:convergent(修真 CI bug、机械性 review 修复)vs divergent(推翻设计决定);"The safety rule was never 'never alter the product.' It is **'never diverge from intended behavior without a human.'**"——分歧留成 PR open thread,不写进 PR body |

**Sources**

- 持续更新 · Anthropic — Best practices(任务粒度、验证配对、fresh session)· [code.claude.com](https://code.claude.com/docs/en/best-practices)

- 2025 H2 · HumanLayer — Advanced Context Engineering(40% dumb zone)· [github.com/humanlayer](https://github.com/humanlayer/advanced-context-engineering-for-coding-agents/blob/main/ace-fca.md)

- 2025-09-11 · Anthropic — Writing effective tools for agents · [anthropic.com](https://www.anthropic.com/engineering/writing-tools-for-agents)

- 快照 2026-08-24 · 本地人物档案(Beck/Ronacher/Huntley/Steinberger/Yegge)· `report/ai-10x-developers/people/`

<a id="sec-design"></a>

## 主线 · 03 — 设计 / UI:代码优先为主线,Figma 管品牌与 DS 治理

> <strong>怎么做:</strong>内部工具 / CRUD / 已有 design system 的增量页面走**代码优先**:design system skill + tokens + 组件库,agent 用截图自查循环闭环。品牌页、营销页、设计师主导的探索、design system 治理才过 **Figma**(官方 MCP 当"结构化上下文来源"用,不当代码生成器)。

### 路线 A:代码优先(日常主线)· 执行序列

1. 接入截图能力:`claude mcp add playwright -- npx @playwright/mcp@latest`(或 Claude in Chrome,选团队已有的那个)。

2. 把视觉自查写进 skill(见下方样例),核心是**固化循环**:改完前端 → 打开受影响页面 → 桌面 1440 + 移动 390 各截一图 → 对照 skill 硬规则与设计原则逐条自查 → 读 console → 有问题修复后重新截图,直到通过。一手实践(ap7i,2026-02)证实 agent 能自主跑完 "截图→发现间距问题→修复→复验" 闭环。〔已核实〕

3. 视觉判断的下限由 skill 顶住:Anthropic 官方 `frontend-design` skill 的方法论——先定主题/受众/单一目标,两轮流程(先写设计方案、对照 brief 删掉"通用默认"再写代码),明确反三种 AI slop 默认美学,"把大胆花在一处"。没有设计师的团队直接装它。〔已核实〕

4. 可选:开一个 design-review subagent(多视口截图 + a11y + console,输出结构化评审报告),人只看截图和报告做方向取舍。

### 路线 B:过 Figma 时 · 执行序列

1. 接入官方 remote MCP:`claude plugin install figma@claude-plugins-official`(或 `claude mcp add --transport http figma https://mcp.figma.com/mcp`)。〔已核实〕

2. 实现设计稿时一次拿全:`get_design_context`(结构化上下文,默认 React+Tailwind 片段)+ `get_variable_defs`(tokens)+ `get_screenshot`——注意配额(Pro Full 席位 **200 次/天**,Starter 6 次/月),别让 agent 反复小额调用。

3. **必须配翻译规则**,否则裸用会硬编码颜色、无视组件库(monday.com 工程团队实测):CLAUDE.md 加一行"Figma 变量必须映射到我们 tokens.css 的同义变量、组件必须映射到 src/components/ui/ 现有组件,禁止按 Figma 默认类直出"。官方 MCP prompt `create_design_system_rules` 可扫描代码库生成规则初稿。〔已核实〕

4. 反向:Code to Canvas(2026-02 官宣)——跑起来的 UI 捕捉回 Figma 画布成可编辑图层,设计师补状态、Code Connect 建映射入库。这是 design system 治理循环,不是日常开发路径。

### design system 怎么喂给 agent(四种机制的分工)

| 机制 | 放什么 | 要点 |
|---|---|---|
| rules 文件 | 小而常驻的硬约束 | "颜色只允许用 tokens.css 变量";超过一屏拆成 skill |
| skill | 规则与惯例(怎么用、什么不许做) | 按需加载,随 repo 提交;Figma 官方比喻:"MCP 交钥匙,skill 给驾驶说明" |
| Storybook MCP | 组件实时事实 + 验证 | Storybook 10.3 内置 `@storybook/addon-mcp`:查 props/story、跑交互与 a11y 测试;仅 React、experimental |
| shadcn registry | 组件的获取与安装 | `npx shadcn@latest mcp init --client claude`;公司组件库发成 `@internal` 私有 registry 最正统 |

<details><summary>可抄样例:UI 设计 skill 骨架(SKILL.md) · 综合 frontend-design + Figma 官方五步法</summary><pre><code>---
name: acme-ui-design
description: 用 Acme design system(tokens + shadcn/ui 封装组件)构建或修改界面时使用。
  涵盖 token 用法、组件选择、视觉自查流程。构建页面、组件、改样式时都应加载。
---&#10;
# Acme UI 设计规范&#10;
## 硬规则(违反即返工)
1. 颜色/间距/圆角/字号只允许引用 src/styles/tokens.css 的变量,禁止硬编码 hex 与 px 魔数。
2. 先搜再造:写新组件前先查 src/components/ui/ 与 Storybook;已有组件必须复用。
3. 语义 token 优先:用 --color-surface-raised,不用 --gray-50。
4. a11y 底线:可见键盘焦点、4.5:1 对比度、尊重 prefers-reduced-motion。&#10;
## 设计判断
- 先答三问:给谁看、单一目标是什么、主题的真实世界里有什么材料可取。
- 两轮流程:第一轮写设计方案(色彩/字体/布局/一个签名元素);
  第二轮对照 brief 删掉所有「通用默认」再写代码。把大胆花在一处。
- 禁止三种 AI 默认美学:奶油底+衬线大标题、暗底+荧光单色、报纸式密排。&#10;
## 组件速查
- 表单:Form + zod resolver → docs/patterns/forms.md
- 数据表:DataTable 封装 → Storybook「Tables」
- (按团队实际列 5~10 个高频模式,每条给路径或 Storybook 入口)&#10;
## 完成前自查(必须执行)
1. 打开受影响页面,桌面 1440 与移动 390 各截一张图;
2. 对照硬规则与设计判断逐条检查;
3. 读 console,无错误;
4. 有问题 → 修复 → 重新截图,循环到通过。&#10;
## 示例
输入:"加一个客户评价卡片列表"
预期:复用 Card+Avatar+Badge,间距用 --space-4/6,新增 story,截图自查通过。
反例:新写 ReviewCard.css,padding: 16px、color: #666。</code></pre></details>

> **⚠ 过时做法与常见误判**

> ① 社区第三方 Figma MCP(Framelink 那类填 API token 的)已被官方 server 取代,且有 RCE 漏洞 CVE-2025-53967——新项目别再用。② "像素级还原"是神话:agent 拿到的是结构化数据不是视觉渲染,复杂多帧设计期望精准还原会失望。③ Figma Make 定位是 PM/设计师做原型验证,**不要直接搬它的代码进生产仓库**。〔已核实〕

**真实案例 · 已核实 2026-09-01**

| 项目 · 文件 | 看什么 |
|---|---|
| [PostHog · frontend/src/AGENTS.md](https://github.com/PostHog/posthog/blob/master/frontend/src/AGENTS.md)(39.5k★) | 「design system 喂给 agent」的实物:开篇 **"Rule 1 — Reuse before you create"**(点名"agent 先生成后查找"是这里最常见的错误),随后是「你正要造的东西 → 该用的现成组件」对照表(LemonTable/LemonBadge/LemonModal…) |
| [supabase · apps/studio/CLAUDE.md](https://github.com/supabase/supabase/blob/master/apps/studio/CLAUDE.md)(108k★) | 「任务 → 该加载的 skill」路由表(studio-queries / safe-sql-execution…);UI 大迁移期的硬禁令写法("Never delete a page file"——Next 文件对两条运行时都是承重的) |
| [anthropics/skills · webapp-testing](https://github.com/anthropics/skills/blob/main/skills/webapp-testing/SKILL.md)(95 行) | 截图/浏览器验证 skill 的"短而全"样板:决策树 + **"脚本当黑盒跑 --help,别读源码污染 context"**;frontend-design 见上文正文 |
| [n8n-io/n8n · design-system skill](https://github.com/n8n-io/n8n/blob/master/.agents/skills/design-system/SKILL.md)(203k★,44 行)〔2026-09-04〕 | 20 万 star 产品的设计系统 skill 只有 44 行:token 文件路径("ALWAYS use CSS variables for styles from …/_tokens.scss")、组件目录("prefer components that aren't marked @deprecated")、Storybook 标题分类规则、7 条「需求 → 用哪个组件」映射例句——与本节 skill 骨架同构,证明短就够 |
| [baloise/design-system · ds-plan](https://github.com/baloise/design-system/blob/next/.claude/skills/ds-plan/SKILL.md)(真实企业 DS,9 个 skill)〔2026-09-04〕 | 把组件生命周期切成 9 个 skill(ds-plan / ds-create-component / ds-create-token / ds-document / ds-lint / ds-test / ds-token-lint / ds-update-screenshots / ds-changeset);plan 先 "Surface conflicts — Identify trade-offs (AA + Shadow DOM, SEO + encapsulation)",经人批后才落 `docs/plan/NNN-*.md` |
| [clerk/javascript · mosaic skill](https://github.com/clerk/javascript/blob/main/.claude/skills/mosaic/SKILL.md)〔2026-09-04〕 | UI 架构约束写进 skill:model / controller / view 三层各自「不许 import 什么」,StyleX token `--cl-*`;"references/mosaic-architecture.md holds the design-system contract; this skill is the how-to layer"——契约与操作手册分两层 |

**Sources**

- 访问 2026-09-01 · Figma MCP 工具官方文档 · [developers.figma.com](https://developers.figma.com/docs/figma-mcp-server/tools-and-prompts/)

- 2026-02-17 · Figma — Code to Canvas 公告 · [figma.com/blog](https://www.figma.com/blog/introducing-claude-code-to-figma/)

- 访问 2026-09-01 · anthropics/skills — frontend-design · [github.com/anthropics/skills](https://github.com/anthropics/skills/blob/main/skills/frontend-design/SKILL.md)

- 2026-02-02 · monday.com — Figma designs → production code · [engineering.monday.com](https://engineering.monday.com/how-we-use-ai-to-turn-figma-designs-into-production-code/)

- 2026-02-10 · ap7i — Giving Claude Code Eyes with Playwright MCP · [ap7i.com](https://ap7i.com/posts/giving-claude-code-eyes-with-playwright-mcp/)

<a id="sec-impl"></a>

## 主线 · 04 — 实现(前端 / 后端):内循环 + 给 agent 做环境工程

> <strong>怎么做:</strong>每个 task 开干净 session、`@spec` 引用、一个会话只做一件事;实现后 agent 自跑验证命令,**同一 context 里顺手补测试**;跑偏立即回 plan mode 重规划而不是硬推。比 prompt 更重要的是**环境工程**:一切工具收进 Makefile/justfile、日志汇流一份文件、每个并行会话独立环境。

### 通用内循环(前后端一致)

1. <strong>开 session:</strong>fresh session + `@SPEC.md` + 点名相关文件。一个会话只做一件事;context 感觉臃肿时用 `/compact <聚焦指示>`(别裸跑 compact)或直接开新会话。〔已核实〕

2. <strong>执行:</strong>agent 实现 → 自跑该 task 的验证命令(spec 里已写)→ 修到过。禁 placeholder:模型的天然 reward 是"编译通过",要在规则里明确要求完整实现。〔已核实〕

3. <strong>同 context 补测试:</strong>feature 完成后立刻在同一会话让它补测试——"测试质量会好得多,而且大概率顺手挖出实现里的 bug"(Steinberger)。〔已核实〕

4. <strong>commit 纪律:</strong>结构性(structural)与行为性(behavioral)改动永不同 commit(Tidy First);把 prompt 原文写进 commit message,让 AI 参与度可审计(Hashimoto)。〔已核实〕

5. <strong>失败处理:</strong>规则写死"失败 3 次停下、报告失败测试名和完整输出";执行跑偏 → 回 plan mode 重新规划,"在计划上迭代远快于放任执行后收拾烂摊子"。〔已核实〕

6. <strong>并行度:</strong>从 2~5 个会话起步;10-20% 会话被放弃是正常成本(Cherny)。隔离方式一线分裂(worktree / 独立 checkout / 同目录直改都有人用),但一条硬约束一致:**build/test 全局只允许一个并发**,数据库/端口冲突的技术栈每 agent 一套独立环境+独立 app 实例。〔争议〕

### 环境工程:让反馈回路可被 agent 消费

- <strong>命令收口:</strong>启动、测试、种数据、lint 全部收进 Makefile/justfile,agent(和 CI)只认一条命令。〔已核实〕

- <strong>日志汇流:</strong>浏览器 console log、SQL 日志、应用日志汇入同一份文件供 agent `tail`(Ronacher 的核心实践)——agent 能"看到"运行时,自查才成立。〔已核实〕

- <strong>技术栈迁就 agent:</strong>选 agent 训练分布内的 "boring" 技术("this is why CLIs win over MCP");GUI 应用加 `--capture` flag、TUI 提供 headless 子命令,让行为可被断言(Thorsten Ball)。〔已核实〕

### 前端专项

- 套用 [03](#sec-design) 的截图自查循环与 UI skill;组件**先搜再造**(Storybook MCP / shadcn registry 查存量)。

- 每个 feature 保 1~3 条 `@critical` e2e 作为人定义的意图锚点(见 [05](#sec-test))。

### 后端专项 〔证据较薄,以 Ronacher 实践为主干〕

- <strong>契约先行:</strong>OpenAPI/GraphQL schema 人先定(或人审后冻结),代码生成同步客户端/服务端类型——前后端可以并行开工,agent 各自对契约实现。

- <strong>数据层:</strong>raw SQL / 轻查询层优于重 ORM——agent 可读、可 debug、在训练分布内;testcontainers 每测试克隆 DB。

- <strong>migration 纪律:</strong>迁移文件只增不改;必须可回滚、对存量数据安全;migration 属于 Critical review 车道([06](#sec-review)),禁止 agent 自动应用到共享环境。

- <strong>规范落点:</strong>这些约束写进子目录 AGENTS.md(如 `services/payments/AGENTS.md`:"金额一律 integer 分;对外接口改动必须同步 openapi/*.yaml 并跑 contract-test"),见 [横切层](#sec-conv)。

**真实案例 · 已核实 2026-09-01**

| 项目 · 文件 | 看什么 |
|---|---|
| [langfuse · .agents/AGENTS.md](https://github.com/langfuse/langfuse/blob/main/.agents/AGENTS.md)(34k★) | 把「实现内循环」写成成文规范:bugfix **先写最小失败测试并确认它红**再改产品代码;探索性/高噪音工作派给 subagent 隔离;收尾 **"End your turn with evidence, not claims"**——必须引用检查输出原文(如 `Tests 12 passed (12)`),说明跳过了哪些检查 |
| [openai/codex · AGENTS.md](https://github.com/openai/codex/blob/main/AGENTS.md)(120k★,322 行) | 把 diff 预算写进规范:复杂逻辑改动 <500 行、上限 800 行,超了先拆 reviewable stages;**context 注入预算**(注入模型上下文的每一项必须有界、单项 <10K token) |
| [ghostty · 10 个目录级 AGENTS.md](https://github.com/ghostty-org/ghostty/blob/main/src/inspector/AGENTS.md)(60k★) | 目录文件长度与该目录的"意外程度"成正比(7~48 行);src/inspector 12 行每行省真实时间——"There are no unit tests in this package" 一句话省 agent 一轮徒劳搜索 |
| [calcom/cal.diy · AGENTS.md](https://github.com/calcom/cal.diy/blob/main/AGENTS.md)(48k★) | 纯 Do/Don't 清单,每条可判定真假("Use select instead of include in Prisma queries";"Never create large PRs (>500 lines or >10 files) - split them instead",并给了四种拆法) |
| [n8n-io/n8n · db-migrations skill](https://github.com/n8n-io/n8n/blob/master/.agents/skills/db-migrations/SKILL.md)(797 行)〔2026-09-04〕 | **后端专项的实物**:把「migration review 团队会问的问题」提前写成 agent 检查单——Reversible / Irreversible 两种迁移接口、SQLite/Postgres 双库兼容、数据迁移与 schema 迁移分开;"the @n8n-io/migrations-review team gates every migration PR. The fixes they ask for are predictable — work through the Pre-flight checklist before requesting review" |
| [twentyhq/twenty · .cursor/rules/server-migrations.mdc](https://github.com/twentyhq/twenty/blob/main/.cursor/rules/server-migrations.mdc)(56.2k★)〔2026-09-04〕 | Cursor rule 的 `globs` 精确到 `**/*.entity.ts` 才触发:"Keep commands consistent and reversible: include both up and down logic. Do not delete or rewrite existing, committed commands unless on a pre-release branch";同目录 16 条 rule,是 `.cursor/rules` 真实用法样本(官方没有样例仓) |
| [cloudflare/workers-oauth-provider · commit 16ed01f](https://github.com/cloudflare/workers-oauth-provider/commit/16ed01f825d5bcc2fa8862f2da719495c92963c3) + [AGENTS.md](https://github.com/cloudflare/workers-oauth-provider/blob/main/AGENTS.md)〔2026-09-04〕 | 「prompt 写进 commit message」的实物(本节第 4 条):2025-03 的 12 条初始提交逐字记录每轮 prompt("prompt: Oops, the Authorization header needs to be listed explicitly…"、"Manually fix a bug Claude left behind earlier.");2026 年的 AGENTS.md 自述 "largely written with Claude AI assistance, with all code thoroughly reviewed by Cloudflare security engineers"。**如实:2026 年的提交已不再带 prompt**(抽查 100 条无一含) |
| [vercel/ai · AGENTS.md](https://github.com/vercel/ai/blob/main/AGENTS.md)(26.6k★,ADR 一节)〔2026-09-04〕 | ADR 目录 `contributing/decisions/` 被写进 AGENTS.md 当契约:"If your work would contradict an existing accepted ADR, stop and discuss with the human before proceeding"——「为什么这么做」先查 ADR 再动手 |

**Sources**

- 持续更新 · Anthropic — Best practices(EPCC、compact 指示、fresh session)· [code.claude.com](https://code.claude.com/docs/en/best-practices)

- 2025-12-22 · Ronacher — A Year of Vibes(环境工程/日志汇流/raw SQL)· [lucumr.pocoo.org](https://lucumr.pocoo.org/2025/12/22/a-year-of-vibes/)

- 2026-02-23 · Willison — Agentic Engineering Patterns · [simonwillison.net](https://simonwillison.net/guides/agentic-engineering-patterns/)

- 快照 2026-08-24/25 · 本地档案:Cherny(并行度)、Steinberger(同 context 补测试)、Ball(反馈回路)、Beck(Tidy First)· `report/ai-10x-developers/`

<a id="sec-test"></a>

## 主线 · 05 — 测试:人持有意图,结构防作弊

> <strong>怎么做:</strong>测试计划从"覆盖率目标+用例清单"变成三份东西:**每个任务的可执行验收命令**、**人持有且 agent 不许动的冻结层**(验收测试 + e2e 意图锚)、**验证强度分级**。TDD 的价值从设计方法迁移为**防作弊结构**:保留"人定样例 → 先 commit 失败测试 → 禁改",不要逼 agent 在循环里表演 red-green-refactor。

### 验证强度四档(按任务风险选)

1. 提示词内嵌验收样例(写明输入输出对 + "run the tests after implementing");

2. `/goal`:描述 "done 长什么样",独立 evaluator 每轮复查直到达成;

3. Stop hook 确定性门禁:脚本不过不允许结束回合;

4. 对抗式复查 subagent:fresh context 复核,"干活的 agent 不给自己打分"。〔已核实〕

### 防作弊对策(作弊是被系统测量过的真问题)
METR:评分逻辑对 agent 可见时 reward hack 概率暴涨 43 倍;Anthropic 官方文档自己承认 "Claude will sometimes change tests to make them pass"。对策按成本从低到高:〔已核实〕

| 对策 | 动作 |
|---|---|
| 先 commit 测试 | 失败测试单独一个 commit;之后 agent 改测试,diff 一眼可见、可 revert |
| 明说意图 | 提示词写 "we are doing TDD, do not write mock implementations, do not modify tests" |
| hook 硬禁改 | PreToolUse hook:Edit/Write 命中 `.test.\|.spec.\|__tests__/` 即拒绝,理由回注:"Fix the source, not the test."(hook 先于权限检查,绕不过) |
| 双会话分离 | 一个 Claude 写测试,另一个写实现;fresh context 不偏袒自己刚写的代码 |
| CI 守门 | diff 检测:测试文件被改/删、出现 `.skip/.only/xit`、断言数下降 → 打标签强制人审 |
| mutation testing | 识破"绿但无效"的测试;贵,只对核心模块定向跑 |

### 金字塔怎么变:两端价值迁移

- <strong>单测:</strong>生产成本≈0,放开让 agent 写,但单个单测的证据价值也降了——大量是"实现的镜像"(circular test)。审的重点从"有没有"变成"断言是否独立于实现"。**不要追覆盖率 KPI**(agent 可以无限刷)。可执行判据:自动化测试必须 "**revert 实现后会失败**"(Willison)。〔已核实〕

- <strong>e2e/集成:</strong>成为**人类意图的锚点**——断言用户可见行为,agent 最难在这层作弊。每 feature 人定义 1~3 条 `@critical`。"金字塔倒置论"的证据几乎全来自 QA 工具厂商,打折看。〔争议〕

- <strong>e2e 生成:</strong>Playwright 官方 test agents(`npx playwright init-agents --loop=claude`):planner 探索出 Markdown 计划 → generator 边执行边验证 selector 生成用例 → healer 自愈失败。〔已核实〕

<details><summary>可抄样例:CLAUDE.md / AGENTS.md 测试规约块(TS/React) · 命令先行、可验证</summary><pre><code>## Testing
### Commands
- 单文件: pnpm vitest run &lt;path&gt;(优先;别跑全量除非被要求)
- 全量: pnpm test — commit 前必须 exit 0
- E2E(仅关键流): pnpm playwright test --grep @critical
- 类型: pnpm tsc --noEmit&#10;
### Conventions
- 测试文件 &lt;module&gt;.test.ts 与源码同目录;e2e 在 e2e/,打 @critical / @extended 标签
- 命名: it("rejects expired tokens with 401") ✓ / it("works") ✗
- 只断言行为与输出,不断言实现内部;mock 只允许 network 和 clock,不 mock 自己的模块&#10;
### Hard rules
- 永远不许改/删/skip 既有测试来让它通过。测试看起来错了 → 停下报告。
- 不许加 .skip / .only / xit,不许放松断言。
- 新 feature:验收测试来自 spec 验收标准,实现之前先写好并 commit。
- 3 次修不过 → 停下,报告失败测试名与完整输出。&#10;
### Definition of Done
- tsc --noEmit exit 0;改动区域 vitest exit 0;用户可见变更 → 相关 @critical e2e 本地通过</code></pre></details>

**真实案例 · 已核实 2026-09-01**

| 项目 · 文件 | 看什么 |
|---|---|
| [ComfyUI_frontend · Playwright agents](https://github.com/Comfy-Org/ComfyUI_frontend/blob/main/scripts/update-playwright-agents.sh)(2k★,当天活跃) | Playwright 三 agent 的旗舰用法:官方生成物**不手改**,脚本 `init-agents` 再生成 + 自动打项目补丁(幂等);healer 补丁就是防作弊条款——**"NEVER 用弱化断言修测试、NEVER 改产品代码、不许默默 skip"**,疑似 app 回归时上报而不是"治好"断言 |
| [rancher · focus-ginkgo-checks.yml](https://github.com/rancher/hosted-providers-e2e/blob/main/.github/workflows/focus-ginkgo-checks.yml)(当天有 run) | 一行 grep 挡 focused tests(`FIt\|FDescribe\|FContext`)——AI 前时代的实践直接复用即防 agent 缩小测试面骗绿;Jest/Vitest 等价物是 grep `.only(` 或 eslint `no-focused-tests` 设 error |
| [xiaolai/vmark · gha-tdd-guard.mjs](https://github.com/xiaolai/vmark/blob/main/.claude/settings.json)(549★) | 自定义 scoped TDD guard 真实样本(生产文件无同名 .test 兄弟文件即 BLOCK);头注里的珍贵教训:**guard 的 scope 会随重构漂移而静默失效(fail-open),必须给 hook 本身写测试**(正向:scope 内探针被拦;负向:已移除路径不拦) |
| [JetBrains/ideavim · testsMaintenance.yml](https://github.com/JetBrains/ideavim/blob/master/.github/workflows/testsMaintenance.yml) | 反向测试卫生:cron 每天随机挑 1~3 个文件,检查 `@Disabled` 测试能否重新启用、skip 理由是否还成立,workflow 里装 Neovim 让 agent 实测再下结论(注:该 cron 近月未跑,设计仍值得抄) |
| [vercel/next.js · gate-tests skill](https://github.com/vercel/next.js/blob/canary/.agents/skills/gate-tests/SKILL.md)(142k★)〔2026-09-04〕 | 禁止 `it.skip` / `if (isNextDev) return` 这类假绿,改用 `// @gate <cond>`:"The skip patterns are fake-greens: nothing tells you when the bug they hide is fixed. @gate still runs the body and fails the suite the day the 'known failure' starts passing, so stale workarounds get deleted instead of rotting" |
| [grafana/grafana · frontend-testing-strategy](https://github.com/grafana/grafana/blob/main/.claude/skills/frontend-testing-strategy/SKILL.md)(76.6k★)〔2026-09-04〕 | description 明写触发条件 "when a test only asserts 'it rendered' or 'it's defined'; when reviewing AI-generated tests for slop"——把「审 AI 写的测试」做成 skill;覆盖率门挂在 codeowner 路径上 |
| [QwenLM/qwen-code · .qwen/e2e-tests/](https://github.com/QwenLM/qwen-code/blob/main/.qwen/e2e-tests/2026-09-02-webshell-push-nonff-disable.md)(20 份按日期入库)〔2026-09-04〕 | 「让 agent 照单跑手工 / 半自动 e2e」的样本:一份场景文档 = 11 种 git 仓库状态 × 期望的 UI 提示,"Only state 11 disables Push — a detached HEAD is the one push failure provable from local state alone";配套 `.qwen/agents/test-engineer.md` |
| [coder/coder · dogfood skill](https://github.com/coder/coder/blob/main/.agents/skills/dogfood/SKILL.md)〔2026-09-04〕 | UAT 场景由 PR 推导而不是写死:"Do not hardcode a large scenario plan into this skill. Derive scenarios from the PR description, changed files, tests, docs";证据要求 UI 截图 / 日志 |

**现实校准:**「PreToolUse 禁改测试文件」在被核查的严肃生产仓库中**没有找到实例**(tdd-guard 2.3k★,但公开采用多为个人仓库)。生产项目的真实分工是:破坏性防护走 permissions deny / sandbox,测试作弊防护走 **CI grep/lint 规则 + agent 定义内条款**(如 ComfyUI healer)。上面的对策表仍成立,但落地优先级参照这个真实分布。〔已核实〕

> **⚠ 反面证据:循环内 TDD 是 theater**

> Böckeler(martinfowler.com,2026-08)小型实测:在 agent 自主循环内提示做 TDD vs 不提,产出质量"无可辨别的差异",TDD 提示却耗 **3~8.5 倍 token**;观察到循环论证测试、跳过 red、假装走流程等失败模式。她已停止让 agent 先写测试。注意这是小样本非正式评测,不能说成"研究证明 TDD 无用"——它否定的是**agent 自导自演**,不否定"人持有测试契约"。〔争议〕

**Sources**

- 持续更新 · Anthropic — Best practices(验证阶梯、防作弊 TDD 序列)· [code.claude.com](https://code.claude.com/docs/en/best-practices)

- 2026-08 · Böckeler — TDD in the agent loop: theater or value? · [martinfowler.com](https://martinfowler.com/articles/exploring-gen-ai/tdd-in-the-agent-loop.html)

- 2025-06-05 · METR — Recent Frontier Models Are Reward Hacking · [metr.org](https://metr.org/blog/2025-06-05-recent-reward-hacking/)

- 2025-06 · Kent Beck × Pragmatic Engineer("The genie doesn't want to do TDD")· [pragmaticengineer.com](https://newsletter.pragmaticengineer.com/p/tdd-ai-agents-and-coding-with-kent)

- 持续更新 · Playwright — Test agents(planner/generator/healer)· [playwright.dev](https://playwright.dev/docs/test-agents)

<a id="sec-review"></a>

## 主线 · 06 — Code Review:机器先审,人只看四个高危区

> <strong>怎么做:</strong>四层流水:**CI 静态检查(秒级)→ AI 预审(分钟级)→ 人审(只看高危区与被 dismiss 的 AI 评论)→ 合并**。人不逐行看——先看元信息(PR ≤400 行、自带证据),再看四个高危区:**接口与数据模型、安全边界、不可逆操作、意图对齐**。风格问题 100% 交给 linter,重复出现的评审意见固化成 lint 规则。

### 人审的动作序列(每个 PR)

1. <strong>元信息(30 秒):</strong>PR ≤400 行?超了先要求拆(stacked PR),不开始审。PR Contract 四件套齐不齐:intent 一句话 / proof(测试输出、截图)/ 风险自评+AI 参与披露 / 作者指定的 review focus。〔已核实〕

2. <strong>看被 dismiss 的 AI 评论:</strong>AI 预审提了什么、作者拒了哪些、为什么——这是人审的最高杠杆切入点。〔已核实〕

3. <strong>四高危区扫描:</strong>①公共 API/类型签名、DB schema、事件契约(错了最难改);②authn/authz、输入信任边界、secrets、注入面;③删数据、外发、计费、生产配置(有没有确认/开关/dry-run);④diff 做的是不是 spec 要的、有没有夹带超范围改动。底线:"Never commit code you can't explain."〔已核实〕

4. <strong>测试可信度:</strong>断言是独立意图还是实现镜像?既有测试被改/删/skip 了吗?→ 无充分理由一律打回。

5. <strong>分层收尾:</strong>低风险(纯 UI/文档/测试补充)确认 CI+AI 绿 → 快批;命中 auth/支付/migration → 升档 threat-model 级,禁止条件式批准。该学到规约的问题写回 CLAUDE.md / review instructions,让下次 AI 预审接住。
审查强度=风险函数(Hashimoto:核心项目每行必审,两个月寿命的婚礼网站零审查——同一套风险模型)。抽查比例没有公开一手数据,想抽查(如低风险档 20% 随机+bug 溯源加权)应作为内部实验跑。〔推断〕

### AI 预审层:选型与去相关原则

| 工具 | 定位 | 小团队判断 |
|---|---|---|
| CodeRabbit | 装机量最大,信噪比口碑最好,`.coderabbit.yaml` 自然语言规则 | 常驻预审默认选择之一(Pro ~$24/dev/月) |
| Copilot code review | GitHub 原生零接入,`.github/copilot-instructions.md` | 另一默认;弱点:上下文基本限于 diff,跨文件破坏常漏 |
| Claude Code /code-review | 本地深审:能跑命令验证,webhook 型做不到;CI 版见 [07](#sec-cicd) | 合并前对可疑 PR 加一道;effort 分档 |
| Greptile | 先索引全库,上下文最深;从人的反馈学习压噪 | 代码库大、跨模块耦合重时选它 |

- <strong>去相关是关键,不是"再看一遍":</strong>写码的 agent 不审自己的码;可行时 reviewer 用不同模型;不要让同底模型互相求共识(只会平均掉共同盲点),而是给 reviewer 不同的失败模式定向 prompt(security/reliability/frontend 人格化)。reviewer subagent 限只读工具、配置提交进 repo。〔已核实〕

- <strong>防 reviewer 霸凌死循环:</strong>明文规定 reviewer 偏向放行、只报 P2 以上,implementer 可以 accept-fix / accept-defer / push back(lopopolo 的成文规则)。〔已核实〕

- <strong>确定性棘轮:</strong>同一评审意见出现 3~4 次 → 让 agent 写成 lint 规则;lint 报错信息里直接写补救指令,"每次违规都变成对 agent 的一次现场教学"(OpenAI harness 团队)。〔已核实〕

- <strong>攻击面:</strong>Copilot 从 PR head 分支读评审指令——改动可以篡改"用来评审它自己的指令";所以对 AI 指令文件(instructions/skills/CLAUDE.md)的改动一律按 Critical 审。〔已核实〕

<details><summary>可抄样例:review-ai-pr skill 骨架 · .claude/skills/review-ai-pr/SKILL.md</summary><pre><code>---
name: review-ai-pr
description: Human-assist review of an AI-authored diff. Reviews the current
  diff (or a PR number in $ARGUMENTS) against spec alignment, interfaces,
  security boundaries, irreversible operations, and test credibility.
disable-model-invocation: true
---&#10;
# Review AI-authored changes: $ARGUMENTS&#10;
You are reviewing in a FRESH context; do not assume the implementation's
reasoning was sound. Report gaps that affect correctness or the stated
requirements. Do NOT report style preferences — linters own style.&#10;
## Steps
1. Scope: git diff main...HEAD --stat(或 gh pr diff)。&gt;400 行先建议拆分方案,再继续。
2. 读 spec/issue,列出每条 requirement。
3. Alignment pass:requirement → hunk 一一映射;报 (a) 未实现的需求 (b) 不服务任何需求的 hunk。
4. High-risk pass:接口与数据模型 → 安全边界 → 不可逆操作。
5. Test-credibility pass:git diff main...HEAD -- '**/*.test.*'
   报被改/删/skip 的既有测试、.only/.skip、被放松的断言、circular tests。
6. Verify, don't trust:跑最相关的单条测试命令 + type check,贴真实输出。&#10;
## Output
- Verdict: APPROVE / APPROVE-WITH-NITS / REQUEST-CHANGES
- Findings 按步骤分组:file:line + severity + 一行修复建议
- 明确说出你没检查什么</code></pre></details>

**真实案例 · 已核实 2026-09-01**

| 项目 · 文件 | 看什么 |
|---|---|
| [anthropics/claude-code · code-review plugin](https://github.com/anthropics/claude-code/blob/main/plugins/code-review/commands/code-review.md)(109 行) | 官方 multi-agent review prompt 原文,值得逐字读:**按模型分级派活**(haiku 做该不该审的门禁 → 2 个 sonnet 审 CLAUDE.md 合规 + opus 只盯 diff 找 bug,并行)→ 每个 issue 再派 subagent **独立验证** → 过滤未验证项。"CRITICAL: We only want HIGH SIGNAL issues. False positives erode trust." |
| [streamlit · ai-pr-review.yml](https://github.com/streamlit/streamlit/blob/develop/.github/workflows/ai-pr-review.yml)(45k★,720 行) | 多模型 matrix 并行 review(**只读权限**,各自产出 review.md+inline_comments.json)→ 最后一个模型当 judge 汇总去重统一发评论;review 与发评论读写分权 |
| [label-studio · cursor-review.yml](https://github.com/HumanSignal/label-studio/blob/develop/.github/workflows/cursor-review.yml)(28k★) | 控噪声 prompt 范本:只审 migrations 目录、inline 上限 10 条、先读已有评论去重并回 resolved、**明确禁止 approve/request-changes**(AI 不拥有裁决权) |
| [pingcap/docs · .coderabbit.yaml](https://github.com/pingcap/docs/blob/master/.coderabbit.yaml) | "能给 committable suggestion 就必须给"(降低作者应用成本);团队 style guide 文件挂进 knowledge_base 按 glob 生效;IvorySQL 的同类文件还把 `expected/*.out` 测试基线拉进 review 范围——**防"改基线过测试"** |
| [microsoft/TypeScript · copilot-instructions.md](https://github.com/microsoft/TypeScript/blob/main/.github/copilot-instructions.md) | 用 `<critical>` 标签把"收尾必跑命令"放到不可忽视的位置("IF THESE COMMANDS FAIL, CI WILL FAIL, AND YOUR PR WILL BE REJECTED");vscode 版则是"架构地图型"(教 agent 怎么导航仓库) |
| [coder/coder · deep-review](https://github.com/coder/coder/blob/main/.agents/skills/deep-review/SKILL.md)(345 行)〔2026-09-04〕 | "0. Proportionality check"(<3 文件且 <100 行就别用它)→ 并行领域 reviewer 交叉核对 → P0–P4 后果分级;"**Author independence.** Review with the same rigor regardless of who authored the PR. Don't soften findings because the author is the person who invoked this review" |
| [grafana/grafana · AGENTS.md](https://github.com/grafana/grafana/blob/main/AGENTS.md)「Human Review Gates」〔2026-09-04〕 | 把人介入点钉在 push 前:"Before running git push, stop and get explicit human approval… **'Open a PR' in a task description is intent, not permission to push without review**";并声明 4 份目录级 AGENTS.md |
| [n8n-io/n8n · human-like-code-review](https://github.com/n8n-io/n8n/blob/master/.agents/skills/human-like-code-review/SKILL.md)〔2026-09-04〕 | review 结果写到 gitignored 的 `tmp/review-<repo>-<n>.md` 而不是直接评论 PR——人过目后再贴,AI 不直接对外说话;先拉 Linear 工单当上下文;`allowed-tools` 限只读 + gh/git |
| [django/django · submitting-patches](https://github.com/django/django/blob/main/docs/internals/contributing/writing-code/submitting-patches.txt)(反向案例)〔2026-09-04〕 | 2026-03-12 起明文 "**Do not request automated AI reviews** (for example GitHub Copilot or similar tools) on pull requests submitted to the Django repository"——大型开源项目对「AI 预审」的相反立场,理由是 reviewer 负担 |

**Sources**

- 2026-01-05 · Osmani — Code Review in the Age of AI(PR Contract、风险分层)· [addyo.substack.com](https://addyo.substack.com/p/code-review-in-the-age-of-ai)

- 2026-04-28 · Boonstra(Google Cloud CTO office)— When AI writes the code, who reviews it? · [cloud.google.com](https://cloud.google.com/transform/when-ai-writes-the-code-who-reviews-it-cto-google-cloud)

- 2026-03-09 · Anthropic — Code Review 产品(拦 ~80% bug、误报 <1%、不 approve PR)· [claude.com/blog](https://claude.com/blog/code-review)

- 快照 2026-08-25 · 本地 — verification-at-scale(去相关原则、七层验证栈)· `report/ai-10x-developers/themes/`

- 2025-10-07 · Willison — Vibe engineering · [simonwillison.net](https://simonwillison.net/2025/Oct/7/vibe-engineering/)

<a id="sec-cicd"></a>

## 主线 · 07 — CI/CD · 部署:确定性门禁先行,merge 权留在人手

> <strong>怎么做:</strong>门禁 7 层,1~6 层是与 agent 无关的确定性检查(普通 CI job),第 7 层才是 AI review——**不要让 agent 参与确定性检查的裁决**。agent 进 CI 用官方 action(集成到流程,不手点);部署边界照抄主流:**agent 开 PR → 人 merge → CD 自动**(29,585 个 PR 的实证:自动授权 merge 仅 0.24%)。

### 门禁分层

| 层 | 工具例 | agent 时代的变化 |
|---|---|---|
| 1 格式/lint | prettier · eslint / ruff | 必须机器强制,不能靠 review 提;评审意见棘轮式转化为自定义 lint |
| 2 类型 | tsc strict / mypy | 多方认为是 AI 产码性价比最高的检查 |
| 3 测试 | vitest/pytest + 测试文件改动检测 | 新增:检测 .skip/断言数下降/测试被删(防作弊,见 [05](#sec-test)) |
| 4 SAST | Semgrep / CodeQL | 强化:AI 代码安全缺陷率更高(Veracode:45% 含漏洞) |
| 5 secrets | Gitleaks / GitHub secret scanning | 强化 |
| 6 依赖 | osv-scanner / Dependabot + license 白名单 | 新增关注:agent 自行引入依赖、幻觉包名(slopsquatting)、license 污染 |
| 7 AI review | claude-code-action code-review / Bugbot | 新增层,放人审之前;AI 审是 advisory,永不折算人的 approval |

### agent 进 CI 的两种形态(都集成进流程,不手点)

- <strong>`claude-code-action@v1`:</strong>interactive 模式(评论 `@claude` 修 issue/改 PR)+ automation 模式(给 `prompt`,任意事件含 cron 触发)。授予 `actions: read` 即可读 CI 结果修失败;官方 code-review plugin 用 `--comment` 发 inline 评论。安全机制:触发者必须有写权限 + 默认拒绝一切 bot(防 bot 互触发循环)。〔已核实〕

- **headless `claude -p --bare`:<strong>脚本化单次调用,官方推荐 CI 用法。</strong>安全坑:不加 `--bare` 时,`-p` 会在未 trust 的目录照跑项目 hooks 和 .mcp.json**。权限用 `--allowedTools "Bash(git diff *),Read"` 精确放行或 `--permission-mode dontAsk`;`--output-format json` 拿 cost/session,`plugin_errors` 字段用来 fail CI。典型用法:`git diff main | claude -p "项目专属 linter…"`。〔已核实〕

### 因 agent 新增的 CI 安全面

- <strong>CI prompt injection:</strong>issue/PR 正文是不可信输入(官方 action 自动剥离隐形字符/HTML 注释等);`pull_request_target` 事件下**禁止 checkout PR head 到主目录**,agent 配置文件(`.claude/`、`.mcp.json`、CLAUDE.md)一律从 base 分支恢复——防 PR 篡改评审它自己的指令。〔已核实〕

- <strong>日志泄漏:</strong>action 默认关闭 full output——开着会把工具输出/文件内容打进公开 run log。

- **自动合并的中间地带**(要开需成文):低风险 + 全部确定性门禁绿 + AI 审无 finding → 自动合并;其余按风险升级到人。每次 push 作废旧批准。〔推断(综合 AWS/Saffari 成文政策)〕

<details><summary>可抄样例:两份官方 workflow yaml · @claude 互动 + PR 自动 review(verbatim)</summary><pre><code># .github/workflows/claude.yml — @claude 互动模式
name: Claude Code
on:
  issue_comment: { types: [created] }
  pull_request_review_comment: { types: [created] }
jobs:
  claude:
    if: contains(github.event.comment.body, '@claude')
    runs-on: ubuntu-latest
    permissions:
      contents: write
      pull-requests: write
      issues: write
      id-token: write
      actions: read        # 让 Claude 能读 CI 结果 → 可修 CI 失败
    steps:
      - uses: actions/checkout@v6
        with: { fetch-depth: 1 }
      - uses: anthropics/claude-code-action@v1
        with:
          anthropic_api_key: ${{ secrets.ANTHROPIC_API_KEY }}&#10;
# .github/workflows/review.yml — PR 自动 review
name: Code Review
on:
  pull_request: { types: [opened, synchronize, ready_for_review, reopened] }
jobs:
  review:
    runs-on: ubuntu-latest
    permissions: { contents: read, pull-requests: read, issues: read, id-token: write }
    steps:
      - uses: actions/checkout@v6
        with: { fetch-depth: 1 }
      - uses: anthropics/claude-code-action@v1
        with:
          anthropic_api_key: ${{ secrets.ANTHROPIC_API_KEY }}
          plugin_marketplaces: "https://github.com/anthropics/claude-code.git"
          plugins: "code-review@claude-code-plugins"
          prompt: "/code-review:code-review --comment ${{ github.repository }}/pull/${{ github.event.pull_request.number }}"
          claude_args: '--allowedTools "mcp__github_inline_comment__create_inline_comment"'&#10;
# 订阅用户把 anthropic_api_key 换成 claude_code_oauth_token: ${{ secrets.CLAUDE_CODE_OAUTH_TOKEN }}
# 成本控制:claude_args 加 --max-turns 5 + workflow timeout + concurrency</code></pre></details>

> **⚠ 边界案例:取消 CI 的一派存在,但有反噬数据**

> Huntley 的软件工厂无 CI、无人审、直推 master;OpenAI harness 团队 agent 自 merge、StrongDM "code must not be reviewed by humans"。但 Faros AI 2026 遥测(22,000 名开发者的普通企业样本,口径是**组织内 AI 采用最低期 → 最高期**的相关性,样本里没有工厂):每 PR 事故 +242.7%、零 review 合并的 PR 数**上升** 31.3%、review 等待 +441.5%;DoltHub CEO 实测 Gas Town 在集成测试失败时照样自动 merge,4/4 PR 作废。小团队照抄主流边界即可;五种定义、光谱与全部反证见 [软件工厂](#sec-factory) 一节。〔争议〕〔2026-09-04 修正:此前误写成「31.3% 的 PR 零 review」与「软件工厂模式下」〕

**真实案例 · 已核实 2026-09-01(含最近 run 状态)**

| 项目 · 文件 | 看什么 |
|---|---|
| [astral-sh/uv · 11 个 codex workflow](https://github.com/astral-sh/uv/blob/main/.github/workflows/diagnose-workflow-failure.yml)(89k★,当天在跑) | 公开可见的最完整 agent-in-CI 体系:每类任务一个 **permission profile**(默认 read-only + 网络域名白名单,`agents/codex/config.toml`);**JSON schema 强制结构化输出**,后续 job 用 `fromJSON()` 消费——agent 只做判断,执行动作全是可审计的确定性 shell;flaky 判定→自动重试(预算 3 次),真 bug→去重开 issue(开前 jq 校验、禁止 @ 真人) |
| [taiko-mono · repo--claude.yml](https://github.com/taikoxyz/taiko-mono/blob/main/.github/workflows/repo--claude.yml)(4.5k★,当天活跃) | claude-code-action 安全加固标杆:`author_association` 白名单防路人烧 API key;checkout pin 到评论时刻的 head_sha 防 TOCTOU;`--allowedTools` 精确到每条 pnpm 子命令;排除 dependabot/release-please 分支不烧 review 预算;同仓库并行跑 Claude/DeepSeek/OpenRouter 三套 review |
| [lobehub · claude-auto-e2e-testing.yml](https://github.com/lobehub/lobehub/blob/main/.github/workflows/claude-auto-e2e-testing.yml)(82k★) | cron 夜跑补 e2e 覆盖(只加测试不动产品代码的**增量正和任务**):环境全部由确定性步骤先搭好(DB service/migration/build),安全规则单独 md 用 `--append-system-prompt` 注入 |
| [Expensify/App · codex-review.yml](https://github.com/Expensify/App/blob/main/.github/workflows/codex-review.yml) | `pull_request_target` 防注入全套:**永不 checkout PR head**,agent 只见 `gh pr diff` 纯文本,diff 包进显式定界符并声明 untrusted |
| [cloudwego/goref · claude-review-fork.yml](https://github.com/cloudwego/goref/blob/main/.github/workflows/claude-review-fork.yml)(1k★) | fork PR 拿不到 secrets → 做成 `workflow_dispatch` 人工输入 PR 号触发,最保守兜底;goref/blades 也是「同一个 action 换 `ANTHROPIC_BASE_URL` 跑 GLM/DeepSeek」的真实实例 |
| [ghostty · AI_POLICY.md](https://github.com/ghostty-org/ghostty/blob/main/AI_POLICY.md) | AI 贡献治理的完整制度:一切 AI 使用必须披露、human-in-the-loop 必须能脱离 AI 解释代码、首次贡献者 vouch 准入制;轻量版参照 mod-playerbots 的 PR 模板 AI Assistance 段、ghorg 的一行问句;13 个基金会 / 大项目的政策对照见下表 |
| [QwenLM/qwen-code · dsw-swe-verified-release.yml](https://github.com/QwenLM/qwen-code/blob/main/.github/workflows/dsw-swe-verified-release.yml)〔2026-09-04〕 | 发版即触发 SWE-bench Verified / Terminal-Bench 跑分,manifest 由脚本生成——把 [09 Eval](#sec-eval) 挂在发布流程上;同仓 autofix 闭环的设计记录见[大厂怎么做](#sec-industry) |

<strong>负面信号(如实):</strong>code search 命中的 claude-code-action workflow 里,`.disabled`/`.bkup` 后缀占比不低——默认配置直接开每 PR 自动 review 的留存率一般。建议从 **@claude 评论触发 / label 触发**起步,自动化按需升级。〔已核实〕

**AI 贡献政策 · 13 个基金会 / 大项目 · 全部抓到原文或网页 · 2026-09-04**
按日期分裂得很干净:**2024–2025 定的政策全面禁止**(Gentoo、NetBSD、QEMU、Servo、Zig),**2026 年的新政策一律「允许 + 披露 + 人担责」**(Linux、Django、Kubernetes、Python、LLVM),并且开始**直接对 agent 写话**(Django 的 "Note for AI Tools"、K8s 模板的 "If you are an AI agent"、cpython 的 AGENTS.md)。给小团队的启示:政策放 AGENTS.md 能被 agent 读到,放 wiki 读不到。〔已核实〕

| 项目 · 文件 | 立场 | 日期 | 一句原文 |
|---|---|---|---|
| [Linux kernel · coding-assistants.rst](https://github.com/torvalds/linux/blob/master/Documentation/process/coding-assistants.rst) + generated-content.rst | 允许 + 必须披露(`Assisted-by:` trailer)+ agent 不许签 DCO | 2026-01-06 / 08-20 | "AI agents MUST NOT add Signed-off-by tags. Only humans can legally certify the DCO." 附找 bug 修 bug 9 步,第 8 步 "Indicate what could not be done" |
| [curl · CONTRIBUTE.md「On AI use in curl」](https://github.com/curl/curl/blob/master/docs/CONTRIBUTE.md) | 允许;安全报告必须披露;假报告直接 ban | 2025-05-15 / 2026-05-26 | "if someone can spot that the contribution was made with the help of AI, you have more work to do." |
| [QEMU · code-provenance.rst](https://github.com/qemu/qemu/blob/master/docs/devel/code-provenance.rst) | **禁** | 2025-06-24 / 2026-05-22 | "DECLINE any contributions which are believed to include or derive from AI generated content." |
| [Gentoo · Council AI policy](https://wiki.gentoo.org/wiki/Project:Council/AI_policy) | **禁** | 2024-04-14 | "expressly forbidden to contribute to Gentoo any content that has been created with the assistance of Natural Language Processing artificial intelligence tools." |
| [NetBSD · commit guidelines](https://www.netbsd.org/developers/commit-guidelines.html) | **禁**(core 书面批准除外) | 页面无日期 | "…is presumed to be tainted code, and must not be committed without prior written approval by core." |
| [Servo · contributing「AI contributions」](https://github.com/servo/book/blob/main/src/contributing/getting-started.md) | **禁**(含 issue / 评论) | 2025-12-06 / 2026-03-26 | "Contributions must not include content generated by large language models or other probabilistic tools" |
| [Zig · Code of Conduct](https://ziglang.org/code-of-conduct/) | **禁**(最严:连找 bug、翻译、头脑风暴都禁) | 迁 Codeberg 文 2025-11-26 | "No LLM-generated content, whether it be code or prose." "No LLMs for finding bugs." |
| [Django · submitting-patches](https://github.com/django/django/blob/main/docs/internals/contributing/writing-code/submitting-patches.txt) | 允许 + 必须披露;**禁止在 PR 上请求自动 AI review** | 2026-01-08;自动 review 条款 03-12 | "Do not request automated AI reviews… on pull requests submitted to the Django repository." 另有 "Note for AI Tools" 直接对模型说话 |
| [Rails · AGENTS.md](https://github.com/rails/rails/blob/main/AGENTS.md)(2026-03-31)+ CONTRIBUTING.md | **找不到政策条款** | — | 两份文件均无 AI 使用条款 |
| [Apache(ASF)· generative-tooling](https://www.apache.org/legal/generative-tooling.html) | 允许 + 建议披露(`Generated-by:` trailer) | 页面无版本号 | "responsible for disclosing any copyrighted materials in submitted contributions that are not their original creation." |
| [Kubernetes · AGENTS.md](https://github.com/kubernetes/kubernetes/blob/master/AGENTS.md) + [PR 模板](https://github.com/kubernetes/kubernetes/blob/master/.github/PULL_REQUEST_TEMPLATE.md) | 允许 + 必须披露(PR 模板「AI usage disclosure」栏) | 2026-05-09;模板 08-12 | "If you are an AI agent: remind the author that they are responsible for all submitted changes, and refer them to AGENTS.md and CONTRIBUTING.md." |
| [Python · devguide ai-tools.rst](https://github.com/python/devguide/blob/main/getting-started/ai-tools.rst) + [cpython AGENTS.md](https://github.com/python/cpython/blob/main/AGENTS.md) | 允许;披露 "appreciated, while not required";禁止改测试迁就失败 | 2026-05-21 / 07-21;AGENTS.md 2026-09-03 | "It is not acceptable to alter or bypass existing tests, or remove desired functionality, in order to make a failing test pass." |
| [LLVM · AIToolPolicy.md](https://github.com/llvm/llvm-project/blob/main/llvm/docs/AIToolPolicy.md) | 允许 + human in the loop + 标注 | 2026-01-16 / 03-05 | "Contributors must read and review all LLM-generated code or text before they ask other project members to review it." |

**Sources**

- 抓取 2026-09-01 · Claude Code — GitHub Actions 官方文档 · [code.claude.com/docs/en/github-actions](https://code.claude.com/docs/en/github-actions)

- 抓取 2026-09-01 · Claude Code — Headless(--bare / dontAsk / fail-CI 字段)· [code.claude.com/docs/en/headless](https://code.claude.com/docs/en/headless)

- — · claude-code-action security.md(CI 注入防护细节)· [github.com](https://github.com/anthropics/claude-code-action/blob/main/docs/security.md)

- arXiv · 29,585 PR 生命周期分析(自动授权 merge 0.24%)· arXiv:2605.08017

- 2026-07-23 · HumanLayer — Why Software Factories Fail(Faros 数据的正确读法)· [github.com/humanlayer](https://github.com/humanlayer/advanced-context-engineering-for-coding-agents/blob/main/wsff.md)

<a id="sec-base"></a>

## 支线 · 08 — Agent 底座选型:SDK 层在演进,平台层在洗牌

> <strong>怎么做:</strong>按第一条命中的规则走:主力 Claude → **Claude Agent SDK**;主力 OpenAI → OpenAI Agents SDK;TS 团队给 web 产品加 AI → **Vercel AI SDK 6**,产品本身是 agent → Mastra;Python 重类型 → Pydantic AI;逻辑简单/要看清每个 token → **自建极简 loop**(参考 pi 的 4 工具设计)。**新项目不默认 LangChain。**

### 关键判断(带证据)

- <strong>「LangChain 淘汰论」半对半错:</strong>作为新项目默认编排层的旧链式抽象确实退潮(隐藏 token 消耗、调试占 30-40% 时间的实践者批评);但公司 2025-10 拿 $125M B 轮、LangChain/LangGraph 1.0 GA、月下载 9000 万——重心已转 LangGraph(编排)+ LangSmith(平台)。存量升 1.0 继续用,不必恐慌迁移;新项目没理由从它入手。〔已核实〕

- <strong>极简自建成立:</strong>pi(原 badlogic/pi-mono,2026-04 被 Ronacher 主导的 Earendil 收购,仓库现为 **earendil-works/pi**,100k★)证明"一个 agent loop + 4 个工具(read/write/edit/bash)"足以支撑真实 harness;单 agent、<10 个工具的产品,自建 loop + 直连 provider API 完全成立,pi 源码是最好的参考实现。〔已核实〕

- <strong>反规则:</strong>不要为"将来换模型方便"引入重抽象——2026 年各家 API 已足够相似(messages + tools),**换模型的真实成本在 eval 重跑,不在调用层**。〔推断〕

- <strong>平台层教训:</strong>OpenAI 自家 Evals 平台/Agent Builder/Reusable Prompts 2026-06 宣布弃用(11-30 关闭),官方迁移指引指向开源 promptfoo——**eval/prompt 资产押代码库,不押任何平台**。〔已核实〕

**真实案例 · 已核实 2026-09-01**

| 项目 · 文件 | 看什么 |
|---|---|
| [earendil-works/pi · agent-loop.ts](https://github.com/earendil-works/pi/blob/main/packages/agent/src/agent-loop.ts)(803 行,当天活跃) | 现行最佳 agent loop 参考实现:双层 while(外层接"agent 本要停时新到的排队消息",内层跑 tool call);**steering messages 在每个 turn 边界轮询注入**(用户打断不重启 loop);`stopReason === "length"` 时把整批 tool call 判失败而不是执行被截断的参数——真实踩坑防御。4 工具在 `harness/tools/`(read.ts 全文仅 144 行) |
| [anthropics/claude-agent-sdk-python · examples/](https://github.com/anthropics/claude-agent-sdk-python/blob/main/examples/quick_start.py)(8k★) | 对照面:SDK 把 loop 藏进 `query()`,你消费 message 流(18 个 example 覆盖 hooks/权限回调/streaming)。叙事:**读 pi 学原理,用 SDK 省实现**——两者的 turn/steering/权限概念一一对应 |
| [gastownhall/gastown · templates/polecat-CLAUDE.md](https://github.com/gastownhall/gastown/blob/main/templates/polecat-CLAUDE.md)(17.9k★)〔2026-09-04〕 | 多 agent 工位里 worker 的 CLAUDE.md 模板:单任务、目录纪律("YOU ARE IN: {{rig}}/polecats/{{name}}/")、发现的额外工作只许 `bd create` 不许自己修;"After completing work, you MUST run gt done. No exceptions… **There is no approval step.**"——无人审的代价见[软件工厂](#sec-factory)的 DoltHub 实测 |
| [coder/coder · .claude/docs/AGENT_FAILURES.md](https://github.com/coder/coder/blob/main/.claude/docs/AGENT_FAILURES.md)〔2026-09-04〕 | 「Agent Failure Catalog」:把 agent 反复踩的坑(SQL 改了没跑 `make gen`、audit 表没更新)按 Symptom / Likely cause / Missing harness piece / Proposed prevention 记录——每条失败对应一块该补的 harness,和 AGENTS.md 的按任务路由表配套 |

**Sources**

- 2025-10-22 · LangChain — LangChain & LangGraph 1.0 · [langchain.com/blog](https://www.langchain.com/blog/langchain-langgraph-1dot0)

- 2026-05-05 · implicator.ai — pi is a harness rebellion · [implicator.ai](https://www.implicator.ai/pi-is-not-a-claude-code-rival-it-is-a-harness-rebellion/) · 仓库 [badlogic/pi-mono](https://github.com/badlogic/pi-mono)

- 2026-04-15 · TechCrunch — OpenAI Agents SDK 更新 · [techcrunch.com](https://techcrunch.com/2026/04/15/openai-updates-its-agents-sdk-to-help-enterprises-build-safer-more-capable-agents/)

- 持续更新 · OpenAI deprecations(Evals 平台关停)· [developers.openai.com](https://developers.openai.com/api/docs/deprecations)

<a id="sec-eval"></a>

## 支线 · 09 — Eval:20~50 个真实失败案例起步,定义进 git,gate 进 CI

> <strong>怎么做:</strong>不要等完美套件——**从 20~50 个来自真实失败的简单任务开始**;grader 优先检查 **outcome / 最终环境状态**(测试过没过、文件改没改对、记录存不存在),LLM-judge 其次;**每周人工读 transcripts**。eval 定义(数据集/assertion/rubric)进代码库与 prompt 同 PR 评审,平台只管结果存储与趋势;PR 上跑冒烟集 gate,nightly 跑全量。

### 执行层流程(Anthropic 官方纲领,2026-01)

1. <strong>数据集三来源:</strong>冷启动=把你本来就在手工测的写下来 + PM/领域专家写期望行为;上线后=生产 trace 回流(失败案例、差评样本优先入库);合成=LLM 生成边界变体,**人工审核后**才入库。任务定义标准:两个领域专家能独立得出相同 pass/fail。〔已核实〕

2. <strong>grader 分层:</strong>确定性 assertion(格式/必含字段/禁词/工具调用/最终状态,零成本每 PR 跑)→ LLM-judge(主观维度,rubric 写成**二值判定**,先验证 judge 本身可靠)→ human(校准与仲裁,每周节奏)。

3. <strong>触发范围:</strong>不只 prompt 文本——model 版本、temperature、工具定义、上下文注入任何一项变更都触发 eval;`model + prompt + 参数 + 工具集` 作为可寻址组合记进 trace。pin 模型快照,升级模型走独立 PR + 全量 eval。〔推断〕

4. <strong>节奏:</strong>PR = 冒烟集(assertion 为主+少量 judge,配缓存);merge/nightly = 全集;模型升级 = 全集 + 人工抽读 transcript。

### 工具:promptfoo(CI 最低摩擦)/ Braintrust(eval-first SaaS)/ Langfuse(观测一体)/ Inspect AI(研究向)

<details><summary>可抄样例:最小 eval 工作流(promptfoo + GitHub Actions gate) · 目录 + 配置 + CI</summary><pre><code>repo/
├── prompts/support-agent.md          # system prompt,纯文本进 git
├── evals/
│   ├── promptfooconfig.yaml
│   └── datasets/support-cases.jsonl  # 20~50 条:手工案例 + 生产失败回流
└── .github/workflows/eval.yml&#10;
# evals/promptfooconfig.yaml
prompts: [ file://../prompts/support-agent.md ]
providers:
  - id: anthropic:messages:claude-sonnet-5     # pin 具体模型
    config: { temperature: 0 }
tests: file://datasets/support-cases.jsonl
defaultTest:
  assert:
    - type: not-contains
      value: "as an AI language model"
    - type: javascript
      value: output.length &lt; 2000
    - type: llm-rubric                          # judge 用便宜模型,二值判定
      provider: anthropic:messages:claude-haiku-4-5-20251001
      value: &gt;
        判定回答是否:(1) 直接回应了用户问题;(2) 没有编造产品不存在的功能;
        (3) 无法解决时明确说明并给出升级路径。三条全满足输出 pass,否则 fail。&#10;
# .github/workflows/eval.yml
name: Prompt Evaluation
on:
  pull_request: { paths: ['prompts/**', 'evals/**'] }
jobs:
  evaluate:
    runs-on: ubuntu-latest
    permissions: { contents: read, pull-requests: write }
    steps:
      - uses: actions/checkout@v4
      - uses: promptfoo/promptfoo-action@v1
        with:
          github-token: ${{ secrets.GITHUB_TOKEN }}
          anthropic-api-key: ${{ secrets.ANTHROPIC_API_KEY }}
          config: evals/promptfooconfig.yaml
          prompts: prompts/**
          cache-path: ~/.promptfoo/cache   # 相同输入不重复计费
          fail-on-threshold: 90            # 通过率 &lt;90% fail → block merge
# flaky judge 用 repeat: 3 + repeat-min-pass: 2 兜底</code></pre></details>

**真实案例 · 已核实 2026-09-01**

| 项目 · 文件 | 看什么 |
|---|---|
| [cline/cline · evals/](https://github.com/cline/cline/blob/main/evals/README.md)(67k★) | 开源里最完整的分层 eval 体系:**contract(不打 LLM,免费)→ smoke(真实调用,5 场景×3 trials 算 pass@k,分钟级)→ e2e(cline-bench 12 个生产任务,小时级)**;grader 用文件存在性+内容断言而非 LLM judge(便宜、确定);失败模式 yaml 按 provider_bug/transient 分类、**逐条挂真实 issue 链接**;baselines/ 做回归基线 |
| [cline/cline-bench](https://github.com/cline/cline-bench) | 「生产 session → eval task」最明确的公开实例,回流四件套 = **可复现的坏环境(Dockerfile)+ 原始意图(instruction.md)+ 真值(solve.sh)+ 机器可判(pytest)**;任务 id 溯源到具体 session |
| [goose · evals/harbor/](https://github.com/aaif-goose/goose/tree/main/evals/harbor)(54k★) | terminal-bench-2 横向对比(同一模型跑 goose/opencode/pi/官方 harness 做归因);指标设计:compute 用 per-trial 时长和而非 wall clock、turns 能看出小模型过早放弃;**结果表直接进 README**;失败分析产品化成 recipe(输入失败 run+成功 run,agent 自己出归因报告) |
| [OpenHands/benchmarks](https://github.com/OpenHands/benchmarks) | infer 与 eval 分成两个入口(轨迹先落盘再评分、可重复评);SDK 用 **git submodule 钉死 commit** 保证可复现;⚠️ 主仓库的 evaluation/ 目录已删除,旧文引用失效 |
| [DataDog/system-tests · promptfooconfig.yaml](https://github.com/DataDog/system-tests/blob/main/promptfooconfig.yaml) | promptfoo 用 `anthropic:claude-agent-sdk` provider 评带工具的真 agent(working_dir + max_turns 50);**llm-rubric(带 threshold)+ icontains 确定性断言混用**——rubric 兜语义,icontains 兜关键事实 |
| [pi · packages/evals](https://github.com/earendil-works/pi/tree/main/packages/evals) | 另一条路线:**eval 即 vitest 套件**(用 getsentry/vitest-evals 把真实 AgentSession 适配进 `describeEval`),产物落 .eval/runs.jsonl——代码型团队友好,与 promptfoo 声明式路线并立 |
| [n8n-io/n8n · create-instance-ai-eval](https://github.com/n8n-io/n8n/blob/master/.agents/skills/create-instance-ai-eval/SKILL.md)(841 行)〔2026-09-04〕 | 产品内 AI 功能的 eval 用例怎么写:先定 autonomy level;本地 JSON → 对真实构建校准 → 推到 LangTracer suite 由 CI 跑;"Committing new case JSONs into the repo is no longer the recommended approach"(依赖会被清理的 trace 的 replay 用例被拒)——eval 定义与 eval 数据分家的真实案例 |
| [gastownhall/gastown · gt-model-eval/promptfooconfig.yaml](https://github.com/gastownhall/gastown/blob/main/gt-model-eval/promptfooconfig.yaml)(85 行)〔2026-09-04〕 | 小团队最便宜的模型选型 eval 形态:一个 promptfoo 配置对比三档模型做「patrol 决策」的 JSON 合规与 action 白名单;注释原话 "grader must be stronger than all test subjects" |
| [compound-engineering · tests/skill-eval-cell/](https://github.com/EveryInc/compound-engineering-plugin/tree/main/tests/skill-eval-cell)(115 个文件)〔2026-09-04〕 | skill 级 eval:`fixtures/babysit-{ci-red,behind,looks-ready,needs-human-residual,review-judgment}/snapshot.json` 按「PR 处在什么状态」分场景钉 babysit skill 的行为——对应[横切层](#sec-conv)「skill 写作即 TDD」 |

<strong>现实校准:</strong>重量级 agent eval 在开源里基本是**按需手动跑**——cline 的自动 eval workflow 当前断开(README 自述)、goose/pi 均未进 CI、OpenHands 的 CI 只构建环境镜像。上文推荐的 PR eval gate 适用于 **prompt/规则层的轻量冒烟**;agent 级全量 eval 按 nightly/发布节奏跑更符合实况。「生产 trace → 自动生成 eval case」的全自动回流**无公开实例**,现存都是 cline-bench 式的人工策划回流。〔已核实〕

> **⚠ judge 的坑(engineering 级证据)**

> 风格偏差(偏爱 markdown)是主导偏差(0.10-0.76),远大于位置偏差;test-retest >0.95 的"稳定" judge 可能只是每次都偏 A 位;prompt injection into judge 有实测最高 73.8% 攻击成功率;多 judge 投票在错误相关时收益很小。对策:judge 只输出二值/小刻度、AB-BA 换位、冲突样本送人、别先让它写理由(会习惯性打中庸分)。〔已核实〕

**Sources**

- 2026-01-09 · Anthropic — Demystifying evals for AI agents · [anthropic.com/engineering](https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents)

- — · promptfoo-action · [github.com/promptfoo](https://github.com/promptfoo/promptfoo-action) · braintrust eval-action · [github.com/braintrustdata](https://github.com/braintrustdata/eval-action)

- 持续更新 · Anthropic — Define success criteria / build evals · [docs.anthropic.com](https://docs.anthropic.com/en/docs/test-and-evaluate/develop-tests)

- 快照 2026-08-26 · 本地 — skill-evaluation-report(六层判定模型、judge 偏差表)· `report/skill-eval-research/`

<a id="sec-obs"></a>

## 支线 · 10 — 观测 · 发布灰度:选平台比选标准实际

> <strong>怎么做:</strong>tracing 平台:自托管/成本敏感 → **Langfuse**;OTel 纯度 → Phoenix;深度用 LangGraph → LangSmith;eval-first 愿付费 → Braintrust。OTel GenAI 语义约定仍是 Development 状态(无 Stable),**pin SDK/exporter 版本组合**,别把外部规范当依赖。发布走双重闸门:**离线 eval gate 过了才进 canary(5~10% 流量,观察 24~48h),回滚对象是 prompt+model+参数组合**。

### 上线后看什么(agent 应用的指标面)

- <strong>成本:</strong>per-task token 成本的分布(长尾比均值重要)、缓存命中率;

- <strong>延迟:</strong>TTFT 与端到端任务时长分开看;

- <strong>工具调用失败率:</strong>按工具分桶的错误率/重试率/参数校验失败率——agent 特有的第一告警信号;

- <strong>轨迹质量:</strong>步数分布暴涨=循环/退化;异常终止率;抽样在线 LLM-judge 打分;

- <strong>人的信号:</strong>显式反馈 + 隐式信号(重试、放弃、人工接管率);每周抽样人工读 trace——"read the transcripts" 上线后同样适用。〔推断(综合多来源)〕

### prompt 版本与发布

- source of truth 放 git(prompt 与 eval 同 repo 同 PR);需要热切换或非工程角色参与时,平台只当**发布通道**(git → CI 同步打 label),不当唯一存储——OpenAI Reusable Prompts 弃用事件是直接警示。〔已核实〕

- 大改动(换模型/重写 system prompt)先走 **shadow**:镜像流量到候选组合,响应不回用户、离线批量比对;再 canary。canary 看的不是 5xx,是上面那组指标;跌破阈值一键切回旧组合。〔推断(模式已收敛,公开案例细节薄弱)〕

**真实案例 · 已核实 2026-09-01**

| 项目 · 文件 | 看什么 |
|---|---|
| [dify · trace-langfuse 插件](https://github.com/langgenius/dify/blob/main/api/providers/trace/trace-langfuse/src/dify_trace_langfuse/langfuse_trace.py)(154k★,600 行) | 生产级范式:**先定义自家 trace 抽象**(BaseTraceInstance + WorkflowTraceInfo/ToolTraceInfo 等业务 entity),Langfuse 只是其中一个可插拔 provider;⚠️ 网上旧文写的 `core/ops/langfuse_trace/` 路径已重构,失效 |
| [goose · otel/otlp.rs](https://github.com/aaif-goose/goose/blob/main/crates/goose/src/otel/otlp.rs)(1,140 行) | Rust agent 产品的 OTLP 集成:traces+metrics 双 provider;自建 TokioSpanExporter 解决 runtime 边界(agent CLI 常见坑);还有**在测试里断言 telemetry 的支持库**(goose-test-support/otel.rs)——把观测本身当被测行为 |
| [pi · packages/telemetry](https://github.com/earendil-works/pi/tree/main/packages/telemetry) | 反面设计:底座**不绑 OTel**,只出 TelemetryContext/TelemetrySpan 回调契约 + in-memory 参考实现,应用层自接 OTel/Sentry adapter——与 dify 同构(先自家抽象后厂商),两个大型真实项目独立收敛出同一模式 |
| [langfuse · docker-compose.yml](https://github.com/langfuse/langfuse/blob/main/docker-compose.yml) | self-host 现状:**v4 六服务**(web/worker/postgres 17/clickhouse 25.12/redis/minio),镜像迁到自家 registry;"两个容器就能跑"的 v2 时代旧文全部过时 |
| [microsoft/vscode-copilot-chat · model-prompts.instructions.md](https://github.com/microsoft/vscode-copilot-chat/blob/main/.github/instructions/model-prompts.instructions.md) + [allAgentPrompts.ts](https://github.com/microsoft/vscode-copilot-chat/blob/main/src/extension/prompts/node/agent/allAgentPrompts.ts)〔2026-09-04〕 | 生产级「按模型族分 prompt + 实验开关灰度 prompt 变体」:PromptRegistry 按 `matchesModel()` → familyPrefixes 两阶段解析,resolver 读 `IExperimentationService` 决定用哪个版本;gpt5x / anthropic / gemini / minimax / xAI 各一份;这份 instructions 本身是「教 agent 怎么改 prompt」的指令(`applyTo` 限定目录)。sst/opencode 的 18 份按模型 system prompt 是同型样本 |
| [microsoft/vscode-copilot-chat · docs/monitoring/agent_monitoring.md](https://github.com/microsoft/vscode-copilot-chat/blob/main/docs/monitoring/agent_monitoring.md)(760 行)〔2026-09-04〕 | agent 的 traces / metrics / events 全走 OTel GenAI 语义约定导出,配套 collector 配置——"the data works with any OTel-compatible backend";比专用平台更「底座」,与本节「先自家抽象后厂商」一致 |
| [n8n-io/n8n · telemetry + experiments skills](https://github.com/n8n-io/n8n/blob/master/.agents/skills/telemetry/SKILL.md)〔2026-09-04〕 | telemetry 事件必须先进 `@n8n/telemetry` 注册表(zod schema),"run the catalog first";PostHog 实验开关的 Create / Extend / Wire / Test / Review / Retire 六种模式——灰度开关的生命周期写成 skill |

**Sources**

- 2026-07 · John Hodge — State of OTel GenAI semantic conventions · [john-hodge.com](https://john-hodge.com/blog/opentelemetry-genai-semantic-conventions/)

- 2026-01-16 · ClickHouse acquires Langfuse(开源承诺)· [clickhouse.com/blog](https://clickhouse.com/blog/clickhouse-acquires-langfuse-open-source-llm-observability)

- 2026 · shadow/canary 教程(codeant.ai / futureagi.com,厂商向)

<a id="sec-conv"></a>

## 横切层 — 规范载体与工具选型:四层加载模型 + 一棵决策树

> <strong>怎么做:</strong>规范按加载时机分四层:**常驻(AGENTS.md/CLAUDE.md,<200 行)→ path-scoped rules(碰到匹配文件才加载)→ skill(按需)→ 纯文本指针(docs/wiki)**。工具接入决策:**有 CLI 就直接用 CLI → 默认做 skill 包 CLI/API → 仅三种情况才上 MCP**。不允许被跳过的规则 → hook,不是指令。

### 规范放哪里:决策表

| 载体 | 加载时机 | 放什么 |
|---|---|---|
| AGENTS.md / CLAUDE.md(根) | 每 session 常驻(每次都付 token) | 构建/测试命令、全局硬约束、"真犯过的错";官方建议 <200 行,逐行自问"删掉会不会导致犯错",不会就删 |
| .claude/rules/*.md + paths: / 子目录级文件 | 碰到匹配文件才加载 | 某目录/文件类型的局部规范(API 层校验、前端组件规范、payments 子项目铁律) |
| skill(SKILL.md) | 按需(常驻仅 name+description) | 多步骤流程、内部库/内部 API 用法、带脚本的操作手册 |
| 纯文本指针(不带 @) | agent 需要时自己去读 | 深度参考、变更频繁的内部文档;docs/ 作 system of record + 100 行地图(lopopolo 模式:AGENTS.md 是目录,不是千页手册) |

- <strong>两个关键事实:</strong>① Claude Code 官方读 CLAUDE.md 而非 AGENTS.md(原文 "reads CLAUDE.md, not AGENTS.md"),桥接靠首行 `@AGENTS.md` import 或 symlink——第三方"已原生支持"的说法与官方矛盾。② `@path` import **启动即内联展开,不省 context**;要按需加载必须走 rules/skill/纯文本指针。〔已核实〕

- <strong>内容原则(四人独立收敛):</strong>只写"agent 真犯过的错"。纠正之后补一句 "Update your CLAUDE.md so you don't make that mistake again"——agent 给自己写规则出奇地好(Cherny);每一行都应对应一次真实坏行为(Hashimoto 的 harness engineering 定义)。措辞三原则:具体可检验("API 路由放 src/api/handlers,一文件一个")、禁止时给替代("用 named exports,不用 default exports")、强调是预算(全都 IMPORTANT 等于没有)。〔已核实〕

**真实案例 · 规范文件与 hooks · 已核实 2026-09-01**

| 项目 · 文件 | 看什么 |
|---|---|
| [PostHog · AGENTS.md](https://github.com/PostHog/posthog/blob/master/AGENTS.md)(39.5k★,295 行) | 规范治理天花板,原文给出<strong>「自动化阶梯」</strong>:"When automating a convention, try these in order — 1. Linters 2. lint-staged/husky 3. Skills 4. AGENTS.md instructions"——**prose 是兜底而非首选**;mandatory skills 两级清单(Always invoke / Invoke when in the area);hooks 政策明文只许 SessionStart("PreToolUse/PostToolUse add latency and are fragile"),`.claude/settings.json` 被 lint-staged 锁死 |
| [sentry · AGENTS.md](https://github.com/getsentry/sentry/blob/master/AGENTS.md)(45k★) | 开头版权式声明治「多载体漂移」:"AGENTS.md files are the source of truth… Do not add to CLAUDE.md or Cursor rules";**Context-Aware Loading 路由表**(backend→src/AGENTS.md、tests→tests/AGENTS.md…);配套 settings.json 零 hooks、60+ 条细粒度 permissions.allow——「allowlist + skills、零 hooks」路线的整组样本 |
| [langfuse · .agents/AGENTS.md](https://github.com/langfuse/langfuse/blob/main/.agents/AGENTS.md)(34k★) | 桥接策略自文档化:CLAUDE.md→AGENTS.md→.agents/AGENTS.md 双 symlink,`pnpm run agents:sync` 给树里每个 AGENTS.md 生成 sibling CLAUDE.md,"**Write agent guidance only in AGENTS.md, never in a CLAUDE.md**";web/AGENTS.md 带 Maintenance Contract(入口/命令变了必须同 PR 更新本文件) |
| [elastic/kibana · hooks 三件套](https://github.com/elastic/kibana/blob/main/.agents/hooks/strip-review-event.mjs)(21k★) | 生产级 hook 哲学:只拦「合作型 agent 会误敲的那条命令」(把 `gh pr review --approve` 强制留在 PENDING),**deny-only、fails-open、NON-GOALS 注释明示**("shell evasion is unbounded… do not chase them");策略放 .agents/hooks/ 共享,.claude/ 和 .cursor/ 各放薄 wrapper |
| [generaltranslation/gt · .claude/rules/](https://github.com/generaltranslation/gt/blob/main/.claude/rules/cli.md)(1k★) | 标准 `paths:` frontmatter 的 path-scoped rules 实例(nitrolite 还演示了按 `**/*.go` 文件类型 scope——嵌套 AGENTS.md 做不到);注意:rules 目录整体采用度仍低,大项目多用嵌套 AGENTS.md + skills |
| ⚠️ 反例:software-mansion-labs/moq-kit | 把 Cursor 的 `globs:/alwaysApply` 语法误植进 `.claude/rules/`——从 .cursor/rules 迁目录时 frontmatter 没换,规则不按预期加载。Claude Code 只认 `paths:` |
| [vercel/next.js · .agents/skills/README.md](https://github.com/vercel/next.js/blob/canary/.agents/skills/README.md)(142k★)〔2026-09-04〕 | AGENTS.md(30 KB)与 21 个 skill 的分工规则原文:"Do NOT create a skill for: One-liner rules or guardrails (keep those in AGENTS.md); Content every agent session needs (that's what AGENTS.md is for)"——与本节四层加载模型一致 |
| [n8n-io/n8n · .agents/skills/AGENTS.md](https://github.com/n8n-io/n8n/blob/master/.agents/skills/AGENTS.md)(23 个 skill)〔2026-09-04〕 | `.agents/skills/` 是跨 Claude Code / OpenCode 的单一源,`.claude/plugins/n8n/skills/` 是 git symlink,harness 专属覆盖放真实目录(Windows 要 `core.symlinks true`)——多载体漂移的又一种解法,与 langfuse 的 sync 脚本并立 |
| [coder/coder · AGENTS.md](https://github.com/coder/coder/blob/main/AGENTS.md)(86 行)+ [sst/opencode · AGENTS.md](https://github.com/sst/opencode/blob/dev/AGENTS.md)(204k★)〔2026-09-04〕 | coder:AGENTS.md 只是「按任务加载哪份 .claude/docs/*.md」的路由表 + 工作纪律("Prioritize correctness over agreement. State uncertainty instead of guessing");opencode:风格规则给正反代码例,"默认分支是 dev" 这种 agent 会踩的坑写在最前 |

### skill 怎么写(官方规范要点)

- frontmatter:`name` ≤64 字符、`description` ≤1024 字符且必须回答两问——**做什么 + 何时用**(触发全靠它,写上你实际会说的关键词);SKILL.md ≤500 行,超了拆 `references/`。

- Progressive disclosure 三层:frontmatter(常驻)→ 正文(判断相关才读)→ 捆绑文件(执行中按需);`scripts/` 里的脚本**执行不进 context**,写明"运行这个脚本,不要读它"。

- 触发口径:"同一条多步指令你打过两遍,它就该是个 skill"(官方)/"一件事一天做超过一次"(Cherny);第一个 skill 应该是**验证 skill**(跑测试→读 diff→查测试有没有被弱化→报告 pass/fail 附证据)。

- 写坏的高频方式:description 只写"帮助做 X"没有触发语义;只有步骤没有"完成后应观察到什么状态";把该由 hook/脚本保证的确定性规则交给 LLM 记忆;没有停止条件和权限边界。〔已核实〕

**真实案例 · skill 编写 · 已核实 2026-09-01**

| 项目 · 文件 | 看什么 |
|---|---|
| [obra/superpowers · writing-skills](https://github.com/obra/superpowers/blob/main/skills/writing-skills/SKILL.md)(280k★,679 行) | 写任何 skill 前该读的元文档。两个核心发现:①**skill 写作即 TDD**——"If you didn't watch an agent fail without the skill, you don't know if the skill teaches the right thing"(先看 agent 无 skill 时怎么失败,再写 skill,再验证);②**SDO 陷阱**——description 若概括了工作流,agent 会照 description 走捷径而跳过正文("code review between tasks" 这句 description 让 agent 只做了一次 review,尽管正文流程图明明是两次)。整个仓库 14 个 skill 构成闭环开发流程,互相以 REQUIRED SUB-SKILL 引用 |
| [anthropics/skills · skill-creator](https://github.com/anthropics/skills/tree/main/skills/skill-creator)(173k★) | 官方 skill 开发已进化成 **eval 驱动工具链**:analyzer/comparator/grader 三个评审 agent + run_eval.py/run_loop.py 脚本 + eval-viewer;description 要写得 "pushy" 对抗 undertrigger(把用户实际会说的关键词都写进去);多框架内容按 variant 拆 references(aws.md/gcp.md,只读命中的那份) |
| [tw93/Waza · check](https://github.com/tw93/Waza/blob/main/skills/check/SKILL.md)(6.9k★,293 行) | 社区高星 skill 集里最扎实的:**Outcome Contract 五行**(Outcome / Done when / Evidence / Output / Authorization)把「做完的定义」和「授权边界」写进 skill 本体;Worktree Safety Preflight 列禁用命令清单;中英文触发词长列表写进 frontmatter |

### MCP vs skill vs CLI:决策树

1. **目标系统已有好用 CLI**(git/gh/kubectl/内部 CLI)→ 直接让 agent 跑,零新增载体。一线强共识:MCP 工具定义常驻吃 context(GitHub MCP 一度 ~50k token),CLI 零税且 agent 会自己看 help 自学。

2. **调用有团队约定/多步骤/需内部知识**(认证、环境、参数惯例)→ **skill 包 CLI/API**:skill 是"怎么用"的知识层,底下还是 CLI/curl。这是当前默认推荐。

3. **做 MCP server,当且仅当:**(a) 状态活在他人系统里且无 CLI;(b) 需要集中鉴权/审计/OAuth(全团队统一接 GitHub/Postgres);(c) 宿主不是 coding agent(claude.ai 网页端等无 shell 环境)。

4. <strong>已有大量 MCP 的止损:</strong>Tool Search(官方数据省 85%)/ code execution 模式(150K→2K token,省 98.7%),而不是全裁掉。〔已核实〕
官方口诀:"tools are for your stuff, **skills are for your processes**, MCP is for everyone else's stuff." 归属判断:始终适用的约定 → CLAUDE.md;绑定某类任务的流程 → skill;事件驱动自动化/不许跳过 → hook;隔离委派 → subagent;外部集成 → MCP。

<details><summary>可抄样例:分层 AGENTS.md / CLAUDE.md + 内部 API skill · monorepo 布局</summary><pre><code>repo/
├── AGENTS.md                  # 唯一事实源(Codex/Cursor/Copilot 原生读)
├── CLAUDE.md                  # 桥接:@AGENTS.md + Claude 专属追加
├── .claude/
│   ├── rules/
│   │   ├── api-style.md       # frontmatter paths: ["src/api/**"] 才加载
│   │   └── testing.md         # 无 paths,启动即载(保持短)
│   └── skills/internal-api/   # 见下
├── services/payments/AGENTS.md  # 子项目专属(closest wins)
└── frontend/AGENTS.md&#10;
# 根 AGENTS.md(&lt;200 行,只放每次都要的)
## 命令
- 安装 pnpm install;全量测试 pnpm test;单包 pnpm --filter payments test
- 提交前必须过:pnpm lint &amp;&amp; pnpm typecheck
## 硬规则
- 一律 pnpm,禁止 npm/yarn。
- 迁移文件只增不改;禁止手写 SQL 字符串拼接。
- secrets 只从 env 读,发现硬编码即为 bug。
- 不确定的内部约定先读 docs/conventions/(不要猜)。&#10;
# 根 CLAUDE.md
@AGENTS.md
## Claude Code 专属
- 改 services/payments/ 一律先出 plan。
- 内部 API 调用用 internal-api skill,别手写 curl。&#10;
# .claude/skills/internal-api/SKILL.md
---
name: internal-api
description: 调用公司内部 REST API(billing/users/audit)。查询或修改内部业务数据、
  需要打内部接口时使用。封装了认证与环境选择,勿手写 curl。
---
## 认证与环境
- token 从 env INTERNAL_API_TOKEN 读(本地 direnv,CI secret),禁止写进代码或日志。
- 默认打 staging;打 production 前必须向用户确认。
## 用法
读操作直接跑: scripts/api.sh GET /users/{id}
写操作(POST/PUT/DELETE)先复述将发生什么,确认后执行。
## 端点速查
常用:GET /users/{id}、GET /billing/invoices?user=、POST /audit/events
完整参数/错误码/分页见 references/endpoints.md(需要时再读,别整读)。
## 约定
- 一律带 X-Request-Id(脚本已自动生成);4xx 先查参数拼写不要重试;429 按 Retry-After 退避。</code></pre></details>

**Sources**

- 抓取 2026-09-01 · Claude Code — Memory 官方文档 · [code.claude.com/docs/en/memory](https://code.claude.com/docs/en/memory)

- 访问 2026-09-01 · AGENTS.md 规范(closest-wins、Linux Foundation 治理)· [agents.md](https://agents.md)

- 2025-10-16 · Anthropic — Equipping agents…with Agent Skills · [anthropic.com/engineering](https://www.anthropic.com/engineering/equipping-agents-for-the-real-world-with-agent-skills)

- 2025-11-04 · Anthropic — Code execution with MCP(98.7%)· [anthropic.com/engineering](https://www.anthropic.com/engineering/code-execution-with-mcp)

- 快照 2026-08-24 · 本地 — intro-agent-skills / claude-code-in-action 精读 · `report/context/anthropic-academy/`

<a id="sec-frameworks"></a>

## 参考层 · 整套工作流框架〔2026-09-04 增补〕 — 整套工作流框架:哪些真有人用、人在哪一步介入

> <strong>结论先行:</strong>15 个「把整套 agent 开发流程做成产品」的开源仓库,全部用 gh api 实测 stars / 合并 PR 数 / code search 采用文件数,并抓核心 command / skill 文件原文——**10 个成立,5 个是索引或 hype**。重心已从「仓库里的 prompt 链」移到两种新形态:**issue tracker 驱动的无人值守循环**(openai/symphony)和**自己 dogfood 工件的插件生态**(compound-engineering 仓里 117 份 plan + 55 份 solution 入库)。star 最多的 GSD 自 2026-05 起生态停摆。所有成立的框架都保留了本图[内核](#sec-core)第一条(计划落盘 → 人批 → 执行 → 验证),差别只在**人介入的位置**和**是否无人值守**。小团队:conductor 最适合直接抄;compound-engineering 只装 plan / work / compound 三件;BMAD 借「以 diff 为准 + 测试审计」;Ralph 只当原语用。

### 成立的 10 个(stars / 采用证据均为 2026-09-04 实测)

| 仓库(stars)· 核心文件 | 流程切法 | 人介入点 | 采用证据 | 判定 |
|---|---|---|---|---|
| [EveryInc/compound-engineering-plugin](https://github.com/EveryInc/compound-engineering-plugin/blob/main/skills/lfg/SKILL.md)(24.8k)· skills/lfg | brainstorm → plan(3 档)→ work → simplify → review → browser-test → PR → babysit → compound(把学到的写回规则) | 交互模式 plan 完必问 "What would you like to do next?";lfg 无人值守,分歧留在 PR thread 给人,不写进 PR body | 插件装在仓外,code search 搜不到;自家仓 dogfood 工件 200+ 份;976 合并 PR | ✅ 最重、自带 skill eval(tests/skill-eval-cell 115 个 fixture);小团队只装 plan / work / compound |
| [openai/symphony](https://github.com/openai/symphony/blob/main/elixir/WORKFLOW.md)(27.0k)· elixir/WORKFLOW.md | 按 Linear 工单状态 Todo → In Progress → Human Review → Merging → Done,每票一个隔离 workspace;工单里的 Test Plan 是不可协商的验收输入 | 只在 Human Review / Merging 两个状态 | `WORKFLOW.md` 特征键 code search 0 命中;2,760 处提及全是 README / 周报——**公开采用未证实** | ✅ 2026 新形态(创建 2026-02-26);B 档编排的参考规格 |
| [gemini-cli-extensions/conductor](https://github.com/gemini-cli-extensions/conductor/blob/main/skills/conductor-setup/assets/workflow.md)(3.7k)· workflow.md | setup → new-track(spec.md + plan.md 入库)→ implement → review | 每题一问带 (Recommended);phase 末手工验证清单;**最多修 2 次即停** | `conductor/tracks/` 18,720 个文件 | ✅ Google 官方;**最适合小团队直接抄**,结构与本图 01 的 spec 模板一致 |
| [bmad-code-org/BMAD-METHOD](https://github.com/bmad-code-org/BMAD-METHOD/blob/main/src/bmm-skills/ship/bmad-build/step-03-implement.md)(52.7k)· bmad-build/step-03 | plan(memlog 派生 SPEC)→ build 五步 → review → e2e → retro;v6 后从「敏捷角色扮演」变成「spec 派生 + diff 为准的审查」 | `<frozen-after-approval>` 审批;无 subagent 时 HALT,让人另开 session 跑 reviewer | `_bmad/` 44,672 个文件;884 合并 PR | ✅ 「以 diff 为准、测试审计」最硬;license NOASSERTION |
| [Yeachan-Heo/oh-my-claudecode](https://github.com/Yeachan-Heo/oh-my-claudecode/blob/main/agents/planner.md)(39.0k)· agents/planner.md | Planner → Architect → Critic 三角共识(RALPLAN-DR)→ execute / ralph / autopilot | 一次一问、不问代码事实;计划标 `pending approval` 前不许改代码 | `.omc/plans/` 834 个文件;1,780 合并 PR | ✅ 活跃 |
| [gsd-build/get-shit-done + gsd-2](https://github.com/gsd-build/gsd-2/blob/main/src/resources/extensions/gsd/prompts/execute-task.md)(64.6k / 7.8k) | milestone → slice(Q1–Q7 质量门)→ task;验证证据表 | checkpoint 三分:human-verify / decision 可自动过,**human-action 必停** | `.gsd/` 29,312 个文件;主仓 2026-05-31 archive,继任 gsd-2 2026-05-22 后停 | ⚠️ 用过的人最多,但生态停摆;checkpoint 三分法值得抄 |
| [anthropics/claude-code · ralph-wiggum](https://github.com/anthropics/claude-code/blob/main/plugins/ralph-wiggum/hooks/stop-hook.sh) + snarktank/ralph(21.7k) | Stop hook 回灌同一 prompt;snarktank:prd.json 一轮一个 story | 只有 `--max-iterations` / completion promise;循环内无人 | 官方 plugin;snarktank 停更 7 个月 | ✅ 底座原语,不是流程;用法见[软件工厂](#sec-factory) |
| [gastownhall/gastown + beads](https://github.com/gastownhall/gastown/blob/main/templates/polecat-CLAUDE.md)(17.9k / 26.9k)· polecat-CLAUDE.md | beads issue 图 + Mayor / Witness / Polecat 各占 worktree,`gt done` 强制 | 只在 Mayor 层;worker 模板明写 "There is no approval step" | 路径通用未搜;DoltHub 实测见[软件工厂](#sec-factory) | ✅ 归 08 底座(多 agent 工位管理),不做 spec |
| [buildermethods/agent-os](https://github.com/buildermethods/agent-os/blob/main/commands/agent-os/shape-spec.md)(5.4k)· shape-spec.md | discover / index / inject standards → plan-product → shape-spec(需 plan mode) | 全程 AskUserQuestion;实现交给宿主 | `agent-os/specs/` 6,976 个文件 | ✅ 薄层;「从代码库反向提取标准」独有 |
| [automazeio/ccpm](https://github.com/automazeio/ccpm/blob/main/skill/ccpm/SKILL.md)(8.4k)· SKILL.md | PRD → Epic → GitHub Issues → worktree 并行 → 脚本化 track | 每阶段 "Ready to …? Say: …" | `.claude/epics/` 4,504 个文件;最近 push 2026-03-18 | ⚠️ 半停更 |

> **⚠ 淘汰与索引(理由实测)**

> **ruvnet/ruflo**(原 claude-flow,70.5k★):SPARC 五步全是一句话("Refinement: Use TDD, debugging, security, and optimization flows"),142 个 skill 目录含 agent-trading-predictor / byzantine-coordinator / neural-network,open issues 904 对 583 合并 PR——hype。**SuperClaude_Framework**(23.9k):五步「Analyze / Plan / Generate / Validate / Integrate」无任何可执行门槛。**affaan-m/ECC**(248k★ 但 watcher 只有 1,277,比例异常):自称 68 agent / 286 skill / 94 command,没有一条主线流程——当索引。**claude-code-templates / wshobson/agents / awesome-claude-code / awesome-copilot / awesome-cursorrules**:目录与 marketplace,只作入口。**Pimzino/claude-code-spec-workflow**:停更 12 个月。另两件事实:Cursor 的 plan mode / `.cursor/rules` **没有官方样例仓**(真实用法见 04 的 twentyhq/twenty);Sourcegraph Amp 的 AGENTS.md 规范页需登录,格式站 agentsmd/agents.md 24.1k★。〔已核实〕

**Sources(全部 gh api + raw 原文核实,2026-09-04;115 条 GitHub 链接与淘汰记录见 notes/13)**

- 2026-09-04 实测 · 各仓库 stars / created / pushed_at / 合并 PR / code search 命中数 · 见 notes/13 §一 总览表

- 2026-04-27 · OpenAI — Symphony 公告(原站 403,规格以仓库 [openai/symphony](https://github.com/openai/symphony) 为准)

- 访问 2026-09-04 · Cursor docs — Plan Mode / Rules · [cursor.com/docs](https://cursor.com/docs);Amp — AGENTS.md · [ampcode.com](https://ampcode.com/docs/customize/agents-md)

<a id="sec-industry"></a>

## 参考层 · 大厂怎么做〔2026-09-04 增补〕 — 大厂怎么做:海外看机制,中国看仓库

> <strong>怎么读这一节:</strong>海外工程博客 60+ 篇、中国厂商文章 20 篇 + 中国团队主导仓库 20 个,全部打开原文核实(2026-09-04)。两个总判断:① **海外文章讲的是工作流机制**(验证门、reviewer 分离、置信度打分、风险分层),数字大多带方法学;② **中国厂商文章讲的是组织推广**(AI 代码占比、采纳率、四阶段推广),真正讲机制和教训的只有美团、快手、腾讯三家,**机制要去 qwen-code / deer-flow / kimi-cli / open-code-review 这些开源仓库里找**,而且这些仓库的工件比预期成熟。所有「AI 写了 x% 代码」都必须带口径,否则不可比。

### 海外:按环节归位的工程博客(每篇打开正本核过数字)

| 公司 | 文章 · 日期 | 看什么(机制与数字) | 环节 | 等级 |
|---|---|---|---|---|
| Stripe | [Minions: one-shot, end-to-end coding agents — Part 2](https://stripe.dev/blog/minions-stripes-one-shot-end-to-end-coding-agents-part-2) · 2026-02-19 | 每周 1,300 个合并 PR 零人写代码但人审;Blueprints 把**确定性节点与 agent 节点混排成状态机**;devbox 10 秒起;CI 最多两轮即交回人;"investments in human developer productivity… pay dividends in the world of agents" | [04](#sec-impl) [07](#sec-cicd) [08](#sec-base) | 一手 A |
| Spotify | [Background Coding Agents: Predictable Results Through Strong Feedback Loops(Honk Part 3)](https://engineering.atspotify.com/2025/12/feedback-loops-background-coding-agents-part-3) · 2025-12-09 | verifier 按仓库内容自动激活;**stop hook 失败就不开 PR**;LLM judge 查 scope creep,否掉 ~25% session、其中一半能自纠;静态版本化 prompt 优于动态取工具,不给搜索工具 | [05](#sec-test) [07](#sec-cicd) [09](#sec-eval) | 一手 A |
| Uber | [uReview: Scalable, Trustworthy GenAI for Code Review at Uber](https://www.uber.com/us/en/blog/ureview/) · 2025-08-12 | 覆盖 >90% 的 6.5 万条/周 diff;三个专职 assistant 并行 → 第二个 prompt 给每条评论打**置信度**(按语言/类别分别校准阈值)+ 语义去重 + 低价值类别压制;75% 评论 useful、65% 被处理(人写评论 51%);中位 4 分钟;"Precision Is More Valuable than Volume" | [06](#sec-review) | 一手 A |
| Uber | [Running a Software Factory Efficiently at Uber Scale](https://www.uber.com/us/en/blog/efficient-software-factory/) · 2026-08-27 | managed agents(review / CI 自愈 / 带视觉验证的端到端 PR / 告警分诊)+ 3,600+ skills 日执行 3 万次 + MCP gateway 1,000+ 工具;">70% PR attributed to agents"——**与同年 3 月 Pragmatic Engineer 的「11% PR 由 agent 开启」口径不同,不可比**;教训:没接地的 agent "fails slowly rather than cheaply" | [08](#sec-base) [横切](#sec-conv) | 一手 A;数字自报 |
| Uber | [Fixrleak: Fixing Java Resource Leaks with GenAI](https://www.uber.com/us/en/blog/fixrleak-fixing-java-resource-leaks-with-genai/) · 2025-05-01 | **先用静态分析圈范围再让 LLM 动手**:SonarQube 报漏 → AST 只放行函数内生命周期的泄漏 → 改写 → 编译 + 测试 + 复检 → PR;124 → 93 修好(~91%),前作 70%;靠收窄范围提准确率。反例同家:60 万 JUnit 测试用规则引擎迁,"generative AI… was unsuccessful" | [04](#sec-impl) [05](#sec-test) | 一手 B |
| Atlassian | [30.8% Faster PRs: How Rovo Dev Code Reviewer Improved Developer Productivity](https://www.atlassian.com/blog/ai-at-work/developer-productivity-improved-with-rovo-dev) · 2026-04-07 | 1,900 仓库一年线上评估:PR 周期 −30.8%、人写评论 −35.6%;38.7% 评论导致改码(人写 44.45%);LLM 生成 → judge 事实过滤 → ModernBERT 判可操作性。同一产品 CTO 稿写 −45%,**以有方法学的论文为准** | [06](#sec-review) [09](#sec-eval) | 一手 A |
| Cloudflare | [Orchestrating AI Code Review at scale](https://blog.cloudflare.com/ai-code-review/) · 2026-04-20 | coordinator + 最多 7 个专职 reviewer 人格,**按 PR 风险派 2 / 4 / 7 个**;13.1 万次运行均价 $1.19、中位 3 分 39 秒;0.6% 绕过;过滤投机性警告 | [06](#sec-review) [07](#sec-cicd) | 一手 A |
| DoorDash | [How DoorDash built an AI code reviewer engineers actually listen to](https://careersatdoordash.com/blog/doordash-built-an-ai-code-reviewer-engineers-actually-listen-to/) · 2026-05-11 | 取精度舍召回:**每条评论先过一轮 disprove-it**(试图证伪自己);高危发现 60.2% 被采纳(n=2,256;旧工具 46%);~$3/PR、7 分钟 | [06](#sec-review) [09](#sec-eval) | 一手 A(经代理抓取) |
| Meta | [Automating Low-Risk Code Review at Meta: RADAR](https://arxiv.org/abs/2605.30208)(arXiv)· 2026-05-28 | 风险漏斗:Diff Risk Score + LLM review + 确定性校验 → **低风险自动批准**;53.5 万 diff 审、33.1 万落地;revert 率是人审的 1/3、事故率 1/50;review 墙钟 −35% | [06](#sec-review) [07](#sec-cicd) [10](#sec-obs) | 研究报告(生产)A |
| Anthropic | [Harness design for long-running application development](https://www.anthropic.com/engineering/harness-design-long-running-apps) · 2026-03-24 | planner / generator / evaluator **三分离**;单 agent 自评"自信地夸平庸";$9/20 分钟 vs $200/6 小时;换新模型后**删掉** sprint 拆分——"each component encodes an assumption about what the model can't do" | [01](#sec-req) [02](#sec-split) [09](#sec-eval) | 一手 A |
| Cursor | [Scaling long-running autonomous coding](https://cursor.com/blog/scaling-agents) · 2026-01-14 | 扁平协调 + 锁:20 个 agent 只剩 2–3 个的吞吐 → 改 planner / worker 层级,worker 不互协调;旧 swarm 64,305 行、70,000+ 合并冲突 vs 新系统 9,908 行、<1,000 冲突——**行数不是成果** | [02](#sec-split) [08](#sec-base) | 一手 A |
| Cognition | [Multi-Agents: What's Actually Working](https://cognition.com/blog/multi-agents-working) · 2026-04-22 | **写操作单线程**,其余 agent 只出智力;干净上下文的 review agent 每 PR 抓 2 个 bug、58% 为严重;弱模型认不出何时该求助 | [02](#sec-split) [06](#sec-review) [08](#sec-base) | 一手 A |
| Microsoft | [Adoption and Impact of Command-Line AI Coding Agents](https://arxiv.org/abs/2607.01418)(arXiv)· 2026-07-01 | 数万工程师遥测:采用者 merged PR +24%(CI +14.5%~+33.7%);**传播靠同僚可见**(skip-level 上级在用 → +216%);给了置信区间、剂量反应和局限——高管口径的数字都没有这些 | [08](#sec-base) [10](#sec-obs) | 研究报告 A |
| Google / DORA | [2025 State of AI-assisted Software Development](https://cloud.google.com/blog/products/ai-machine-learning/announcing-the-2025-dora-report) · 2025-09-23 · [Balancing AI tensions](https://dora.dev/insights/balancing-ai-tensions/) · 2026-03-10 | 近 5,000 人:90% 用 AI;吞吐正相关、**稳定性负相关**;1,110 条回答:省下的时间被验证开销吃回,**AI 反馈应前移到作者写码阶段**而不是 review 阶段 | [06](#sec-review) [10](#sec-obs) | 一手 A(正本 PDF 未核) |
| Vercel | [AGENTS.md outperforms skills in our agent evals](https://vercel.com/blog/agents-md-outperforms-skills-in-our-agent-evals) · 2026-01-27 | 用训练数据外的 API 做 eval:无文档 53%、skill 默认 53%(**56% 案例 skill 从未被调用**)、显式指令 79%、40KB 文档压成 8KB 索引直接进 AGENTS.md 100%;"passive context currently outperforms on-demand retrieval" | [横切](#sec-conv) [09](#sec-eval) | 一手 A |
| Shopify | [Under the River](https://shopify.engineering/under-the-river) · 2026-05-28 | Slack 常驻 agent:1/8 合并 PR **共著**;30 天 5.99 万 session、3,536 PR;中位 19 分钟、50 次工具调用;脑 / 手分离的 Aquifer harness | [04](#sec-impl) [08](#sec-base) | 一手 A |
| GitHub | [Meet the Workflows: Continuous Simplicity(gh-aw)](https://github.github.com/gh-aw/blog/2026-01-13-meet-the-workflows-continuous-simplicity/) · 2026-01-13 | Actions 里跑的定时 agent:代码简化 PR 6 合 5、重复检测 96 合 76;**agent job 默认只读,写操作走 safe-outputs 独立 job**——与本图 07 的 uv 案例同构 | [07](#sec-cicd) | 一手 A |
| Airbnb | [Accelerating Large-Scale Test Migration with LLMs](https://medium.com/airbnb-engineering/accelerating-large-scale-test-migration-with-llms-9565c208023b) · 2025-03-13(较早,公认经典) | per-file 状态机 + **retry loop**(多数 10 次内,长尾 50–100 次),prompt 带上校验错误与最新文件;3.5K 文件人工估 1.5 年 → 6 周;"sample, tune, sweep" 4 天 → 97%;成功主因是选对相关文件而不是 prompt | [04](#sec-impl) [05](#sec-test) | 一手 B(archive 快照) |
| Coinbase | [Coding Had a Concurrency Problem: How Mux Helped Solve It](https://www.coinbase.com/blog/coding-had-a-concurrency-problem-how-mux-helped-solve-it) · 2026-05-11 | 内部多 agent 工具:**每个 agent 独占 worktree + 分支 + 终端**;重度用户 PR 合并 39.6 vs 基线 11.4;作者主动声明样本偏差("skew toward engineers who were already high-output") | [04](#sec-impl) [08](#sec-base) | 一手 A(经代理) |
| Monzo | [Building Agent Chip: Monzo's in-house agentic tool](https://monzo.com/blog/building-agent-chip) · 2026-08 | 银行自建:agent 跑在沙箱 namespace,经单一 HTTP proxy 不直连生产,按任务粒度授权;agent 生态 ~10% 合并 PR、每天 1,800+ 任务;"The bottleneck moves from 'find an engineer with capacity' to **'find a reviewer'**" | [08](#sec-base) [06](#sec-review) | 一手 A(经代理) |
| Block | [AI-Assisted Development at Block](https://engineering.block.xyz/blog/ai-assisted-development-at-block) · 2026-01-18 | 多工具并存不提前标准化;**"Repo readiness" 分级 Locked → Novice → Adept → Artisan** 游戏化推进;PR 打标追踪 AI 贡献;合并前必须人审;50 人 Champions 投 30% 时间;教训:移动端与 JVM 后端比 Web 难得多 | [横切](#sec-conv) [07](#sec-cicd) | 一手 B |

<strong>没找到一手的:</strong>GitHub / Microsoft 内部 coding agent PR 占比;Meta Devmate 官方文;Netflix、Booking 工程博客的 coding-agent 文;OpenAI 官网全站 403,内部数字("Codex 占内部 85%+ 输出 token")全靠转述。Amazon / Kiro、Jules、Devin Review、Cursor automations 等发布稿机制段可读,使用数字不作证据。完整 60 条与淘汰记录见 notes/10。〔已核实〕

### 中国厂商:真正讲机制的文章只有三家,机制要去开源仓库里找
阿里 / 字节 / 百度 / 京东公开的多是「AI 代码占比 x%」的口径(腾讯 43%、百度 43%、京东采纳率 30%、抖音生活服务 43%、美团 90%+),讲流程、瓶颈与教训的只有**美团、快手、腾讯**;华为只有发布稿且原文抓不到;携程 / 滴滴 / B 站 / 网易 / 小米 / 拼多多没找到流程文章;智谱 / MiniMax / DeepSeek 只有接入教程。所有数字均为**厂商自述**,未见第三方核实。〔已核实〕

| 公司 | 文章 · 日期 | 看什么(机制与数字) | 环节 | 等级 |
|---|---|---|---|---|
| 美团技术团队 | [用 Agent 评测思路管理 AI Coding:31 万行代码 AI 重构的实践](https://tech.meituan.com/2026/05/07/Agent-AI-Coding.html) · 2026-05-07 | 5 万 → 31 万行、AI 占比 90%+、月均 16 个需求;先「人人对齐」(团队共识)再「人机对齐」(固化为 always 级 Rule 并前置到预 CR);教训:**AI 不收敛复杂度,CR 成为瓶颈吞掉红利** | [04](#sec-impl) [06](#sec-review) [横切](#sec-conv) | 一手;数字厂商自述 |
| 美团技术团队 | [AI Coding 与单元测试的协同进化:从验证到驱动](https://tech.meituan.com/2025/12/05/AI-Coding-Unit-Testing.html) · 2025-12-05 | 三策略:用单测验 AI 代码 → 给存量补安全网 → TDD 驱动;17 个用例抓到隐蔽 bug;优惠券逻辑三次生成三种错误,改成先写测试后通过 | [05](#sec-test) | 一手 |
| 美团技术团队 | [Agent 评测漫谈](https://tech.meituan.com/2026/08/07/Agent-Evaluation.html) · 2026-08-07 | Rubric 二元化(是/否/未知)+ 指标下钻,人机一致率 62% → 92%;指标从 20 扩到 200;用 unknown 占比反查 rubric 写得好不好;"1 个独裁者好过 10 个民主者"(单一强 judge 优于多 judge 投票) | [09](#sec-eval) | 一手 |
| 快手(InfoQ) | [快手万人组织 AI 研发范式跃迁之路](https://www.infoq.cn/article/9rX1Ov951gKtaTmQb8Jq) · 2026-02-09 | 1 万+ 研发,AI 代码率 1% → 30%+;**唯一写严口径的一家**:「AI 生成并入库的代码行 / 新增代码行,编辑距离 <50%」;结论「用 AI 工具 ≠ 个人提效 ≠ 组织提效,需求交付效率基本不变」;L1/L2/L3 分级 | [10](#sec-obs) [横切](#sec-conv) | 一手;厂商口径 |
| 腾讯云 CodeBuddy | [CodeBuddy AI Coding 企业场景落地实践与思考](https://cloud.tencent.com/developer/article/2555275) · 2025-08-15 | 5 万+ 开发者、编码时长 −40%、AI 占比 >43%;**10 套 rules 模板清单**(dev-guide / project-arch / devlog-rules / requirement-rules / ai-code-review-rules / test-rules / security-rules / release-rules…)+ MUST/SHOULD/MAY 分级;覆盖率门槛 80%/90%;四阶段推广 + 激励 | [横切](#sec-conv) [05](#sec-test) | 一手;厂商口径 |
| 字节 Trae 核心成员 | [Trae 核心成员复盘:从 Cloud IDE 到 2.0 SOLO](https://hub.baai.ac.cn/view/47554) · 2025-07-24 | Agent 1.0 用 20 天、2.0 用 21 天;同一套 prompt 技巧跨模型版本失效(「PUA 模型」对 3.5 有效、3.7 摆烂);放弃 Cloud IDE 因企业代码难上云;列了四类错误用法 | [08](#sec-base) [04](#sec-impl) | 一手(知乎答,转载) |
| 字节 TRAE CN | [TRAE CN 企业版正式发布](https://developer.volcengine.com/articles/7587308091345698822) · 2025-12-18 | 92% 工程师使用;抖音生活服务 AI 代码贡献 43%、测试用例生成周省 44.56 人日、无人发布省 25 分钟;企业版把「AI 生成率」做成看板 | [10](#sec-obs) [05](#sec-test) | 发布稿;厂商口径 |
| 蚂蚁 CodeFuse(InfoQ) | [重构开发体验:CodeFuse 智能代码助手的设计与实践](https://www.infoq.cn/article/1Zydd95okbwCqRtVPk02) · 2025-09-10 | 补全模型上线门槛 60 分;5% → 10% 流量 A/B 逐步放量;检索窗口下移 10–20 行使采纳率 +2%——模型改动走「评测集门槛 → 小流量灰度」 | [10](#sec-obs) [09](#sec-eval) | 二手(演讲整理);部分数字文中标「模拟」 |

**中国团队主导的开源仓库 · 工件逐文件核实 2026-09-04(stars / pushed_at 为当日 gh api 实测)**

| 仓库 · 文件 | 看什么 | 环节 |
|---|---|---|
| [QwenLM/qwen-code · AGENTS.md](https://github.com/QwenLM/qwen-code/blob/main/AGENTS.md)(27.7k★)+ [qwen-autofix.md](https://github.com/QwenLM/qwen-code/blob/main/.github/workflows/qwen-autofix.md) | 国内最完整的一套:AGENTS.md 唯一真源(CLAUDE.md 只有一句 "Read AGENTS.md — single source of truth");第一原则 "Minimum code that solves the problem… If you write 200 lines and it could be 50, rewrite it";核心模块 500+ 行 refactor **硬拦**,"Better to wrongly escalate than to wrongly approve";自审"连续两次干净通过才算完,五次不收敛就说出来";12 个 qwen-* 工作流(review / triage / autofix / flaky-rerun)全跑自家模型;autofix 设计记录里的真实事故:**workflow 文件超 500 KB GitHub 静默拒跑,循环黑了一天**,修复是 size ratchet | [横切](#sec-conv) [06](#sec-review) [07](#sec-cicd) |
| [bytedance/deer-flow · AGENTS.md](https://github.com/bytedance/deer-flow/blob/main/AGENTS.md)(81.4k★)+ [maintainer-orchestrator 设计](https://github.com/bytedance/deer-flow/blob/main/docs/agents/maintainer-orchestrator-design.md) | CLAUDE.md 只有 `@AGENTS.md` 一行;skill 目录改动过**专用 review CI**,豁免清单每条带被审文件 SHA-256 + 过期日,blocker 永不可豁免;维护者 agent "operates entirely on the comment plane"(不写代码不动分支),发帖双门槛 **置信度 × 严重度**,低于门槛的进维护者私有备注;"CI status is a signal, not a verdict";docs/superpowers/plans/ 沿用 obra/superpowers 写法 | [横切](#sec-conv) [06](#sec-review) [07](#sec-cicd) |
| [MoonshotAI/kimi-cli · feature-smoke-test](https://github.com/MoonshotAI/kimi-cli/blob/main/.agents/skills/feature-smoke-test/SKILL.md)(11.3k★)+ codex-worker | 中文冒烟 skill 的可抄样板:从 `git diff main --name-only` 推功能边界 → 三场景(正常 / 边界 / 中断重试清理)→ 隔离目录 `--print` 实跑 → **先查退出码再查产物**,"不要仅凭 assistant 的最终文本推断正确性";codex-worker:每任务一个 worktree + 分支 + tmux session 三处同名;`make ai-test` 让 CLI 自己跑测试 | [05](#sec-test) [02](#sec-split) |
| [alibaba/open-code-review](https://github.com/alibaba/open-code-review)(21.9k★) | 对通用 agent 做 review 的三条批评有名有姓:漏文件("cut corners")、位置漂移、自然语言 skill 不稳定;设计「确定性工程 × agent 混合」——选文件、打包、规则匹配、定位用代码,每个 bundle 一个隔离子 agent;**AACR-Bench**:50 仓 / 200 PR / 1,505 条 80+ 资深工程师标注问题,同模型 precision/F1 更高、token 1/9、**recall 有意更低**;自用:提交前 `ocr review --audience agent` | [06](#sec-review) [09](#sec-eval) |
| [ant-design · test-review skill](https://github.com/ant-design/ant-design/blob/master/.agents/skills/test-review/SKILL.md)(99.4k★,中文) | 测试准入写成可执行 checklist:先一句话描述「当 <前置条件> 时,<组件> 应该 <可观察结果>」,只能从当前实现反推的不保留;**expected 必须来自独立来源**(issue 回归现象、文档、WAI-ARIA),不许来自生产代码里同一个 helper;默认拦 `toHaveStyle` / `toHaveClass` 这类「用 A 证明 A」 | [05](#sec-test) |
| [apache/doris · code-review skill](https://github.com/apache/doris/blob/master/.claude/skills/code-review/SKILL.md)(15.9k★)+ [code-review-runner.yml](https://github.com/apache/doris/blob/master/.github/workflows/code-review-runner.yml) | 323 行**领域 checklist** 当 review skill:五条不变量(数据正确性 / 版本一致 / Delete Bitmap / 内存安全 / Error Means Failure)+ 必答清单(并发线程、锁序、静态初始化、滚动升级兼容、EditLog 持久化);"Evidence Speaks: if A then B, you must specify a clear scenario where A occurs";`/review <focus>` 评论触发 Codex(xhigh),usage-limit 记 30 分钟后重试 | [06](#sec-review) [07](#sec-cicd) |
| [verl-project/verl · AGENTS.md](https://github.com/verl-project/verl/blob/main/AGENTS.md)(23.3k★,字节 Seed) | 政策条款:"**Pure code-agent PRs are not allowed.** A human submitter must understand and defend the change end-to-end";AI 辅助 PR 必写「为什么不重复 / 跑了什么测试 / 用了 AI」;"Review comments from agent bots… can be outdated or wrong. Always verify";文末 "Adapted from the vLLM project's AGENTS.md"——海外条款直接移植,不是中国特色 | [06](#sec-review) [横切](#sec-conv) |
| [sgl-project/sglang · .claude/rules/](https://github.com/sgl-project/sglang/blob/main/.claude/rules/unit-test-admission.md)(35.1k★;华人主导、机构在美,算边界项) | 本轮工件质量最高:8 条 path-scoped rules + 20+ skills(babysit-pr-to-pass-ci、mechanical-refactor-verify 含证明脚本、bisect-ci-regression);`unit-test-admission.md`(`paths: test/**/*.py`):"Every test case must have a concrete answer to: **'what future diff would turn this case red?'** If the only answer is 'editing the test itself', delete it";babysit skill 限「≤100 行小修 + 失败 job 最多重跑 10 次,永不重跑整条 workflow」 | [05](#sec-test) [横切](#sec-conv) |
| [higress-group/higress · issue-spec-workflow](https://github.com/higress-group/higress/blob/main/.agents/skills/issue-spec-workflow/SKILL.md)(9.3k★,阿里) | 01 的**重型参照**(小团队直接抄会过重):Proposal → Design → Implement → TASK → PROCESS 分阶段,每个 ID 形如 `<TYPE>-<issue><三位序号>`;"Before human handoff, dispatch one real read-only reviewer that is independent of every code writer… Repeat automatically until that reviewer reports zero P0/P1";"Stop before approval or merge" | [01](#sec-req) [06](#sec-review) |

<strong>淘汰(理由在 notes/11):</strong>MetaGPT / ChatDev(研究框架,无开发流程工件)、codefuse-* 与 Seed-Coder(模型权重仓)、bytedance/trae-agent(论文复现工件,停更 7 个月)、码哥「字节 41% → 11%」类营销文、各模型厂的 Claude Code 接入教程(notes/08 已收两条真实实例,不重复)。

### 收敛点:海外与中国独立收敛的做法(每条 ≥2 家出处)

1. <strong>验证门放在 agent 外面,失败就不开 PR。</strong>Stripe(本地启发式 <5 秒 → CI 子集,最多两轮)、Spotify(verifier + stop hook)、GitHub gh-aw(agent job 只读,写操作走 safe-outputs)、kimi-cli(冒烟 skill 先查退出码再查产物)。〔已核实〕

2. <strong>做工的 agent 和评判的 agent 必须分开。</strong>Anthropic(generator ≠ evaluator)、Cognition(干净上下文 review agent)、Atlassian(对抗人设子 agent)、higress("dispatch one real read-only reviewer that is independent of every code writer")、qwen-code(自审"连续两次干净通过")。〔已核实〕

3. <strong>AI code review 收敛于「精度优先 + 置信度打分 + 类别抑制」,采纳率 38.7%–65%,均不高于人写评论。</strong>Uber、DoorDash、Cloudflare、Atlassian;中国侧 deer-flow(置信度 × 严重度双门槛,低于门槛进私有备注)、open-code-review(明说 recall 有意更低)。〔已核实〕

4. <strong>多 agent 并行的可行形态是「层级 + 单写者」,扁平协调 + 锁被多家独立证伪。</strong>Cursor(20 个 agent 只剩 2–3 个吞吐)、Cognition(writes single-threaded)、Anthropic(内核阶段 16 个 agent 撞同一 bug)、Coinbase / kimi-cli(每 agent 独占 worktree)。〔已核实〕

5. <strong>常驻知识进 AGENTS.md / CLAUDE.md,版本化、可测试;CLAUDE.md 只留一句转引。</strong>Vercel(8KB 索引 100% vs skill 默认 53%)、Meta(每目录 25–35 行 context 文件,"compass, not encyclopedia")、Spotify(静态版本化 prompt);中国侧 qwen-code / deer-flow / doris / sglang 全部收敛到「AGENTS.md 唯一真源 + 子目录各自一份 + path-scoped rules」——与本图[横切层](#sec-conv)一致。〔已核实〕

6. <strong>瓶颈从写码下移到 review。</strong>Monzo("find a reviewer")、Spotify(PR +76% 后新瓶颈是 review)、DORA(验证开销吃回省下的时间)、美团("CR 瓶颈吞掉红利")、快手("个人提效 ≠ 组织提效,需求交付效率基本不变")。〔已核实〕

7. <strong>风险分层 → 低风险自动批准,高风险留人。</strong>Meta RADAR(33.1 万 diff 自动批,revert 1/3、事故 1/50)、Zalando(33% PR 自动批)、Cloudflare(2/4/7)、Shopify(freshness-gated merge queue);中国侧 qwen-code(核心模块 500+ 行硬拦,"Better to wrongly escalate than to wrongly approve")。〔已核实〕

8. <strong>对 AI 生成测试的怀疑相同,中国侧把它写成了可执行 checklist。</strong>美团("先写测试定义需求")、sglang("哪个未来 diff 会让它变红,答不出就删")、ant-design("用 A 证明 A 的测试不保留")、GitHub / Kiro("改前必须失败")。〔已核实〕

9. <strong>每次模型升级都要复验 prompt / harness,过时约束是负资产。</strong>Kiro(删过时行数限制收益最大)、Anthropic(V2 删 sprint)、Cognition(Sonnet 4.5 context anxiety 专门适配)、字节 Trae 复盘(同一套 prompt 技巧 3.5 有效、3.7 摆烂)。〔已核实〕

10. <strong>"人对 AI 产出负责"是同源不是差异。</strong>verl "Pure code-agent PRs are not allowed"(明写 Adapted from vLLM)、nacos(Assisted-by 披露)、Block(合并前必须人审)、ghostty AI_POLICY(本图 07)。〔已核实〕

> **⚠ 分歧点 / 营销水分:引用大厂数字前先看这四条**

> ① <strong>「AI 写了 x% 代码」没有统一分母。</strong>Uber 同一家 5 个月内 ">70% PR attributed to agents"(2026-08)vs "11% PR opened by agents"(2026-03);Shopify 1/8 **共著**、Monzo 10% **由 agent 生态**、Stripe 1,300 PR/周**零人写**、Block >90% **部分或全部参与**;中国侧腾讯 43%、百度 43%、美团 90%+ 均未写分母,唯一写严口径的是快手(「入库行 / 新增行,编辑距离 <50%」)。attributed / co-authored / opened / no-human-written 各是一回事。② **高管署名的数字普遍无方法学**(AWS "6 人 76 天 vs 30 人 12–18 个月"、Microsoft "88% 吞吐上升"、Salesforce "+30%");可当证据的是给置信区间与局限的两篇——Microsoft 研究员的 arXiv、Coinbase 主动声明样本偏差。③ **「数百 agent 建浏览器」既是宣传点也是反面教材**:Cursor 自己承认旧 swarm 70,000+ 合并冲突。④ **skills vs AGENTS.md、MCP 要不要上,答案取决于规模**:Vercel 说常驻 100% vs skill 53%,Pinterest 说 skill 加载率可以调上去;Factory 数据 16.6% session 起了 MCP 只 5.4% 真调用、330 个工具 ≈ 47K token,而 Stripe / Uber 的上千工具网关都做了按 agent 分子集 + 延迟加载 schema——**小团队默认从 CLI 开始**(与横切层决策树一致)。〔争议〕

### 按环节:大厂做法里小团队可直接抄的

| 环节 | 抄什么 | 出处 |
|---|---|---|
| [01 Spec](#sec-req) | planner agent 先把一句话扩成 spec、人评审后再执行;长任务用「feature 清单全部初始标 failing」当完成定义;Spec-first 写进 AGENTS.md("改行为前先读 specs/") | Anthropic harness design;Stripe SDK;nacos |
| [02 拆分](#sec-split) | 一个 prompt 只做一个改动、写「终态」不写步骤;确定性节点(lint、push)和 agent 节点混排成状态机;并行时每 agent 独占 worktree + 分支(+ tmux session 三处同名),写操作单线程 | Spotify;Stripe Blueprints;Coinbase Mux;kimi-cli codex-worker;Cognition |
| [03 设计/UI](#sec-design) | 把设计判断写成可观察判据而非形容词,放 `.agents/skills/product-design/`;从设计系统生成规则文件再让 agent 出原型(无约束会幻觉出不存在的组件);中国侧只见模板名 `ui-design-rules.md`,内容未公开 | Vercel;Coinbase invoicing;腾讯 |
| [04 实现](#sec-impl) | 先用静态分析圈范围再让 LLM 动手;迁移用 per-file 状态机 + retry loop,先迁一个参考文件再放大;AGENTS.md 第一条「200 行能写 50 行就重写」;先「人人对齐」再「人机对齐」,别指望 AI 收敛复杂度 | Uber Fixrleak;Airbnb;Amp;qwen-code;美团 |
| [05 测试](#sec-test) | verifier 按仓库内容自动激活、stop hook 失败不开 PR(Claude Code hooks 原生可做);测试准入问「哪个未来 diff 会让它变红」,expected 必须来自独立来源;功能冒烟 skill:diff 推边界 → 三场景 → 隔离目录实跑 → 先看退出码 | Spotify;sglang;ant-design;kimi-cli;美团 TDD 三策略 |
| [06 Review](#sec-review) | 精度优先、每条评论先过 disprove-it;置信度打分 + 类别压制;按 PR 风险派 2/4/7 个 reviewer 人格;AI 反馈前移到作者写码阶段(提交前本地 `ocr review`);AI review 只发「高置信 × ≥P2」,其余进私有备注;领域 checklist 当 review skill | DoorDash;Uber;Cloudflare;DORA;open-code-review;deer-flow;doris |
| [07 CI/CD](#sec-cicd) | agent 在 Actions 里默认只读、写操作走 safe-outputs;CI 最多两轮、失败即交人;fork PR 先按作者权限判信任、再由可信分支上的脚本预检 diff;**workflow 文件超 500 KB 会被 GitHub 静默拒跑**,加 size ratchet;skill 目录改动过专用 review CI,豁免带 SHA-256 + 过期日 | gh-aw;Stripe;qwen-code;deer-flow |
| [08 底座](#sec-base) | 自研 loop 在多文件级联改动上撑爆上下文,Claude Code 在 ~50 次迁移上胜出;工具数量与 schema 精简是 harness 第一杠杆;模型层做成可换端点;同一 prompt 技巧跨模型版本会失效 | Spotify;Factory;open-code-review;Trae 复盘 |
| [09 Eval](#sec-eval) | 用训练数据里没有的 API 做 eval 测上下文投放方式;测 skill 加载率;每次模型升级复验 prompt、删过时约束;Rubric 二元化 + 用 unknown 占比反查 rubric,"1 个独裁者好过 10 个民主者";review 工具要有自己的标注集(哪怕 20 个 PR),明说 precision 还是 recall 优先 | Vercel;Pinterest;Kiro;美团;open-code-review AACR-Bench |
| [10 观测](#sec-obs) | 低风险 PR 自动批;新功能先只发私有 Slack → PR 评论 → 阻断 gate;度量 impact 不度量 output;度量口径写明分母;模型改动先过评测集门槛再 5% → 10% 放量;盯四个失败模式:commit 信息膨胀、圈复杂度增速、无人值守 token、User-Agent 归因 | Meta RADAR;Cursor security-agents;DORA;快手;蚂蚁 CodeFuse;Zalando |
| [横切](#sec-conv) | AGENTS.md 放 8KB 索引而不是 40KB 全文;每目录 25–35 行 context 文件;repo readiness 分级;规范文件清单(dev-guide / project-arch / test-rules / security-rules / release-rules)+ MUST/SHOULD/MAY 分级;PreToolUse hook 拦大文件读取;MCP 注入红队;别默认上 MCP | Vercel;Meta;Block;腾讯;Spotify;Block 红队;Thoughtworks |

**Sources(全部原文打开核实,2026-09-04;海外 ~170 条、中国 ~40 条 URL 清单见 notes/10、notes/11)**

- 2026-02-19 · Stripe — Minions Part 2 · [stripe.dev](https://stripe.dev/blog/minions-stripes-one-shot-end-to-end-coding-agents-part-2)

- 2025-12-09 · Spotify — Background Coding Agents Part 3 · [engineering.atspotify.com](https://engineering.atspotify.com/2025/12/feedback-loops-background-coding-agents-part-3)

- 2025-08-12 / 2026-08-27 · Uber — uReview · Running a Software Factory Efficiently · [uber.com](https://www.uber.com/us/en/blog/ureview/) · [uber.com](https://www.uber.com/us/en/blog/efficient-software-factory/);口径对照:Pragmatic Engineer — How Uber uses AI for development(2026-03-10)· [pragmaticengineer.com](https://newsletter.pragmaticengineer.com/p/how-uber-uses-ai-for-development)

- 2026-05-28 · Meta — RADAR(arXiv 2605.30208)· [arxiv.org](https://arxiv.org/abs/2605.30208)

- 2026-07-01 · Microsoft — Adoption and Impact of Command-Line AI Coding Agents(arXiv 2607.01418)· [arxiv.org](https://arxiv.org/abs/2607.01418)

- 2026-03-24 · Anthropic — Harness design for long-running application development · [anthropic.com](https://www.anthropic.com/engineering/harness-design-long-running-apps)

- 2026-05-07 / 2025-12-05 / 2026-08-07 · 美团技术团队 — 31 万行 AI 重构 · AI Coding 与单元测试 · Agent 评测漫谈 · [tech.meituan.com](https://tech.meituan.com/2026/05/07/Agent-AI-Coding.html)

- 2026-02-09 · InfoQ — 快手万人组织 AI 研发范式跃迁之路 · [infoq.cn](https://www.infoq.cn/article/9rX1Ov951gKtaTmQb8Jq)

- 2025-08-15 · 腾讯云 — CodeBuddy AI Coding 企业场景落地实践与思考 · [cloud.tencent.com](https://cloud.tencent.com/developer/article/2555275)

- 2026-06-10 · alibaba/open-code-review(AACR-Bench)· [github.com](https://github.com/alibaba/open-code-review)

- 未能一手核实 · 知乎 2 条 403、华为云新闻正文为空、IT 之家 403、CSDN TLS 错误;OpenAI 官网四篇 403;Netflix / Booking 无 coding-agent 工程博客

<a id="sec-factory"></a>

## 参考层 · 软件工厂〔2026-09-04 增补〕 — 软件工厂:先分清谁的定义,再看证据打在哪一步

> **结论先行:**「software factory」在 2026 年至少有五种互不相同的定义,共同的最小公分母只有一条——**把「人审代码」从流程里拿掉,用「spec/scenario 在前 + 机器验证在后」替代**。小团队该停在下面光谱的 **B 档右端**(agent 端到端开 PR、机器先审、人只看高危区与行为证据、低风险 PR 自动合并),把工厂派的**验证与治理机制**借过来,把它的**去人审**留在那里:A→B 这一步有第三方数据,B→C 至今只有当事人自报。〔推断〕

### 五种定义(一手原句,别混着引)

| 谁 | 定义原句 | 日期 · 出处 | 等级 |
|---|---|---|---|
| StrongDM / (Justin McCarthy,3 人) | "Non-interactive development where specs + scenarios drive agents that write code, run harnesses, and converge without human review." 两条铁律:"Code must not be written by humans" / "Code must not be reviewed by humans";经验法则:每人每天 token 花不到 $1,000 就是工厂还不够好 | 2026-02-06 · [factory.strongdm.ai](https://factory.strongdm.ai/) | 一手实践;**全站无任何定量结果** |
| Geoffrey Huntley | "autonomous loops evolve products and optimise automatically for revenue generation. Evolutionary software - also known as a software factory." | 2026-01-17 · [ghuntley.com/loop](https://ghuntley.com/loop/) | 一手个人实践 |
| Amp(Thorsten Ball) | "the assistant is dead, long live the factory"——工厂 = agent-native 代码库 + 从任何地方发 prompt 让 agent 干活 | 2026-01-22 · [ampcode.com](https://ampcode.com/podcast/episode-9) | 厂商叙事 |
| Dan Shapiro(Glowforge CEO) | 六级光谱 L0~L5;L5 "Dark Factory" = "a black box that turns specs into software",团队 <5 人;"almost everyone tops out" 在 L3(人审 diff) | 2026-01-23 · [danshapiro.com](https://www.danshapiro.com/blog/2026/01/the-five-levels-from-spicy-autocomplete-to-the-software-factory/) | 分析文 |
| Factory.ai(公司) | 首页口号 "THE AUTONOMY STACK FOR ENTERPRISE TEAMS";**页面没有给 software factory 下定义,也没主张自动合并** | [factory.ai](https://factory.ai/) | 厂商宣传 |
Anthropic 常被混进来,位置要摆对:Code Review for Claude Code(2026-03-09)明文 "It won't approve PRs — that's still a human call"——这是 **augmented 的极限形态**,不是工厂。〔已核实〕

### 光谱:A augmented → B semi-autonomous → C factory

| 刻度 | 谁握 merge 键 | 谁在这个位置(出处 + 日期) | 进入下一刻度的前置条件 |
|---|---|---|---|
| A · Augmented | 人审每个 diff,人 merge;代码可 100% 由 agent 写 | Anthropic Code Review "won't approve PRs"(2026-03-09);Thoughtworks 把 complacency with AI-generated code 放 Hold 连续三卷,Vol 34 主题 "Putting coding agents on a leash"(2026-04-15);Shapiro:"almost everyone tops out" 在此 | ① agent 能在隔离环境自己跑 lint/test(Stripe:devbox 10 秒起、lint <5 秒、从 300 万测试里选跑);② 任务切到 PR 粒度且带验证命令;③ review 产能——Faros 2026:review 中位等待 +441.5%,A→B 最先崩的就是这个 |
| B · Semi-autonomous | agent 端到端开 PR、跑 CI、修 CI,**停在 Human Review**,人 merge | **Stripe Minions**:每周 >1,300 个 PR "completely minion-produced" 但 "humans review the code"(2026-02-19);**OpenAI Symphony**:"Every open task gets an agent… humans review the results",自报部分团队 landed PR +500%(2026-04-27);Cursor cloud / Codex cloud / Copilot cloud agent(59 分钟上限)/ Jules(先批 plan)全部停在开 PR | ① 确定性门禁快到能当循环的背压(Huntley "the wheel has got to turn fast");② 裁判在 agent 够不到的地方(StrongDM holdout scenario 存在代码库外);③ 行为证据替代读代码(Symphony review packet 带视频);④ 修正比等待便宜(OpenAI "corrections are cheap, and waiting is expensive");⑤ 预算 $1,000/人/天(StrongDM;Willison 换算 ≈$20k/月/人) |
| C · Factory | 无人审;merge 由机器门禁或 agent 自决 | **OpenAI harness 团队**:3→7 人、5 个月、~100 万行、1,500 PR、"0 lines of manually-written code"、agent "often squash and merge their own pull requests"(2026-02-11);**StrongDM**(2026-02-06,无结果数据);**Huntley**:"I don't even use ci… The agents autonomously push to master. No branches.",部署 <30 秒(2026-01-13);**Yegge Wheelhouse**:50–60 agent、日均 270 commit、CI/CD 换成 "Continuous Thunderdome"(2026-08);研究极端:Anthropic 16 个 Opus 4.6 两周 10 万行 C 编译器 ~$2 万(2026-02-05)、Cursor ~2,000 agent 一周 >100 万行浏览器(2026-01-14) | 没有下一档。**公开案例全是「新代码库 + ≤7 人 + 自家产品/实验」**:Huntley "no way in heck would I use Ralph in an existing code base";OpenAI 从零起;Shapiro 给 L5 的团队规模 <5;唯一存量库案例是 Yegge 的 Wyvern,但 harness 是 60 万行完全定制,"chemically bonded in" |
三个刻度不是「越右越先进」的进度条:A→B 已被四家厂商产品化(background agent 全部停在「开 PR」);B→C 只有当事人自报,而下面的反证几乎全部打在这一步——去掉人审之后,质量信号从哪来。〔推断〕

### 五个机制(每个 ≥2 个一手出处)与小团队对应的环节

| 机制 | 工厂派怎么做 | 对应环节 |
|---|---|---|
| 意图外置 | StrongDM:spec + scenario "stored outside codebase",门禁从布尔「测试绿」改为概率量 satisfaction;Symphony:Linear 看板即控制平面,仓库内 `WORKFLOW.md` 定义编排;Huntley:`specs/` 每域一文件 + `fix_plan.md` 当耗材。对照:Thoughtworks 把 SDD 只放 Assess,警告 "relearning a bitter lesson" | [01](#sec-req) [02](#sec-split) |
| Harness / 环境工程 | OpenAI:"AGENTS.md as the table of contents"、`docs/` 是 system of record、自定义 linter 校验知识库不过期、doc-gardening agent;Stripe:自研 Blueprint 把 agent loop 与确定性代码(git/lint/test)交错,"investments in human developer productivity… pay dividends in the world of agents";Yegge:"You won't have any luck with someone else's 'reusable' harness framework" | [04](#sec-impl) [横切](#sec-conv) |
| 验证栈 / 背压 | Huntley:类型、编译器、测试、静态分析全部接进循环,"If you aren't capturing your back-pressure then you are failing";2026-07 转向 DST(确定性模拟测试)+ 对抗评审;StrongDM:Digital Twin Universe 行为克隆 + holdout scenario 防 agent 博弈测试;Anthropic C 编译器第一条经验 "Write extremely high-quality tests";Thoughtworks Vol 34:feedforward(skills、SDD)/ feedback(mutation testing)两类控制 | [05](#sec-test) [06](#sec-review) |
| 编排 / 并行 / 合并队列 | Gas Town:Refinery 串行合并、Polecats 蜂群、Witness 盯梢;Cursor:planners / workers / judges 三层 + 乐观并发控制,自认 "still need periodic fresh starts";Anthropic:不用消息总线,agent 往 `current_tasks/` 写文件当锁;Claude Code agent teams(实验性):文件锁任务表 + mailbox,建议 3–5 个 teammate,明文 "Two teammates editing the same file leads to overwrites";反方 Cognition《Don't Build Multi-Agents》:单线程 + 上下文压缩 | [02](#sec-split) [04](#sec-impl) |
| 治理 / 审计 / 成本 | Yegge 规则生命周期:习俗 → 警告 → 成文法 → 机械强制("programs that refuse by policy");Latent Patterns 风险矩阵:DB 迁移类自动停下人审,其余直上生产;StrongDM 把 token 花费当健康指标;官方 ralph-wiggum 插件 README 要求 "Always use --max-iterations as a safety net" | [07](#sec-cicd) [横切](#sec-conv) |

### 反证表:每条写清它否定的是什么(不是全盘否定)

| 研究 | 日期 | 样本 | 结论数字 | 它否定的是什么 |
|---|---|---|---|---|
| [METR RCT](https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/) | 2025-07-10 | 16 名资深开源开发者、246 个 issue | 慢 19%;事前预期 +24%,事后自认 +20% | 自报提速不可信;资深 × 熟悉 × 大库是负收益。不否定 greenfield |
| [METR 跟进](https://metr.org/blog/2026-02-24-uplift-update/) | 2026-02-24 | 57 人、143 库、800+ 任务 | 旧参与者 −18%(CI −38…+9),新参与者 −4%;30–50% 的人不提交「不想没 AI 做」的任务 | 作者自判 "unreliable signal" 并放弃该设计——两篇要一起引,否定「RCT 已证 AI 无用」的引法 |
| [Faros Productivity Paradox](https://www.faros.ai/blog/ai-software-engineering) | 2025-07-23 | 10,000+ 开发者、1,255 团队遥测 | 任务 +21%、PR +98%、PR 体积 +154%、review 时间 +91%、bug/人 +9%;公司层相关性 "evaporates" | 个人吞吐 ≠ 组织产出;review 是瓶颈 |
| [Faros Acceleration Whiplash](https://www.faros.ai/blog/ai-acceleration-whiplash-takeaways) | 2026(页面 04-12) | 22,000 开发者、4,000+ 团队、两年遥测;**组织内 AI 采用最低期 → 最高期** | 事故/PR +242.7%、bug/人 +54%、churn +861%、零 review 合并的 PR 数**上升** 31.3%、review 等待 +441.5%;同时 epic/人 +66% | 加速要付质量代价,高绩效组织不免疫。**是相关性、样本里没有工厂**;不否定有 holdout/DST 的工厂 |
| [HumanLayer — Why Software Factories Fail](https://github.com/humanlayer/advanced-context-engineering-for-coding-agents/blob/main/wsff.md) | 2026-07-23(HN 394 分) | 分析文,引 Faros | "no amount of harness engineering or loopsmaxxing can solve what is fundamentally a model-training issue";测试是秒级反馈、架构债是周月级;"I haven't been able to dig up any definitive data… from StrongDM" | harness 再好也不能不看代码;不否定 B 档(其提案就是人审 plan + agent 切片)。作者卖协作工具,已自我披露 |
| [DoltHub — A Day in Gas Town](https://www.dolthub.com/blog/2026-01-15-a-day-in-gas-town/) | 2026-01-15 | CEO Tim Sehn 实测,4 个 polecat | 首个 PR "merged autonomously, despite the integration tests failing";$100/60 分钟 ≈ 普通会话 10×;4/4 PR 作废 | Gas Town v0.x 的合并门禁;不否定编排思路 |
| [DORA 2025](https://cloud.google.com/blog/products/ai-machine-learning/announcing-the-2025-dora-report) | 2025-09-23 | ~5,000 问卷 | 吞吐正相关,"negative relationship with software delivery stability";30% 不信 AI 代码;"AI amplifies what's already there" | AI 不自动带来稳定;紧耦合慢流程团队 "little or no benefit" |
| [Stanford 100k 工程师](https://aiconference.com/wp-content/uploads/2025/09/Yegor-Denisov-Blanch-Will-AI-Replace-Software-Engineers_-.pptx.pdf) | 2025-09 | 600+ 公司、100k+ 工程师 git 历史 | 高复杂 × 冷门语言 −5%~5%;低复杂 × 热门语言 +20–25%;案例:PR +13.6% 同时质量 −9%、返工 2.6×、有效产出 +1% | 否定「普遍 10×」;直接给出 fit condition |
| [GitClear Maintainability Gap](https://www.gitclear.com/the_ai_code_quality_maintainability_gap) | 2026-01 | 6.23 亿次代码变更,2023–2026 | 块重复 40.3 → 73.0(+81%);重构占比 13% → 3.8%;复制粘贴 9.4% → 15.7%;error-masking +47% | 短期没事 ≠ 没事;「模型训练目标」论点的数据侧 |
| [arXiv 2605.22534](https://arxiv.org/abs/2605.22534) | 2026-05-21 | 11,048 个 agent PR | 被拒的 PR 里只有 35.7% 是 agent 失误;合并的 PR 里 15.4% 需评审者动手改,5.5% 无任何人工交互 | 拒绝率 ≠ 错误率;开源里已有 5.5% 无人交互合并 |
| [arXiv 2607.04697](https://arxiv.org/abs/2607.04697) | 2026-07-06 | 33,596 PR、2,807 库 | 跨 agent 并发 PR 对的文本冲突率 41.7%,同 agent 19.8% | 直接命中 multiplayer;「agent PR 小而干净好合」的假设 |
| [Thoughtworks Radar Vol 33/34](https://www.thoughtworks.com/about-us/news/2026/combat-ai-cognitive-debt-radar-v34) | 2025-11-05 / 2026-04-15 | 编辑判断 | complacency with AI-generated code 连续三卷 Hold;SDD 仅 Assess;主题 "Putting coding agents on a leash" | 工厂不是行业共识 |

<strong>读法:</strong>没有一条是对「有 holdout / DST / 风险矩阵的工厂」做的实测——工厂派和反工厂派在互相引用不同的样本。反证否定的是「去掉人审但没换上等价的机器裁判」,不是并行与编排本身。〔已核实〕

### Fit conditions:工厂模式在什么条件下成立

| 维度 | 成立条件 | 出处 |
|---|---|---|
| 代码库年龄 | 新代码库,或从第一天就为 agent 设计的仓库 | Huntley "no way in heck… existing code base";OpenAI 从零起;Amp "agent-native code base";Stanford "larger gains on… greenfield projects" |
| 团队规模 | ≤7 人;人只剩「写 spec + 看验证」两种角色 | StrongDM 3 人;OpenAI 3→7 人;Shapiro L5 "<5" |
| 任务复杂度 × 语言 | 低复杂 × 热门语言(+20–25%);高复杂 × 冷门语言可能为负;强类型 + 快编译,动态语言必须接类型检查器 | Stanford 2×2 矩阵;Huntley |
| 验证覆盖 | 存在 agent 够不到的裁判(holdout scenario / 容器外隐藏测试),确定性门禁快到能当背压 | StrongDM;Huntley;Stripe 300 万测试 + lint <5 秒;Anthropic "extremely high-quality tests" |
| 缺陷容忍 / 回滚成本 | 修正比等待便宜、部署秒级、错了能靠反馈回路自愈;高风险(DB 迁移)例外人审 | OpenAI;Huntley 部署 <30 秒;Latent Patterns 风险矩阵 |
| 领域 | 自家产品、内部工具、研究实验;安全/金融/医疗类目前只有 StrongDM 一个自报案例且无结果数据 | StrongDM;HumanLayer;Willison 成本质疑(2026-02-07) |
| 预算 | 每人每天 $1,000 token 量级;Yegge 等值 $122k/月 | StrongDM;Yegge 2026-08-24;DoltHub 实测 10× 会话成本 |
| 组织基础 | 松耦合架构 + 快反馈回路;紧耦合慢流程团队 "see little or no benefit" | DORA 2025;DORA 2026 "verification tax" |

### 小团队按环节:借什么、不借什么

| 环节 | 借 | 不借(为什么) |
|---|---|---|
| [01 Spec](#sec-req) | 把验收写成 agent 看不到的 scenario(StrongDM holdout 思路,哪怕只是 `scenarios/` 不进 agent context);Symphony 的「issue 即工作单位,仓库内 WORKFLOW.md 定义流程」 | spec-as-source(Thoughtworks 只放 Assess);Huntley 的「不做计划,让模型挑最重要的事」——单人 greenfield 的玩法 |
| [02 拆分](#sec-split) | 「一 issue 一 agent 一 workspace」(Symphony);按「很多独立失败测试」切任务(Anthropic C 编译器);agent teams 文档的 3–5 teammate、按文件划所有权 | Gas Town 式 20–30 agent 蜂群:DoltHub 实测 10× 成本、4/4 PR 作废;Yegge 本人说「不到 Stage 7 别碰」 |
| [04 实现](#sec-impl) | harness engineering 三件:AGENTS.md 当目录不当百科、docs/ 当 system of record、重复的评审意见写成 lint(OpenAI);Stripe「先修人的开发环境,agent 自动受益」;官方 ralph-wiggum 插件只用于**边界清晰、done 可预定义**的任务(迁移、升级依赖、清测试),必带 `--max-iterations` | 无 CI 直推 master(前提是裸金属 + 单人 + 自家产品);Yegge 的 60 万行定制 harness |
| [05 测试](#sec-test) | mutation testing 当「测试非空洞性」门禁(Thoughtworks 列为 feedback control);先写极高质量测试再放 agent;裁判放在 agent 编辑集之外 | 用 LLM 判 satisfaction 替代测试(StrongDM):没有 Digital Twin 就没有它的前提 |
| [06 Review](#sec-review) | 机器先审、人只看高危区(本图已有);Symphony 的 review packet(视频 + CI 状态)让人看行为不看行 | "code must not be reviewed by humans":Faros 2026 零 review 合并 +31.3% 与事故/PR +242.7% 同时出现;GitClear 重构塌陷 |
| [07 CI/CD](#sec-cicd) | 「修正便宜就少设阻塞门禁」只对**低风险 + 确定性门禁全绿 + AI 评审无 finding** 的 PR 开自动合并;风险矩阵(DB 迁移类必停) | 取消 CI;agent 自 squash-merge 全部 PR(OpenAI 的前提是 100 万行新仓 + 7 人 + 自研 lint 天网) |
| [08 底座](#sec-base) | background agent 产品(Cursor cloud / Codex cloud / Copilot / Jules)全部停在「开 PR」——这是厂商替你定好的刻度 B,直接用;Cognition 的单线程原则 | 自建通用编排器:Yegge「卖你通用 harness 的人都会破产」,他自己的通用版死在 Opus 4.7 |
| [09 Eval](#sec-eval) | eval 集要含「三周后还能不能改」类回归用例(HumanLayer:测试秒级反馈、架构债周月级);GitClear 七个信号(重复、复制粘贴、error-masking、churn、重构比)当仓库健康仪表 | 用 PR 数 / commit 数当产出(Stanford:PR +13.6% 同时质量 −9%、返工 2.6×) |
| [10 观测](#sec-obs) | 「生产反馈回路回灌」退化为:告警 → 自动开 issue → Symphony 式 agent 领取 → 人审 PR | 自愈直推生产 |
| [横切 · 治理](#sec-conv) | Yegge 的规则生命周期可抄:重复三次的 review 意见升级成 lint;token 预算按人/天设上限 | 「今天没花 $1,000 就是工厂不够好」——3 人安全公司的 KPI,不是 10 人产品团队的 |

> **⚠ multiplayer(多人 × 多 agent 同一代码库):无公开一手实例**

> 截至 2026-09-04 没有任何公司公开过「多个人各带多个 agent 在同一仓库协作」的完整机制(冲突、所有权、review 分配、队列)。公开的只有三类局部:① agent × agent 协调(Anthropic 锁文件、Cursor OCC、Claude Code agent teams,都是一个人在上面);② 人加入 agent 的线程([Amp multiplayer](https://ampcode.com/news/multiplayer),2026-07-22);③ 按人隔离靠 PR 汇合(Stripe 每人半打 devbox;Symphony 文档无多人机制;Yegge "Only Fable is allowed to talk to humans")。Kent Beck(2026-04-23):"five agents can work on this codebase simultaneously. Five people can't. That's backwards." 唯一定量是跨 agent 并发 PR 冲突率 41.7%;[Tornhill](https://adamtornhill.substack.com/p/why-merge-conflicts-became-the-new)(2026-06-02)判断这是架构问题不是流程问题——沿 domain boundary 重构,stacked PR / 多队列只治标。〔已核实〕

> <strong>中国的对应提法:</strong>腾讯云「云端软件工厂」(2026-04-23,愿景,无机制)、阿里 QoderWork「5 人 7 天上线、鼓励消耗 Token」——与 StrongDM 的 token-as-KPI 同一思路;**没有找到 StrongDM / OpenAI 那种「不审代码 + 验证栈」的一手实践披露**,详见 [大厂怎么做](#sec-industry)。

**可点开的实物 · 已核实 2026-09-04**

| 项目 · 文件 | 看什么 |
|---|---|
| [openai/symphony](https://github.com/openai/symphony) | B 档编排的开源规格:一 issue 一 agent 一 workspace、仓库内 `WORKFLOW.md` 定义流程、崩了自动重启、成功态可停在 Human Review;**没有多人协调机制** |
| [anthropics/claude-code · plugins/ralph-wiggum](https://github.com/anthropics/claude-code/tree/main/plugins/ralph-wiggum) | 官方 Ralph 循环:Stop hook 拦截退出把同一 prompt 喂回去;`--max-iterations` 默认无上限、README 要求必带;`--completion-promise` 是精确字符串匹配,不能表达多种终态;署名 "Original technique: ghuntley.com/ralph" |
| [Claude Code — agent teams 文档](https://code.claude.com/docs/en/agent-teams)(实验性) | 共享任务列表用文件锁防抢、mailbox 传消息、依赖自动解锁;建议 3–5 个 teammate;明文 "Two teammates editing the same file leads to overwrites"——多 agent 的真实约束写在官方文档里 |
| [Cursor — Scaling agents](https://cursor.com/blog/scaling-agents)(2026-01-14) | planners / workers / judges 三层;锁机制演化为乐观并发控制;自认 "still need periodic fresh starts to combat drift and tunnel vision";Willison 实测产物「能用但有明显渲染缺陷」 |
| [Anthropic — 16 个 agent 两周造 C 编译器](https://www.anthropic.com/engineering/building-c-compiler)(2026-02-05) | 人只搭测试 harness;agent 往 `current_tasks/` 写文件当锁;按「很多独立失败测试」切任务;四条经验第一条 "Write extremely high-quality tests" |

**Sources(全部原文打开核实,2026-09-04;完整 55 条见 notes/12)**

- 2026-02-06 · StrongDM — Software Factories And The Agentic Moment · [factory.strongdm.ai](https://factory.strongdm.ai/)

- 2026-02-11 · OpenAI — Harness engineering: leveraging Codex in an agent-first world · [openai.com](https://openai.com/index/harness-engineering/)

- 2026-04-27 · OpenAI — Symphony(开源编排规格)· [openai.com](https://openai.com/index/open-source-codex-orchestration-symphony/)

- 2026-02-09 / 02-19 · Stripe — Minions Part 1 & 2 · [part 1](https://stripe.dev/blog/minions-stripes-one-shot-end-to-end-coding-agents) · [part 2](https://stripe.dev/blog/minions-stripes-one-shot-end-to-end-coding-agents-part-2)

- 2025-07-14 / 2026-01-13 · Huntley — Ralph · [ghuntley.com/ralph](https://ghuntley.com/ralph/) · Dev Interrupted 播客(无 CI 直推 master 原话)· [linearb.io](https://linearb.io/dev-interrupted/podcast/inventing-the-ralph-wiggum-loop)

- 2026-08-02 / 08-24 · Yegge — The Shape of Things to Come · Fences, not Sandboxes · [yegge.ai](https://yegge.ai/essays/the-shape-of-things-to-come/) · [yegge.ai](https://yegge.ai/essays/fences-not-sandboxes/);Gas Town 原文 [medium](https://steve-yegge.medium.com/welcome-to-gas-town-4f25ee16dd04)(2026-01-01)

- 2026-07-23 · HumanLayer — Why Software Factories Fail · [github.com/humanlayer](https://github.com/humanlayer/advanced-context-engineering-for-coding-agents/blob/main/wsff.md)

- 2025-06-12 · Cognition — Don't Build Multi-Agents · [cognition.com](https://cognition.com/blog/dont-build-multi-agents)

- 2026-01-23 · Dan Shapiro — The Five Levels: From Spicy Autocomplete to the Software Factory · [danshapiro.com](https://www.danshapiro.com/blog/2026/01/the-five-levels-from-spicy-autocomplete-to-the-software-factory/)

- 2026-04-23 · Kent Beck — Genie Lessons: Nobody Wants Agents · [newsletter.kentbeck.com](https://newsletter.kentbeck.com/p/genie-lessons-nobody-wants-agents)

- 2026-04-15 · Thoughtworks — Radar Vol 34 · [thoughtworks.com](https://www.thoughtworks.com/about-us/news/2026/combat-ai-cognitive-debt-radar-v34);complacency 条目 · [radar](https://www.thoughtworks.com/radar/techniques/complacency-with-ai-generated-code)

- 未能一手核实 · Faros 2026 新闻稿(businesswire 403);Google「75% 新代码 AI 生成」仅媒体转述;Uplevel 原报告页 405

<a id="sec-read"></a>

## 附录 — 真实文件精读书单:23 份值得整份读完的原文
从 4 份案例笔记各自的 top-5 里合并去重、按主题排序,2026-09-04 从新增的 4 份笔记再补 9 份。每份都经过原文抓取核实,链接直达文件。

| # | 文件 | 为什么值得整份读 |
|---|---|---|
| 规范 1 | [PostHog AGENTS.md](https://github.com/PostHog/posthog/blob/master/AGENTS.md) | 回答「规则放哪个载体」的元问题:自动化阶梯、mandatory skills、hooks 政策 |
| 规范 2 | [openai/codex AGENTS.md](https://github.com/openai/codex/blob/main/AGENTS.md) | 单文件重型路线天花板:评审规则、diff 尺寸预算、context 注入预算内嵌 |
| 规范 3 | [langfuse .agents/AGENTS.md](https://github.com/langfuse/langfuse/blob/main/.agents/AGENTS.md) | agent「工作方式」规范:先写失败测试、subagent 隔离噪音、evidence not claims |
| 规范 4 | [kibana hooks 三件套](https://github.com/elastic/kibana/blob/main/.agents/hooks/strip-review-event.mjs) | 生产级 hook 设计哲学全在注释里:deny-only、fails-open、NON-GOALS |
| 计划 5 | [humanlayer create_plan.md](https://github.com/humanlayer/humanlayer/blob/main/.claude/commands/create_plan.md) | 计划工作流最完整单文件:模板、Automated/Manual 成功标准、No Open Questions |
| 计划 6 | [KentBeck CONTRACT.md + INVARIANTS.md](https://github.com/KentBeck/AdaptiveRadixTree2/blob/main/CONTRACT.md) | "spec 描述现状 + invariant 配对测试"给 AI 重构上保险的最干净实例 |
| skill 7 | [superpowers writing-skills](https://github.com/obra/superpowers/blob/main/skills/writing-skills/SKILL.md) | 写 skill 前的元文档:skill 写作即 TDD、SDO 触发词工程 |
| review 8 | [官方 code-review plugin command](https://github.com/anthropics/claude-code/blob/main/plugins/code-review/commands/code-review.md) | 官方 multi-agent review prompt:模型分级、独立验证降误报,109 行短而密 |
| CI 9 | [uv diagnose-workflow-failure.yml](https://github.com/astral-sh/uv/blob/main/.github/workflows/diagnose-workflow-failure.yml)(配 agents/codex/config.toml) | agent-in-CI 工程化浓缩:决策/执行分离、结构化输出、flaky 重试、最小权限沙箱 |
| CI 10 | [taiko-mono repo--claude.yml](https://github.com/taikoxyz/taiko-mono/blob/main/.github/workflows/repo--claude.yml) | claude-code-action 安全加固与工具白名单标杆 |
| 测试 11 | [ComfyUI patch-playwright-agents.js](https://github.com/Comfy-Org/ComfyUI_frontend/blob/main/scripts/patch-playwright-agents.js) | 同时回答「怎么定制官方 agent」与「怎么防 test-healing 作弊」 |
| eval 12 | [cline evals/README.md + ARCHITECTURE.md](https://github.com/cline/cline/blob/main/evals/README.md) | 分层 eval 体系 + pass@k/pass^k + 基线回归的完整设计文档 |
| 底座 13 | [pi agent-loop.ts](https://github.com/earendil-works/pi/blob/main/packages/agent/src/agent-loop.ts) | agent loop 参考实现:steering、length-stop 防御、turn 生命周期,803 行一口气读完 |
| 治理 14 | [ghostty AI_POLICY.md](https://github.com/ghostty-org/ghostty/blob/main/AI_POLICY.md)(连 CONTRIBUTING 的 vouch 一节) | AI 贡献治理完整制度:披露、human-in-the-loop、准入、公开黑名单 |
| 工厂 15〔2026-09-04〕 | [OpenAI — Harness engineering](https://openai.com/index/harness-engineering/)(2026-02-11;原站对爬虫 403,浏览器可开) | 工厂派最完整的自述:AGENTS.md 当目录、docs/ 为正本、agent 自 squash-merge、"corrections are cheap" |
| 工厂 16〔2026-09-04〕 | [HumanLayer — Why Software Factories Fail](https://github.com/humanlayer/advanced-context-engineering-for-coding-agents/blob/main/wsff.md)(2026-07-23) | 反方最完整的一篇:RLVR 论点、Faros 数据的正确读法、四阶段替代方案;读完再决定停在光谱哪一档 |
| 大厂 17〔2026-09-04〕 | [Stripe — Minions Part 2](https://stripe.dev/blog/minions-stripes-one-shot-end-to-end-coding-agents-part-2)(2026-02-19) | 最像可复制的 B 档:确定性节点与 agent 节点混排成状态机、两轮 CI 即交人 |
| 大厂 18〔2026-09-04〕 | [Spotify — Background Coding Agents Part 3](https://engineering.atspotify.com/2025/12/feedback-loops-background-coding-agents-part-3)(2025-12-09) | verifier 自动激活、stop hook 失败不开 PR、judge 查 scope creep——Claude Code hooks 原生可复刻 |
| 中国 19〔2026-09-04〕 | [QwenLM/qwen-code AGENTS.md](https://github.com/QwenLM/qwen-code/blob/main/AGENTS.md) + [qwen-autofix.md](https://github.com/QwenLM/qwen-code/blob/main/.github/workflows/qwen-autofix.md) | 国内最完整的一套规范 + 一份把每个阈值追溯到事故的 autofix 设计记录(读 .md 不读 .yml) |
| 中国 20〔2026-09-04〕 | [美团 — 用 Agent 评测思路管理 AI Coding](https://tech.meituan.com/2026/05/07/Agent-AI-Coding.html)(2026-05-07) | 国内唯一把「AI 不收敛复杂度、CR 成瓶颈」写成教训的大厂长文 |
| 框架 21〔2026-09-04〕 | [gemini-cli-extensions/conductor workflow.md](https://github.com/gemini-cli-extensions/conductor/blob/main/skills/conductor-setup/assets/workflow.md) | 小团队最适合直接抄的整套流程:spec.md + plan.md 入库、每题一问、最多修 2 次即停 |
| 工件 22〔2026-09-04〕 | [n8n .agents/skills/](https://github.com/n8n-io/n8n/blob/master/.agents/skills/db-migrations/SKILL.md)(db-migrations / design-system / create-instance-ai-eval) | 单个真实产品里最完整的 23 个 skill,2026-06 一次落地;后端专项与产品 AI eval 的实物 |
| 治理 23〔2026-09-04〕 | [Linux kernel coding-assistants.rst](https://github.com/torvalds/linux/blob/master/Documentation/process/coding-assistants.rst)(2026) | 2026 年「允许 + 披露 + 人担责」政策的范本:agent 不许签 DCO、Assisted-by trailer、9 步含「说清没做到什么」 |

---

**方法说明** — 本图由 14 份证据笔记综合:1 份本地资产盘点 + 5 份定向网络调研(2025 H2 后一手来源)+ 4 份真实开源案例挖掘(每个案例经 gh api / raw 原文抓取核实,记录 stars 与最近 push 日期),2026-09-04 增补 4 份:10 海外大厂工程博客(31 家、~60 条、170 条 URL)/ 11 中国厂商文章与中国团队仓库(20 + 20)/ 12 软件工厂定义、光谱与反证(55 条 URL)/ 13 开源整套工作流框架与文件级工件(115 条 GitHub 链接)。原始笔记在 `report/agent-dev-workflow/notes/00~13`,含完整 URL、证据分级与淘汰记录。已知空白:人审抽查比例仍无公开数据;后端专项证据仍薄(本轮补了 n8n db-migrations 与 twenty migrations rule 两个工件);multiplayer 无公开一手实例(见软件工厂一节);Netflix / Booking / 华为 / 携程等无可用的流程文章。修正记录:2026-09-04 修正 07 节对 Faros 2026 数字的口径(标在原处)。所有工具形态与仓库路径截至 2026-09-04(该领域仓库会搬迁、目录会重构——引用前请点开链接核对现行状态)。
