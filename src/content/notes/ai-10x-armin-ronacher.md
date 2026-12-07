---
title: "Armin Ronacher:他如何使用 AI(调研报告)"
summary: "Armin Ronacher 从 AI 怀疑者到重度使用者的弧线:YOLO 模式交任务后放手、把 dev 环境工程置于 prompt 工程之上,以及「code is all you need」的 MCP 批评。"
publishedAt: "2026-08-24T12:00:00-08:00"
category: "长文"
tags: ["coding-agents","workflow","research"]
parent: ai-10x-developers
---
> 调研日期:2026-08-24 信源以一手为主:lucumr.pocoo.org 博文原文(全部核对过原文)、本人 YouTube 演讲字幕、X 时间线、GitHub 仓库。每个关键论断附出处与日期。

## 1. TL;DR

1. **完整的”怀疑者→重度使用者”弧线有明确文字记录**:2023-02 他写下《I Think AI Would Kill my Wife》表达恐惧;2025-06-04 发表《AI Changes Everything》公开宣布转变;2025-09-29 在《90%》中自述新公司基础设施组件 90% 以上代码由 AI 写成(约 4 万行 Go/YAML/Pulumi)。
2. 转变的直接触发点:2025 年 4–5 月被 Peter Steinberger(steipete)安利 Claude Code,从此”掉进 agent 兔子洞”(《A Year of Vibes》2025-12-22、《What Is Plan Mode》2025-12-17)。
3. 他的核心工作流不是”AI 补全”,而是**全权限(YOLO mode)+ 交任务后放手**:`claude --dangerously-skip-permissions`(alias `claude-yolo`),自己在旁边读书、陪娃、写博客,定期 review(2025-06-12《Agentic Coding Recommendations》)。
4. **“让 agent 好用”的核心是 dev 环境工程而非 prompt 工程**:快速工具、Makefile 入口、防重复启动的进程管理器、把一切(含浏览器 console、SQL、注册邮件)写进同一份日志文件让 agent 能 `tail`(博文 + 2025-06-28 演讲)。
5. 他是**最早也最有影响力的 MCP 批评者之一**:主张”code is all you need”——代码可组合、可复用、可审查,MCP 依赖推理、吃上下文(2025-07-03《Tools: Code Is All You Need》);到 2025-12 他把所有 MCP 全部替换成 skills。
6. **语言选择观点被广泛引用**:Go 最适合 agent(test caching、结构化 interface、低生态 churn、“Go is sloppy”);Python 对 agent 反而难(magic、启动慢);2026 年起他”经常用 TypeScript 替代 Python,因为 agent 处理得更好”(2026-02-09《A Language For Agents》)。
7. 2025-03-31 离开工作十年的 Sentry;2026-01-27 公布与 Colin Daymond Hanna 在维也纳共同创立 **Earendil**(公益公司 PBC);2026-05 Mario Zechner 的极简 coding agent **Pi** 并入 Earendil,Pi 是他目前几乎唯一在用的 coding agent。
8. 标志性实验:sloppy-xml-py(2025-06,第一个几乎全 AI 生成并发到 PyPI 的库)、MiniJinja Rust→Go 移植(2026-01,人类只花 45 分钟,agent 跑约 10 小时、$60、220 万 token)。
9. 他从未”全交给机器”:**review 每一行、把每行当自己写的来负责**;明确列出不让 AI 做的事(架构、代码布局、数据库交互的关键决策),所以是 90% 而非 100%。
10. 2026 年他的关注点转向系统性问题:review 成为最终瓶颈、开源 slop 洪水(Pi 外部 PR 只有 8% 最终被合并)、无人监督 harness loop 产出质量倒退、新模型对非 Claude Code 形状工具的 schema 反而更差。

## 2. 人物背景

- 奥地利人,居于维也纳。Flask、Jinja2、Werkzeug、Click 等 Pallets 生态的创造者;Rust 生态中 MiniJinja、insta(快照测试)作者。博客 lucumr.pocoo.org 自 2007 年写作至今;X:@mitsuhiko。
- 2015–2025 在 Sentry 工作十年(VP of Platform,领导内部平台团队,在维也纳建立工程办公室)。2025-03-31 发表《I’m Leaving Sentry》宣布离开创业:“the world has changed a lot in the past decade, and so have I”。(<https://lucumr.pocoo.org/2025/3/31/leaving/>)
- 2026-01-27 公布新公司 **Earendil**(earendil.com):与 Colin Daymond Hanna 共同创立的 Public Benefit Corporation,章程为”craft software and open protocols, strengthen human agency”([https://lucumr.pocoo.org/2026/1/27/earendil/](https://lucumr.pocoo.org/2026/1/27/earendil/)、[https://earendil.com/purpose/](https://earendil.com/purpose/))。产品核心之一是邮件收发基础设施(《90%》:“At its core, it sends and receives emails”),开源了 Postgres durable execution 框架 **Absurd**(github.com/earendil-works/absurd)。2026-05 起 Pi 并入 Earendil([https://lucumr.pocoo.org/2026/5/24/pi-oss/](https://lucumr.pocoo.org/2026/5/24/pi-oss/))。
- 2025 年他写了 36 篇博文(占该博客 2007 年以来总量近 18%),绝大多数与 agentic coding 有关(《A Year of Vibes》2025-12-22)。

## 3. 信息源盘点

| 类型 | 标题 | 链接 | 日期 | 含金量 |
| - | - | - | - | - |
| 博文 | I Think AI Would Kill my Wife | lucumr.pocoo.org/2023/2/17/the-killing-ai/ | 2023-02-17 | ★★★(怀疑期原点) |
| 博文 | How I Use AI: Meet My Promptly Hired Model Intern | lucumr.pocoo.org/2025/1/30/how-i-ai/ | 2025-01-30 | ★★★★(转变前夜快照) |
| 博文 | I’m Leaving Sentry | lucumr.pocoo.org/2025/3/31/leaving/ | 2025-03-31 | ★★★ |
| 博文 | AI Changes Everything | lucumr.pocoo.org/2025/6/4/changes/ | 2025-06-04 | ★★★★★(转变宣言) |
| 博文 | GenAI Criticism and Moral Quandaries | lucumr.pocoo.org/2025/6/10/genai-criticism/ | 2025-06-10 | ★★★ |
| 博文 | Agentic Coding Recommendations | lucumr.pocoo.org/2025/6/12/agentic-coding/ | 2025-06-12 | ★★★★★(工作流圣经) |
| 博文 | My First Open Source AI Generated Library | lucumr.pocoo.org/2025/6/21/my-first-ai-library/ | 2025-06-21 | ★★★★(sloppy-xml 实验) |
| 演讲 | Agentic Coding: The Future of Software Development with Agents | youtube.com/watch?v=nfOVgz_omlU | 2025-06-28 | ★★★★★(全字幕已读) |
| 视频 | Claude Code Fixes Two MiniJinja Issues(实操录屏) | youtube.com/watch?v=sQYXZCUvpIc | 2025-06-07 | ★★★ |
| 博文 | Tools: Code Is All You Need | lucumr.pocoo.org/2025/7/3/tools/ | 2025-07-03 | ★★★★★(MCP 批评核心) |
| 博文 | Agentic Coding Things That Didn’t Work | lucumr.pocoo.org/2025/7/30/things-that-didnt-work/ | 2025-07-30 | ★★★★★(失败清单,少见) |
| 博文 | Your MCP Doesn’t Need 30 Tools: It Needs Code | lucumr.pocoo.org/2025/8/18/code-mcps/ | 2025-08-18 | ★★★★(ubertool 思路) |
| 博文 | 996 | lucumr.pocoo.org/2025/9/4/996/ | 2025-09-04 | ★★(工作文化立场) |
| 博文 | 90% | lucumr.pocoo.org/2025/9/29/90-percent/ | 2025-09-29 | ★★★★★(“90%“一手出处) |
| 博文 | Building an Agent That Leverages Throwaway Code | lucumr.pocoo.org/2025/10/17/code/ | 2025-10-17 | ★★★★(自建 agent 架构) |
| 博文 | Agent Design Is Still Hard | lucumr.pocoo.org/2025/11/21/agents-are-hard/ | 2025-11-21 | ★★★★★(自建 agent 教训) |
| 博文 | Skills vs Dynamic MCP Loadouts | lucumr.pocoo.org/2025/12/13/skills-vs-mcp/ | 2025-12-13 | ★★★★ |
| 博文 | What Actually Is Claude Code’s Plan Mode? | lucumr.pocoo.org/2025/12/17/what-is-plan-mode/ | 2025-12-17 | ★★★ |
| 博文 | A Year Of Vibes | lucumr.pocoo.org/2025/12/22/a-year-of-vibes/ | 2025-12-22 | ★★★★★(年度总结) |
| 博文 | Porting MiniJinja to Go With an Agent | lucumr.pocoo.org/2026/1/14/minijinja-go-port/ | 2026-01-14 | ★★★★★(含完整 session 数据) |
| 博文 | Colin and Earendil | lucumr.pocoo.org/2026/1/27/earendil/ | 2026-01-27 | ★★★ |
| 博文 | Pi: The Minimal Agent Within OpenClaw | lucumr.pocoo.org/2026/1/31/pi/ | 2026-01-31 | ★★★★★(当前工具栈) |
| 博文 | A Language For Agents | lucumr.pocoo.org/2026/2/9/a-language-for-agents/ | 2026-02-09 | ★★★★ |
| 博文 | The Final Bottleneck | lucumr.pocoo.org/2026/2/13/the-final-bottleneck/ | 2026-02-13 | ★★★★ |
| 博文 | AI And The Ship of Theseus | lucumr.pocoo.org/2026/3/5/theseus/ | 2026-03-05 | ★★★ |
| 博文 | Building Pi With Pi | lucumr.pocoo.org/2026/5/24/pi-oss/ | 2026-05-24 | ★★★★(slop 数据) |
| 博文 | The Coming Loop | lucumr.pocoo.org/2026/6/23/the-coming-loop/ | 2026-06-23 | ★★★★(对 loop 化的保留) |
| 博文 | Better Models: Worse Tools | lucumr.pocoo.org/2026/7/4/better-models-worse-tools/ | 2026-07-04 | ★★★★(技术翻车调查) |
| 博文 | Fast and Hard Code / Anger, Anxiety and Agency | lucumr.pocoo.org/2026/8/ | 2026-08-22/24 | ★★★ |
| 播客 | Behind the Commit: AI-Written Code(嘉宾) | rss.com/podcasts/behindthecommit/2545303/ | 2026-02-13 | ★★(未听全文,未确认细节) |
| 仓库 | mitsuhiko/agent-stuff(skills+Pi 扩展)、mitsuhiko/sloppy-xml-py、mitsuhiko/mini-agent、mitsuhiko/pexpect-mcp、earendil-works/absurd、earendil-works/pi | github.com | 2025–2026 | ★★★★(可直接复用) |

## 4. 核心工作流(具体、可复现)

### 4.1 工具栈演进(时间序)

- **2024 – 2025 初**:Cursor 为主力,辅以 Open WebUI + Ollama 本地模型、simonw 的 `llm` CLI、ChatGPT 语音;把 AI 当”实习生”(2025-01-30)。
- **2025-04/05 – 2025 夏**:全面转向 Claude Code。用最便宜的 $100/月 Max 订阅 + **Sonnet**(他当时明确偏好 Sonnet 输出胜过 Opus);IDE 退化成”最后润色”的编辑器,甚至重新用回 Vim(2025-06-12)。
- **2025-09**:Claude Code + Codex 双持——**Codex 固定做 PR 后 code review,Claude 做需要大量工具访问的 debug**(“Claude might find the data, Codex might understand it better”,《90%》)。
- **2025-12**:Amp + Claude Code + Pi 三个并用,给出著名比喻:“Amp feels like the Apple or Porsche of agentic coding tools, Claude Code is the affordable Volkswagen, and Pi is the Hacker’s Open Source choice”(《A Year of Vibes》)。
- **2026-01 至今**:**几乎只用 Pi**(Mario Zechner 写的极简 agent:最短的系统提示词 + 仅 Read/Write/Edit/Bash 四个工具 + 可持久化状态的扩展系统),大量用**语音输入** prompt(2026-01-31《Pi》、2026-01-14 移植实验)。模型按任务切换:MiniJinja 移植用 Opus 4.5 起步、夜间长尾修测试切 GPT-5.2 Codex。

### 4.2 权限与安全姿势

- 全程 YOLO mode:`claude --dangerously-skip-permissions`,alias `claude-yolo`;承认 prompt injection 未解决,风险控制手段是”可以把 dev 环境挪进 Docker”,但实践中他裸跑并盯着看(2025-06-12;演讲:“100% of people that I know that are hooked on Claude just run yolo mode all the time”)。

### 4.3 为 agent 设计 dev 环境(他最独特、最可复现的部分)

工具四原则(2025-06-12):**快**(慢了 agent 会超时放弃)、**对误用友好**(错误信息要指路)、**防 LLM chaos monkey**(“There is no such thing as user error or undefined behavior!”)、**自带可观测性**。具体做法:

1. 关键工具全部收进 `Makefile`:`make dev` 经进程管理器起服务。他 fork 了 shoreman 加 pidfile,第二次启动时报错 “services are already running”——防止 agent 不知道服务已在跑而重复起两份绑同一端口。
2. **所有输出同时落盘成日志文件**,agent 用 `make tail-log` 自查;保证最后 20 行里有关键信息,并告诉它需要更多日志时怎么拿(演讲)。
3. **统一日志流**:把浏览器 console log 经 API 回传服务器,与服务端日志写进同一文件,agent 一次 `tail` 看到前后端时序;SQL 日志同理(演讲)。
4. Debug 模式下注册/登录邮件直接打到 stdout 日志,`CLAUDE.md` 里写明——agent 因此能自己用受控浏览器走完整个注册流程,从日志里捞验证链接(2025-06-12)。
5. `make go-methods`:grep 整个代码库汇总所有方法签名,替代 agent 低效乱 grep(演讲)。
6. 并发系统加”同步点”:工具函数 `reached()` 发事件,外部可 await,替代 agent 靠 sleep 等待(演讲)。
7. CI 调试:让 agent 用 `gh` CLI 建 draft PR、等 CI 失败、读日志、再改——只能在 CI 复现的问题也能进 agentic loop(演讲)。
8. Hooks 替代方案:在 `.claude/interceptors` 放同名假可执行文件(如 `python` 打印 “This project uses uv, please use ‘uv run python’ instead” 后 exit 1),把该目录 preload 到 PATH,比 hooks 更可靠地纠正 agent 行为(2025-07-30)。

### 4.4 编码流程与代码把关

- 架构、schema、系统设计**自己先做**,AI 只当 rubber duck;然后按 **PR 大小切块**交给 agent,主用”agent loop with finishing touches”(prompt 到接近完成再手工收尾),维护一个 merge 前 cleanup 的 todo list(《90%》)。
- **Review 每一行**;明确不让 AI 碰的部分(他知道 AI 到不了他能签字的水平),因此是 90% 不是 100%(《90%》)。
- 技术栈刻意迁就 agent:**raw SQL(含 migration)替代 ORM**(“Seeing the actual SQL in your code and in the database log is powerful”);**OpenAPI spec 先行**,由 spec 代码生成接口层;用 testcontainers 做 Postgres 每测试克隆(Claude 一小时迁完所有测试)(《90%》)。
- 对抗 LLM 恶习:它爱吞错误、爱加过时依赖、爱防御性代码——他坚持强 invariant、让代码大声崩溃;“Almost always, the correct fix is not to handle the bad state, but to make the bad state impossible”(《90%》《Building Pi With Pi》)。

### 4.5 上下文管理

- **不用 plan mode**:改用”让 agent 先问澄清问题→在编辑器里作答→迭代出 markdown handoff 文件”的流程(2025-12-17)。
- **不信 compact**:“If you ever get to the point where you have to compact you’re kind of lost… everything is random”——宁可开新 session(演讲);Pi 的 session 树/分支功能是他的解法:回卷到早先节点开分支,Pi 自动把已完成内容摘要注入(2026-01-14)。
- 95% 的工作流就是”多跟机器说话”:语音输入 + 把思路全倒进 prompt;维护可粘贴的链接集合,把文档提前抓到 git-ignored 目录再引用(2025-07-30)。
- 子代理主要用于调查类任务和上下文隔离;读写混合的并行任务会制造混乱(2025-07-30)。

### 4.6 自动化的纪律(失败清单)

规则:只自动化常做的事;建了自动化却不用,就删掉。评估法:同一任务让它跑三遍,人工看方差(“would I accept the result”)(2025-07-30)。被他删掉/放弃的:大多数 slash commands(/fix-bug、/commit、/add-tests、/fix-nits 等)、hooks、Claude print mode(理念喜欢但可靠性不行)、Anthropic 官方 subagents 功能。保留的典型:改语法错误的 slash command(靠 git status 推断目标文件)。

### 4.7 标志性实验(数据齐全,可对照复现)

- **sloppy-xml-py**(2025-06-21):一条含 `ultrathink`、“分 planning/api stubs/implementation 三步、用 sub agents 省上下文”的 prompt 一发入魂;AI 写了约 1100 行解析器 + 约 1000 行测试,配好 CI 和 PyPI trusted publisher(后者是 Claude 遥控他浏览器点出来的)。
- **MiniJinja Rust→Go 移植**(2026-01-14):以 Rust insta 快照测试为验收标准,lexer→parser→runtime 渐进移植 + skip-list;人类活跃时间约 45 分钟,agent 总计约 10 小时(3 小时有人盯 + 7 小时过夜),34 条 prompt、1386 次工具调用、220 万 token、约 $60 API 成本;agent 自主选择了树遍历解释器 + Go reflection 的不同设计,他接受了(“behavioral porting”);但在”must fail 测试全放弃”“HTML 转义语义回退”上人工拉回。附完整 session transcript 和视频。
- **Earendil 的非编码 agent**(2025-10/11):Pyodide(WASM Python)沙箱 + 虚拟文件系统(文件系统作为唯一资源门户,沙箱本身无网络)+ durable execution(每步 cache key,后来产品化为 Absurd)+ 工具调用后注入 reinforcement 消息 + 显式 cache points(system prompt 后一个、对话头两个随尾部移动)+ output tool 发邮件;主循环用 Haiku/Sonnet(“still the best tool callers”),大文档/PDF/图像子工具用 Gemini 2.5(《Agent Design Is Still Hard》2025-11-21)。

## 5. 思维模型与策略

1. **代码生成优于推理(inference)**:能用生成的脚本重复执行的,绝不让 LLM 每步推理。审查”公式”而不是审查”计算结果”;一次生成、三百次免推理执行(2025-07-03,博客 reST→Markdown 迁移即用”生成 AST 转换器 + 生成 diff 比对器 + LLM 复审差异”三段管线)。
2. **MCP 立场**:不可组合(组合靠推理)、吃上下文;`gh` CLI 完胜 GitHub MCP;人类自己都没法调试 MCP 调用。改良方向是”单工具 MCP = 有状态 Python 解释器”(pexpect-mcp 的 ubertool);终局是 skills——不加载工具定义,只教 agent 怎么用已有的 bash/CLI(2025-07-03、2025-08-18、2025-12-13)。
3. **四个持久原则**:simplicity、stability、observability、smart parallelization(2025-06-12)。
4. **少依赖、多生成**(build it yourself 的延伸);对依赖升级要**比以前更保守**,因为 AI 会沿着过时的”面包屑”继续写(2025-06-12)。
5. **简单代码跑赢聪明代码**:长而清晰的函数名、少继承、“the dumbest possible thing that will work”;权限检查等关键逻辑必须写在 AI 看得见的地方(2025-06-12)。
6. **价值从代码转移到测试与文档**:“A good test suite might actually be worth more than the code”(2026-01-14);由此推论:靠测试套件即可跨语言重写,GPL/版权体系承压(2026-03-05)。
7. **责任不可转移**:review 每一行、当自己写的判断;反对”agent”一词,自造/推广 “clanker”——“Agency lies with humans, not with machines”(2026-05-24 脚注)。
8. **警惕 mental disengagement**:自动化最大的隐性风险是工程师脑子下线,“I tend to overestimate the agent’s capabilities with time. There are real dragons there!”(2025-07-30)。
9. **瓶颈观**:写代码提速后 review 成为最终瓶颈,需要 backpressure(Pi 的 auto-close)或把机器审查前置;但”我一直都是瓶颈,机器没有改变这一点”(2026-02-13)。
10. **对下一层抽象保留态度**:harness-level loops(Ralph 式”我的工作是写 loop”)他自己在乎的代码上不成功;认为长时间无人值守的产出”太防御、太复杂、太局部”,甚至比 2025 秋天更差(2026-06-23)。

## 6. 可操作技巧清单(逐条带出处)

1. `claude --dangerously-skip-permissions` + Docker 隔离(可选)跑 YOLO mode —— lucumr.pocoo.org/2025/6/12/agentic-coding/
2. 新后端项目选 Go:test caching、结构化 interface、低 churn、显式 context —— 同上
3. 工具全进 Makefile;进程管理器写 pidfile 防二次启动;stdout 同时落盘日志 —— 同上
4. Debug 模式把外发邮件打进日志,CLAUDE.md 写明,agent 可自助走完注册流 —— 同上
5. 浏览器 console log 回传进服务器同一日志文件;附 SQL 日志 —— youtube.com/watch?v=nfOVgz_omlU(2025-06-28)
6. 写个 `make go-methods` 之类的代码库摘要工具,替代 agent 乱 grep —— 同上
7. 别等 compact:上下文快满就带着 markdown handoff 重开 session —— 同上
8. 让 agent 用 `gh` 建 draft PR 调 CI —— 同上
9. 用 PATH interceptors(假 `python` 脚本报错指路 `uv run python`)替代 hooks —— lucumr.pocoo.org/2025/7/30/things-that-didnt-work/
10. 自动化守则:只自动化常做的事、不用就删、跑三遍看方差再决定保留 —— 同上
11. 用 raw SQL(含 migration)替代 ORM,SQL 代码与 SQL 日志可互相对照 —— lucumr.pocoo.org/2025/9/29/90-percent/
12. OpenAPI spec 作为唯一事实源,server shim 与 SDK 都从 spec 代码生成 —— 同上
13. 双 agent 配合:一个写(含 debug、工具访问),一个专职 review(他用 Codex CLI)—— 同上
14. testcontainers:migration 跑一次、每测试克隆数据库 —— 同上
15. 大 prompt 模板:`ultrathink` + 分 planning/api stubs/implementation + sub agents 省上下文 —— lucumr.pocoo.org/2025/6/21/my-first-ai-library/
16. 跨语言移植:以快照测试为验收、维护 skip-list、渐进(lexer→parser→runtime)、夜间队列 “continue making all tests pass” —— lucumr.pocoo.org/2026/1/14/minijinja-go-port/
17. 给 agent 一个 tmux skill,即可遥控 LLDB 等一切交互式 CLI —— github.com/mitsuhiko/agent-stuff(skills/tmux);lucumr.pocoo.org/2025/11/21/agents-are-hard/
18. 浏览器自动化不用 MCP:一个基于 CDP 的 skill 即可 —— github.com/mitsuhiko/agent-stuff(skills/web-browser)
19. 自建 agent:显式 cache points(system prompt 后 + 对话头部两个滑动);动态信息(如当前时间)用后置消息注入而非改 system prompt,保住缓存 —— lucumr.pocoo.org/2025/11/21/agents-are-hard/
20. 工具返回时顺带注入 reinforcement(目标提醒/状态变化/失败提示);Claude Code 的 TodoWrite 本质就是自我强化的 echo 工具 —— 同上
21. 易失败子任务丢进 subagent 隔离,只回传成功结果 + 失败路径简报 —— 同上
22. issue 报告模板对抗 slop:只写”我跑了什么/期望什么/发生什么/原始报错”,LLM 分析放评论区;prompt 里明写 “Do not trust analysis written in the issue” —— lucumr.pocoo.org/2026/5/24/pi-oss/

## 7. 观点演进时间线

| 时间 | 状态 | 关键证据 |
| - | - | - |
| 2023-02 | 恐惧/怀疑 | 《I Think AI Would Kill my Wife》:认为给 ChatGPT 接 shell 只会闯祸 |
| 2025-01 | 热心用户,传统用法 | 《How I Use AI》:Cursor/Ollama/llm CLI;“AI 是月月变强的实习生”;厌恶 slop |
| 2025-03 | 离开 Sentry 创业 | 《I’m Leaving Sentry》 |
| 2025-04/05 | 被 Claude Code 击中 | Peter Steinberger 安利;“growing obsession…in April or May”;“catnip for programmers” |
| 2025-06 | 公开转变 + 方法论输出 | 《AI Changes Everything》《Agentic Coding Recommendations》、演讲、sloppy-xml-py |
| 2025-07/08 | 生态批判期 | MCP 批评三部曲前两篇;失败清单 |
| 2025-09 | “90%” 自述 | 《90%》:新公司基础设施 >90% AI 写;Claude+Codex 双持 |
| 2025-10/11 | 自建 agent 深水区 | Pyodide/虚拟文件系统/Absurd;《Agent Design Is Still Hard》 |
| 2025-12 | 稳态与反思 | 三 agent 并用;skills 全面替代 MCP;不用 plan mode;年度总结提出 VCS/review/可观测性三大缺口;开始警惕 parasocial bonds |
| 2026-01 | Pi 独占 + Earendil 公开 | 《Pi》《Colin and Earendil》;MiniJinja 移植;OpenClaw 爆火(其内核即 Pi) |
| 2026-02–05 | 系统性问题 | 《A Language For Agents》《The Final Bottleneck》《Ship of Theseus》《Building Pi With Pi》(slop 数据) |
| 2026-06–08 | 兴奋与不安并存 | 《The Coming Loop》(对 loop 化保留)、《Better Models: Worse Tools》、《Anger, Anxiety and Agency》(“有些日子醒来觉得脚下的地在塌”) |

## 8. 争议、局限与翻车点

- **“90%” 常被断章取义**:原文强调”我不想说服你,只是分享”(I don’t want to convince you)且以”每行都 review、责任全在我”为前提;他同时给出反例——另一个快速原型是”数据库表混乱、markdown 垃圾成堆、emoji 满天飞”的烂摊子(《90%》)。
- **MCP 论战**:他 2025 年全年高调唱衰 MCP,但在年度总结里罕见自省:“I had little to back it up beyond ‘does not work for me.’ Others swore by it.”——承认这是 vibes 而非数据(《A Year of Vibes》)。
- **YOLO mode 风险**:他自己承认 prompt injection 未解决、GitHub issue 里可能埋恶意指令,只是”实践中还没出事”(演讲)。
- **AI 的具体翻车实例(他记录的)**:rate limiter 缺 jitter、存储选择差(“Easy to fix if you know rate limiters, dangerous if you don’t”);不懂 threading/goroutines;爱吞错误、爱旧依赖;“they suck at writing tests”(《90%》)。
- **无人监督 loop 的质量倒退**:2026-06 他认为 hands-off harness(如带 ultracode 的 Claude Code)产出比 2025 秋更差,过度防御、发明坏抽象,“很难看到这方面在进步”(《The Coming Loop》)。
- **新模型反而更差的工具调用**:Opus 4.8 / Sonnet 5 对 Pi 的嵌套 `edits[]` schema 会发明 `requireUnique`、`oldText2` 等不存在的键(某用户 session 中失败率约 20%),旧模型没有此问题;他的假说是后训练过拟合到 Claude Code 形状的扁平工具(《Better Models: Worse Tools》2026-07-04)。
- **开源 slop 洪水(他是受害者也是数据提供者)**:Pi 的 90 天数据——外部 issue/PR 共 3145 个,2504 个被自动关闭;自动关闭的 PR 最终只有约 8% 被合并;“If your clanker shits on someone else’s issue tracker then it’s not the fault of GitHub, it’s yours alone”(《Building Pi With Pi》)。
- **社会性不安**:反对 996 创业文化(2025-09-04);担忧与 AI 工具的 parasocial bonds、“agent psychosis”(2025-12-22、2026-01-18,后者未细读全文);坦承”有些日子觉得解放,有些日子醒来觉得地在塌”(2026-08-24)。

## 9. 金句集(原文 + 译文 + 出处)

1. “Do I program any faster? Not really. But it feels like I’ve gained 30% more time in my day because the machine is doing the work.”——“我写代码更快了吗?没有。但感觉每天多出 30% 的时间,因为机器在干活。“(AI Changes Everything,2025-06-04)
2. “Just two years ago I was convinced AI might kill my wife.”——“仅仅两年前,我还确信 AI 可能会害死我妻子。“(同上,自嘲其 2023 年立场)
3. “Claude Code is catnip for programmers.”——“Claude Code 是程序员的猫薄荷。“(转述朋友,演讲,2025-06-28)
4. “Go is sloppy: Rob Pike famously described Go as suitable for developers who aren’t equipped to handle a complex language. Substitute ‘developers’ with ‘agents’, and it perfectly captures why Go’s simplicity benefits agentic coding.”——“把’开发者’换成’agent’,就完美解释了 Go 的简单为何利于 agentic coding。“(Agentic Coding Recommendations,2025-06-12)
5. “Tools need to be protected against an LLM chaos monkey using them completely wrong. There is no such thing as user error or undefined behavior!”——“工具必须能扛住把它用得完全离谱的 LLM 混沌猴:不存在’用户错误’和’未定义行为’!”(同上)
6. “Observability for agent does not mean OpenTelemetry… It just wants plain and simple text output.”——“对 agent 而言,可观测性不是 OpenTelemetry,它只想要朴素的文本输出。“(演讲,2025-06-28)
7. “From the moment the compact is run everything is random.”——“从执行 compact 那一刻起,一切都是随机的。“(演讲,2025-06-28)
8. “I still treat every line as my responsibility, judged as if I wrote it myself. AI doesn’t change that.”——“我仍把每一行当作自己的责任,像自己写的一样去评判。AI 改变不了这一点。“(90%,2025-09-29)
9. “The fact that I no longer have to write SQL because the AI does it for me is a game changer.”——“我再也不用亲手写 SQL 而由 AI 代劳,这是游戏规则的改变。“(同上)
10. “LLMs can do so much more if you give them the power to write code.”——“给 LLM 写代码的权力,它们能做的事多得多。“(Tools: Code Is All You Need,2025-07-03)
11. “Agency lies with humans, not with machines. Calling these things agents I still believe is a mistake.”——“能动性属于人,不属于机器。把这些东西叫 agent,我始终认为是个错误。“(Building Pi With Pi 脚注,2026-05-24;他偏爱 “clanker”)
12. “I too am the bottleneck now. But you know what? Two years ago, I too was the bottleneck. I was the bottleneck all along.”——“现在我是瓶颈。但两年前我也是瓶颈。我一直都是瓶颈。“(The Final Bottleneck,2026-02-13)

## 10. 调研方法与未覆盖项

**方法**:以 lucumr.pocoo.org 归档页为索引,直接抓取 25+ 篇博文的 markdown 原文(该博客自带 `.md` 源);完整读取 2025-06-28 演讲的 YouTube 自动字幕(约 3.5 万字符);Exa 语义搜索交叉验证;X 时间线拉取一次(timeline 噪音大,以博客为准);GitHub 仓库(agent-stuff、sloppy-xml-py、pexpect-mcp、absurd、pi-mono)仅核对存在性与链接。

**未覆盖/未确认**:

- Behind the Commit 播客(2026-02-13)只读了节目简介,未听全文;其中 “VP of Platform” 头衔来自该简介,博客原文只说”leading our internal platform teams”。
- 《Agent Psychosis: Are We Going Insane?》(2026-01-18)、《LLM APIs are a Synchronization Problem》(2025-11-22)、《We Can Just Measure Things》(2025-06-17)未细读。
- 他 2025 下半年之后的其他演讲(如关于 Pi 的 talk,《Pi》一文提及”After I gave a talk on this recently”)未定位到视频。未确认。
- 推文层面的”90%+ 自述”原始 tweet 未逐条定位(twitter search 不稳定);以《90%》博文为权威一手出处。
- 副博客 dark.ronacher.eu(政治/社会主题)未纳入。
- Earendil 具体产品形态(邮件基础设施之外)公开信息极少,标注为:未确认。

## 11. 参考链接全集

- <https://lucumr.pocoo.org/2023/2/17/the-killing-ai/>
- <https://lucumr.pocoo.org/2025/1/30/how-i-ai/>
- <https://lucumr.pocoo.org/2025/1/24/build-it-yourself/>
- <https://lucumr.pocoo.org/2025/2/20/ugly-code/>
- <https://lucumr.pocoo.org/2025/3/31/leaving/>
- <https://lucumr.pocoo.org/2025/6/4/changes/>
- <https://lucumr.pocoo.org/2025/6/10/genai-criticism/>
- <https://lucumr.pocoo.org/2025/6/12/agentic-coding/>
- <https://lucumr.pocoo.org/2025/6/21/my-first-ai-library/>
- <https://lucumr.pocoo.org/2025/7/3/tools/>
- <https://lucumr.pocoo.org/2025/7/30/things-that-didnt-work/>
- <https://lucumr.pocoo.org/2025/8/18/code-mcps/>
- <https://lucumr.pocoo.org/2025/9/4/996/>
- <https://lucumr.pocoo.org/2025/9/29/90-percent/>
- <https://lucumr.pocoo.org/2025/10/17/code/>
- <https://lucumr.pocoo.org/2025/11/21/agents-are-hard/>
- <https://lucumr.pocoo.org/2025/12/13/skills-vs-mcp/>
- <https://lucumr.pocoo.org/2025/12/17/what-is-plan-mode/>
- <https://lucumr.pocoo.org/2025/12/22/a-year-of-vibes/>
- <https://lucumr.pocoo.org/2026/1/14/minijinja-go-port/>
- <https://lucumr.pocoo.org/2026/1/27/earendil/>
- <https://lucumr.pocoo.org/2026/1/31/pi/>
- <https://lucumr.pocoo.org/2026/2/9/a-language-for-agents/>
- <https://lucumr.pocoo.org/2026/2/13/the-final-bottleneck/>
- <https://lucumr.pocoo.org/2026/3/5/theseus/>
- <https://lucumr.pocoo.org/2026/5/24/pi-oss/>
- <https://lucumr.pocoo.org/2026/6/23/the-coming-loop/>
- <https://lucumr.pocoo.org/2026/7/4/better-models-worse-tools/>
- <https://lucumr.pocoo.org/2026/8/22/fast-hard-code/>
- <https://lucumr.pocoo.org/2026/8/24/anger-anxiety-agency/>
- 演讲:<https://www.youtube.com/watch?v=nfOVgz_omlU> (Agentic Coding: The Future of Software Development with Agents, 2025-06-28)
- 实操录屏:<https://www.youtube.com/watch?v=sQYXZCUvpIc> (Claude Code Fixes Two MiniJinja Issues, 2025-06-07)
- 移植视频:<https://www.youtube.com/watch?v=rqzY8Adxxns;PR:https://github.com/mitsuhiko/minijinja/pull/854>
- 仓库:[https://github.com/mitsuhiko/agent-stuff](https://github.com/mitsuhiko/agent-stuff)、[https://github.com/mitsuhiko/sloppy-xml-py](https://github.com/mitsuhiko/sloppy-xml-py)、[https://github.com/mitsuhiko/pexpect-mcp](https://github.com/mitsuhiko/pexpect-mcp)、[https://github.com/mitsuhiko/mini-agent](https://github.com/mitsuhiko/mini-agent)、[https://github.com/earendil-works/absurd](https://github.com/earendil-works/absurd)、[https://github.com/earendil-works/pi](https://github.com/earendil-works/pi)、[https://github.com/badlogic/pi-mono](https://github.com/badlogic/pi-mono)
- 公司:<https://earendil.com/purpose/;Pi:https://pi.dev/>
- 播客:<https://rss.com/podcasts/behindthecommit/2545303/(2026-02-13)>
- 二手引用:<https://simonwillison.net/2025/Sep/29/armin-ronacher-90/>
