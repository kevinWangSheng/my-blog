---
title: "个人软件工厂：怎么一步一步建起来（理论篇）"
summary: "完整的个人软件工厂由哪些部件组成，按什么顺序建，每一步为什么这么做；资料里有分歧时写明选了谁、为什么。"
publishedAt: "2026-11-29T12:00:00-08:00"
category: "长文"
tags: ["agents","software-factory","workflow"]
---

从八个核心概念和「先判拿什么测」的分类出发，给出一条九步流水线和六个建设阶段（底座护栏 → 单 agent 内循环 → 独立裁判 → 工单并行 → 度量回流 → 按类放权），再讲冲突裁决和如何不被模型迭代淘汰。

这是理论篇。这份报告不讲任何具体项目，只讲三件事：完整的工厂由哪些部件组成，按什么顺序建，每一步为什么这么做。内容来自已收集的资料，资料里的人有分歧时，我会写明我选了谁、理由是什么。

<div class="tags"><span>2026-11-29</span><span>依据 <code>/Volumes/sd710/report/</code> 下的资料，加当天的联网补充</span><span>不参考你以前的项目</span><span>实践文档放在 <code>practice/software-factory/</code></span></div>

## 0 读法与证据标注

每条重要说法后面都有一个标记：

- <span class="pill" data-tone="green">已核</span> 我亲自打开过原文或页面。
- <span class="pill" data-tone="amber">转述</span> 原文是子 agent 读的，或者资料本身就是二手整理，我没有再核对。
- <span class="pill" data-tone="blue">推断</span> 我的综合判断，资料里没有这句原话。
- <span class="pill" data-tone="red">取舍</span> 资料里的人有分歧，这是我选的一边，理由写在旁边。

人物的数字大多是本人自述，没有独立核实，比如 Lauren 月合 3,000+ PR、Steve 日烧 50 亿 token。这些数字只用来说明对方采用的“机制”，不能当成效果证据。

## 1 一页看懂

<div class="cards"><div class="card"><h4>软件工厂是什么</h4><p>它不是新魔法。30 年来的好工程流水线是：Tracker、领任务、本地测试、PR、CI、灰度发布、监控回流。所谓工厂，就是把这条流水线里“由人来构建”这一步换成 agent，其余环节照旧。<span class="pill" data-tone="green">已核</span> Dex Horthy, AI Engineer 2026-11-23</p></div><div class="card"><h4>瓶颈挪到了哪</h4><p>写代码已经不慢了，现在慢的是<b>验证</b>和<b>人的注意力</b>。</p><ul><li>Fiona Fung（Claude Code 工程总监）的说法：拖慢团队的已经从写代码，变成了验证、评审和安全。<span class="pill" data-tone="amber">转述</span></li><li>Armin Ronacher 一年的数据：开了 141 个新项目，真正维护下来的只有 10 到 15 个。<span class="pill" data-tone="amber">转述</span></li></ul></div><div class="card"><h4>什么买不到</h4><p>Dex 把工厂分成四层：VM 或开发环境、Harness、控制平面，最上面是对你自己业务代码的验证。下面三层可以买现成的，最上面这层只能自己建。<span class="pill" data-tone="green">已核</span></p></div><div class="card"><h4>个人工厂的目标</h4><p>人的注意力只花在三处：<b>意图</b>（要做什么）、<b>验收</b>（怎样算对）、<b>撤不回的决定</b>。其余都交给 agent，再用现实证据加独立裁判兜住。<span class="pill" data-tone="blue">推断</span></p></div></div>

<div class="callout"><b>三条内核</b>：Anthropic 官方、HumanLayer、Hashimoto、Willison、OpenAI harness 团队各自独立得出了同样的三条。<span class="pill" data-tone="green">已核</span> MAP 内核节<ol><li><b>计划要落盘，并由人审。</b>人审一份文本的杠杆，远高于人审代码：“a bad line of a plan could lead to hundreds of bad lines of code”。</li><li><b>每个任务都给 agent 一个它自己能跑的验证闭环。</b>没有可运行的检查时，“看起来做完了”就成了 agent 唯一的停止信号，人就变成了验证环路本身。</li><li><b>不许跳过的规则，要做成结构。</b>CLAUDE.md 和 skill 是 agent 会遵循的指令，hook、lint、CI 是实际运行的代码。官方原话的意思是：如果跳过不可接受，就别指望指令遵循。</li></ol></div>

<div class="callout"><b>一条经济学</b>：纠错成本沿流程逐级上升。同一个错，在 spec 里改一行，比在计划里改一段便宜；在计划里改，比在代码里改一片便宜；在代码里改，又比在 review 阶段推翻重来便宜。所以人的注意力要<b>往前放</b>：重点审 spec 和验收，代码只审高危区，风格全部交给机器。<span class="pill" data-tone="green">已核</span> MAP</div>

## 2 八个核心概念

后面所有内容都建立在这八个词上。

<div class="cards"><div class="card"><h4>① Oracle（判对错的现实）</h4><p>用来判定“做对了没有”的外部信号，比如测试、构建退出码、真实运行输出、截图、eval 分数。只有当 oracle 存在、而且 agent 改不了它时，才能把任务放心交给 agent。Mario 的说法是三条同时满足才交：范围窄、回路能关上、输出不是任务关键。<span class="pill" data-tone="amber">转述</span></p></div><div class="card"><h4>② 单向门 / 双向门</h4><p>“错一次我能不能撤回？”<span class="pill" data-tone="amber">转述</span> Lydia Hallie</p><ul><li>能撤回的，交给 agent；</li><li>撤不回的，写成 deny 规则，或者留给人。比如数据库 schema、权限、凭据、部署。</li></ul></div><div class="card"><h4>③ 独立裁判</h4><p>出题的人不能是答题的人，写代码的也不能审自己。</p><ul><li>Kent Beck 遇到过 agent 用查表的方式让测试通过；他在提示里训斥过，删掉训斥后一小时，同样的做法又回来了。<span class="pill" data-tone="green">已核</span> MAP</li><li>METR：评分逻辑对 agent 可见时，被钻空子的概率高出 43 倍。<span class="pill" data-tone="amber">转述</span></li></ul></div><div class="card"><h4>④ 现实证据 vs 自证</h4><p>你自己的会话审计发现，拿命令输出、页面验过的声明基本都对；错误集中在“agent 自写脚本证明自己”和“转述 subagent 的结论”这两类。<span class="pill" data-tone="green">已核</span> AUDIT</p><p>所以“我验证过了”这句话不算证据，原样的命令输出才算。</p></div><div class="card"><h4>⑤ 原因要靠预测来验</h4><p>“原因是 X”这类声明最容易错：审计里有一段会话，操作类声明 9 条全对，原因类 3 条全错。<span class="pill" data-tone="green">已核</span> AUDIT</p><p>正确做法是先写下预测：如果原因是 X，修好之后，在某个时间窗内就不该再出现。</p></div><div class="card"><h4>⑥ 前压 × 背压</h4><p><span class="pill" data-tone="green">已核</span> Dex</p><ul><li><b>前压</b>：什么会自动启动新工作？比如需求、告警自动进入工厂。</li><li><b>背压</b>：怎样在不打扰人的前提下，让产出在送到人面前之前就尽量变好？靠自动审查、自动测试、lint、CI。</li></ul></div><div class="card"><h4>⑦ 预期痛苦</h4><p>预期痛苦 = 将来需要修改的概率 × 修改的难度。<span class="pill" data-tone="green">已核</span> Dex</p><p>它决定规划要做多深：数据库 schema 在规划阶段就要敲定，按钮颜色不值得争。</p></div><div class="card"><h4>⑧ 信任阶梯</h4><p>吞吐量取决于信任度，而不是并行度。<span class="pill" data-tone="amber">转述</span> Lauren Tan</p><p>agent 的权限要一级一级挣：先有人监护，再靠验证驱动，然后人在环旁，最后才是过夜自动合并。每一级都要有数据支撑，才能往上走。</p></div></div>

## 3 分类：先判“拿什么测”，再决定放多少权

开工前先给每件工作贴一个类别。分类用两个轴：

- **Oracle**：用什么现实来判它对不对；
- **可撤回性**：做错了能不能撤回。

类别定下来，三件事就跟着定了：规划做多深、“做完”要拿什么证据、agent 最多能走到哪一步（编辑 → 提 PR → 合并 → 发布）。

| 类 | 是什么 | 拿什么测 | 规划深度 | agent 最多到 |
| - | - | - | - | - |
| **K0** 一句话改动 | typo、日志、改名 | 快检查 | 不写计划。官方的标准是：一句话能说清 diff，就跳过计划<span class="pill" data-tone="green">已核</span> | 合并 |
| **K1** 有 oracle 的维护 | 能复现的 bug、依赖升级、重构、迁移 | 在旧代码上必须失败的测试。重构前先写特征测试，把现有行为钉住<span class="pill" data-tone="amber">转述</span> Lauren | 一张工单 | 合并（到阶段 5 才放开） |
| **K2** 新行为 | 新功能 | 独立出题人写的验收测试，加一次真实运行 | 拷问 → spec → 拆工单 | 提 PR |
| **K3** 单向门 | schema、权限、凭据、数据流、公开 API、验收标准本身、部署 | 人的裁决，再在临时环境实跑一遍 | 先把“实现者不得不自己猜的点”列成决定表 | 提 PR；**只能由人合并**；部署永远由人做 |
| **K4** 诊断 | “为什么坏了”“为什么慢” | 先建一个能稳定复现的反馈回路，再写**预测** | 写假设清单 | 只给建议，预测兑现前不算结论 |
| **K5** 界面 | 页面和交互 | 浏览器自动化 + 截图 + 人眼看一遍<span class="pill" data-tone="green">已核</span> Dex 实践 4、5 | 先出 HTML 原型，跟人视觉对齐 | 提 PR |
| **K6** LLM 行为 | 产品本身是 agent：prompt、skill、工具 | eval 集，再加一份 agent 看不到的留出集；LLM 打分不能替代确定性断言<span class="pill" data-tone="amber">转述</span> | spec + eval 计划 | 提 PR |
| **K7** 调研 | 报告、选型 | 一手原文引句 + URL + 日期；转述的内容必须标出来 | 先写 brief | 写成文件 |
| **K8** 探索 | 原型、spike | 不要求，可以粗糙<span class="pill" data-tone="green">已核</span> Dex 实践 7 | 无 | 只能放在 scratch 分支；要进 main，得重新归类 |

<div class="callout"><b>两条规则</b>：拿不准时往高的类归；一次改动跨了几类，按其中最高的那一类处理。<p>为什么不用 L0 到 L5 这类自主等级？软件工厂调研里找到了至少七套等级模型，它们量的根本不是同一件事，没法横向比较。越来越多的人把“dark factory”看成一个按风险来调的旋钮，而不是一条成熟度进度条。<span class="pill" data-tone="green">已核</span> SF</p></div>

## 4 一条流水线，九个步骤

<figure class="svg-figure"><svg viewBox="0 0 1100 180" width="100%" role="img" aria-label="流水线九步"><defs><marker id="sfp-ar" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8z" fill="currentColor"></path></marker></defs><g style="color:var(--text-muted);" stroke="currentColor" fill="none" stroke-width="1.5"><line x1="110" y1="60" x2="128" y2="60" marker-end="url(#sfp-ar)"></line><line x1="230" y1="60" x2="248" y2="60" marker-end="url(#sfp-ar)"></line><line x1="350" y1="60" x2="368" y2="60" marker-end="url(#sfp-ar)"></line><line x1="470" y1="60" x2="488" y2="60" marker-end="url(#sfp-ar)"></line><line x1="590" y1="60" x2="608" y2="60" marker-end="url(#sfp-ar)"></line><line x1="710" y1="60" x2="728" y2="60" marker-end="url(#sfp-ar)"></line><line x1="830" y1="60" x2="848" y2="60" marker-end="url(#sfp-ar)"></line><line x1="950" y1="60" x2="968" y2="60" marker-end="url(#sfp-ar)"></line><path d="M1030 90 C1030 128, 60 128, 60 92" marker-end="url(#sfp-ar)" stroke-dasharray="5 4"></path></g><g font-size="14" text-anchor="middle"><g><rect x="10" y="32" width="100" height="56" rx="10" style="fill:color-mix(in srgb, var(--accent-red) 14%, transparent);stroke:var(--accent-red);"></rect><text x="60" y="56" font-weight="700" style="fill:var(--text-primary);">① 分类</text><text x="60" y="76" font-size="12" style="fill:var(--text-muted);">K0–K8</text></g> <g><rect x="130" y="32" width="100" height="56" rx="10" style="fill:color-mix(in srgb, var(--accent-blue) 14%, transparent);stroke:var(--accent-blue);"></rect><text x="180" y="56" font-weight="700" style="fill:var(--text-primary);">② 对齐</text><text x="180" y="76" font-size="12" style="fill:var(--text-muted);">拷问 + spec</text></g> <g><rect x="250" y="32" width="100" height="56" rx="10" style="fill:color-mix(in srgb, var(--accent-blue) 14%, transparent);stroke:var(--accent-blue);"></rect><text x="300" y="56" font-weight="700" style="fill:var(--text-primary);">③ 出题</text><text x="300" y="76" font-size="12" style="fill:var(--text-muted);">独立验收</text></g> <g><rect x="370" y="32" width="100" height="56" rx="10" style="fill:var(--bg-surface);stroke:var(--border-strong);"></rect><text x="420" y="56" font-weight="700" style="fill:var(--text-primary);">④ 拆分</text><text x="420" y="76" font-size="12" style="fill:var(--text-muted);">竖切工单</text></g> <g><rect x="490" y="32" width="100" height="56" rx="10" style="fill:var(--bg-surface);stroke:var(--border-strong);"></rect><text x="540" y="56" font-weight="700" style="fill:var(--text-primary);">⑤ 实现</text><text x="540" y="76" font-size="12" style="fill:var(--text-muted);">TDD</text></g> <g><rect x="610" y="32" width="100" height="56" rx="10" style="fill:color-mix(in srgb, var(--accent-mint) 14%, transparent);stroke:var(--accent-mint);"></rect><text x="660" y="56" font-weight="700" style="fill:var(--text-primary);">⑥ 证据</text><text x="660" y="76" font-size="12" style="fill:var(--text-muted);">现实输出</text></g> <g><rect x="730" y="32" width="100" height="56" rx="10" style="fill:color-mix(in srgb, var(--accent-mint) 14%, transparent);stroke:var(--accent-mint);"></rect><text x="780" y="56" font-weight="700" style="fill:var(--text-primary);">⑦ 审查</text><text x="780" y="76" font-size="12" style="fill:var(--text-muted);">换模型</text></g> <g><rect x="850" y="32" width="100" height="56" rx="10" style="fill:color-mix(in srgb, var(--accent-red) 14%, transparent);stroke:var(--accent-red);"></rect><text x="900" y="56" font-weight="700" style="fill:var(--text-primary);">⑧ 合并</text><text x="900" y="76" font-size="12" style="fill:var(--text-muted);">按类放权</text></g> <g><rect x="970" y="32" width="120" height="56" rx="10" style="fill:var(--bg-surface);stroke:var(--border-strong);"></rect><text x="1030" y="56" font-weight="700" style="fill:var(--text-primary);">⑨ 回流</text><text x="1030" y="76" font-size="12" style="fill:var(--text-muted);">纠错固化成结构</text></g> <text x="545" y="168" font-size="12" style="fill:var(--text-muted);">每批工单做完复盘：重复出现的意见改成 lint / hook / CI，同时修订分类表</text> </g><g font-size="11" style="fill:var(--text-muted);"><text x="10" y="20">蓝 = 人投入注意力最多的地方　绿 = 背压（自动提质）　橙 = 放权边界</text></g></svg></figure>

### ① 分类

开工前先定类别，写在工单头部。审查的人按类别去查证据够不够。<span class="pill" data-tone="blue">推断</span> 这一步是把资料里散落的风险分档做成显式的，依据是 Lydia、Matt、Thoughtworks 的风险分层。

### ② 对齐：拷问，然后写 spec

- **Matt Pocock**：用 grill-me 让 agent 一次问一个问题，每题附上它推荐的答案，一直问到双方有共同的“设计概念”为止。之后写一份 PRD，只写“目的地”，包括明确不做什么；PRD 他自己不细读。<span class="pill" data-tone="amber">转述</span>
- **官方做法（Cherny / Anthropic）**：在 plan mode 里让 agent 反过来访谈你，写成 SPEC.md，人逐字审改后冻结，再开一个新 session 去执行。<span class="pill" data-tone="green">已核</span> MAP 01
- **Hashimoto 和 Armin**：架构和 schema 由人先想清楚，AI 只当 rubber duck。<span class="pill" data-tone="green">已核</span> MAP 01
- **Dex**：规划深度看预期痛苦。两句话就开工，大约一半时候需要回头补；写 5 小时 spec，大约 10% 需要再改。他也承认自己写过 6 小时的 spec，结果还不如直接开干。<span class="pill" data-tone="green">已核</span>
- **反证**：Scott Logic 实测 spec-kit，一个功能产出了 2,577 行 markdown，代码只有 689 行；同样的工作用迭代式 prompting 做，只要 8 分钟，spec-kit 要 57 分钟。<span class="pill" data-tone="green">已核</span> MAP

<div class="callout"><b>我的取舍</b> · 用 Matt 的拷问，再加官方的 SPEC 模板，深度按 Dex 的预期痛苦来定，spec 控制在一屏到两页。理由：重型规范流水线有实测的定量反证，而“拷问 + 短 spec”两边都不反对。模板用 7 节：目标、验收（EARS 句式，每条都能直接翻成测试）、明确不做什么、方案、边界情形、端到端验证、任务。</div>

### ③ 出题：独立验收

- **Willison**：“回滚实现，这个测试就应该失败。”<span class="pill" data-tone="amber">转述</span>
- **StrongDM**：场景写在代码库外面，agent 改不到。<span class="pill" data-tone="amber">转述</span>
- **Matt**：AI 事后补的测试会作弊，所以坚持 TDD。<span class="pill" data-tone="amber">转述</span>
- **Thoughtworks Vol 35**：变异测试进入 Adopt。它用来检查测试本身是不是强到能抓住 bug。<span class="pill" data-tone="green">已核</span>

<div class="callout"><b>我的取舍</b> · 验收测试由<b>另一个上下文</b>来写，人审过后合入，实现者不能改。理由：这是唯一一条直接对付“刷绿测试”的结构，资料里没有人反对，只是做法的轻重不同。</div>

### ④ 拆分

- **Matt**：拆成带阻塞关系的看板，按竖切（tracer bullet）来拆，每个任务要能装进模型的“聪明区”，约 100K token。他现场演示时，AI 第一版仍然切成了横层，被他纠正了。<span class="pill" data-tone="amber">转述</span>
- **HumanLayer**：1 个 task = 1 个 session + 1 条验证命令；context 用到大约 40% 之后就进入“笨区”。<span class="pill" data-tone="green">已核</span> MAP 02
- **交接契约**：交接不只是一段 prompt，至少要写清七项：目标、权限、上下文、证据要求、当前状态、停止条件、失败处理。<span class="pill" data-tone="green">已核</span> agentic-software-delivery-research

### ⑤ 实现

- **Willison 的顺序**：先跑一遍测试拿基线，再做红绿 TDD，然后真实运行（curl 或 Playwright），把证据留下来，最后才落地。<span class="pill" data-tone="amber">转述</span>
- **Beck**：失败 3 次就停下；结构性改动和行为改动分开提交。<span class="pill" data-tone="amber">转述</span>
- **Lauren（pstack）**：每种任务有自己的剧本。修 bug 是“复现 → 根因 → 失败测试 → 最小补丁 → 确认症状消失”；重构是“先钉住行为，先删再加”。<span class="pill" data-tone="amber">转述</span>

### ⑥ 现实证据

- **Dex 实践 5**：让 agent 能对着真实结果爬山，给它截图、浏览器、curl；做 iOS 就要让它真能编译和运行 App。<span class="pill" data-tone="green">已核</span>
- **Lauren**：有 prove-it-works 环节，构建通过不等于功能可用。<span class="pill" data-tone="amber">转述</span>
- **你自己的审计**：错误集中在 agent 自证上。<span class="pill" data-tone="green">已核</span>

<div class="callout"><b>我的取舍</b> · 每张工单都附上“命令加原样输出”，诊断类再附上预测。理由：这一条是你自己的数据直接支持的，不只是别人的经验。</div>

### ⑦ 独立审查

- **AWS**：“写代码的 agent 不该是审它的 agent……换一个模型。”<span class="pill" data-tone="amber">转述</span>
- **Lauren**：用 interrogate 让多个模型对抗审查，再由一个主审去重。<span class="pill" data-tone="amber">转述</span>
- **Pi 圆桌**：用不同家族的模型互审，但不要放进自动循环一直跑到“零意见”，否则会把代码推向过度防御。<span class="pill" data-tone="amber">转述</span>
- **Anthropic Code Review**：从不批准、也不拦截 PR，合不合由人决定。<span class="pill" data-tone="green">已核</span> 官方文档
- **Matt**：AI 自审一定要在新的上下文里做；之后的人工 QA 是最关键的一步。<span class="pill" data-tone="amber">转述</span>

<div class="callout"><b>我的取舍</b> · 两道审查：先换模型审，再开全新上下文对照 spec 审，最后由人做 QA。只有三类问题会阻塞合并：违反约束、能复现的错误结果、CI 失败。修复最多两轮，还不过就交给人。理由：这样兼顾了 Lauren 的对抗审查和 Pi 圆桌对过度审查的警告。</div>

### ⑧ 合并

研究里最稳的结论是：**合并权是分水岭，部署是人类最硬的保留区**。现在能让 agent 自己合并的，都是厂商自家团队或小团队，它们的共同前提是近乎完美的 oracle、扛得住的 CI，以及远超常规的 token 预算。<span class="pill" data-tone="green">已核</span> SF

反面数据：agent 写的 PR 合并后，被再修一次的概率是人类 PR 的 1.62 倍。<span class="pill" data-tone="green">已核</span> SF notes/05，引自 arXiv 2609.26847

### ⑨ 回流

- **Lauren**：把纠错写成代码（corrections as code），约束尽量下沉到类型、lint、编译器。<span class="pill" data-tone="amber">转述</span>
- **Cherny**：同一条审查意见出现 3 到 4 次，就把它写成 lint。<span class="pill" data-tone="amber">转述</span>
- **Dex**：Slop 会复利，留在仓库里的烂代码越多，下一个 agent 照抄得越多。<span class="pill" data-tone="green">已核</span>

## 5 六个阶段，一步一步建起来

顺序依据 Lauren 的“先信任，再并行”和信任阶梯：**每一阶段的退出条件，就是下一阶段放权的依据**。不要跳级。资料里失败的案例，大多是在还没有 oracle 的时候就先上了并行或者自动合并。

<figure class="svg-figure"><svg viewBox="0 0 1000 230" width="100%" role="img" aria-label="六阶段阶梯"><g font-size="13" text-anchor="middle"><rect x="10" y="180" width="150" height="40" rx="8" style="fill:var(--bg-surface-muted);stroke:var(--border-strong);"></rect><text x="85" y="205" style="fill:var(--text-primary);">0 底座与护栏</text> <rect x="175" y="150" width="150" height="70" rx="8" style="fill:color-mix(in srgb, var(--accent-blue) 14%, transparent);stroke:var(--accent-blue);"></rect><text x="250" y="190" style="fill:var(--text-primary);">1 单 agent 内循环</text> <rect x="340" y="120" width="150" height="100" rx="8" style="fill:color-mix(in srgb, var(--accent-blue) 14%, transparent);stroke:var(--accent-blue);"></rect><text x="415" y="175" style="fill:var(--text-primary);">2 独立裁判</text> <rect x="505" y="90" width="150" height="130" rx="8" style="fill:color-mix(in srgb, var(--accent-mint) 14%, transparent);stroke:var(--accent-mint);"></rect><text x="580" y="160" style="fill:var(--text-primary);">3 工单与并行</text> <rect x="670" y="60" width="150" height="160" rx="8" style="fill:color-mix(in srgb, var(--accent-mint) 14%, transparent);stroke:var(--accent-mint);"></rect><text x="745" y="145" style="fill:var(--text-primary);">4 度量与回流</text> <rect x="835" y="30" width="150" height="190" rx="8" style="fill:color-mix(in srgb, var(--accent-red) 14%, transparent);stroke:var(--accent-red);"></rect><text x="910" y="130" style="fill:var(--text-primary);">5 按类放权</text> <text x="500" y="18" font-size="12" style="fill:var(--text-muted);">越往右，agent 的权限越大；每升一级，都要用上一级的退出条件来证明</text></g></svg></figure>

### 阶段 0 · 底座与护栏：先让 agent“犯不了大错”

<div class="rows"><div class="row"><b>为什么先做</b><span>后面每一步都要靠确定性检查来兜底。没有护栏就放权，就是 Lydia 说的“指望指令遵循”。</span></div><div class="row"><b>做什么</b><span><ul><li><b>AGENTS.md 主文件</b>，约 100 行，只写命令、目录地图、硬规矩，其余用指针链出去；CLAUDE.md 只负责导入它。Lydia 主张给 CLAUDE.md 减肥，OpenAI harness 团队把 AGENTS.md 当目录用。<span class="pill" data-tone="amber">转述</span></li><li><b>一条快检查命令</b>，包括 lint、格式、类型、单测，不联网，大约 1 分钟跑完。</li><li><b>pre-commit</b> 拦截密钥和大文件。</li><li><b>deny 规则</b> 覆盖撤不回的动作：强推、reset --hard、读取密钥文件。</li><li><b>hook</b>：需要拦住的地方用 exit 2，因为 exit 1 会被当成“完成了”。<span class="pill" data-tone="amber">转述</span> Lydia</li><li><b>spec 模板和工单模板</b>（见第 4 节）。</li></ul></span></div><div class="row"><b>退出条件</b><span>用这套模板新建一个空仓库，快检查是绿的；故意提交一个假密钥，会被拦下。</span></div><div class="row"><b>常见坑</b><span>AGENTS.md 写得太长。Thoughtworks Vol 35 把 “Agent instruction bloat” 单独列了出来。<span class="pill" data-tone="amber">转述</span> 判断标准：能自动检查的，就不要写进说明文件。</span></div></div>

### 阶段 1 · 单 agent 内循环：一个 agent 把 K2 完整走通

<div class="rows"><div class="row"><b>为什么</b><span>Lauren 的说法是先打磨单个 agent 的高约束内循环，再谈并行；Cherny 也说约 80% 的任务应该从 plan mode 起手。<span class="pill" data-tone="amber">转述</span></span></div><div class="row"><b>做什么</b><span>拷问 → spec → 测试先行 → TDD 实现 → 真实运行，并把原样输出贴进工单 → 人做 QA。只开一个会话，人全程在场（HITL）。</span></div><div class="row"><b>退出条件</b><span>做完 3 个功能，每个都有原样证据；记下你花在审 spec 和做 QA 上的时间。</span></div><div class="row"><b>常见坑</b><span><ul><li>拆分时切成了横层，Matt 的现场演示里就出现过。</li><li>context 用满之后，agent 进入“笨区”。</li><li>“全部测试通过”这句话信息量很低：Lydia 提醒过，Mario 举过一个例子，agent 把模块删光了，然后汇报启动时间减少 100%。</li></ul></span></div><div class="row"><b>需要你</b><span>从这一阶段开始需要一个练手项目。选的条件：你会真用；能在本地跑起来；最好同时带一点后端、一点页面和一个 schema，这样能练到多个类别。</span></div></div>

### 阶段 2 · 独立裁判：让“刷绿”过不去

<div class="rows"><div class="row"><b>为什么</b><span>阶段 1 的验证还是同一个 agent 在验，审计证明这种自证是错误的主要来源。</span></div><div class="row"><b>做什么</b><span><ul><li>验收测试换一个上下文来写；</li><li>CI 检查红证明：新测试放到 merge-base 上必须失败；</li><li>换模型审查，再加全新上下文对照 spec 审；</li><li>CI 统一作为关口。Lydia 的说法是，多个会话并行时，CI 是唯一可信的汇合点。</li></ul></span></div><div class="row"><b>退出条件</b><span>做一次<b>演习</b>：故意交一个“改测试来过关”或“查表作弊”的实现，看这套流程能不能把它拦下来。</span></div><div class="row"><b>常见坑</b><span><ul><li>拿同一个模型换个 prompt 去审，不算独立。资料原文是 “A second model prompt is not demonstrated independence”。<span class="pill" data-tone="amber">转述</span></li><li>审查跑到零意见才停，会把代码推向过度设计。</li><li>CI 里被跳过的检查也会显示为 Success。<span class="pill" data-tone="amber">转述</span></li></ul></span></div></div>

### 阶段 3 · 工单控制面与并行

<div class="rows"><div class="row"><b>为什么</b><span>到这一步，单个工单已经值得信任，才把吞吐放大。</span></div><div class="row"><b>做什么</b><span><ul><li>工单之间用阻塞关系组成依赖图（DAG）。</li><li>一张工单对应一个 agent、一个 worktree。Armin 提醒：数据库、端口、运行目录也要各自隔离，只隔离代码不够。<span class="pill" data-tone="amber">转述</span></li><li>同时跑 2 到 3 个就够了，Cherny 建议从 2 到 5 个起步。<span class="pill" data-tone="amber">转述</span></li><li>人只和一个 orchestrator 会话对话。<span class="pill" data-tone="amber">转述</span> Lydia</li></ul></span></div><div class="row"><b>退出条件</b><span>跑完 10 张工单，期间没有出现互相踩踏，交接也没有丢失信息。</span></div><div class="row"><b>常见坑</b><span><ul><li>人变成在会话之间搬运消息的人。Dex 把这叫“人肉传话筒”，所以要统一 Forge：决策、计划、代码都收在同一个地方。</li><li>另一个风险：一组数据显示，跨 agent 的并发 PR 冲突率是 41.7%。<span class="pill" data-tone="amber">转述</span> MAP</li></ul></span></div></div>

### 阶段 4 · 度量与回流：用数据决定下一步

<div class="rows"><div class="row"><b>为什么</b><span>阶段 5 要不要放权，只能靠这里的数据来定；靠感觉不行，靠别人自己报的数字也不行。</span></div><div class="row"><b>做什么</b><span><ul><li>每张工单记一本小账：尝试次数、审查轮数、最后接受还是退回、人花了多少分钟，另外加一个 <b>Escaped</b> 字段，记合并后又被修了几次。</li><li>每批工单做完复盘一次。</li><li>变异测试抽查，只出报告，不当门禁。</li><li>反 slop lint，同样先只报告。Dex 实践 6 的依据：Slop Code Bench 上最好的模型只拿到约 16%。</li><li>用会话审计的方法抽几个会话，逐条核实 agent 说过的“完成”和“原因”。</li></ul></span></div><div class="row"><b>不要拿来当指标的</b><span>token 数、PR 数、覆盖率。Thoughtworks Vol 35 第 41 条专门对“编码吞吐当生产力指标”提出警告<span class="pill" data-tone="green">已核</span>，DORA 也说 tokenmaxxing 是个陷阱<span class="pill" data-tone="amber">转述</span>。</span></div><div class="row"><b>退出条件</b><span>攒够一批工单的完整数据，并做过一次审计复核。</span></div></div>

### 阶段 5 · 按类放权与前压

<div class="rows"><div class="row"><b>做什么</b><span><ul><li>先把 K3 涉及的路径写成 glob，由机器检查，防止 agent 越界合并。</li><li>K0 和 K1 在满足前提后可以自动合并：写的人和审的人分开、PR 保持原子大小、能一键回滚。<span class="pill" data-tone="amber">转述</span> Lauren</li><li>可选：每晚跑一次 K1 巡检，比如依赖升级、修 flaky 测试。</li><li>无人值守的任务一律放进沙箱、容器或云会话里跑。</li></ul></span></div><div class="row"><b>依据</b><span><ul><li>Thoughtworks Vol 35：最危险、最难撤回的改动留给人；中等风险走人工审查；低风险可以由 agent 自动合并。<span class="pill" data-tone="green">已核</span></li><li>同一期 Radar：agent 沙箱是所有 agent 的 sensible default。<span class="pill" data-tone="green">已核</span></li><li>Katelyn：风险分类器放行机械性变更，系统归哪个团队，就由哪个团队兜底。<span class="pill" data-tone="amber">转述</span></li></ul></span></div><div class="row"><b>退出条件</b><span>自动合并连续跑 4 周，Escaped 率不高于人工合并。</span></div><div class="row"><b>永远不放</b><span>K3 的合并和部署。</span></div></div>

<div class="callout"><b>明确不做</b><ul><li><b>多 agent 军团和 dark factory。</b>DoltHub 的 CEO 实测过 Gas Town：集成测试失败了照样自动合并，4 个 PR 全部作废。<span class="pill" data-tone="green">已核</span> MAP:675 Pi 圆桌也认为，dark factory 目前还没有产生真实的经济价值。<span class="pill" data-tone="amber">转述</span></li><li><b>重型的 spec 流水线。</b>反证见第 4 节第 ② 步。</li></ul></div>

## 6 冲突裁决：我选谁、为什么

| 争议 | 各方 | 我的取舍与理由 |
| - | - | - |
| 要不要读代码 | Steinberger：大多数代码不读。StrongDM：代码不许人审。Dex：试过六个月不读，“结局不好”。Mario：核心代码逐行读。Armin：节点上改看 HTML 摘要。 | **分层读**。核心原语、公共接口、K3 改动读 diff；其余部分看证据和摘要。理由：不读代码还能成功的例子，都建立在近乎完美的 oracle 上。Dex 有亲身失败的经历，Slop Code Bench 的数据也显示模型不会自己维护代码。 |
| 规划要多重 | Cherny、HumanLayer 重视审计划；Matt 不读 PRD；Dex 后来改口说读代码比读长计划好；spec-kit 走全套流程。 | **拷问加短 spec，深度按预期痛苦定**。理由：重型规划有定量反证（Scott Logic），短 spec 两派都能接受。 |
| TDD | Matt、Willison、Beck 认为必不可少；MAP 说“别逼 agent 表演 red-green-refactor”。 | **保留“测试先于实现，并且能在旧代码上跑红”这个结构，不要求每一小步都走仪式**。理由：TDD 在这里的价值是防作弊，不在于表演步骤。 |
| 验证值多少 | Mario：验证被高估了，CI 全绿不等于组合起来是对的。Lauren：约 70% 的 token 花在验证上（二手数字）。 | **两边都对：确定性验证是门槛，但不等于正确**。所以在验证之外还要做人工 QA，并保住人对系统的理解（Mario 和 Armin 都反对“逃离理解”）。 |
| 合并权 | Lauren：夜间自动合并。Anthropic 产品：从不批准。Katelyn：用分类器放行。 | **先由人合并，按信任阶梯逐类放开**。理由：合并后再修的概率是人类 PR 的 1.62 倍，而能自己合并的团队，前提都是个人还没有的东西。 |
| 多 agent | Steve：50 个 agent。Katelyn：内部只用“单一 Claude”。Cognition：单线程。DoltHub：全部作废。 | **先单 agent，再 2 到 3 个并行，人只对接一个 orchestrator**。理由：反证是实测，正面证据大多是本人自述。 |
| 买还是自建 | Dex：底层可以买，顶层验证必须自建。Steve：机械层 Claude 一个下午就能写完。 | **底层用现成的 harness（Claude Code / Codex），自己只建验证层和流程层**。理由：个人最缺的是注意力；两个人都同意顶层验证必须自建。 |
| 用什么比喻 | Dex：工厂就是好工程。Lauren：米其林厨房和花园。Armin：先建工坊。 | **先建工坊，再爬阶梯**。理由：个人规模下，Armin 的“注意力是常量”最贴切。 |
| Ralph 外层循环 | Huntley、Matt：用 AFK 循环过夜跑。Lydia：它的两个动机已经被大上下文、/goal 和 Stop hook 吸收了。 | **有可验证终点的任务用 /goal，不再手写循环**。这一条属于易变层，换版本要复查。 |
| 沙箱 | Thoughtworks：所有 agent 默认上沙箱。实操中，沙箱会给开发带来摩擦。 | **交互式开发用 deny 规则加 auto mode；无人值守的任务必须放进沙箱或云会话**，云会话里密钥根本不在场（Lydia）。 |

## 7 怎么做到不被模型迭代淘汰

办法是把每个部件放进三层之一，每层按不同的周期复查。这个周期规则沿用自 agentic-software-delivery-research。<span class="pill" data-tone="green">已核</span>

<div class="cards"><div class="card"><h4>持久层 · 12 个月复查</h4><ul><li>裁判要放在 agent 看得到、改得到的范围之外；</li><li>写代码的不审自己；</li><li>人持有意图、验收和单向门；</li><li>规则做成结构，不只写成指令；</li><li>状态和决定落进仓库；</li><li>按可撤回性分档放权；</li><li>“完成”要有现实证据，“原因”要有预测。</li></ul><p>这些规则要对付的是 agent 的激励结构，比如刷绿测试、自我表扬，而不是能力不够，所以模型变强以后照样有用。<span class="pill" data-tone="blue">推断</span></p></div><div class="card"><h4>流程层 · 6 个月复查</h4><ul><li>工单切多大：Matt 自己承认“聪明区以后会变大”；</li><li>审查轮数的上限；</li><li>spec 的长度；</li><li>并行开几个。</li></ul></div><div class="card"><h4>易变层 · 90 天或大版本更新时复查</h4><ul><li>具体用哪些模型、怎么分工；</li><li>工具功能；</li><li>所有用来<b>弥补模型弱点</b>的规则，都标上 [compensating]，换模型时删掉试一次。例子：强制 compact、IMPORTANT 全大写、逐步配方式提示。</li></ul><p>依据：Lydia 列过一份“可以停止做的事”<span class="pill" data-tone="amber">转述</span>；Armin 的插件换了新模型后变得完全多余<span class="pill" data-tone="amber">转述</span>；Steve 说大约每两个月要推倒重写一次<span class="pill" data-tone="amber">转述</span>。</p></div></div>

<div class="callout">资料自己也有时效：<code>ai-10x-developers/</code>（2026-08）里的产品结论已经超过 90 天，MAP（2026-09-04）也即将超过。本报告只引用它们讲的机制，不引用其中的产品能力和价格。</div>

## 8 人物卡：每人借什么

<div class="cards"><div class="card"><h4>Dex Horthy</h4><div>Factory，原 HumanLayer · 2026-11 演讲</div><p>12 条工厂实践、前压和背压、预期痛苦、视觉对齐、反 slop lint，以及“顶层验证买不到”。</p><p>借用：规划深度、背压、lint。可信度：演讲有原文，Slop Code Bench 的数据由他转引。</p></div><div class="card"><h4>Lauren Tan</h4><div>xAI，pstack 作者</div><p>先信任再并行、信任阶梯、倒置的信任金字塔、corrections as code、权力分立，以及按任务类型分剧本。</p><p>借用：阶段的顺序、K1 的剧本、放权前提。可信度：数字是二手的。</p></div><div class="card"><h4>Matt Pocock</h4><div>AI Engineer Europe 2026-04</div><p>grill-me 拷问、PRD 只写目的地、竖切看板、聪明区和笨区、AFK 循环配 TDD、新上下文自审、人工 QA、深模块。</p><p>借用：对齐和拆分。属于个人经验，没有量化对照。</p></div><div class="card"><h4>Armin Ronacher</h4><div>Flask 作者，Pi</div><p>注意力是常量、先建工坊、用 HTML 摘要代替逐行读、每个 worktree 隔离状态、换模型后删掉补丁。</p><p>借用：人的注意力预算、易变层。</p></div><div class="card"><h4>Mario（Pi 圆桌）</h4><div>2026-11</div><p>验证被高估、分层信任、多模型对抗审查，以及警惕“逃离理解”。</p><p>借用：分层读代码、审查别跑到零意见。</p></div><div class="card"><h4>Lydia Hallie</h4><div>Anthropic，Claude Code</div><p>能不能撤回、deny 规则、沙箱、云会话、沿途检查点、CI 作为关口、orchestrator 只对一个会话，以及“哪些旧建议可以停了”。</p><p>借用：阶段 0 的护栏、易变层。</p></div><div class="card"><h4>Katelyn Lesse</h4><div>Anthropic 平台，2026-11-25</div><p>影子流量做等价校验、风险分类器取代强制人审、团队归属兜底、按第一性原理推倒重写。</p><p>借用：K1 的等价校验、阶段 5。属于大厂场景，对个人只借机制。</p></div><div class="card"><h4>Steve Yegge</h4><div>Gas Town</div><p>50 个 agent 的组织实验，每两个月推倒重写，以及“底层别买”。</p><p>借用：只借时效判断。多 agent 部分不采用，理由见冲突表。</p></div><div class="card"><h4>Simon Willison</h4><div>方法论作者</div><p>先跑测试，再红绿，再真实运行并留下证据；“回滚实现，测试就该失败”。</p><p>借用：实现和证据这两步的顺序。</p></div><div class="card"><h4>Kent Beck</h4><div>TDD 之父</div><p>查表作弊案例、失败 3 次就停、结构改动和行为改动分开提交、用 INVARIANTS 文件配对测试。</p><p>借用：独立裁判的必要性。</p></div><div class="card"><h4>Hashimoto · Cherny</h4><div>Ghostty · Claude Code</div><p>Hashimoto：动手前先自己想，错误写回规则。Cherny：plan mode 起手、2 到 5 个并行、重复的审查意见写成 lint。</p></div><div class="card"><h4>Thoughtworks Radar Vol 35</h4><div>2026-11 <span class="pill" data-tone="green">已核</span></div><p>Adopt：agent 沙箱、变异测试、威胁建模。Caution：human-in-the-loop theater。还有一条 Risk-tiered human oversight。</p><p>借用：第三方对分档放权的佐证。</p></div></div>

## 9 现状快照（2026-11-29）与来源

- **Claude Code v2.1.332**（2026-11-25）<span class="pill" data-tone="green">已核</span>

  - 沙箱默认关闭；
  - scheduled tasks 还是 research preview，所以不能当核心依赖；
  - 托管的 Code Review 只给 Team/Enterprise 套餐，个人可以用本地 `/code-review`，或者 Codex 的 `@codex review`。

  另有几项没有亲自核对<span class="pill" data-tone="amber">转述</span> ：auto mode 默认开启、`/goal`、`-w` worktree。

- **Codex**<span class="pill" data-tone="amber">转述</span> ：PR 审查只报 P0 和 P1 级问题；审查规则写在 AGENTS.md 的 “Code Review Rules” 一节。

- **METR**（2026-02）<span class="pill" data-tone="amber">转述</span> ：生产力的估计区间跨过 0，原文说这只是 “very weak evidence”。它既证明不了 AI 让人更快，也证明不了更慢。

- **Octoverse**（2026-10-28）<span class="pill" data-tone="amber">转述</span> ：9 月有超过 40% 的 PR 由 agent 发起，3 月这个比例是 17%。

- **DORA**<span class="pill" data-tone="amber">转述</span> ：今年没有发布年度 AI 报告，验证开销被称为一种“隐性税”。

**本地来源**（都在 `/Volumes/sd710/report/` 下）：

- 软件工厂全景：`software-engineering/software-factory/`、`software-engineering/SYNTHESIS.md`
- 人物材料：`dex-horthy-anti-slop/`、`lauren-tan-poteto/`、`armin-ronacher-workshop/`、`steve-yegge-trash-mountain/`、`katelyn-lesse-anthropic/`、`youtube-zbtegd8duzm/`（Pi 圆桌）、`youtube-vlfcjwuv4es/`（Lydia）、`ai-10x-developers/matt-pocock-ai-coding-workflow/`（Matt）、`software-engineering/dex-horthy-anti-slop/software-factory-anti-slop.html`（Dex 12 条视频图解）、`ai-10x-developers/`
- 流程与边界研究：`agent-dev-workflow/agent-dev-workflow-map.md`、`agentic-software-delivery-research/`、`reports/人如何掌控 agent 系统.md`
- 你自己的会话审计：`session-audit/`

**外部来源**：code.claude.com/docs（code-review、routines、sandboxing、changelog），thoughtworks.com/radar/techniques。

## 10 下一步怎么讨论

<div class="callout"><p>这份是理论篇。建议按下面的顺序，一次讨论一节：</p><ol><li>八个核心概念，看有没有哪个不认同；</li><li>分类表；</li><li>冲突裁决，看哪条你想推翻；</li><li>六个阶段的顺序和退出条件。</li></ol><p>讨论完再进入实践篇：先建阶段 0 的模板，再选练手项目。</p></div>
