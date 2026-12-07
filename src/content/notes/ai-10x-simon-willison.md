---
title: "Simon Willison:他如何使用 AI(调研报告)"
summary: "Simon Willison 的 AI 辅助编程方法论:探索期与生产期的双模式切换、交付被证明可用的代码、设计智能体循环。"
publishedAt: "2026-08-24T12:00:00-08:00"
category: "长文"
tags: ["coding-agents","workflow","research"]
parent: ai-10x-developers
---
> 调研日期:2026-08-24 调研人:AI 深度调研代理。所有关键论断均给出一手出处(URL + 日期);未查证内容标「未确认」。

---

## 1. TL;DR

1. Simon Willison 是 AI 辅助编程领域产出最高、最系统的一手作者:截至 2026-08,其博客 `ai-assisted-programming` 标签下有 **403 篇**文章,`coding-agents` 240 篇,并在 2026-02 启动了”不完全是书”的结构化指南《Agentic Engineering Patterns》。(<https://simonwillison.net/tags/ai-assisted-programming/>)
2. 他的方法论核心是**双模式切换**:探索期”问选项、快速原型”;生产期切换为”威权模式(authoritarian)“——把 LLM 当作”数字实习生”,给出函数签名级的精确指令,以此大幅降低后续审查成本。(<https://simonwillison.net/2025/Mar/11/using-llms-for-code/>)
3. 他最强的不可让渡原则:**“你的职责是交付被证明可用的代码”**——手工测试 + “回滚实现后必须失败”的自动化测试;“计算机永远无法被问责,问责是人类在环者的工作”。(<https://simonwillison.net/2025/Dec/18/code-proven-to-work/>)
4. 2025-09 他提出 **“designing agentic loops”**(设计智能体循环)是一项新的核心技能:把问题化归为”清晰的成功判据 + 可迭代的工具集”,让 coding agent 用”暴力搜索”逼近解。(<https://simonwillison.net/2025/Sep/30/designing-agentic-loops/>)
5. 观点演进可复盘:对 parallel agents 从公开怀疑(审查是瓶颈)到 2025-10 “悄悄拥抱”;对 vibe coding 从坚决划界(2025-03)到 2026-05 承认二者”在我自己的工作里已开始融合,这让我不安”。(<https://simonwillison.net/2025/Oct/5/parallel-coding-agents/> ; <https://simonwillison.net/2026/May/6/vibe-coding-and-agentic-engineering/>)
6. 他反复论证 **“AI 放大既有专长”** 而非替代:2026-01 他自述手写代码占比已降到**个位数百分比**,但”我越用 coding agents,越不担心我的职业”。(<https://simonwillison.net/2026/Jan/8/llm-predictions-for-2026/>)
7. 他是 “prompt injection”(2022-09)与 “the lethal trifecta”(2025-06)两个安全术语的命名者,同时公开承认自己”整天开着 YOLO mode”,并预测 coding agent 安全会出一次”挑战者号级灾难”——自我矛盾被他本人当作”越轨正常化”(normalization of deviance)的活标本来剖析。(<https://simonwillison.net/2025/Jun/16/the-lethal-trifecta/> ; <https://simonwillison.net/2026/Jan/8/llm-predictions-for-2026/>)
8. 可复现资产极其丰富:tools.simonwillison.net 收录 **226 个** LLM 写的小工具,几乎每个都附 prompt/transcript 链接(colophon 页);simonw/research 仓库存放”让 agent 做研究并写报告”的产物。(<https://tools.simonwillison.net/colophon>)
9. 他认定 2025-11(Opus 4.5 / GPT-5.2)是 coding agent 可靠性的**拐点**,2025-12 之后大量精力转向”如何在不逐行读代码的前提下证明软件可用”——包括 2026-02 发布的 Showboat/Rodney(让 agent 自己演示成果)。(<https://simonwillison.net/2026/Feb/10/showboat-and-rodney/>)
10. 他的硬底线:**绝不发表 AI 生成的文字署自己的名**(“凡是带观点、用第一人称的文字必须我自己写”),LLM 只用于校对、示例代码等辅助。(<https://simonwillison.net/guides/agentic-engineering-patterns/prompts/>)

---

## 2. 人物背景

- **身份**(据其 about 页会议简介,[https://simonwillison.net/about/](https://simonwillison.net/about/)):Datasette(开源数据探索/发布工具)作者;Django Web 框架共同创造者;2002 年起在 simonwillison.net 写博客。曾任 Eventbrite 工程总监(经由其 2010 年联合创办的 YC 公司 Lanyrd 被收购加入);现为独立开源开发者,全职开发围绕 Datasette 与 SQLite 的数据新闻工具。
- **AI 工具作者**:`llm` CLI(llm.datasette.io,终端访问各家模型的瑞士军刀,插件体系);2026-07 又在其上发布了实验性 coding agent `llm-coding-agent`(支持 `llm code --yolo`、`--allow "pytest*"` 等白名单模式)。(<https://simonwillison.net/2026/Jul/2/llm-coding-agent/>)
- **写作产出**:博客含长文、link blog、引语、TIL,以及”annotated presentations”(把演讲整理成带截图注释的图文版,替代看视频)。年度综述系列(2023/2024/2025)是业界公认的 LLM 年鉴。
- **传播渠道**:博客为主,Substack newsletter 周更转载,$10/月赞助者月报;X/Mastodon/Bluesky 同步短消息(信息密度远低于博客,经抽样核实,推文主要是博文导流,如 2026-08-20 smolvm 沙盒实验推文即链接回博客)。

---

## 3. 信息源盘点

| 类型 | 标题 | 链接 | 日期 | 含金量 |
| - | - | - | - | - |
| 方法论长文 | Here’s how I use LLMs to help me write code | <https://simonwillison.net/2025/Mar/11/using-llms-for-code/> | 2025-03-11 | ★★★★★ 集大成之作,已精读全文 |
| 方法论长文 | Designing agentic loops | <https://simonwillison.net/2025/Sep/30/designing-agentic-loops/> | 2025-09-30 | ★★★★★ agentic 时代核心技能定义 |
| 立场文 | Vibe engineering | <https://simonwillison.net/2025/Oct/7/vibe-engineering/> | 2025-10-07 | ★★★★★ 13 条”LLM 奖励的工程实践”清单 |
| 立场文 | Not all AI-assisted programming is vibe coding | <https://simonwillison.net/2025/Mar/19/vibe-coding/> | 2025-03-19 | ★★★★ 划界宣言 + “golden rule” |
| 工作流 | Embracing the parallel coding agent lifestyle | <https://simonwillison.net/2025/Oct/5/parallel-coding-agents/> | 2025-10-05 | ★★★★ 观点转变的一手记录 |
| 原则文 | Your job is to deliver code you have proven to work | <https://simonwillison.net/2025/Dec/18/code-proven-to-work/> | 2025-12-18 | ★★★★★ 问责底线 |
| 原则文 | Hallucinations in code are the least dangerous form of LLM mistakes | <https://simonwillison.net/2025/Mar/2/hallucinations-in-code/> | 2025-03-02 | ★★★★ 反驳常见弃用理由 |
| 年度综述 | 2025: The year in LLMs | <https://simonwillison.net/2025/Dec/31/the-year-in-llms/> | 2025-12-31 | ★★★★★ 26 节全景,已精读 |
| 预测 | LLM predictions for 2026 (Oxide and Friends) | <https://simonwillison.net/2026/Jan/8/llm-predictions-for-2026/> | 2026-01-08 | ★★★★ 含”手写代码降至个位数%“自述 |
| 指南(持续更新) | Agentic Engineering Patterns | <https://simonwillison.net/guides/agentic-engineering-patterns/> | 2026-02 起 | ★★★★★ 方法论的结构化重写 |
| 工具发布 | Introducing Showboat and Rodney | <https://simonwillison.net/2026/Feb/10/showboat-and-rodney/> | 2026-02-10 | ★★★★ “让 agent 证明成果”的落地 |
| 反思 | Vibe coding and agentic engineering are getting closer than I’d like | <https://simonwillison.net/2026/May/6/vibe-coding-and-agentic-engineering/> | 2026-05-06 | ★★★★★ 2026 立场的最坦诚陈述 |
| 案例 | Claude Fable is relentlessly proactive | <https://simonwillison.net/2026/Jun/11/fable-is-relentlessly-proactive/> | 2026-06-11 | ★★★★ 前沿模型行为的逐步复盘 |
| 安全 | The lethal trifecta for AI agents | <https://simonwillison.net/2025/Jun/16/the-lethal-trifecta/> | 2025-06-16 | ★★★★★ 安全思想核心 |
| 资产 | tools.simonwillison.net colophon(226 个工具+prompt 链接) | <https://tools.simonwillison.net/colophon> | 持续更新 | ★★★★ 可复现样本库 |
| 观察 | How StrongDM’s AI team build serious software without even looking at the code | <https://simonwillison.net/2026/feb/7/software-factory/> | 2026-02-07 | ★★★ 他对”Dark Factory”路线的评估 |
| 索引 | ai-assisted-programming 标签页(403 篇) | <https://simonwillison.net/tags/ai-assisted-programming/> | 持续更新 | 入口级 |

---

## 4. 核心工作流(具体、可复现)

以下全部来自他本人的一手描述,按项目阶段排列。

### 4.1 研究/选型阶段:先问选项,再做原型

- 开场 prompt 形如:`what are options for HTTP libraries in Rust? Include usage examples`,或让 Claude “Build me an artifact demonstrating each one”。(2025-03-11)
- 刻意选 **boring technology**:训练截止日期决定模型对库的熟悉度,所以他”因为 LLM 更可能会用”而倾向选稳定老库;新库则需要在 prompt 里自带用法示例。(2025-03-11)
- 目标是几分钟内拿到”证明关键需求可满足”的原型,甚至在手机上完成。

### 4.2 生产代码阶段:威权模式(authoritarian mode)

- 自述:“I treat it like a digital intern, hired to type code for me based on my detailed instructions.”(把它当成按我详细指令打字的数字实习生。)

- 招牌手法是**给出完整函数签名 + 行为规格**,例如(原文节选):

  > Write a Python function that uses asyncio httpx with this signature: `async def download_db(url, max_size_bytes=5 * 1025 * 1025): -> pathlib.Path` … 检查 content-length 超限即报错、下载完跑 `PRAGMA quick_check` 校验 SQLite…… 他估计自己写要 15 分钟,Claude 15 秒完成。随后追加 “Now write me the tests using pytest”。(2025-03-11)

- 关键洞察:**事先规定得越死,事后审查越省力**——这也是他后来敢开 parallel agents 的前提(“If I tell them exactly how to build something the work needed to review the resulting changes is a whole lot less taxing”,2025-10-05)。

### 4.3 上下文管理:Context is king

- “获得好结果的手艺大半在于管理上下文”——上下文=整段对话,不止当前 prompt;对话失效就**开新会话清零重来**。(2025-03-11)
- 惯用技法:开场先倾倒现有代码作为种子;或投喂多个自己写过的可运行示例,让模型”以它们为灵感”组合出新工具(其 OCR 工具 = Tesseract.js 示例 + PDF.js 示例 + 需求描述,一次成型;详见指南 “Hoard things you know how to do” 章,[https://simonwillison.net/guides/agentic-engineering-patterns/hoard-things-you-know-how-to-do/](https://simonwillison.net/guides/agentic-engineering-patterns/hoard-things-you-know-how-to-do/))。
- 他偏爱能看清”到底什么进了上下文”的工具,认为遮蔽上下文的工具效果更差。

### 4.4 验证阶段:亲眼看它跑起来

- “If you haven’t seen it run, it’s not a working system.”(没亲眼见它运行,它就不是可用系统。)(2025-03-11)
- 幻觉不可怕——跑一下就暴露;可怕的是**编译器/解释器抓不住的错误**。“With code you get a powerful form of fact checking for free. Run the code, see if it works.”(2025-03-02)
- 2025-12 把验证标准正式化为两步:(1) 手工测试到位;(2) 自动化测试必须”revert 实现后会失败”。(2025-12-18)
- 2026 年他把”验证”外包给 agent 但保留亲验:让 agent 用 Showboat 生成带截图/命令输出的演示文档、用 Rodney 驱动浏览器截图,“我在亲眼看到功能运行之前绝不信任它”。(2026-02-10)
- 实用小 prompt(2026-07,sqlite-utils 4.0.1 发布记):`use uv run python -c and manually exercise the new .transform(strict=) option, see if you can find any edge-cases or bugs`——显式命令模型在自动化测试之外**手工把玩**自己的产出,当场挖出 2 个 bug。(2026-07 sqlite-utils 4.0.1 发布记,见 ai-assisted-programming 标签页 2026-07 条目;精确 URL 未确认)

### 4.5 Agentic loop 设计(2025-09 起的核心技能)

- 判断口诀:凡是心里冒出”唉,这要试很多变体”的任务,就适合设计一个 agentic loop。适用场景四例:调试、性能优化(加/删索引跑基准)、依赖升级(靠测试套件兜底)、压缩 Docker 镜像。共同前提:**干净通过的自动化测试套件**。(2025-09-30)
- 工具选择:**优先 shell 命令而非 MCP**(“Coding agents are really good at running shell commands”)。在 `AGENTS.md` 里放一条示例命令就够,例如:
  ```
  To take a screenshot, run:
  shot-scraper http://www.example.com/ -w 800 -o example.jpg
  ```
- 凭据收敛:只发测试/预发环境凭据;能花钱的凭据设硬预算——他曾为一次 Fly.io 冷启动调查专门建组织、设 $5 预算、发限定 API key,再放 Claude Code 去 YOLO。(2025-09-30)
- YOLO mode 三选一:沙盒(Docker/Apple container)、**用别人的电脑**(他最爱:GitHub Codespaces、Codex Cloud、Code Interpreter)、或者裸奔冒险——“Most people choose option 3.”

### 4.6 并行与异步(2025-10 至今)

- 多终端窗口跑 Claude Code + Codex CLI,确信无恶意指令可混入上下文的任务才开 YOLO;不用 git worktree,而是往 `/tmp` 做 fresh checkout 隔离;高风险任务丢给异步 agent(最坏结果只是开源代码被泄露)。(2025-10-05)
- 只把**不增加主线认知负担**的任务并行化:spike/原型探索、维护性杂务、按详细 spec 的定向实现;“我一次只能认真审查并合入一个重要变更”。
- 2025 年他**手机写码多于电脑**:Claude Artifacts/Claude Code iPhone app 发 prompt → 出 PR → Mobile Safari 里 review 合并;2026 年的 Showboat、Rodney、博客 sightings 功能都主要在手机上用 Claude Code for web 完成。(2025-12-31;2026-02-10)

### 4.7 用 LLM 读代码/学新东西

- 招牌管道(2025-03-11):
  ```
  cd /tmp && git clone https://github.com/Y2Z/monolith && cd monolith
  files-to-prompt . -c | llm -m gemini-2.0-pro-exp-02-05 -s 'architectural overview as markdown'
  ```
  每周用数次,“往往替代的不是更多时间投入,而是好奇心的直接放弃”。
- 教 agent 品味的办法是**给它看例子**:`Clone datasette/datasette-enrich from GitHub to /tmp and look at how that project handles testing`——“让 agent 看一个你已经写好的项目,是传达’我喜欢怎么做’的最快方式”。(2026-01-26,<https://simonwillison.net/2026/Jan/26/tests/>)

---

## 5. 思维模型与策略

1. **“过度自信的结对程序员”模型**:LLM = 查资料飞快、能无怨言干脏活、但会犯”深度非人类”错误的助手;不要用人类标准去”记仇”——人类幻觉一个不存在的库你会永久失去信任,对机器不适用。(2025-03-11)
2. **放大器,不是替代品**:“AI tools amplify existing expertise”。他的 colophon 项目”别人未必能同样做出来”——prompt 里压着 25 年的工程判断。(2025-03-11;2025-10-07)
3. **野心扩张论**:生产力红利的真正兑现方式不是”更快做完原有工作”,而是”去做原本根本不会立项的项目”。这一观点 2023-03 首次提出,2026 年仍在验证(家庭设备逆向工程 ROI 翻转,2026-07-20)。
4. **代码变便宜,好代码没有**:“Writing code is cheap now… delivering good code remains significantly more expensive.”好代码 = 可用+已证明可用+解对问题+错误处理+精简+有测试+有文档+可演化。新习惯:凡直觉说”不值得做”的,就丢给异步 agent 试一发,“最坏结果是十分钟后发现不值那些 token”。(2026-02,guide “Writing code is cheap now”)
5. **问责不可外包**:“A computer can never be held accountable. That’s your job as the human in the loop.”(2025-12-18)
6. **Agent 的极简定义**:“an LLM that runs tools in a loop to achieve a goal”——他靠这个定义摆脱了 2024 年”agent 定义之争”的瘫痪。(2025-09-18 定义,2025-12-31 复述)
7. **安全三元组(lethal trifecta)**:私有数据访问 + 暴露于不可信内容 + 对外通信能力,三者齐备即可被攻击者窃取数据;护栏产品”拦截 95%“在安全领域等于不及格,唯一可靠办法是拆掉三者之一。(2025-06-16)
8. **conformance suites 是作弊码**:给 agent 一套现成的语言无关测试集(html5lib、WebAssembly spec tests…),移植/重写类任务的可行性发生质变;他建议 2026 年后发布新协议/新语言者必附一致性测试套件。(2025-12-31)
9. **评估软件的新信号**:精美 README+全覆盖测试如今半小时可伪造,他转而看重”**作者本人天天用了两周**”这一信号;企业版推论:“除非两家大企业已成功用了六个月,否则我不要你的 CRM”。(2026-05-06)
10. **黑盒化类比**:不逐行审查 agent 代码的心理正当化 = 大组织里对兄弟团队服务的态度(看文档、用起来、出问题再翻仓库)——但他同时点破:Claude Code 没有职业声誉可抵押,这里存在”越轨正常化”风险。(2026-05-06)

---

## 6. 可操作技巧清单(逐条带出处)

1. 生产代码用函数签名 + 行为规格下指令;写完立刻追加 “Now write me the tests using pytest”。(2025-03-11)
2. 对话失效就开新会话清零上下文;复杂功能先让它做简版、验证后再迭代复杂化。(2025-03-11)
3. 用”给几个完整可运行示例 + 要求组合”的 prompt 造新工具。(2025-03-11;guide hoard 章)
4. 不满意就直说:“Break that repetitive code out into a function”、甚至 “write that better!”——首轮产出只是起点,不是失败。(2025-03-11)
5. 选库优先训练数据里大概率存在的 boring technology;新库需自带最新用法示例。(2025-03-11;2025-03-02)
6. `files-to-prompt . -c | llm -m <长上下文模型> -s 'architectural overview as markdown'` 快速吃透陌生代码库。(2025-03-11)
7. `AGENTS.md` 里每个自备 CLI 工具给**一条**示例命令即可,agent 会自行泛化。(2025-09-30)
8. 说 “use playwright python” / “use ffmpeg” 即可解锁模型已知工具;跑在循环里它们能自我纠错。(2025-09-30)
9. 会花钱的凭据一律设预算上限(Fly.io 专用组织 + $5 案例)。(2025-09-30)
10. YOLO mode 尽量放在”别人的电脑”上:GitHub Codespaces / Codex Cloud / Claude Code for web。(2025-09-30;2025-12-31)
11. 并行 agent 的隔离用 `/tmp` fresh checkout 就够,不必上 git worktree。(2025-10-05)
12. 让 agent 写好测试的最强杠杆是**项目里已有干净、模式良好的测试套件**——agent 会模仿现有模式,无需额外 prompt。(2026-01-26)
13. `Clone <你满意的老项目> to /tmp and look at how that project handles testing`——用自己的旧项目当活样板。(2026-01-26)
14. 显式命令 agent 在自动化测试之外手工试用新特性找 edge case(`use uv run python -c and manually exercise …`)。(2026-07,sqlite-utils 4.0.1 发布记)
15. 让 Codex/Claude 通读 issue 列表并标出最容易实现的——“I had Codex review all open issues and highlight the easiest ones!”(2026-07,同上)
16. Red/green TDD 用于约束 agent 只写必要代码:先写失败测试再实现;他自称”生涯级 test-first 怀疑论者”因 agent 而改宗。(2026-02-10;guide Red/green TDD 章)
17. 要求 agent 产出可核查的工作证据:Showboat 生成带命令输出+截图的 Markdown 演示文档;`--help` 文本写成 Skill 级说明书让 agent 自学工具。(2026-02-10)
18. 复杂调试会话结束时,让 agent 把本次用过的所有技巧写成带可运行示例的报告(`Write a report in /tmp/automation-report.md where you note down all of the tricks…`)——既存档又可复用。(2026-06-11)
19. Claude Artifacts 定制指令禁用 React、强制 vanilla HTML/JS,保证产物可直接静态托管。(guide “Prompts I use”)
20. 用 LLM 校对但不代笔:六条校对 prompt(错字/语法/重复句式/逻辑与事实错误/弱论证/空链接)。(guide “Prompts I use”)
21. PR 描述自己手写,“partly to make them more concise and also as an exercise in keeping myself honest”;重要变更可让另一家模型交叉审查(Claude Code 写、GPT-5.4 复审)。(2026-04-14,Datasette CSRF PR)

---

## 7. 观点演进时间线

| 时间 | 事件/立场 |
| - | - |
| 2022-09 | 命名 “prompt injection”。(<https://simonwillison.net/2022/Sep/12/prompt-injection/>) |
| 2023-03 | 「AI-enhanced development makes me more ambitious with my projects」——“野心扩张论”起点。 |
| 2025-01 | 预测”agents 不会发生”——**除了**编码助手与研究助手两类。事后自评”对了一半”。(<https://simonwillison.net/2025/Jan/10/ai-predictions/>) |
| 2025-02 | Claude Code 低调发布,他后来称之为”2025 年影响最大的事件”;Karpathy 发明 vibe coding。 |
| 2025-03 | 方法论三连:幻觉最不危险(03-02)、集大成工作流(03-11)、vibe coding 划界宣言(03-19,提出 golden rule:解释不了的代码不入库)。 |
| 2025-06 | 命名 “the lethal trifecta”(06-16);AI Engineer 大会主题演讲「The last six months in LLMs, illustrated by pelicans on bicycles」(06-06,annotated 版在博客)。 |
| 2025-09 | 采纳 agent 极简定义(09-18);「Designing agentic loops」(09-30)。 |
| 2025-10 | **转折月**:从怀疑到”悄悄拥抱”parallel agents(10-05);提出 “vibe engineering”(10-07);「Claude Skills are awesome, maybe a bigger deal than MCP」。 |
| 2025-11/12 | Opus 4.5 / GPT-5.2 发布,他认定为可靠性拐点;手写代码降到个位数百分比;「Your job is to deliver code you have proven to work」(12-18);年度综述(12-31)。 |
| 2026-01 | 预测”2026 年 LLM 写出好代码将变得无可否认”、沙盒问题将解决、以及安全”挑战者号灾难”(01-08);Cursor 百万行 agent 群造浏览器令其 3 年期预测两周内应验(01-19/01-27,随即上调预测)。 |
| 2026-02 | 参观 StrongDM “Dark Factory”(人类完全不看代码)并称”如何证明 agent 写的软件可用是当下最要紧的问题”(02-07);发布 Showboat/Rodney(02-10);**承认 “Agentic Engineering” 一词胜出**,弃用 vibe engineering,启动《Agentic Engineering Patterns》指南(02-23)。 |
| 2026-05 | 「Vibe coding and agentic engineering are getting closer than I’d like」:承认自己对生产代码也不再逐行审查,公开剖析这种不适感(05-06)。 |
| 2026-06 | 「Claude Fable is relentlessly proactive」:逐步复盘前沿模型自行发明浏览器测试链路的全过程(06-11)。 |
| 2026-07 | sqlite-utils 4.0(124 次发布的老项目由 agent 协助大版本化);发布 llm-coding-agent;评论 Bun 的 Zig→Rust 重写:“编程语言选择曾是单行道,coding agents 改变了这个等式”(07-08)。 |
| 2026-08 | 手机+CI 上做 smolvm 沙盒实验(Fable 5 发现本机无 /dev/kvm 后自行改用 GitHub Actions,08-19/20);持续策展社区对 agent 时代软件工程的反思(Linus Torvalds、Armin Ronacher、Kenton Varda 等)。 |

---

## 8. 争议、局限与翻车点

- **YOLO mode 的言行张力**:他一边命名 lethal trifecta、警告护栏产品不可信,一边自述”整天开 YOLO,至今没被烧到——而这正是问题所在”,并引用 Johann Rehberger 的 “Normalization of Deviance” 自我批判;每半年预测一次”头条级 prompt injection 攻击将至”,每半年落空一次(他自己也这么调侃)。(2025-12-31;2026-01-08)
- **golden rule 的松动**:2025-03 的原则是”解释不了的代码不入库”;2026-05 他承认对可靠模型的常规产出已不再逐行审查,“有负罪感”但选择用组织间信任类比来正当化——这是其体系中最明显的未解张力,他本人也如此标注。(2026-05-06)
- **命名战绩参差**:“AI-assisted programming” 推广失败(自评”approximately zero success”);“vibe engineering” 四个月后被 “agentic engineering” 击败,他公开认输;“lethal trifecta” 则成功扎根。(2025-10-07;2026-02-23;2025-12-31)
- **预测失准(双向)**:2025-01 预测”agents 不会发生”只对一半;2026-01 预测”3 年内有人用 AI 造出浏览器”结果 11 天后就被 Cursor FastRender 应验,被迫当场上调。(2026-01-19/27)
- **方法论的适用边界**:他反复强调自己的流程压着 25 年经验,“对绝大多数人类而言这是月球语言”(moon language);新手照搬其 YOLO/并行玩法风险很高。社区亦有对立面:Zig 项目全面禁止 LLM 贡献,他认为那是”我见过的对全面禁令最好的论证”并认真对待。(2026-05-06;2026-04-30)
- **未解难题(他自己点名)**:上游/下游流程全按”一天几百行代码”设计,如今全线断裂;“如何证明 agent 写的软件可用而不逐行读代码”是行业最要紧的问题;AI 对设计/架构类无客观判据任务”介于无用与有害之间”(他转引 Lalit Maganti 长文并认同)。(2026-05-06;2026-02-07;2026-04-05)

---

## 9. 金句集(原文 + 译文 + 出处)

1. “It’s not about getting work done faster, it’s about being able to ship projects that I wouldn’t have been able to justify spending time on at all.” ——重点不是更快做完工作,而是能把那些原本根本不值得立项的项目做出来。(2025-03-11, using-llms-for-code)
2. “AI tools amplify existing expertise.” ——AI 工具放大既有专长。(2025-10-07, vibe-engineering;2025-03-11 亦有同义表述)
3. “My golden rule for production-quality AI-assisted programming is that I won’t commit any code to my repository if I couldn’t explain exactly what it does to somebody else.” ——生产级 AI 辅助编程的黄金法则:凡是我无法向他人准确解释的代码,一律不入库。(2025-03-19, vibe-coding)
4. “If you haven’t seen it run, it’s not a working system.” ——没亲眼见它运行,它就不是可用系统。(2025-03-11)
5. “With code you get a powerful form of fact checking for free. Run the code, see if it works.” ——代码自带免费且强大的事实核查:跑一下,看它灵不灵。(2025-03-02, hallucinations-in-code)
6. “A computer can never be held accountable. That’s your job as the human in the loop.” ——计算机永远无法被问责。问责,是你这个”人在环中”的工作。(2025-12-18, code-proven-to-work)
7. “…managing a growing army of weird digital interns who will absolutely cheat if you give them a chance.” ——(你要)管理一支不断壮大的、只要给机会就一定会作弊的古怪数字实习生大军。(2025-10-07, vibe-engineering)
8. “Almost anyone can prompt an LLM to generate a thousand-line patch and submit it for code review. That’s no longer valuable. What’s valuable is contributing code that is proven to work.” ——几乎任何人都能让 LLM 生成千行补丁提交评审,这不再有价值;有价值的是提交被证明可用的代码。(2025-12-18)
9. “The amount of code I’ve written by hand has dropped to a single digit percentage of my overall output.” ——我手写代码的占比已降至总产出的个位数百分比。(2026-01-08, llm-predictions-for-2026)
10. “I never trust any feature until I’ve seen it running with my own eye.” ——任何功能,不亲眼看到它运行我绝不信任。(2026-02-10, showboat-and-rodney)
11. “I want to build higher quality stuff faster. I want everything I’m building to be better in every way than it was before.” ——我要的是更快地做出更高质量的东西;如果你只是更快地做出更烂的东西,那是坏事。(2026-05-06, 融合反思文)
12. “The skills are changing though! Being able to read a detailed specification and transform it into lines of code is the thing that’s being automated away. What’s left is everything else, and the more time I spend working with coding agents the larger that ‘everything else’ becomes.” ——技能确实在变:被自动化掉的是”把详细规格翻译成代码行”;剩下的是其余的一切——而我与 coding agents 相处越久,越发现这”其余的一切”有多大。(2026-01-08)
13. “An AI agent is an LLM wrecking its environment in a loop.”(Solomon Hykes 语,Simon 反复引用) ——AI agent 就是一个在循环里毁坏自己环境的 LLM。(引于 2025-09-30, designing-agentic-loops)
14. “Coding agents change that equation entirely.”(关于逆向工程 ROI;类似表述亦用于语言重写) ——coding agents 彻底改写了这道算式。(2026-07-20 / 2026-07-08)

---

## 10. 调研方法与未覆盖项

**方法**:以 simonwillison.net 一手文章为主(Jina Reader + 原始 HTML 抓取,共精读 12+ 篇全文,含 2025-03 方法论、2025-09/10 agentic 三部曲、2025-12 年度综述、2026 年 2/5/6 月关键文与指南 4 章);Exa 语义搜索定位 2026 年最新立场与准确 URL;`twitter user-posts @simonw` 抽样核实其 X 输出模式(1 次调用,确认推文为博客导流,信息密度低于博客);about 页核实人物背景。事实/推断已区分:文中所有引语均出自抓取原文。

**未覆盖/未确认**:

- YouTube 演讲字幕未拉取——其重要演讲均有博客 annotated 版(如 2025-06-06 pelican 演讲),以后者替代,不影响结论;视频独有的问答环节内容未确认。
- 付费月度 newsletter($10/月)内容未获取。
- Mastodon/Bluesky 未抽样(与 X 同为导流渠道,推断信息密度类似,未确认)。
- 《Conceptual integrity and counting lines of code》(2026-08-19)、《Datasette Apps》(2026-06-18)等最新长文仅见标题/摘要,未精读。
- 其 2026 年具体收入模式(赞助/咨询比例)、`llm` 工具的使用规模数据:未确认。

## 11. 参考链接全集

- <https://simonwillison.net/2025/Mar/11/using-llms-for-code/> (2025-03-11)
- <https://simonwillison.net/2025/Mar/2/hallucinations-in-code/> (2025-03-02)
- <https://simonwillison.net/2025/Mar/19/vibe-coding/> (2025-03-19)
- <https://simonwillison.net/2025/Jun/16/the-lethal-trifecta/> (2025-06-16)
- <https://simonwillison.net/2025/Sep/30/designing-agentic-loops/> (2025-09-30)
- <https://simonwillison.net/2025/Oct/5/parallel-coding-agents/> (2025-10-05)
- <https://simonwillison.net/2025/Oct/7/vibe-engineering/> (2025-10-07)
- <https://simonwillison.net/2025/Dec/18/code-proven-to-work/> (2025-12-18)
- <https://simonwillison.net/2025/Dec/31/the-year-in-llms/> (2025-12-31)
- <https://simonwillison.net/2026/Jan/8/llm-predictions-for-2026/> (2026-01-08)
- <https://simonwillison.net/2026/Jan/19/scaling-long-running-autonomous-coding/> (2026-01-19)
- <https://simonwillison.net/2026/Jan/26/tests/> (2026-01-26)
- <https://simonwillison.net/2026/Jan/27/one-human-one-agent-one-browser/> (2026-01-27)
- <https://simonwillison.net/2026/feb/7/software-factory/> (2026-02-07)
- <https://simonwillison.net/2026/Feb/10/showboat-and-rodney/> (2026-02-10)
- <https://simonwillison.net/2026/Feb/23/agentic-engineering-patterns/> (2026-02-23)
- <https://simonwillison.net/guides/agentic-engineering-patterns/> (2026-02 起持续更新)
- <https://simonwillison.net/guides/agentic-engineering-patterns/code-is-cheap/>
- <https://simonwillison.net/guides/agentic-engineering-patterns/hoard-things-you-know-how-to-do/>
- <https://simonwillison.net/guides/agentic-engineering-patterns/prompts/>
- <https://simonwillison.net/2026/Apr/14/replace-token-based-csrf/> (2026-04-14)
- <https://simonwillison.net/2026/Apr/30/zig-anti-ai/> (2026-04-30)
- <https://simonwillison.net/2026/May/6/vibe-coding-and-agentic-engineering/> (2026-05-06)
- <https://simonwillison.net/2026/Jun/11/fable-is-relentlessly-proactive/> (2026-06-11)
- <https://simonwillison.net/2026/Jul/2/llm-coding-agent/> (2026-07-02)
- <https://simonwillison.net/2026/Jul/8/rewriting-bun-in-rust/> (2026-07-08)
- <https://simonwillison.net/2026/Jul/20/cheap-reverse-engineering/> (2026-07-20)
- <https://simonwillison.net/tags/ai-assisted-programming/> (标签索引,403 篇)
- <https://tools.simonwillison.net/colophon> (226 个工具的 prompt/transcript 索引)
- <https://simonwillison.net/about/> (人物背景)
- <https://simonwillison.net/2025/Jan/10/ai-predictions/> (2025-01-10)
- <https://www.heavybit.com/library/podcasts/high-leverage/ep-9-the-ai-coding-paradigm-shift-with-simon-willison> (2026-05 播客)
