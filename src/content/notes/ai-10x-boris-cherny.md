---
title: "Boris Cherny:他如何使用 AI(调研报告)"
summary: "Claude Code 创造者 Boris Cherny 的用法:每天 20–30 个 PR、零手写代码,Plan mode 打磨计划后一次通过,给 Claude 验证回路,用共享 CLAUDE.md 做复利式沉淀。"
publishedAt: "2026-08-24T12:00:00-08:00"
category: "长文"
tags: ["coding-agents","workflow","research"]
parent: ai-10x-developers
---
> 调研日期:2026-08-24 调研对象:Boris Cherny —— Claude Code 创造者、Anthropic Claude Code 负责人(Head of Claude Code) X: [@bcherny](https://x.com/bcherny)(约 56 万粉丝,2026-08 实测)· GitHub: [bcherny](https://github.com/bcherny) · 博客: [borischerny.com](https://borischerny.com)

---

## 1. TL;DR

1. **每天 20–30 个 PR、零手写代码**:5 个本地终端 tab(各自独立 git checkout)+ 5–10 个云端会话并行跑 Claude,自 Opus 4.5 内测起(约 2025-11)他不再手改一行代码,并卸载了 IDE。(Pragmatic Engineer 播客,2026-03-04)
2. **核心公式是「Plan mode 打磨计划 → auto-accept 一次通过」**:他约 80% 的任务从 Plan mode 开始,“once there is a good plan, it will one-shot the implementation almost every time”。(同上;Lenny’s Podcast 2026-02-19)
3. **他认为单条最重要的技巧是给 Claude 验证回路**(测试、bash 命令、浏览器/模拟器实测),能把结果质量提高 2–3 倍。(X 长帖,2026-01-02)
4. **杠杆来自「复利式沉淀」**:团队共享 CLAUDE.md(仅 2.5k tokens)记录 Claude 犯过的错、`.claude/commands/` 沉淀高频工作流(如 /commit-push-pr)、PR 上 @claude 让教训直接写回配置。(X 长帖 2026-01-02;InfoQ 2026-01-10)
5. **模型策略:永远用最强模型 + thinking/max effort**——小模型看似便宜,但纠错与来回反而更耗 token、更慢。(X 长帖 2026-01-02;Lenny 2026-02-19)
6. **安全策略:几乎不用 `--dangerously-skip-permissions`**,而是用 `/permissions` 精细白名单并 check 进 `.claude/settings.json` 与团队共享;仅在沙箱内跑长任务时才全放开。(X 长帖 2026-01-02)
7. **验证也交给 AI**:Anthropic 每个 PR 先由 `claude -p`(Agent SDK)在 CI 里评审,拦截约 80% 的 bug,人只做第二遍把关;可重复的评审意见让 Claude 写成 lint 规则固化。(Pragmatic 2026-03-04)
8. **工作方式的自我重构**:“It’s not so much about deep work, it’s about how good I am at context switching”——从深度单线程编码转为管理多个并行 agent。(Pragmatic 2026-03-04)
9. **他的立场激进且有争议**:2026-02 公开说 “coding is virtually solved”、软件工程师头衔将被 “builder” 取代;同时坦承并行会话有 10–20% 被放弃。(Lenny 2026-02-19;X 追答 2026-01)
10. **履历锚点**:Meta Principal Engineer(负责 FB/IG/WhatsApp/Messenger 代码质量)→ 2024 年加入 Anthropic 意外造出 Claude Code → 2025-07 跳槽 Cursor 两周后回归。(The Information 2025-07;Pragmatic 2026-03)

---

## 2. 人物背景

- **早期**:旧金山湾区工程师,活跃开源作者。代表作:`json-schema-to-typescript`(3.3k+ stars)、`undux`(1.5k stars)、O’Reilly《Programming TypeScript》(2019)。GitHub 账号 2012 年注册,271 个公开仓库。(GitHub API 实测,2026-08-24)
- **Meta 时期**:Principal Engineer,负责全公司代码质量(Facebook、Instagram、WhatsApp、Messenger),自述曾是 Instagram「按代码量前二三名」的工程师,同时是公司最高产的 code reviewer 之一;还参与建设了 Threads。任职时长口径不一:Pragmatic 通讯文字稿写 “five years”,播客口播为 “seven years”(可能含两段任职,**未确认**)。(Pragmatic 2026-03-04;Lenny 2026-02-19)
- **加入 Anthropic**(2024 年,约 8–9 月前后):入职 Labs 团队。第一个 PR 因为「手写代码」被 ramp-up buddy Adam Wolff 拒掉,被要求改用内部前身工具 “Clyde”(Python 写的、启动要 40 秒、非 agentic 的研究代码)——Clyde 一次生成了可用 PR,他称之为自己的 “feel the AI moment”。(Pragmatic 播客字幕,2026-03-04)
- **Claude Code 起源**:“There was no master plan”——他用公开 API 做各种奇怪实验(读取正在播放的音乐、解释视频截图),某天给了它终端和写代码能力,「suddenly it just felt very useful」。前 3 个月只有他一个人;内部 DAU 曲线「垂直增长了好几天」后决定对外发布。2025-02-24 公开 research preview。(Latent Space 2025-05-07;Pragmatic 2026-03-04)
- **Cursor 插曲**:2025-07-01 The Information 报道他跳槽 Anysphere(Cursor)任 Chief Architect & Head of Engineering(同去的还有产品负责人 Cat Wu);2025-07-16 报道两人两周后即回归 Anthropic。他本人解释是「想念 Anthropic 的使命(safety)」。(The Information 2025-07-16;Lenny 2026-02-19)
- **现状**(2026-08):Anthropic Head of Claude Code;X 上 56 万粉丝,仍高频发布产品与工作流内容。Claude Code 已占公开 GitHub commits 约 4%(SemiAnalysis 数据,Lenny 引述),Anthropic 内部约 80% 代码由 Claude Code 写出。

---

## 3. 信息源盘点

| 类型 | 标题 | 链接 | 日期 | 含金量 |
| - | - | - | - | - |
| X 长帖(一手) | “How I use Claude Code”(13 条) | <https://x.com/bcherny/status/2007179832300581177> | 2026-01-02 | ★★★★★ 核心信源,全文已核对(经 threadreaderapp/unrollnow 镜像) |
| X 长帖(一手) | “Tips from the Claude Code team”(10 条) | <https://x.com/bcherny/status/2017742741636321619> | 2026-01-31 | ★★★★★ 团队级技巧,全文已核对 |
| 播客(一手) | Building Claude Code with Boris Cherny(Pragmatic Engineer) | <https://newsletter.pragmaticengineer.com/p/building-claude-code-with-boris-cherny> · <https://youtu.be/julbw1JuAz0> | 2026-03-04 | ★★★★★ 已读全字幕,工作流+评审+swarm 细节最全 |
| 播客(一手) | What happens after coding is solved(Lenny’s Podcast) | <https://www.lennysnewsletter.com/p/head-of-claude-code-what-happens> · <https://youtu.be/We7BZVKbCVw> | 2026-02-19 | ★★★★☆ 已读全字幕,产品观+“coding is solved”+新手三技巧 |
| 播客(一手) | Claude Code: Anthropic’s Agent in Your Terminal(Latent Space,与 Cat Wu) | <https://www.latent.space/p/claude-code> | 2025-05-07 | ★★★★☆ 起源故事与 Unix 哲学,读了全文文字稿 |
| 官方指南(一手) | Claude Code: Best practices for agentic coding | [https://www.anthropic.com/engineering/claude-code-best-practices](https://www.anthropic.com/engineering/claude-code-best-practices)(现迁至 code.claude.com/docs/en/best-practices) | 2025-04 | ★★★★☆ 他署名/宣布的官方方法论(Threads 宣布帖:threads.com/@boris_cherny/post/DImosORT-Us) |
| 二手报道 | Inside the Development Workflow of Claude Code’s Creator(InfoQ) | <https://www.infoq.com/news/2026/01/claude-code-creator-workflow/> | 2026-01-10 | ★★★★☆ 对长帖的整理+收录了 5 条追答推文链接 |
| 新闻 | Anthropic Hires Back Two Coding AI Leaders From Cursor Developer Anysphere(The Information) | <https://www.theinformation.com/briefings/anthropic-hires-back-two-coding-ai-leaders-cursor-developer-anysphere> | 2025-07-16 | ★★★☆☆ 跳槽事实核 |
| 三方时间线 | Boris and Cat Quit, Then Un-Quit(clawd.rip) | <https://clawd.rip/events/boris-and-cat-poached/> | 2025-07 | ★★★☆☆ 时间线梳理(内部采用率数据未独立核实) |
| X 追答推文 | checkout 而非 worktree / CLAUDE.md 内容 / 10–20% 会话放弃率等 | 见 §11 参考链接 8–12 | 2026-01-02/03 | ★★★★☆ 经 InfoQ 收录,原文未逐条重读 |
| 社交转载 | 2025-12 与 Karpathy 的 memory leak 互动 | 引文见 [https://www.instagram.com/p/DSzzYTDFdlP/](https://www.instagram.com/p/DSzzYTDFdlP/)(原推 ID **未确认**) | 2025-12 | ★★★☆☆ 全文与播客复述一致 |
| GitHub/博客 | bcherny 档案、borischerny.com | <https://github.com/bcherny> · <https://borischerny.com> | 实测 2026-08-24 | ★★★☆☆ 背景核实 |

---

## 4. 核心工作流(具体、可复现)

以下全部出自他本人 2026-01-02 X 长帖(标注【T1-n】)、2026-01-31 团队帖(【T2-n】)、Pragmatic 播客(【PE】)、Lenny 播客(【LN】)。

### 4.1 并行会话:1 人跑 10–15 个 Claude

- 本地 5 个终端 tab,**编号 1–5**,每个 tab 一份**独立的 git checkout**(不是 branch,也不是 worktree),靠系统通知提醒哪个 Claude 需要输入。【T1-1】
- 为什么用多份 checkout 而不用 worktree:他自述「讨厌在命令行摆弄 git worktree」;但团队大多数人偏好 worktree(这也是 Desktop 应用内建 worktree 支持的由来)。他后来越来越多用 Desktop 应用,因为它自动管理 worktree。【PE;T2-1;X 追答 2007200880081436864】
- 云端再叠 5–10 个会话(claude.ai/code / Desktop 应用):本地会话用 `&` 甩到云端接力,或 `--teleport` 在本地/云端来回迁移;**每天早上先在手机(Claude iOS app)上开几个会话**,白天再检查,云端环境用 SessionStart hook 配置。他估计自己约 1/3–1/2 的代码是从手机上发起的。【T1-2;PE】
- 诚实的失败率:约 **10–20% 的会话会被放弃**(跑偏、场景不合适)。【X 追答 2007219912411115702,经 InfoQ 收录】

### 4.2 计划先行:Plan mode → 一次通过

- 约 80% 的任务从 **Plan mode**(shift+tab 两次)开始;目标是 PR 时,和 Claude 来回打磨到「我满意这个计划」,然后切 **auto-accept edits**,「usually 1-shot it. A good plan is really important!」【T1-6;LN】
- 他透露 Plan mode 的实现只是往 prompt 注入一句 “Please don’t write any code yet”——本质是强迫「先收敛意图再动手」。【LN】
- 团队变体:一个 Claude 写计划、再开第二个 Claude 以 staff engineer 身份评审计划;一旦执行跑偏,**立即回到 Plan mode 重新规划,不要硬推**。【T2-2】

### 4.3 知识沉淀:CLAUDE.md 作为团队记忆

- Claude Code 仓库全团队共享**一份** CLAUDE.md,check 进 git,每周多次更新;**每次看到 Claude 做错事就写进去**,让它下次不犯。各团队自己维护自己的,「keep theirs up to date 是每个团队的职责」。【T1-4】
- 当前团队 CLAUDE.md 只有 **约 2.5k tokens**;内容包括风格约定、设计准则、PR 模板等。配套原则:无情精简——官方指南明确警告「过长的 CLAUDE.md 会让 Claude 忽略一半规则」。【X 追答 2007212366094811401;best practices 指南】
- Code review 时在同事 PR 上 tag `@.claude`,让「把这条教训加进 CLAUDE.md」成为 PR 的一部分(用 Claude Code GitHub Action,`/install-github-action`)。他称这是他们版本的 Dan Shipper “Compounding Engineering”(复利工程)。【T1-5】
- 团队口头禅:纠正 Claude 之后补一句 **“Update your CLAUDE.md so you don’t make that mistake again”**——「Claude 给自己写规则出奇地好」。【T2-3】

### 4.4 自动化内环:slash commands、subagents、hooks

- **每天做很多次的「内环」工作流全部做成 slash command**,存 `.claude/commands/` 并 check 进 git,人和 Claude 都能调用。例:`/commit-push-pr` 每天用几十次,命令里用 inline bash 预计算 `git status` 等信息,减少与模型的来回。【T1-7】
- 常用 **subagents**:`code-simplifier`(收尾时简化代码)、`verify-app`(端到端测试 Claude Code 的详细指令)等——「subagents 是把我每个 PR 都要做的高频动作自动化」。【T1-8】
- **PostToolUse hook** 在每次 Write/Edit 后跑格式化(`bun run format || true`),处理「最后 10%」避免 CI 格式挂掉。【T1-9;InfoQ 引配置】
- 团队标准:**「一件事一天做超过一次,就做成 skill 或 command」**;还有 `/techdebt`(每次会话结束找重复代码)、一条 slash command 同步 7 天的 Slack/GDrive/Asana/GitHub 成一个 context dump 等。【T2-4】

### 4.5 权限与安全:白名单而非裸奔

- **几乎不用 `--dangerously-skip-permissions`**;用 `/permissions` 预先放行环境内安全的高频命令(如 `bun run build:*`、`bun run test:*`),写进 `.claude/settings.json` 与团队共享。【T1-10】
- 例外:仅在**沙箱/容器内跑超长任务**时用 `--permission-mode=dontAsk` 或 skip-permissions,「让 Claude 不被我阻塞地干活(cook)」;并用三招保证长任务收尾质量:(a) 提示 Claude 完工后用后台 agent 自验,(b) 用 Stop hook 更确定性地触发验证,(c) ralph-wiggum 插件(循环自驱)。【T1-12】
- 团队高级玩法:用 hook 把权限请求路由给 Opus 审查,自动放行安全项、拦截攻击。【T2-8c】

### 4.6 验证回路:他心中的第一原则

- 「**给 Claude 一个验证自己工作的方式**——有了这个反馈回路,最终结果质量能翻 2–3 倍」。落到 claude.ai/code 的每个变更,他都让 Claude 用 Chrome 扩展开浏览器实测 UI、迭代到「代码能跑且 UX 感觉对」。验证方式因领域而异:bash 命令、测试套件、浏览器、手机模拟器——「把这个环节投资到坚如磐石」。【T1-13】
- 组织级验证:Anthropic **每个 PR 都先过 `claude -p`(Agent SDK)的 CI 评审**,约拦 80% 的 bug;Claude 自动修一部分,拿不准的留给人;**始终有工程师做第二遍评审、有人在环审批**。内部 code review skill 已开源(在 Claude Code 仓库),做法是并行多个评审 agent + 并行去重 agent 过滤误报(best-of-N)。【PE】
- 可确定性的教训固化:在 Meta 他就用表格统计自己重复的评审意见,出现 3–4 次就写 lint 规则;现在直接在同事 PR 上 `@claude please write a lint rule for this`。【PE】

### 4.7 超越编码:让 Claude 接管所有工具

- Claude 替他用所有工具:Slack 搜索/发帖(MCP,配置在共享 `.mcp.json`)、BigQuery 分析(bq CLI)、Sentry 拉错误日志。【T1-11】
- 「我 6 个多月没写过一行 SQL」——团队把 BigQuery skill check 进代码库,人人用 Claude 跑分析。【T2-9】
- 修 bug 的团队姿势:把 Slack bug 线程粘给 Claude 说 “fix”;或者只说 “Go fix the failing CI tests”,**不要微管理过程**。【T2-5】
- 编码之外(2026 起):用 Claude Cowork 付停车罚单、做全部团队项目管理(同步表格、Slack、邮件)。【LN】

---

## 5. 思维模型与策略

1. **「比自己做更好的,是让 Claude 做」**(“What’s better than doing something? Having Claude do it.”)——他给团队新成员的成文原则之一;memory leak 事件里他自己也会忘,说明这是需要刻意练习的心智。(Lenny 2026-02-19)
2. **Bitter Lesson 推论:别把模型关进盒子**。「给它工具、让它跑程序、写程序,但不要把它做成大系统里的一个组件」;Claude Code 刻意不做厚重 scaffolding,因为「模型进步时,产品会自动变好」。(Pragmatic 2026-03;Latent Space 2025-05)
3. **Unix 哲学**:「Claude Code 与其说是产品,不如说是 Unix utility」;Anthropic 产品原则是 “do the simple thing first”(memory 就是自动加载的 markdown 文件)。三层架构观:能进模型的进模型 → 其次是 harness(Claude Code)→ 最外层用户自己组合(如 tmux 管并行),外层的事不替用户做。(Latent Space 2025-05,Unix utility 一句为主持人对其观点的概括)
4. **验证回路 > 提示词技巧**:他所有帖子的落点都是「让 Claude 能自证」,把 2–3 倍质量归因于反馈回路而非 prompt 措辞。(X 2026-01-02)
5. **复利工程**:CLAUDE.md、lint 规则、slash commands、skills 都是「把一次性纠错变成永久资产」的机制;新教训必须在产生它的 PR 里就被固化。(X 2026-01-02;Pragmatic)
6. **最强模型经济学**:便宜模型「需要更多引导、工具使用更差」,总 token 与总时间反而更高——「用最强模型通常最后反而更快更便宜」。(X 2026-01-02;Lenny)
7. **代码质量是模型生产力的地基**:在 Meta 的因果分析证明干净代码库对产能有两位数百分比影响;对模型同样成立——「开始一个迁移,就要做完这个迁移」,半迁移状态的代码库同时迷惑人和模型。(Pragmatic 2026-03)
8. **深度工作 → 上下文切换**:他认为这一年奖励的是 generalist(甚至「ADHD 的一年」),核心技能变成快速跨上下文跳转与适应性——「唯一确定的是下个模型出来后一切又会变」。(Pragmatic 2026-03)
9. **不确定性坦然**:模型每两个月刷新能力边界,「旧模型时代形成的假设(legacy memories)是负资产;不带假设的新人反而用得最好」。(2025-12 Karpathy 互动)
10. **组织设计也是 AI 策略**:刻意「人手不足 + token 无限」逼团队 Claudify;先用 Opus 大力出奇迹验证想法,规模化时再降级到 Sonnet/Haiku 优化成本。(Lenny 2026-02-19)
11. **原型取代 PRD**:「先做几十个可跑原型再谈 spec」;plugins 功能甚至是同事 Daisy 周末让早期 swarm(数百个 agent + Asana 板)自主建成的版本直接上线。(Pragmatic 2026-03)
12. **印刷机类比**:抄写员没有消失,而是变成了作家——市场扩张远超预期;软件工程师可能同样从「写代码的人」变成覆盖面大得多的 builder。(Pragmatic;Lenny)

---

## 6. 可操作技巧清单(逐条带出处)

工作流类

1. 5 个编号终端 tab + 独立 checkout 并行跑 Claude,系统通知提醒输入。(X 2026-01-02,#1)
2. 本地会话用 `&` 交接云端、`--teleport` 来回;早晨先从手机开工。(X 2026-01-02,#2)
3. 复杂任务一律 Plan mode 起手(shift+tab×2),计划满意才切 auto-accept。(X 2026-01-02,#6)
4. 执行跑偏时立刻回 Plan mode 重规划,别硬推。(X 2026-01-31,#2)
5. 验证步骤也显式要求进 Plan mode,而不只是构建。(X 2026-01-31,#2)

配置类 6. CLAUDE.md 只记「Claude 真犯过的错」+ 风格/PR 模板,控制在 \~2.5k tokens,定期无情删减。(X 追答 2007212366094811401;best practices) 7. 纠错后补一句 “Update your CLAUDE.md so you don’t make that mistake again”。(X 2026-01-31,#3) 8. 高频动作 → `.claude/commands/` slash command(inline bash 预计算上下文);每天 >1 次的事 → skill。(X 2026-01-02,#7;2026-01-31,#4) 9. PostToolUse hook 挂格式化(`bun run format || true`)。(X 2026-01-02,#9) 10. `/permissions` 白名单 + `.claude/settings.json` 团队共享,代替 skip-permissions。(X 2026-01-02,#10) 11. 长任务:沙箱 + dontAsk/skip-permissions + Stop hook/后台 agent 自验/ralph-wiggum 循环。(X 2026-01-02,#12)

模型与验证类 12. 永远用最强模型 + thinking(当时 Opus 4.5;2026-02 起 Opus 4.6 + max effort 常开)。(X 2026-01-02,#3;Lenny) 13. 为每个领域建一条 Claude 能自己跑的验证回路(测试/浏览器/模拟器),值 2–3 倍质量。(X 2026-01-02,#13) 14. CI 里跑 `claude -p` 做第一轮 code review;重复评审意见让 Claude 写成 lint 规则。(Pragmatic 2026-03) 15. 用 code-simplifier subagent 收尾、verify-app subagent 端到端测试。(X 2026-01-02,#8) 16. “Grill me on these changes and don’t make a PR until I pass your test” / “Prove to me this works”——让 Claude 反过来当你的评审。(X 2026-01-31,#6a) 17. 平庸修复后:“Knowing everything you know now, scrap this and implement the elegant solution”。(X 2026-01-31,#6b) 18. 需要更多算力时在请求后面加 “use subagents”;用 subagent 隔离脏活保持主 agent 上下文干净。(X 2026-01-31,#8)

环境与扩展类 19. `/statusline` 常显上下文用量与当前分支;终端 tab 命名/配色(团队爱用 Ghostty,有人用 tmux)。(X 2026-01-31,#7) 20. 语音输入(macOS 双击 fn):「说话比打字快 3 倍,prompt 也更详细」。(X 2026-01-31,#7) 21. 把 Slack MCP、bq CLI、Sentry 接给 Claude,`.mcp.json` 入库共享;Slack bug 线程直接粘贴 + “fix”。(X 2026-01-02,#11;2026-01-31,#5) 22. 学习用法:Explanatory/Learning output style、让 Claude 画 ASCII 架构图、生成 HTML 讲解幻灯片、自建间隔重复 skill。(X 2026-01-31,#10) 23. 上下文管理:`/clear` 于任务间常用;同一问题纠正两次仍错就 `/clear` 重写更好的初始 prompt。(best practices 指南)

---

## 7. 观点演进时间线

- **2024-08/09**:入职 Anthropic;手写 PR 被拒、被内部工具 “Clyde” 一次生成可用 PR 震撼——「我的 feel-the-AI 时刻」。(Pragmatic)
- **2024 秋—2025 初**:独自 3 个月造出 Claude Code 原型(先给 bash,再给文件编辑);内部 DAU 垂直增长;2025-02-24 公开发布。(Latent Space;Pragmatic)
- **2025-04**:发布官方《Claude Code: Best practices for agentic coding》:explore→plan→code、TDD、明确指令、纠偏。(Anthropic 工程博客)
- **2025-05**:Latent Space 访谈定调设计哲学:Unix utility、do the simple thing first、agentic search(glob+grep)胜过 RAG;当时称 Claude Code 约 80% 的代码由 Claude Code 自己写。(Latent Space)
- **2025-07**:跳槽 Cursor(Chief Architect)→ 两周后回 Anthropic。「自称最快的一次换工作」;归因于使命感。(The Information;Lenny)
- **2025-11(约)**:Opus 4.5 内测,「切换是瞬间的」——从此 100% 代码由 Claude 写,一个月后发现自己再没打开过 IDE,索性卸载。(Pragmatic)
- **2025-12**:「编码假期」:每天 10–20 个 PR、全月仅约 2 个模型引入的 bug(自估手写会有 \~20 个);与 Karpathy 互动讲述 memory leak 被 Claude 一次修好的故事。(Pragmatic;X 互动转载)
- **2026-01-02**:发布 13 条「How I use Claude Code」长帖(本报告 §4 主干),引发大讨论并连发追答。(X)
- **2026-01-31**:发布 10 条团队版 tips(worktrees、re-plan、CLAUDE.md 自更新、语音、subagents 等)。(X)
- **2026-02**:Lenny 访谈:「coding is virtually solved」、人均生产力 +200%、「年底人人都是 PM、SWE 头衔会被 builder 取代」;日常已扩展到 Cowork 处理非编码事务。(Lenny)
- **2026-03**:Pragmatic 访谈:20–30 PR/天;agent teams(swarms)发布——核心价值是「不相关的上下文窗口」;PRD 已死、原型至上。(Pragmatic)
- **2026-08**:仍在推进企业级功能(如 Mythos-class 模型的数据保留策略)、继续布道 auto mode 等新特性。(X 实测)

轨迹概括:**从「个人工作流最优化」(2025)→「团队级复利机制」(2026 初)→「组织与职业结构重构论」(2026 中**);并行度从 1 → 5 → 10–15,验证从人工 review → AI 先审人后审 → swarm 自建功能。

---

## 8. 争议、局限与翻车点

- **Cursor 两周回旋门**:公众普遍怀疑「使命说」背后是加价挽留(“Wouldn’t say Anthropic’s new monetary offer helped in remembering their mission again” 是流传甚广的讽刺评论)。薪酬细节双方均未披露(**未确认**)。(The Information 2025-07-16;Instagram reel DbLJ0e0oCoa 评论区)
- **自报数据不可独立验证**:20–30 PR/天、+200% 人均产能、「一个月只有 2 个 bug」均为自述/内部口径;他也承认 PR 大小差异极大(几行到几千行)。1 月长帖「引发了 X 上的大量讨论」(InfoQ 语),质疑集中于 PR 数量作为生产力指标的意义(具体讨论帖**未逐条核对**)。
- **10–20% 会话废弃率**:他自己承认的并行成本;并行 10+ 会话的监督负担和上下文切换税并不为零。(X 追答)
- **环境可迁移性**:他的杠杆高度依赖 Anthropic 环境——无限 token、内部沙箱、Claude Code 团队自己就是工具作者、TS/Bun 单一技术栈。普通团队照搬「5 checkout + 10 云会话」前,先要有他反复强调的前置资产:验证回路与 CLAUDE.md(此条为**本报告推断**,他本人在两条长帖中也反复声明 “there is no one right way”)。
- **激进预言的风险敞口**:「coding is virtually solved」「SWE 头衔将消失」在 2026-02 说出,附带了限定语 “at least for the kinds of programming that I do”,但传播中常被去掉限定;与其雇主商业利益一致,需打折听取。(Lenny)
- **利益相关**:他所有工作流建议都指向自家产品与最贵模型;「用最强模型更省」的结论与 Anthropic 定价利益一致(逻辑本身在其场景下自洽,但缺第三方复现)。

---

## 9. 金句集(原文 + 译文 + 出处)

1. “Once there is a good plan, it will one-shot the implementation almost every time.” 「只要计划够好,它几乎每次都能一遍写完实现。」—— Pragmatic Engineer,2026-03-04
2. “Give Claude a way to verify its work. If Claude has that feedback loop, it will 2-3x the quality of the final result.” 「给 Claude 一个验证自己工作的方式。有了这个反馈回路,最终质量能提高 2–3 倍。」—— X 长帖 #13,2026-01-02
3. “Anytime we see Claude do something incorrectly we add it to the CLAUDE.md, so Claude knows not to do it next time.” 「每当看到 Claude 做错什么,我们就写进 CLAUDE.md,让它下次不再犯。」—— X 长帖 #4,2026-01-02
4. “It’s not so much about deep work, it’s about how good I am at context switching and jumping across multiple different contexts very quickly.” 「重点不再是深度工作,而是我能多快地做上下文切换、在多个上下文之间跳跃。」—— Pragmatic Engineer,2026-03-04
5. “The switch was instant when we started using Opus 4.5… I just found that I didn’t have to open my IDE anymore. I just uninstalled my IDE.” 「用上 Opus 4.5 的那一刻切换就完成了……我发现自己再也不用打开 IDE,干脆把它卸载了。」—— Pragmatic Engineer,2026-03-04
6. “Coding is virtually solved. At least for the kinds of programming that I do, it’s just a solved problem because Claude can do it.” 「编码基本上已经被解决了。至少对我做的这类编程而言,它已是被解决的问题,因为 Claude 能做。」—— Lenny’s Podcast,2026-02-19
7. “I have never enjoyed coding as much as I do today because I don’t have to deal with all the minutiae.” 「我从没像今天这样享受编码,因为我不用再处理那些琐碎细节。」—— Lenny’s Podcast,2026-02-19
8. “Don’t try to put it in a box. Don’t try to force it to behave a particular way.”(论 Bitter Lesson 推论) 「不要把模型关进盒子,不要强迫它按特定方式行事。」—— Pragmatic Engineer,2026-03-04
9. “Always make sure that when you start a migration, you finish the migration.” 「一旦开始迁移,就一定要把迁移做完。」—— Pragmatic Engineer,2026-03-04
10. “Claude 1-shotted it and put up a PR. The same thing happens most weeks… newer coworkers and even new grads that don’t make all sorts of assumptions about what the model can and can’t do are able to use the model most effectively.” 「Claude 一次就修好并提交了 PR。这种事几乎每周都在发生……不带旧模型时代假设的新同事甚至应届生,反而最会用模型。」—— 2025-12 回复 Karpathy(原推 ID 未确认,引文经转载与播客核对)
11. “Use the most capable model. I have maximum effort enabled always… it’s actually not obvious that it’s cheaper if you use a less expensive model.” 「用最强的模型。我永远开着 maximum effort……用便宜模型是否真省钱,其实并不明显。」—— Lenny’s Podcast,2026-02-19
12. “Claude Code is not a product as much as it’s a Unix utility.” 「Claude Code 与其说是产品,不如说是一个 Unix 工具。」—— Latent Space,2025-05-07(主持人 swyx 对其观点的提炼)
13. “There is no one correct way to use Claude Code: we intentionally build it in a way that you can use it, customize it, and hack it however you like.” 「使用 Claude Code 没有唯一正确的方式:我们有意把它造成你可以随意使用、定制和魔改的样子。」—— X 长帖开篇,2026-01-02

---

## 10. 调研方法与未覆盖项

**方法**:以本人一手信源为主——两条 X 长帖全文(经 threadreaderapp/unrollnow 镜像逐条核对,发帖时间用 snowflake ID 反算精确到 2026-01-02 / 2026-01-31)、Pragmatic Engineer 与 Lenny 两期播客的完整 YouTube 字幕(各约 10 万字符,已去重清洗)、Latent Space 文字稿、Anthropic 官方 best practices 指南;二手(InfoQ、The Information、clawd.rip)仅用于交叉验证与补充追答推文链接。X API 直接调用仅用于档案与近期动态核实。

**已知局限**:

- YouTube 自动字幕存在说话人归属模糊的风险,个别第一人称句(如 “it writes better code than I do”)无法确定归属,已弃用。
- InfoQ 收录的 5 条追答推文按 InfoQ 转述采信,未逐条打开原推。
- 「内部 dogfood 首日 20% 工程师使用、第五天 50%」出自 clawd.rip 时间线,**未独立核实**。
- Meta 任职年限(5 年 vs 7 年)与入职 Anthropic 精确月份**未确认**。

**未覆盖项**:

- Lenny 访谈中提到的「给新成员的三条成文原则」只确认了第一条(“What’s better than doing something, having Claude do it”),其余两条未在已读材料中出现(**未确认**)。
- 他在 Threads 上的历史发帖(自述曾长期只用 Threads,因为他参与建设了它)未系统爬取。
- 2025 年 4 月 best practices 指南与其个人工作流的差异演化(explore-plan-code、TDD 等在 2026 年帖子中的取舍)值得后续对比研究。
- Pragmatic Engineer 2025-07 的《How Claude Code is built》深度文(付费墙)未读。
- 争议侧:X/HN 上对其 1 月长帖的具体批评线程未逐条取证。

---

## 11. 参考链接全集

1. X 长帖「How I use Claude Code」(2026-01-02):[https://x.com/bcherny/status/2007179832300581177](https://x.com/bcherny/status/2007179832300581177)(镜像:[https://threadreaderapp.com/thread/2007179832300581177](https://threadreaderapp.com/thread/2007179832300581177) · <https://unrollnow.com/status/2007179832300581177> · Threads 版:<https://www.threads.com/@boris_cherny/post/DTBVlMIkpcm>)
2. X 长帖「Claude Code team tips」(2026-01-31):[https://x.com/bcherny/status/2017742741636321619](https://x.com/bcherny/status/2017742741636321619)(镜像:[https://threadreaderapp.com/thread/2017742741636321619.html](https://threadreaderapp.com/thread/2017742741636321619.html))
3. InfoQ《Inside the Development Workflow of Claude Code’s Creator》(2026-01-10):<https://www.infoq.com/news/2026/01/claude-code-creator-workflow/>
4. Pragmatic Engineer《Building Claude Code with Boris Cherny》(2026-03-04):<https://newsletter.pragmaticengineer.com/p/building-claude-code-with-boris-cherny> · 视频:<https://www.youtube.com/watch?v=julbw1JuAz0>
5. Lenny’s Podcast《What happens after coding is solved》(2026-02-19):<https://www.lennysnewsletter.com/p/head-of-claude-code-what-happens> · 视频:<https://www.youtube.com/watch?v=We7BZVKbCVw>
6. Latent Space《Claude Code: Anthropic’s Agent in Your Terminal》(2025-05-07):<https://www.latent.space/p/claude-code>
7. Anthropic《Claude Code: Best practices for agentic coding》(2025-04):[https://www.anthropic.com/engineering/claude-code-best-practices](https://www.anthropic.com/engineering/claude-code-best-practices)(现:[https://code.claude.com/docs/en/best-practices](https://code.claude.com/docs/en/best-practices);发布宣布帖:[https://www.threads.com/@boris\_cherny/post/DImosORT-Us](https://www.threads.com/@boris_cherny/post/DImosORT-Us))
8. 追答:独立 checkout 而非 worktree:<https://x.com/bcherny/status/2007200880081436864>
9. 追答:CLAUDE.md 内容(风格约定/设计准则/PR 模板):<https://x.com/bcherny/status/2007212366094811401>
10. 追答:硬件为 MacBook:<https://x.com/bcherny/status/2007218725754442106>
11. 追答:10–20% 会话被放弃:<https://x.com/bcherny/status/2007219912411115702>
12. 追答:团队得以专注 review 与 steering:<https://x.com/bcherny/status/2007290414961963524>
13. The Information《Anthropic Hires Back Two Coding AI Leaders From Cursor Developer Anysphere》(2025-07-16):<https://www.theinformation.com/briefings/anthropic-hires-back-two-coding-ai-leaders-cursor-developer-anysphere>
14. clawd.rip 时间线《Boris and Cat Quit, Then Un-Quit》:<https://clawd.rip/events/boris-and-cat-poached/>
15. Karpathy 互动引文转载(2025-12 原推,ID 未确认):<https://www.instagram.com/p/DSzzYTDFdlP/>
16. Cursor 回归自述片段(The AI Cut 剪辑,源出访谈):<https://www.youtube.com/shorts/WG_Gl8LWsbs>
17. GitHub 档案:<https://github.com/bcherny(json-schema-to-typescript:https://github.com/bcherny/json-schema-to-typescript)>
18. 个人博客:<https://borischerny.com>
19. 《Programming TypeScript》(O’Reilly, 2019):<https://www.amazon.com/Programming-TypeScript-Making-JavaScript-Applications/dp/1492037656>
20. Pragmatic Engineer《How Claude Code is built》(2025,未读,付费):<https://newsletter.pragmaticengineer.com/p/how-claude-code-is-built>
21. SemiAnalysis《Claude Code Is the Inflection Point》(Lenny 引述 4% GitHub commits 数据来源):<https://newsletter.semianalysis.com/p/claude-code-is-the-inflection-point>
