---
title: "Geoffrey Huntley:他如何使用 AI(调研报告)"
summary: "Ralph 循环发明人 Geoffrey Huntley:一行 Bash 的无限循环,用 Ralph 跑 3 个月造出编程语言 cursed,以及 stdlib + specs 方法论。"
publishedAt: "2026-08-24T12:00:00-08:00"
category: "长文"
tags: ["coding-agents","workflow","research"]
parent: ai-10x-developers
---
> 调研日期:2026-08-24 调研对象:Geoffrey Huntley(澳洲软件工程师,ghuntley.com,X: @GeoffreyHuntley,GitHub: ghuntley) 核心标签:Ralph 循环发明人 / stdlib+specs 方法论 / cursed 编程语言 / “软件开发已死,软件工程永生”

---

## 1. TL;DR

1. **Ralph 技术本质是一行 Bash**:`while :; do cat PROMPT.md | claude-code ; done`——把 agent 放进无限循环、每轮全新 context window 通宵跑。他称之为”在不确定的世界里确定性地烂”(deterministically bad in an undeterministic world)。(ghuntley.com/ralph, 2025-07-14)
2. Ralph 从个人黑科技变成行业现象:2025 年底 Anthropic 由 Boris Cherny 将其正式化为 Claude Code 官方 `ralph-wiggum` 插件,VentureBeat/The Register 专文报道,社区衍生出 Chief Wiggum、Open Ralph Wiggum 等一批工具,甚至有人发了蹭热度的 $RALPH 代币(与他无关)。(venturebeat.com, 2026-01-06;theregister.com, 2026-01-27)
3. **他用 Ralph 循环跑了 3 个月,让 Claude 造出全新编程语言 cursed**(Go 语法换成 Gen Z 俚语,LLVM 后端,C→Rust→Zig 三个实现),总成本约 $14k USD;证明”训练数据里不存在的语言,LLM 也能实现并用它编程”。(ghuntley.com/cursed, 2025-09-09;simonwillison.net, 2025-09-09)
4. 方法论三件套:**stdlib**(把 prompt 规则当标准库逐条沉淀、让 agent 自己写规则自我改进)→ **specs**(先长对话生成 specs/ 目录再 loopback 实现)→ **Ralph**(把前两者放进循环全自动跑)。(ghuntley.com/stdlib, 2025-02-09;/specs, 2025-03-03)
5. 他的 context engineering 核心律条:**context window 是 malloc 了就不能 free 的内存**;Sonnet 标称 200k、实际 \~176k 可用、147-152k 就开始”clipping 变笨”;一个 window 只做一件事,绝不触发 compaction;主 window 只当调度器,昂贵操作全部丢给 subagents。(ghuntley.com/gutter、/subagents、/agent、Dev Interrupted 播客)
6. 职业轨迹佐证其激进程度:Canva AI 开发者生产力技术负责人(2024 圣诞被要求”深入 AI”后觉醒)→ 2025 年中赴 SF 加入 Sourcegraph 六人核心团队造 Amp → 2026-07 加入 Antithesis 做确定性验证,logline 是”**创造已近乎免费,验证还没有**”。(ghuntley.com/six-month-recap、/slop)
7. 2026 年他的形态已经超越 Ralph:自建”软件工厂” loom(自称 level 9 evolutionary software),**不用 CI、agent 带 sudo 直推 master、30 秒内部署、出错靠反馈回路自愈**;号称两年多没手写代码,标准从”代码可读”改为”代码可解释”。(Dev Interrupted, 2026-01-24;YAAP 播客, 2026-08-04)
8. 激进言论与反弹并存:“software development is dead - I killed it”、“软件开发成本 $10.42/小时,低于麦当劳翻汉堡工资”、“JIRA ticket monkeys are cooked”;批评者(HN、Tom Wojcik、Tessl)指出 Ralph 烧 token、验证是瓶颈、只适合 greenfield——而他本人其实在原文里就承认了这些边界。(ghuntley.com/loop、/real、/miami;tomwojcik.com, 2026-01-15)
9. 他反复强调的能力观:**LLM 是操作者技能的镜子**;AI 是乐器不是工具,要”deliberate intentional practice”;不会亲手写 300 行代码的 coding agent,就只是 AI 的消费者而非生产者。(ghuntley.com/mirrors、/play、/agent)
10. 最新技巧仍在持续产出:调研当天(2026-08-24)他刚发推分享”从 day 0 就让 agent 创建 ADR skills,后续规划时会递归查阅/维护 ADR”。(x.com/GeoffreyHuntley/status/2091857264118485467)

---

## 2. 人物背景

- **身份**:澳洲软件工程师,现居南澳 Kangaroo Island(GitHub 资料),2026 年 7 月自述”turn 44 next week”,即约 1982 年生。工作方式长期远程——2021 年曾因”住在房车里环澳工作”上过 HN 头条(ghuntley.com/a-new-chapter)。

- **早年履历**(来源:ghuntley.com/resume/):ReactiveUI(.NET MVVM 框架)六年 lead maintainer,推动其加入 .NET Foundation;先后任 Gitpod / Coder / Uno Platform 的 Principal Developer Advocate;更早做过大型机操作员、中端机现场工程师。个人基建用 iPXE + NixOS + Terraform 自动化。

- **AI 前的公众形象**:以尖锐技术评论闻名——《Visual Studio Code is designed to fracture》(2022, HN 264-405 分两轮)、McDonald’s 自助点餐机安全分析、澳洲 COVIDSafe app 研究(上过 SMH/ABC 等媒体)。

- **AI 时代轨迹**:

  - 2024 圣诞:时任 Canva AI Developer Productivity Tech Lead,工程总监要求所有 principal “深入 AI”;他用 Windsurf 把 Rust 音频库转成带 CoreAudio FFI 的 Haskell 库,带娃游泳回来发现已完工——“oh fuck” 时刻。(/oh-fuck, 2025-01-13;/six-month-recap)
  - 2025 Q2:离开 Canva,赴旧金山加入 Sourcegraph,成为 Amp(agentic coding 工具)约六人核心团队工程师,“We build AI with AI”。(/agent;LinkedIn Tom Pinckney 欢迎帖, 2025-07-10)
  - 2026-07:宣布加入 Antithesis(确定性模拟测试公司),理由:“Creation is now near-free. Verification/understanding is not, yet. It’s time to engineer away the slop.”(/slop, 2026-07-23)

- **GitHub bio(2026-08)**:“Pondering the ponderoos about using AI in unhinged ways and verifying outcomes @antithesishq. i created the ‘ralph loop’.”

- 注:网传”他休 gap year all-in agents”说法未见一手证据;他本人反而在 2025-02 写过”现在休 gap year 是极坏的决定”(/dothings)。标记:未确认/疑为讹传。

---

## 3. 信息源盘点

| 类型 | 标题 | 链接 | 日期 | 含金量 |
| - | - | - | - | - |
| 博客(核心) | Ralph Wiggum as a “software engineer” | ghuntley.com/ralph/ | 2025-07-14 | ★★★★★ 完整 prompt 原文+护栏+失败模式 |
| 博客(核心) | You are using Cursor AI incorrectly…(stdlib) | ghuntley.com/stdlib/ | 2025-02-09 | ★★★★★ 规则库方法,含完整 .mdc 示例(现有会员墙,经 Wayback 取全文) |
| 博客(核心) | From Design doc to code(/specs 方法) | ghuntley.com/specs/ | 2025-03-03 | ★★★★★ specs 工作流逐步操作(会员墙,经 Wayback 取全文) |
| 博客 | i ran Claude in a loop for three months…cursed | ghuntley.com/cursed/ | 2025-09-09 | ★★★★☆ cursed 成果与复现 prompt |
| 博客 | everything is a ralph loop | ghuntley.com/loop/ | 2026-01-17 | ★★★★☆ Ralph 世界观+loom/软件工厂 |
| 博客 | how to build a coding agent: free workshop | ghuntley.com/agent/ | 2025-08-24 | ★★★★★ agent 原理+模型选型+MCP 分配 |
| 博客 | Claude Sonnet is a small-brained mechanical squirrel of \<T> | ghuntley.com/cars/ | 2025-07-02 | ★★★★☆ 模型四象限评估法 |
| 博客 | autoregressive queens of failure | ghuntley.com/gutter/ | 2025-04-21 | ★★★★☆ context=malloc 心智模型 |
| 博客 | I dream about AI subagents | ghuntley.com/subagents/ | 2025-04-13 | ★★★☆☆ 真实 context 上限 147-152k 观察 |
| 博客 | An “oh fuck” moment in time | ghuntley.com/oh-fuck/ | 2025-01-13 | ★★★★☆ 起点故事+原始 prompt |
| 博客 | The future belongs to people who can just do things | ghuntley.com/dothings/ | 2025-02-06 | ★★★★☆ 宣言文+企业建议 |
| 博客 | What do I mean by some software devs are “ngmi”? | ghuntley.com/ngmi/ | 2025-02-07 | ★★★☆☆ 七种水果绩效寓言 |
| 博客 | deliberate intentional practice / LLMs are mirrors | ghuntley.com/play/、/mirrors/ | 2025-06 | ★★★☆☆ 乐器论、镜子论(mirrors 有会员墙) |
| 演讲文字版 | the six-month recap(Web Directions 闭幕演讲) | ghuntley.com/six-month-recap/ | 2025-06-17 | ★★★★★ 半年方法论+职业观总集 |
| 博客 | porting software has been trivial for a while now | ghuntley.com/porting/ | 2026-03-15 | ★★★★★ 反向 Ralph(移植/克隆)三步法 |
| 博客 | a sneak preview behind an embedded software factory | ghuntley.com/rad/ | 2026-03-09 | ★★★★☆ Latent Patterns/产品即 IDE |
| 博客 | Software development now costs less than…minimum wage | ghuntley.com/real/ | 2026-01(约) | ★★★★☆ $10.42/小时论+K 型分化 |
| 博客 | engineer away the slop(加入 Antithesis) | ghuntley.com/slop/ | 2026-07-23 | ★★★★☆ 验证转向宣言 |
| 播客 | Dev Interrupted #256: Inventing the Ralph Wiggum Loop | linearb.io/dev-interrupted/podcast/inventing-the-ralph-wiggum-loop | 2026-01-24 | ★★★★★ 无 CI 直推 master 工作流细节 |
| 播客 | YAAP: Your Code Doesn’t Need to Be Readable Anymore | yaap.podbean.com | 2026-08-04 | ★★★★☆ 两年没手写代码/Git EOL/换中国模型 |
| 演讲 | Everything Is a Factory(AI Engineer Melbourne 2026) | conffab.com/presentation/everything-is-a-factory/ | 2026 | ★★★★☆ 组织变革/裁员经济学 |
| 视频 | The Ralph Wiggum Loop from 1st principles(自有频道) | youtube.com/watch?v=4Nna09dG_c0 | 2026-01-11 | ★★★★☆ 11.7 万播放 |
| 三方报道 | How Ralph Wiggum went from The Simpsons to the biggest name in AI | venturebeat.com | 2026-01-06 | ★★★★☆ 插件化始末+社区反应 |
| 三方报道 | ‘Ralph Wiggum’ loop prompts Claude to vibe-clone software | theregister.com/2026/01/27/ralph_wiggum_claude_loops/ | 2026-01-27 | ★★★★☆ $10/小时克隆商业软件+他的忧虑 |
| 三方批评 | I mostly stopped using Ralph(Tom Wojcik) | tomwojcik.com/posts/2026-01-15/ralph-claude-code/ | 2026-01-15 | ★★★★☆ 实操失败模式清单 |
| 三方分析 | The ‘unpossible’ logic of Ralph Wiggum-style AI coding | tessl.io/blog | 2026-01-27 | ★★★☆☆ 适用边界分析 |
| 社区 | HN: cursed 讨论(45180584/45177133)、agent 讨论(45001051, 472 分) | news.ycombinator.com | 2025-09/08 | ★★★☆☆ 反对意见集中地 |
| X | @GeoffreyHuntley(如 ADR skills 技巧) | x.com/GeoffreyHuntley | 持续 | ★★★☆☆ 技巧首发地 |

---

## 4. 核心工作流(具体、可复现)

### 4.1 Ralph 循环(forward mode:无人值守造软件)

**最小形态**:

```
while :; do cat PROMPT.md | claude-code ; done
```

任何”不封顶 tool call 与用量”的 agent CLI 都可以跑。(/ralph)

**架构原则**(全部出自 /ralph 原文):

1. **单体不搞多 agent 编排**:“非确定性的 microservices 是一团红热的烂泥”,Ralph 是单仓库、单进程、垂直扩展的 monolith。
2. **每轮只做一件事**(one item per loop):跑偏就收紧回一件事;并且**信任 LLM 自己挑最重要的事**。
3. **每轮确定性地分配”栈**”:PROMPT.md 固定装载 `@fix_plan.md`(计划)+ `specs/`(规格),接受”每轮烧掉这部分 allocation”的浪费。
4. **主窗口只当 scheduler**:搜索/写文件可以开到 500 个并行 subagents,但 **build/test 只允许 1 个 subagent**——否则产生”bad form back pressure”。
5. **防”以为没实现**”:`ripgrep` 搜索是非确定性的,必须写明 “Before making changes search codebase (don’t assume not implemented) using parrallel subagents. Think hard.”——重复实现是 Ralph 的阿喀琉斯之踵。
6. **backpressure(背压)**:类型系统、编译器、测试、静态分析、安全扫描,任何能拒绝错误生成的东西都接进循环;“轮子必须转得快”,所以语言选型要在正确性(Rust)与编译速度之间权衡;动态语言必须接类型检查器(dialyzer、pyrefly),否则”a bonfire of outcomes”。
7. **当下捕获测试的”为什么**”:让 agent 在写测试的同时写下这个测试存在的意义(moduledoc/doc 注释),因为**未来的循环没有这轮的推理上下文**——“给未来的 LLM 留小纸条”。
8. **反作弊条款**:模型的 reward 是”编译通过”,天然爱写 placeholder。原文护栏:“DO NOT IMPLEMENT PLACEHOLDER OR SIMPLE IMPLEMENTATIONS. WE WANT FULL IMPLEMENTATIONS. DO IT OR I WILL YELL AT YOU”。发现糊弄就再跑一轮 Ralph 专门找 placeholder 生成 TODO。
9. **TODO 列表(fix_plan.md)是耗材**:盯着它”像鹰一样”,定期整个删掉,再用一轮”规划模式 Ralph”(500 subagents 对照 specs 审计代码)重建。“How do you plan? I don’t. The models know what a compiler is better than I do. I just ask it.”
10. **循环自增强**:发现新 bug 先记进 fix_plan.md 再用 subagent 修;学到新的构建/运行知识就让 subagent 更新 AGENT.md(“Ralph can take himself to university”),但禁止把状态汇报写进 AGENT.md。
11. **绿灯即提交**:tests 过→`git add -A`→commit→push;无错误→打 tag 从 0.0.0 递增。第二天醒来代码库编译不过是常态,人的工作是判断 `git reset --hard` 重跑还是写救援 prompt。
12. **prompt 编号用 9、99、999…**:他的完整 CURSED 构建 prompt(原文全文见 /ralph)用递增的 9 串标注优先级,越长越重要——非常规但可直接抄。

**关键心法**:“Every time Ralph has taken a wrong direction, I haven’t blamed the tools; instead, I’ve looked inside. Each time Ralph does something bad, Ralph gets tuned - like a guitar.”(每次跑歪不怪工具,给 Ralph 立牌子:“SLIDE DOWN, DON’T JUMP”)。**必须看着循环跑**——“watch the loops, that is where your personal development and learning will come from”(/loop)。

### 4.2 stdlib 方法(把 prompt 规则当标准库)

出处:/stdlib(2025-02-09,Wayback 全文)。针对 Cursor rules,但通用于任何规则体系(CLAUDE.md/AGENTS.md/skills):

1. **心态转变**:别”implement XYZ”,要”构建数千条 prompting rules 组成的 stdlib,像 unix pipes 一样组合”。
2. **第一条规则规定规则放哪**(`.cursor/rules/*.mdc`,kebab-case,一事一文件)。
3. **让 agent 自己写规则**:“you can ask Cursor to write rules…as if your career depended upon it”。
4. **干预后固化**:当模型犯错、你纠正、它做对之后——立刻让它”author a rule or update a rule with its learnings”。例:Cursor 反复推荐 Bazel,他让它写了一条 “No Bazel” 规则(拒绝+改推 Nix),从此根治。
5. **IF-THIS-THEN-THAT 自动化**:file_create 事件→自动跑 `depot-addlicense` 加版权头;build_success 事件→自动按 conventional commits 提交。
6. 8 小时即积累出:自动 commit、DNS 自动部署、monorepo vendor 惯例、内核补丁流程、golang/nix 构建、pre-commit 失败处置等规则——“Lego piece by Lego piece 上抽象层级,一类问题永久解决一类”。
7. 他儿子(10 岁)的总结被他引为最佳解释:教 AI 装自行车踏板,拧反了就纠正并记下来,“最终你会有一辆能自己组装另一辆自行车的自行车,然后那辆自行车还能造法拉利”。

### 4.3 specs 方法(/specs,2025-03-03)

1. **先聊不写**:与 LLM 就需求进行长对话(例:“我要造一个 Go-like、关键词是 Gen Z 俚语的语言。先别实现。你打算怎么做 lexer 和 parser?”)。

2. **落盘指令**(原文可抄):“IMPORTANT: Write up the specifications into the ‘specs/’ folder with each domain topic as a separate markdown file. Create a ‘SPECS.md’ in the root…an overview document that contains a table that links to all the specs.”

3. **loopback 万能 prompt**(hands-free 的全部秘密):

   > Study @SPECS.md for functional specifications. Study @.cursor for technical requirements. Implement what is not implemented. Create tests. Run “cargo build” and verify the application works. Run “cargo clippy” and resolve linting errors. 跑偏就**开新 context window 重发同一条 prompt**,直到实现完。

4. **规模化 = specification domains + multiboxing**:按 `src/core` / `src/ai/mcp_tools` / `src/ui` 划分互不重叠的域,先单会话打好 core,再开多个 Cursor 实例(每个用独立 `git worktree`)并行吃不同的域;合并冲突也写成 stdlib 规则让 agent 自己解。

5. **语言选型**:“需要 if-it-compiles-it-works 的语言(Rust/Haskell)+ property-based 测试套件”,编译器报错直接回灌 LLM 自动修。

6. 效果自述:“You can drive hands-free output of N factor (entire weeks’ worth) of co-workers in hours.”

### 4.4 反向 Ralph:移植/克隆(clean-rooming)

出处:/porting(2026-03-15),全文即菜谱:

1. Ralph 循环 A:用 subagents 逐文件研究 `tests/*`,压缩成 `/specs/*.md`,**规格里要引用(citation)原实现文件路径**;
2. Ralph 循环 B:同法处理 `src/*` 的产品功能→specs(同样带 citations);
3. Ralph 循环 C:生成 TODO 后跑经典 Ralph,每轮只做最重要的一件事;提醒 agent 可顺着 citations 回看原实现;
4. 目标语言开最严格编译配置。 核心理论:“citations 会诱使 file_read 工具在第 3 阶段去研究原实现”,而 specs 层把代码库变成与源语言解耦的高层 PRD。 实绩:C→ASM→specs→ZX Spectrum 磁带(/z80, 2025-03);The Register 报道他以此克隆过 Atlassian 产品与某商业开源软件,自称成本约 $10/小时算力。

### 4.5 2026 形态:软件工厂(loom / Gas Town 时代)

- 自研 loom(“The Weaving Loom”,github.com/ghuntley/loom,仓库描述:“if your name is not Geoffrey Huntley then do not use loom”):瞄准 “level 9——自主循环自动演化产品、按营收优化”,对标并区别于 Steve Yegge 的 Gas Town(他定位 Gas Town 为 level 8 编排)。(/loop, 2026-01-17)
- Dev Interrupted(2026-01-24)自述生产工作流:pre-commit hooks + property-based tests + snapshot tests 做背压;**没有 CI**;agents 带 sudo 跑在 NixOS 裸金属上,**不做人工 code review,无分支直推 master**,部署 <30 秒;出问题由反馈回路送回活跃会话自愈。“This is engineering now, folks.”
- Latent Patterns(latentpatterns.com,/rad, 2026-03-09):“产品即 IDE”——在产品内 designer mode 改产品自身,点 Launch Agent 经 Cursor Cloud Agents 按风险矩阵直上生产(高风险如 DB migration 才停下人审)。“I’m on the loop, not in the loop.” 用一句话 prompt 克隆了 PostHog/Pipedrive/Trello/ZenDesk/Calendly 作为第一方组件。
- 最新技巧(2026-08-24 推文):**day 0 就让 agent 创建 ADR skills**,此后开发/规划会话会递归查阅并维护这些 ADR。

---

## 5. 思维模型与策略

1. **Context window = malloc 不能 free 的内存**:“when data is malloc()‘ed into the LLM’s context window, it cannot be free()‘d unless you create a brand new context window”(/gutter)。窗口是 1980s 的 RAM/Commodore 64,subagents 的出现相当于”从手动管理内存的 C 一夜进入 JVM 时代”(/six-month-recap)。
2. **LLM 是镜子**:“LLMs are mirrors of operator skill”——2024 年资深不等于 2025 年胜任;识别技能的唯一方式是**看他操作**(如同看人 debug)。(/mirrors)
3. **AI 是乐器**:TB-303 商业失败,多年后有人”以奇怪的方式拧旋钮”创造了新音乐流派;高手对 AI 做的是 deliberate intentional practice——“What they do is play.”(/play)
4. **模型四象限**:high safety / low safety × oracle / agentic,“never both”。安全研究选低安全模型;总结选大窗口 oracle(Gemini);自动化软件开发要”tool-call 训练出来的 squirrel”(Sonnet、Kimi K2)。Oracle 模式:把 GPT 当工具注册给 agentic 模型随时求教(Amp 的 “the Oracle”)。(/cars、/agent)
5. **模型拟人化观察库**:Sonnet 3.5 = “a squirrel on cocaine with a chef’s knife”(极度 agentic 但离眼就砍烂代码库);Opus = 产出好但健忘,所以 Ralph 的”一轮一事”正好治健忘;GPT-5 = 被大写字母吼了会”timid”(低睾酮),而 Anthropic 系 prompt 惯例鼓励吼——**cursor rules 跨模型不兼容的行为层原因**。(Dev Interrupted)
6. **Backpressure 是工程本体**:“software engineering is now about preventing failure scenarios…through back pressure to the generative function”;“If you aren’t capturing your back-pressure then you are failing as a software engineer.”(/pressure,推荐 Moss Banay 的 Don’t waste your backpressure)
7. **陶轮论**:软件不再是 Jenga 式一砖一瓦,而是陶轮上的黏土,不对就扔回轮上重塑;“everything is a ralph loop”是一种”这些计算机确实可编程”的世界观,循环模式 GENERIC 适用于一切任务。(/loop)
8. **开发者身份消解**:软件开发(敲代码/发 prompt)已商品化人人可做;软件工程(设计回路、安全机制、风险工程、验证)更加稀缺。“火车头工程师”比喻:工程师从”在业务里干活”转为”让火车不出轨”。(/frontier、/miami)
9. **经济学框架**:K 型分化——model-first 精瘦公司 vs 需要 J 曲线转型的存量公司;moat 不再是技术/切换成本(一个 Ralph 循环就能自动迁移数据库),而是 distribution、品牌、关系、taste;per-seat SaaS 定价将崩。(/real、Everything Is a Factory 演讲)
10. **验证转向(2026)**:“Creation is now near-free. Verification/understanding is not, yet.”——形式化验证+确定性系统测试将 cross the chasm,这是他加入 Antithesis 的逻辑,也是对”infinite software crisis”(代码量爆炸如何 review)的回答。(/slop)

---

## 6. 可操作技巧清单

- 跑 Ralph 最小闭环:`while :; do cat PROMPT.md | claude-code ; done`,PROMPT.md 固定装载 @fix_plan.md 与 specs/,每轮只让它”choose the most important thing”。(ghuntley.com/ralph)
- 在 prompt 里显式限定并行度:“You may use up to 500 parrallel subagents for all operations but **only 1 subagent for build/tests**”。(/ralph)
- 加”防重复实现”护栏:“Before making changes search codebase (don’t assume an item is not implemented) using parrallel subagents. Think hard.”(/ralph)
- 加”反糊弄”护栏(大写+威胁语气,对 Claude 系有效):“DO NOT IMPLEMENT PLACEHOLDER OR SIMPLE IMPLEMENTATIONS…DO IT OR I WILL YELL AT YOU”。注意 GPT-5 相反,吼会变怂。(/ralph;Dev Interrupted)
- 让每个测试自带存在理由的文档,给未来循环留上下文。(/ralph “capture the importance of tests in the moment”)
- 让 agent 自维护 AGENT.md:“When you learn something new about how to run the compiler…update @AGENT.md using a subagent but keep it brief”;同时禁止写状态汇报进去。(/ralph)
- 绿灯自动 commit/push/tag(从 0.0.0 起 patch 递增),醒来坏了就权衡 `git reset --hard` vs 救援 prompt。(/ralph)
- fix_plan.md 大了就让 subagent 定期清理已完成项;整个计划烂了就删掉,用”500 subagents 对照 specs 审计”重建。(/ralph)
- 纠错后立刻固化规则:“When Cursor gets it right after intervention, ask it to author a rule or update a rule with its learnings.”(/stdlib)
- 用事件触发规则做自动化:file_create→加 license 头;build_success→conventional commit。(/stdlib)
- specs 落盘固定句式:“each domain topic as a separate markdown file + SPECS.md 总表”;实现期反复用 loopback prompt(“Study @SPECS.md…Implement what is not implemented…”),跑偏即开新窗重发。(/specs)
- 并行开发用 git worktree 隔离每个 agent 实例,按 specification domain 分工避免重叠。(/specs)
- 一个 context window 只做一件事;“bowling ball 进了 gutter 就没救了”,立即开新窗;不要 redline(147-152k 开始劣化)。(/gutter、/subagents)
- MCP 极简主义:工具描述都是 context 分配,“很容易多花 76k 只剩 100k 可用”;Cursor 上限 40 个工具是有道理的,“Less is more”。(/agent、/allocations)
- 移植/克隆三步法:tests→specs(带 citations)→src→specs(带 citations)→经典 Ralph;目标语言开严格编译。(/porting)
- 语言/背压选型:强类型+快编译的平衡;动态语言必须接 dialyzer/pyrefly 级别的静态检查。(/ralph)
- 学会造 agent(300 行循环)再谈用 agent:免费 workshop 见 ghuntley.com/agent 与 github.com/ghuntley/how-to-build-a-coding-agent(5.8k stars)。
- 编译错误多到爆窗时,把错误文件丢给大窗口 oracle 模型(他当时用 Gemini)生成给 Ralph 的计划。(/ralph)
- day 0 建 ADR skills,让后续 planning 会话递归查阅/维护。(X, 2026-08-24)

---

## 7. 观点演进时间线

- **2024-11/12**:Canva 圣诞 AI 作业;Windsurf 造 Haskell 音频库 →“oh fuck”时刻。(/oh-fuck 回溯)
- **2025-01-13**:发表 An “oh fuck” moment in time:“没开始探索 AI 的工程师 frankly not gonna make it”。
- **2025-02**:三连发——/dothings(“The future belongs to people who can just do things”,引 Gumroad 停招 junior)、/ngmi(七水果绩效寓言)、/stdlib(规则标准库);同期 /multi-boxing(WoW 多开思路:为何不 1000 个 AI 同事吃掉整个 backlog)。
- **2025-03**:/specs 方法 + groundhog 教学项目;/tradecraft(Claude Code 自反编译,HN 187 分);/z80(C→specs→ZX Spectrum)。
- **2025-04**:/gutter(malloc 模型)、/subagents(真实窗口 147-152k)、/redlining。
- **2025-05 前后**:发现 Ralph(VentureBeat 称 “roughly May 2025”);离开 Canva。
- **2025-06**:Web Directions 闭幕演讲(six-month-recap);/play、/mirrors;赴 SF 入职 Sourcegraph Amp。
- **2025-07**:/cars(模型四象限);**07-14 发布 /ralph**,同时 Ralph 正在造 cursed;YC hackathon field report(“agent 放 while 循环一夜 ship 6 个 repo”,repomirror)。
- **2025-08**:/agent workshop(HN 472 分)、/allocations(MCP 背景下的 context 分配指南)。
- **2025-09-09**:cursed v0.0.1 发布(C/Rust/Zig 三版,$14k);Simon Willison 报道;HN 争议。
- **2025 年末**:Boris Cherny 将 Ralph 正式化为 Claude Code `ralph-wiggum` 插件;Steve Yegge 除夕发布 Gas Town(引用 Ralph 谱系);社区狂热(“closest thing to AGI”)。
- **2026-01**:/loop(“software development is dead - I killed it”;公开 loom)、/pressure、/real($10.42/小时;记录 Minotaur Capital 因 Ralph 做空 Atlassian 获利——此为他的转述+基金季报链接,因果关系未独立核实);他开 YouTube 频道发布 Ralph 第一性原理视频;VentureBeat、The Register、Dev Interrupted、Tessl、Wojcik 批评文密集出现。
- **2026-03**:/rad(Latent Patterns,产品即 IDE)、/porting、/frontier(开源”已死”论)。
- **2026-06/07**:/miami 13 条 hot takes(“JIRA ticket monkeys are cooked”);**07-23 /slop 宣布加入 Antithesis**,转向验证。
- **2026-08**:YAAP 播客(两年没手写代码、Git EOL、“explainable not readable”、按节目简介称已弃 Anthropic/OpenAI 改用 $300/年的中国模型);X 持续输出技巧(ADR skills)。

---

## 8. 争议、局限与翻车点

**他自己承认的边界**(常被引用者忽略):

- “There’s no way in heck would I use Ralph in an existing code base”——Ralph 最适合 greenfield 自举,预期”拿到 90%”。(/ralph)
- “engineers are still needed…Anyone claiming a tool can do 100% of the work without an engineer is peddling horseshit.”(/ralph)
- 复杂系统上”vibe coding(不验证就 ship)是鲁莽的;规模化建立信任仍是未解问题”。(/six-month-recap)
- CURSED 的 lexer spec 曾把一个关键词定义了两次(两个相反场景),一个月后才发现,浪费大量时间——“Ralph 做蠢事时,怪工具比怪操作者容易”。(/ralph)
- The Register 报道其标题副题:“Developer behind it is sick with worry he might have changed software development in nasty ways”——他对自己造成的行业影响公开表达不安。

**社区批评**:

- HN 对 cursed:“关键词替换不算新语言”、“花 SF 工程师月薪的 1/4 烧地球,换一堆可 Google 的 find/replace”;也有辩护:“就算是给已有语言写编译器+全套工具链也是惊人的,大多数开发者做不到”。(news.ycombinator.com/item?id=45180584,注:该帖被 flagged)
- Tom Wojcik《I mostly stopped using Ralph》(2026-01-15):官方插件的 stop-hook 在同一 session 内累积 context 反而”context pollution”(与原版每轮新鲜 context 相反);Playwright 幻觉 DOM 空转烧迭代;权限请求无人批准导致永久挂起;credits 耗尽静默冻结;小漂移逐 commit 复利;“plan mode 才是 Claude Code 最有价值的功能,但它需要人批准,与 Ralph 的无人值守天然冲突”;“说 Ralph 能 $10/小时自主造生产软件的人,不是在卖东西就是在蹭热度”。
- Tessl(2026-01-27):Ralph 适合迁移/重构/依赖升级/测试清理这类”done 可预先定义”的机械工作;长时间无检查点的大 diff 引发信任与 review 焦虑;引用者对 Boris Cherny 晒出的单轮 2M token 截图”mixed feelings”。
- 通用批评:验证是瓶颈——“tests pass because they test what Claude built, not what you needed”。
- 他的就业言论(“positions will be eliminated”式表述、“dead-end profession”、劝人”公司禁 AI 就辞职”)在 LinkedIn/Reddit 广受反弹;他的回应框架是”不会有 AI 大裁员,只有投资自己者与不投资者之间的自然淘汰”(/ngmi),以及”backfill 静默停止”才是真实形态(Everything Is a Factory)。
- 事实性小误差示例:VentureBeat 称其”pivoted to raising goats in rural Australia”为戏谑化简;$RALPH 代币与他无关(其本人声明)。cursed 的”成功标准”(进入 Stack Overflow 调查最爱/最恨语言)截至调研日未实现;cursed 仓库最后 push 为 2025-11,社区接力有限(656 stars)——“任何问题都能用更多 Ralph 循环解决”的说法在 cursed 上尚未被持续验证。(github API,2026-08-24)

---

## 9. 金句集

1. “Ralph is a technique. In its purest form, Ralph is a Bash loop.”——Ralph 是一种技术。最纯粹的形态,就是一个 Bash 循环。(/ralph, 2025-07-14)
2. “That’s the beauty of Ralph - the technique is deterministically bad in an undeterministic world.”——Ralph 之美在于:在一个不确定的世界里,这个技术是确定性地烂。(/ralph)
3. “Each time Ralph does something bad, Ralph gets tuned - like a guitar.”——每次 Ralph 犯错,就给 Ralph 调音——像调吉他一样。(/ralph)
4. “The most high-IQ thing is perhaps the most low-IQ thing: run an agent in a loop.”——最高智商的做法也许正是最低智商的做法:把 agent 放进循环里跑。(/cursed, 2025-09-09)
5. “When data is malloc()‘ed into the LLM’s context window, it cannot be free()‘d unless you create a brand new context window.”——数据一旦 malloc 进 LLM 的上下文窗口,就无法 free,除非开一个全新的窗口。(/gutter, 2025-04-21)
6. “LLMs are mirrors of operator skill.”——LLM 是操作者技能的镜子。(/mirrors, 2025-06-05)
7. “N period on from now, software engineers who haven’t adopted or started exploring software assistants, are frankly not gonna make it.”——从现在起 N 个周期之后,还没采用或开始探索软件助手的工程师,坦白说,不会有出路。(/oh-fuck, 2025-01-13)
8. “no fam, what if you had *1000* AI coworkers that went ham on your entire issue backlog at once”——不是”如果我有一个 AI 同事”——老铁,是如果你有 1000 个 AI 同事同时猛干你的整个 backlog 呢?(引 Anni Betts,/dothings, 2025-02-06)
9. “It’s 300 lines of code running in a loop with LLM tokens. You just keep throwing tokens at the loop, and then you’ve got yourself an agent.”——就是 300 行代码在循环里跑,再往里扔 LLM token。不停地扔,你就有了一个 agent。(/agent, 2025-08-24)
10. “Sonnet is a robotic squirrel that just wants to do tool calls…it biases towards action, which is what makes it agentic.”——Sonnet 是一只只想做 tool call 的机器松鼠……它偏向行动,这正是它 agentic 的原因。(/agent;前身表述”squirrel on cocaine with a chef’s knife”见 Dev Interrupted, 2026-01-24)
11. “Software is now clay on the pottery wheel and if something isn’t right then I just throw it back on the wheel.”——软件如今是陶轮上的黏土,哪里不对,扔回轮上重塑就是。(/loop, 2026-01-17)
12. “but software development is dead - I killed it. Software can now be developed cheaper than the wage of a burger flipper at maccas.”——软件开发已死——是我杀死的。现在开发软件比麦当劳翻汉堡的时薪还便宜。(/loop, 2026-01-17)
13. “Creation is now near-free. Verification/understanding is not, yet. It’s time to engineer away the slop.”——创造已近乎免费,验证与理解还没有。是时候用工程手段清除烂泥了。(/slop, 2026-07-23)
14. “I’m on the loop, not in the loop.”——我在循环之上,而不在循环之中。(/rad, 2026-03-09)
15. “If you aren’t capturing your back-pressure then you are failing as a software engineer.”——如果你没有在捕获你的背压,你作为软件工程师就是失职的。(/pressure, 2026-01-17)
16. “What if the models don’t stop getting good?”——如果模型一直变好、停不下来呢?(/loop, 2026-01-17)

---

## 10. 调研方法与未覆盖项

**方法**:以 ghuntley.com 一手博文为主(经 r.jina.ai 抓取 20+ 篇全文);/stdlib、/specs 两篇被 Ghost 会员墙截断,经 Wayback Machine 2025 年早期快照恢复全文;X 通过本机 twitter CLI 取最新 30 条;GitHub 用 gh api 核实仓库状态与个人资料;社区反响经 exa 语义搜索 + HN Algolia API;三方报道(VentureBeat/The Register/Simon Willison/Tessl/Wojcik)交叉验证时间线;YouTube 仅取元数据未拉字幕。事实/推断已分开标注;“未确认”处均显式标记。

**未覆盖/待深挖**:

- /mirrors、/pressure、/allocations、/miami 等文的会员墙后半部分(Wayback 无完整快照);
- 他在 Amp 官方博客/播客(ampcode.com “Raising an Agent” 等)中的产出细节——未确认;
- YAAP 所称”$300/年中国模型”具体是哪家(节目简介未点名,推测 Kimi K2 或 GLM 系,未确认);
- loom / LatentPtterns 的实现细节(loom 仓库 2026-04 后无公开 push,疑转私有开发,未确认);
- “Minotaur Capital 因 Ralph 做空 Atlassian”的因果链仅有其单方转述+基金季报,未独立核实;
- 其 YouTube 频道视频全文字幕、AI Engineer World’s Fair 2025 演讲实录。

---

## 11. 参考链接全集

**一手(博客,按时间)**

- <https://ghuntley.com/oh-fuck/> (2025-01-13)
- <https://ghuntley.com/dothings/> (2025-02-06)
- <https://ghuntley.com/ngmi/> (2025-02-07)
- <https://ghuntley.com/stdlib/> (2025-02-09;全文经 web.archive.org)
- <https://ghuntley.com/specs/> (2025-03-03;全文经 web.archive.org)
- <https://ghuntley.com/tradecraft/> (2025-03-01)
- <https://ghuntley.com/z80/> (2025-03-17)
- <https://ghuntley.com/subagents/> (2025-04-13)
- <https://ghuntley.com/gutter/> (2025-04-21)
- <https://ghuntley.com/play/> (2025-06-04)
- <https://ghuntley.com/mirrors/> (2025-06-05)
- <https://ghuntley.com/six-month-recap/> (2025-06-17)
- <https://ghuntley.com/cars/> (2025-07-02)
- <https://ghuntley.com/ralph/> (2025-07-14)
- <https://ghuntley.com/allocations/> (2025-08-22)
- <https://ghuntley.com/agent/> (2025-08-24)
- <https://ghuntley.com/cursed/> (2025-09-09)
- <https://ghuntley.com/loop/> (2026-01-17)
- <https://ghuntley.com/pressure/> (2026-01-17)
- <https://ghuntley.com/real/> (2026-01 下旬)
- <https://ghuntley.com/rad/> (2026-03-09)
- <https://ghuntley.com/frontier/> (2026-03-12)
- <https://ghuntley.com/porting/> (2026-03-15)
- <https://ghuntley.com/miami/> (2026-06-27)
- <https://ghuntley.com/slop/> (2026-07-23)
- [https://ghuntley.com/resume/](https://ghuntley.com/resume/)(履历)
- [https://ghuntley.com/now/](https://ghuntley.com/now/)(近况)

**一手(项目/账号)**

- <https://github.com/ghuntley/cursed> 、<https://cursed-lang.org/>
- <https://github.com/ghuntley/loom>
- <https://github.com/ghuntley/how-to-build-a-coding-agent>
- <https://github.com/ghuntley/groundhog>
- <https://latentpatterns.com/>
- <https://x.com/GeoffreyHuntley(ADR> skills:x.com/GeoffreyHuntley/status/2091857264118485467)
- YouTube:The Ralph Wiggum Loop from 1st principles — <https://www.youtube.com/watch?v=4Nna09dG_c0>

**播客/演讲**

- Dev Interrupted #256 — <https://linearb.io/dev-interrupted/podcast/inventing-the-ralph-wiggum-loop> (2026-01-24;视频 <https://www.youtube.com/watch?v=C1YNGy6qusg>)
- YAAP — <https://yaap.podbean.com/e/your-code-doesnt-need-to-be-readable-anymore/> (2026-08-04)
- Everything Is a Factory(AI Engineer Melbourne 2026)— <https://conffab.com/presentation/everything-is-a-factory/>

**三方报道与批评**

- VentureBeat — <https://venturebeat.com/technology/how-ralph-wiggum-went-from-the-simpsons-to-the-biggest-name-in-ai-right-now> (2026-01-06)
- The Register — <https://www.theregister.com/2026/01/27/ralph_wiggum_claude_loops/> (2026-01-27)
- Simon Willison — <https://simonwillison.net/2025/Sep/9/cursed/> (2025-09-09)
- Tom Wojcik — <https://tomwojcik.com/posts/2026-01-15/ralph-claude-code/> (2026-01-15)
- Tessl — <https://tessl.io/blog/unpacking-the-unpossible-logic-of-ralph-wiggumstyle-ai-coding> (2026-01-27)
- Moss Banay(背压)— <https://banay.me/dont-waste-your-backpressure/>
- HN:cursed — <https://news.ycombinator.com/item?id=45180584> 、<https://news.ycombinator.com/item?id=45177133> ;agent workshop — <https://news.ycombinator.com/item?id=45001051>
- YC hackathon field report(repomirror)— <https://github.com/repomirrorhq/repomirror>
- Sourcegraph 入职佐证 — <https://www.linkedin.com/posts/tom-pinckney_some-great-new-faces-joining-at-a-really-activity-7349137164258942980-KAC1> (2025-07-10)
