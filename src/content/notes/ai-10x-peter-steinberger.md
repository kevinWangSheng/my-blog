---
title: "Peter Steinberger:他如何使用 AI(调研报告)"
summary: "Peter Steinberger 的「Just talk to it」:3–8 个 codex CLI 实例并行、直接 commit 到 main,明确否定 worktree、subagents 与多 agent 编排框架。"
publishedAt: "2026-08-24T12:00:00-08:00"
category: "长文"
tags: ["coding-agents","workflow","research"]
parent: ai-10x-developers
---
> 调研日期:2026-08-24 调研对象:Peter Steinberger(@steipete),PSPDFKit 创始人、OpenClaw 作者,现 OpenAI 员工 信源约定:本文所有关键论断均附出处 URL;标注「推断」处为调研者综合判断;未查证处标「未确认」。

---

## 1. TL;DR

1. **烧 token 量级全球头部**:OpenAI Codex 负责人 Tibo Sottiaux 公开称他「几个月烧掉 250B+ tokens,大概率是 Codex 全球前 10 用户」(2025-12-27,[https://x.com/thsottiaux/status/2004789121492156583](https://x.com/thsottiaux/status/2004789121492156583));而他靠 4 个 OpenAI 订阅 + 1 个 Anthropic 订阅约 $1k/月实现「基本无限 token」,比 API 计费便宜 5–10 倍([https://steipete.me/posts/just-talk-to-it](https://steipete.me/posts/just-talk-to-it))。
2. **并行但反编排**:常态 3–8 个 codex CLI 实例跑在 3x3 终端网格里、**大多在同一个文件夹**、全部直接 commit 到 main;明确否定 worktree、subagents、多 agent 编排框架、RAG、复杂 slash commands——「Just talk to it」([https://steipete.me/posts/just-talk-to-it](https://steipete.me/posts/just-talk-to-it))。
3. **「编排取代写码」的原始出处**是 2025-06-03《Claude Code is My Computer》:“developers becoming orchestrators of incredibly powerful systems. The skill ceiling rises: syntax fades, system thinking shines”([https://steipete.me/posts/2025/claude-code-is-my-computer](https://steipete.me/posts/2025/claude-code-is-my-computer))。
4. **方法论演进清晰可循**:spec 驱动(2025.5–6,Google AI Studio 写 500 行 SDD)→ plan mode + GPT-5 审计划(2025.8)→ 纯对话式迭代、几乎不写 spec(2025.10 起);到 2025 年底自称「基本不读代码了,只看结构和关键部分」([https://steipete.me/posts/2025/shipping-at-inference-speed](https://steipete.me/posts/2025/shipping-at-inference-speed))。
5. **CLI-first 是他最强的工程主张**:MCP 几乎全部废弃(自己写过 5 个),理由是 context 税;一切工具做成 CLI,agent 第一次调错会看 help 自学,「零 context 成本」([https://steipete.me/posts/just-talk-to-it](https://steipete.me/posts/just-talk-to-it))。
6. **模型立场两次公开倒戈**:2025 上半年是 Claude Code 最著名布道者($200 Max、`--dangerously-skip-permissions`);2025-10-14 公开转投 GPT-5-codex 并系统性批评 Claude Code;但 OpenClaw 运行时至今用 Opus 4.5——「Opus 有灵魂,codex 像干面包」([https://steipete.me/posts/just-talk-to-it](https://steipete.me/posts/just-talk-to-it)、博客仓库 clawdbot.md 草稿)。
7. **OpenClaw 是「把 AI 用到极致」的副产品爆红案例**:2025-11-24 以 Warelay 之名首发(WhatsApp 遥控 Claude Code)→ CLAWDIS → Clawdbot(2026-01-02)→ Moltbot(2026-01-27,Anthropic 商标施压)→ OpenClaw(2026-01-29);今日 GitHub 387,371 stars / 81,336 forks(gh api,2026-08-24;时间线:[https://en.wikipedia.org/wiki/OpenClaw](https://en.wikipedia.org/wiki/OpenClaw))。
8. **他声称 OpenClaw「每一行代码都由 codex 生成或重写,我没有读全部代码」**,并把 PR 重新定义为「Prompt Requests」——review 陌生人 PR 反而比 review 自己 agent 的代码更仔细(博客仓库 clawdbot.md 草稿,github.com/steipete/steipete.me)。
9. **2026-02-14 宣布加入 OpenAI**,“to work on bringing agents to everyone”,OpenClaw 移交基金会保持独立开源;Reuters/TechCrunch/CNBC/Bloomberg/The Verge 均证实([https://steipete.me/posts/2026/openclaw](https://steipete.me/posts/2026/openclaw)、[https://www.reuters.com/business/openclaw-founder-steinberger-joins-openai-open-source-bot-becomes-foundation-2026-02-15/](https://www.reuters.com/business/openclaw-founder-steinberger-joins-openai-open-source-bot-becomes-foundation-2026-02-15/))。
10. **他同时是这场运动最坦诚的「成瘾自述者」**:自称 Claudoholic,把 agent 叫「程序员的老虎机」,凌晨 4 点和同样睡不着的朋友组成「Black Eye Club」([https://steipete.me/posts/just-one-more-prompt](https://steipete.me/posts/just-one-more-prompt))。

---

## 2. 人物背景

- 奥地利人,常驻维也纳/伦敦。2011 年创立 PSPDFKit(iOS/跨平台 PDF SDK,后改名 Nutrient),做了 13 年 CEO/CTO,公司约 70 人,2021 年出售([https://steipete.me/posts/2025/finding-my-spark-again](https://steipete.me/posts/2025/finding-my-spark-again))。
- 出售后严重 burnout,「三年基本没碰电脑,只用手机」,错过了早期 AI 浪潮([https://steipete.me/posts/just-one-more-prompt](https://steipete.me/posts/just-one-more-prompt))。
- 2025 年 4 月前后因试用 AI 编程工具「找回火花」复出,此后 12 个月的产出:VibeTunnel、Vibe Meter、Peekaboo、Poltergeist、llm.codes、oracle、summarize、几十个 CLI,以及 OpenClaw——最后以加入 OpenAI 收尾。他自我定位从「iOS 开发者」变成「builder」:「我一直以为我爱编程,其实我不怀念它。我爱的是造软件」(clawdbot.md 草稿)。
- 技术栈迁移:从纯 Swift/ObjC 到「Swift(Mac)+ Go(CLI)+ TypeScript(Web)」,理由是「语言不重要,生态和模型世界知识密度才重要」([https://steipete.me/posts/2025/shipping-at-inference-speed](https://steipete.me/posts/2025/shipping-at-inference-speed))。
- 2026-02 起就职 OpenAI;其公开 AGENTS.MD 中出现 `steipete-oai` 工作账号、以及「不得泄露内部/预发布模型代号」等条款,推断其工作与 Codex/agent 产品相关([https://github.com/steipete/agent-scripts/blob/main/AGENTS.MD](https://github.com/steipete/agent-scripts/blob/main/AGENTS.MD);具体团队与职级**未确认**)。

---

## 3. 信息源盘点

| 类型 | 标题 | 链接 | 日期 | 含金量 |
| - | - | - | - | - |
| 博客 | The Future of Vibe Coding(3h workshop 实录) | <https://steipete.me/posts/2025/the-future-of-vibe-coding> | 2025-06-01 | ★★★★ 早期 spec 驱动工作流全记录 |
| 博客 | Stop Over-thinking AI Subscriptions | <https://steipete.me/posts/2025/stop-overthinking-ai-subscriptions> | 2025-06-02 | ★★★ 成本模型 |
| 博客 | Claude Code is My Computer | <https://steipete.me/posts/2025/claude-code-is-my-computer> | 2025-06-03 | ★★★★★ 「电脑即 Claude」宣言,orchestrator 论出处 |
| 博客 | Commanding Your Claude Code Army(+Reloaded) | <https://steipete.me/posts/2025/commanding-your-claude-code-army> | 2025-06-05 / 07-03 | ★★★ 多实例管理具体脚本 |
| 博客 | Vibe Meter 2.0(token 计数) | <https://steipete.me/posts/2025/vibe-meter-2-claude-code-usage-calculation> | 2025-06-15 | ★★★ ultrathink/fresh context 技巧 |
| 博客 | VibeTunnel 一周年 | <https://steipete.me/posts/2025/vibetunnel-first-anniversary> | 2025-07-16 | ★★★ 与 Zechner/Ronacher 协作细节 |
| 博客 | Self-Hosting AI Models After Claude’s Usage Limits | <https://steipete.me/posts/2025/self-hosting-ai-models> | 2025-07-31 | ★★★ 限流应对、H200 自建实验 |
| 博客 | Just One More Prompt | <https://steipete.me/posts/just-one-more-prompt> | 2025-08-19 | ★★★★ 成瘾与工作文化自白 |
| 博客 | My Current AI Dev Workflow | <https://steipete.me/posts/2025/optimal-ai-development-workflow> | 2025-08-25 | ★★★★ Claude 时代工作流定型版 |
| 博客 | Just Talk To It | <https://steipete.me/posts/just-talk-to-it> | 2025-10-14 | ★★★★★ 转投 codex 的方法论总纲 |
| 博客 | Shipping at Inference-Speed | <https://steipete.me/posts/2025/shipping-at-inference-speed> | 2025-12-28 | ★★★★★ 年末工作流+config.toml 全文 |
| 博客 | OpenClaw, OpenAI and the future | <https://steipete.me/posts/2026/openclaw> | 2026-02-14 | ★★★★★ 去向官宣 |
| 博客草稿 | clawdbot.md(会议演讲稿,标记 draft) | github.com/steipete/steipete.me 仓库 src/content/blog/2026/clawdbot.md | 2026-01(草稿) | ★★★★★ 最细工作流自述(注意:未正式发表) |
| 访谈 | Mayank 视频访谈(博客有摘要版) | <https://www.youtube.com/watch?v=fu7th5HiADo> / <https://steipete.me/posts/2025/when-ai-meets-madness-peters-16-hour-days> | 2025-06-25 | ★★★★ 口述工作习惯、20x 论 |
| 配置仓库 | 全局 AGENTS.MD / agent-scripts | <https://github.com/steipete/agent-scripts/blob/main/AGENTS.MD> | 持续更新(最后更新 2026-08-24) | ★★★★★ 可直接抄的一手配置 |
| X | @steipete 时间线(约 5 万粉→爆红后更多) | <https://x.com/steipete> | 持续 | ★★★★ 实时思考流 |
| 媒体 | TechCrunch / CNBC / Forbes / Reuters / Wikipedia 对 OpenClaw 与 OpenAI 入职的报道 | 见第 11 节 | 2026-01/02 | ★★★ 第三方交叉验证 |

---

## 4. 核心工作流(具体、可复现)

以下按 2025 年底最后一版稳定工作流(Just Talk To It + Shipping at Inference-Speed + clawdbot 草稿)描述,较早的 Claude 时代差异见第 7 节时间线。

### 4.1 硬件与会话布局

- 一台 40” Dell UltraSharp U4025QW(3840x1620):「4 个 agent 实例 + Chrome 全部同屏可见,不用切窗口」([https://steipete.me/posts/2025/optimal-ai-development-workflow](https://steipete.me/posts/2025/optimal-ai-development-workflow))。
- 终端 Ghostty,3x3 网格布 3–8 个 codex CLI;VS Code 只用来看代码。多数实例**跑在同一个项目文件夹**,实验性方向才另开目录([https://steipete.me/posts/just-talk-to-it](https://steipete.me/posts/just-talk-to-it))。
- 两台 Mac:MacBook Pro 主力 + Jump Desktop 远程 Mac Studio。「有些项目在这台上煮,有些在那台;同一项目不同部分也可分两台机器做,用 git 同步——比 worktree 简单,main 上的漂移很好合」;需要浏览器自动化/弹窗的任务扔给 Studio,旅行时 Studio 上的任务继续跑([https://steipete.me/posts/2025/shipping-at-inference-speed](https://steipete.me/posts/2025/shipping-at-inference-speed))。

### 4.2 任务拆分:blast radius(爆炸半径)

- 每个改动先估「会碰多少文件、要多久」:「可以往代码库扔很多小炸弹,或者一颗 Fat Man 加几颗小的;同时扔多颗大炸弹,就没法做隔离提交,出错也难回退」([https://steipete.me/posts/just-talk-to-it](https://steipete.me/posts/just-talk-to-it))。
- 结构:1 个主项目(全神贯注)+ 若干卫星项目(agent 自己咕嘟);1–2 小时级的大 refactor 留给写作、开会等分心时段并行跑 4 个([https://steipete.me/posts/2025/shipping-at-inference-speed](https://steipete.me/posts/2025/shipping-at-inference-speed))。
- 超时即警报:「当 codex 没有一次做对,或者比我预期的久,我就会起疑——要么我的心智模型错了,要么项目技术债该还了」([https://steipete.me/posts/2025/shipping-at-inference-speed](https://steipete.me/posts/2025/shipping-at-inference-speed))。

### 4.3 计划与提示词

- **不用 plan mode**:「和模型开聊,问问题、让它 google、读代码、一起出 plan,满意后打一句 build 或 write plan to docs/\*.md and build this。plan mode 是给不守指令的旧模型准备的拐棍」([https://steipete.me/posts/2025/shipping-at-inference-speed](https://steipete.me/posts/2025/shipping-at-inference-speed))。
- 复杂设计:让 codex 把讨论写成 spec → 丢给 GPT-5 Pro(chatgpt.com)审 →「意外地经常有更好的主意」→ 把有用部分贴回主 context([https://steipete.me/posts/just-talk-to-it](https://steipete.me/posts/just-talk-to-it))。这一步后来做成了 **oracle** CLI,让 agent 卡住时自己去问 GPT-5 Pro,「一天触发多次,massive unlock」([https://github.com/steipete/oracle](https://github.com/steipete/oracle)、[https://steipete.me/posts/2025/shipping-at-inference-speed](https://steipete.me/posts/2025/shipping-at-inference-speed))。
- 提示词:早期用 Wispr Flow 语音长篇 ramble(Claude 吃这套);codex 时代「1–2 句话 + 一张截图」,50% 的 prompt 带截图,「拖张图进终端写 fix padding 就够了」([https://steipete.me/posts/just-talk-to-it](https://steipete.me/posts/just-talk-to-it))。
- 卡壳触发词:“take your time”、“comprehensive”、“read all code that could be related”、“create possible hypothesis”([https://steipete.me/posts/just-talk-to-it](https://steipete.me/posts/just-talk-to-it))。Claude 时代对应 “think/ultrathink” 分级([https://steipete.me/posts/2025/vibe-meter-2-claude-code-usage-calculation](https://steipete.me/posts/2025/vibe-meter-2-claude-code-usage-calculation))。
- **排队而非编排**:靠 codex 消息队列,想法随来随入队;长任务预先排几条 “continue”,跑完自动忽略多余消息([https://steipete.me/posts/just-talk-to-it](https://steipete.me/posts/just-talk-to-it))。

### 4.4 版本控制与审查

- 直接 commit main,不 revert、不用 checkpoint:「软件像爬山,不是直线上去的,绕着走、偶尔回头,但一直在挪」;自陈前提:**单人项目才这么干**([https://steipete.me/posts/2025/shipping-at-inference-speed](https://steipete.me/posts/2025/shipping-at-inference-speed))。
- agent 自己做原子提交;`/commit` 自定义命令告诉模型「同目录有多个 agent 在干活,只提交你自己改的文件」,配套还有 `/automerge`、`/massageprs`([https://steipete.me/posts/just-talk-to-it](https://steipete.me/posts/just-talk-to-it))。
- 审查方式的演变:2025 年中用 Tower 看 diff、烂了就 revert([https://steipete.me/posts/2025/when-ai-meets-madness-peters-16-hour-days](https://steipete.me/posts/2025/when-ai-meets-madness-peters-16-hour-days))→ 年底「大部分代码不读,盯输出流,读安全相关和关键数据路径,掌握结构即可」([https://steipete.me/posts/2025/shipping-at-inference-speed](https://steipete.me/posts/2025/shipping-at-inference-speed))。2026 年的 AGENTS.MD 里增加了每次提交前跑 `$autoreview`(Codex 审查)的硬规则([https://github.com/steipete/agent-scripts/blob/main/AGENTS.MD](https://github.com/steipete/agent-scripts/blob/main/AGENTS.MD))。
- **测试铁律**:每个 feature/fix 完成后「在同一个 context 里」让模型补测试——「测试质量会好得多,而且大概率顺手挖出实现里的 bug」([https://steipete.me/posts/just-talk-to-it](https://steipete.me/posts/just-talk-to-it)、optimal-ai-development-workflow)。
- 技术债节奏:约 20% 时间做 refactor 日,工具链:`jscpd`(重复代码)、`knip`(死代码)、eslint react-compiler/deprecation 插件、**ast-grep 定制规则挂 git hook 当 codebase linter**([https://steipete.me/posts/just-talk-to-it](https://steipete.me/posts/just-talk-to-it))。

### 4.5 上下文工程

- 每个项目维护 `docs/` 文件夹,配全局 AGENTS 文件里的 `docs-list` 脚本强制模型按主题读文档;「我不为自己设计代码库导航,我为 agent 的工作效率设计」([https://steipete.me/posts/2025/shipping-at-inference-speed](https://steipete.me/posts/2025/shipping-at-inference-speed)、[https://github.com/steipete/agent-scripts/blob/main/scripts/docs-list.ts](https://github.com/steipete/agent-scripts/blob/main/scripts/docs-list.ts))。
- AGENTS.md ≈ 800 行「组织疤痕组织(organizational scar tissue)」,**不是他写的,是 codex 写的**——每次出问题就让模型自己往里记一条简明规则;symlink 成 CLAUDE.md 兼容两家([https://steipete.me/posts/just-talk-to-it](https://steipete.me/posts/just-talk-to-it))。2026 版进一步收敛为「AGENTS.MD 只放硬规则,工作流全部下沉到 skills」([https://github.com/steipete/agent-scripts/blob/main/AGENTS.MD](https://github.com/steipete/agent-scripts/blob/main/AGENTS.MD))。
- **跨项目引用**:「look at ../vibetunnel and do the same for Sparkle changelogs」——已解决过的问题指个路就能 99% 正确移植,新项目脚手架也这么起([https://steipete.me/posts/2025/shipping-at-inference-speed](https://steipete.me/posts/2025/shipping-at-inference-speed))。
- 批量维护:发现新模式后,让 agent「find all my recent go projects and implement this change there too + update changelog」,下次打开项目时改进已在等他验证([https://steipete.me/posts/2025/shipping-at-inference-speed](https://steipete.me/posts/2025/shipping-at-inference-speed))。
- 不复用旧 session、不搞会话检索;GPT-5.2 之后甚至不再为新任务重开 session:「context 满一点反而快,文件都已经加载了」([https://steipete.me/posts/2025/shipping-at-inference-speed](https://steipete.me/posts/2025/shipping-at-inference-speed))。

### 4.6 工具链与配置(2025-12 快照)

- 模型:`gpt-5.2-codex` + `model_reasoning_effort = "high"`,「xhigh 只慢不好,不想思考模式选择,KISS」。`~/.codex/config.toml` 关键项:`tool_output_token_limit = 25000`、`model_auto_compact_token_limit = 233000`(公式:273k 上限 − 工具输出 − 15k 余量)、开启 `unified_exec`(替代 tmux)、`web_search_request`、`skills`([https://steipete.me/posts/2025/shipping-at-inference-speed](https://steipete.me/posts/2025/shipping-at-inference-speed))。
- MCP 仅保留 `chrome-devtools-mcp` 用于闭环 web 调试;其余场景全 CLI:vercel、psql、gh、axiom,「CLAUDE.md 里一行 ‘logs: axiom or vercel cli’ 就够」([https://steipete.me/posts/2025/optimal-ai-development-workflow](https://steipete.me/posts/2025/optimal-ai-development-workflow))。
- 自产工具即工作流:VibeTunnel(浏览器管终端/手机督战 agent)、Peekaboo(macOS 截屏+Accessibility 给 agent 用)、Poltergeist(文件保存即重build 的通用 watcher)、llm.codes(Apple 文档转 llms.txt)、oracle(agent 召唤 GPT-5 Pro)、summarize(万物转 markdown 再总结)。全部 CLI-first。
- 成本侧:2025 年 5 月 $200 Claude Max + 约 $400 o3;2025 年 10 月起 4 个 OpenAI 订阅 + 1 个 Anthropic 订阅 ≈ $1k/月,自研 Vibe Meter/参考 ccusage 估算用量([https://steipete.me/posts/2025/stop-overthinking-ai-subscriptions](https://steipete.me/posts/2025/stop-overthinking-ai-subscriptions)、just-talk-to-it)。

---

## 5. 思维模型与策略

1. **「电脑即 agent」**:Claude Code/codex 不是编码工具而是通用计算机接口——迁移新 Mac、改系统设置、发布开源包、写博客全部用它;为此接受 `--dangerously-skip-permissions` / `--yolo` 的风险,用 Arq 每小时快照兜底([https://steipete.me/posts/2025/claude-code-is-my-computer](https://steipete.me/posts/2025/claude-code-is-my-computer))。
2. **人是瓶颈,所以拒绝全自动**:他反对 Ralph 式「一个大 spec 进、成品出」的编排系统的理由不是能力而是认识论——「我很少事先知道我要造什么。我造一点、玩一玩、摸一摸,想法才长出来。瀑布式概念复现不了这个过程」;「agent 有力量但没有品味,把自己从循环里拿掉,最终会把自己 slop 进死角」(clawdbot.md 草稿)。
3. **直觉是核心资产**:反复强调「develop intuition」——对每类任务该花多久、模型会在哪跌倒形成体感,用这个体感做任务路由和异常检测。反驳「不写代码就感知不到坏架构」:「和 agent 待得够久,你清楚地知道一件事应该花多久;codex 没一次搞定,我立刻起疑」([https://steipete.me/posts/2025/shipping-at-inference-speed](https://steipete.me/posts/2025/shipping-at-inference-speed))。
4. **为模型的世界知识设计**:选依赖先问「这个库流行吗=模型见过吗」;文档结构「越接近模型的训练分布,你的日子越好过。对抗模型是浪费时间和 token」([https://steipete.me/posts/2025/shipping-at-inference-speed](https://steipete.me/posts/2025/shipping-at-inference-speed))。
5. **CLI 是人机共用的通用接口**:MCP 有常驻 context 税(GitHub MCP 一度 \~50k tokens),CLI 零税且自带 help 自举;「几乎所有 MCP 都该是 CLI」([https://steipete.me/posts/just-talk-to-it](https://steipete.me/posts/just-talk-to-it)、peekaboo-2 博文)。
6. **订阅套利观**:「终端用户和模型公司之间没有多少生存空间」——包月订阅比 API 便宜 5–10 倍,第三方 harness(amp/Factory/Conductor 等)没有护城河([https://steipete.me/posts/just-talk-to-it](https://steipete.me/posts/just-talk-to-it))。
7. **公司形态论**:「OpenClaw 是一个人的 show,我比大多数公司发版都快……我卖掉上一家公司时 70 人,有 agent 的话大概能砍到 1/3。只关心代码的人,最终会被会驾驭 agent 的人取代」(clawdbot.md 草稿)。
8. **对争议的态度**:「内容便宜、眼球昂贵的年代,被喷说明有人认真读了,这是赢」(clawdbot.md 草稿,回应 Claude Code is My Computer 在 HN 被喷)。

---

## 6. 可操作技巧清单(逐条带出处)

1. 给每个改动估 blast radius,再决定串行还是并行、要不要单独目录([https://steipete.me/posts/just-talk-to-it](https://steipete.me/posts/just-talk-to-it))。
2. 多实例同目录直接干 main;在 `/commit` 命令里写明「多 agent 共目录,只提交自己改的文件」([https://steipete.me/posts/just-talk-to-it](https://steipete.me/posts/just-talk-to-it))。
3. agent 跑得比预期久就 Esc 打断问 “what’s the status”,按回答选择纠偏/中止/继续;「文件改动是原子的,模型很擅长从断点续走」([https://steipete.me/posts/just-talk-to-it](https://steipete.me/posts/just-talk-to-it))。
4. 拿不准影响面时先说 “give me a few options before making changes”([https://steipete.me/posts/just-talk-to-it](https://steipete.me/posts/just-talk-to-it))。
5. 50% 的 prompt 附截图:UI 问题拖图 + “fix padding” 远快于文字描述([https://steipete.me/posts/just-talk-to-it](https://steipete.me/posts/just-talk-to-it))。
6. feature 完成后**同 context** 补测试,顺带抓 bug([https://steipete.me/posts/2025/optimal-ai-development-workflow](https://steipete.me/posts/2025/optimal-ai-development-workflow))。
7. 让模型往代码里写「保留意图」的注释:“preserve your intent”、“add code comments on tricky parts”,给未来的模型 run 用([https://steipete.me/posts/just-talk-to-it](https://steipete.me/posts/just-talk-to-it))。
8. AGENTS.md 让模型自己维护:出一次问题记一条,视为 scar tissue;别手写([https://steipete.me/posts/just-talk-to-it](https://steipete.me/posts/just-talk-to-it))。
9. 跨项目抄作业:“look at ../project 照此实现”,新项目脚手架同理([https://steipete.me/posts/2025/shipping-at-inference-speed](https://steipete.me/posts/2025/shipping-at-inference-speed))。
10. 每项目 `docs/` + docs-list 脚本强制读文档;常写 “write docs to docs/\*.md” 让模型自己起文件名([https://github.com/steipete/agent-scripts/blob/main/scripts/docs-list.ts](https://github.com/steipete/agent-scripts/blob/main/scripts/docs-list.ts))。
11. ast-grep 自定义规则挂 git hook 当结构化 linter,拦 agent 的坏习惯([https://steipete.me/posts/just-talk-to-it](https://steipete.me/posts/just-talk-to-it))。
12. 长任务预排队几条 “continue” 消息,人走开任务也能跑完([https://steipete.me/posts/just-talk-to-it](https://steipete.me/posts/just-talk-to-it))。
13. 后台进程用 tmux/unified_exec:「模型有海量 tmux 世界知识,一句 run via tmux 就够,不需要自定义 agent md charade」([https://steipete.me/posts/just-talk-to-it](https://steipete.me/posts/just-talk-to-it))。
14. 把「问更强模型」做成工具闭环:oracle CLI 让 agent 卡壳时自动带文件上下文去问 GPT-5 Pro([https://github.com/steipete/oracle](https://github.com/steipete/oracle))。
15. 新点子先做 CLI 再做 GUI/扩展:「先让模型能直接调用并验证输出——闭环;核心对了,一天就能包出 Chrome 扩展」([https://steipete.me/posts/2025/shipping-at-inference-speed](https://steipete.me/posts/2025/shipping-at-inference-speed))。
16. 调 `tool_output_token_limit`(默认太小会静默截断)和 auto-compact 阈值,见 4.6 的 config.toml([https://steipete.me/posts/2025/shipping-at-inference-speed](https://steipete.me/posts/2025/shipping-at-inference-speed))。
17. 手机端只做「收集想法」:codex web/iOS 一句话建任务当短期 issue tracker,回 Mac 再审——刻意不在手机上合并代码,防成瘾([https://steipete.me/posts/just-talk-to-it](https://steipete.me/posts/just-talk-to-it))。
18. GPT 系与 Claude 系提示风格不同:对 GPT 去掉全大写威胁式指令,像对人一样平铺直叙;读 OpenAI 官方 GPT-5 prompting guide([https://steipete.me/posts/just-talk-to-it](https://steipete.me/posts/just-talk-to-it))。
19. 大上下文理解代码库:repo2txt + Gemini 1M context 问答(2025 年 6 月的技巧,现部分被 codex 自身检索取代)([https://steipete.me/posts/2025/understanding-codebases-with-ai-gemini-workflow](https://steipete.me/posts/2025/understanding-codebases-with-ai-gemini-workflow))。
20. 终端标题管理多实例:早期 zsh wrapper 定时改 title,后由 VibeTunnel `vt title` + CLAUDE.md 指令让 Claude 自己汇报在干嘛([https://steipete.me/posts/2025/command-your-claude-code-army-reloaded](https://steipete.me/posts/2025/command-your-claude-code-army-reloaded))。

---

## 7. 观点演进时间线

| 时间 | 事件/观点 | 出处 |
| - | - | - |
| 2021 | 卖掉 PSPDFKit 后 burnout,离开电脑三年 | finding-my-spark-again |
| 2025-04/05 | 复出玩 AI;Cursor 月账单近 $900 | the-future-of-vibe-coding |
| 2025-05-28 | 3 小时直播 workshop:Google AI Studio 写 500 行 SDD → Claude Code 实现(spec 驱动期) | the-future-of-vibe-coding |
| 2025-06-03 | 《Claude Code is My Computer》:yolo 模式宣言 + orchestrator 论;HN 群嘲 | claude-code-is-my-computer |
| 2025-06-16 | 与 Mario Zechner、Armin Ronacher 24 小时 hackathon 造出 VibeTunnel | vibetunnel-turn-any-browser-into-your-mac-terminal |
| 2025-06-25 | Mayank 访谈:「slot machines for programmers」「20x productivity」「3-4 agent 并行」 | when-ai-meets-madness-peters-16-hour-days |
| 2025-07-31 | Claude 改周限流,他探索自托管 Qwen3-Coder-480B(H200),结论仍是 Claude Code 最强 | self-hosting-ai-models |
| 2025-08-19 | 《Just One More Prompt》:公开谈 AI 成瘾 | just-one-more-prompt |
| 2025-08-25 | Claude 时代工作流定型:Ghostty+CC 主力、GPT-5 审计划、1-4 agent 按 blast radius | optimal-ai-development-workflow |
| 2025-09-09 | 创立 Claude Code Anonymous 线下 meetup(伦敦→多城市) | claude-code-anonymous |
| 2025-10-14 | 《Just Talk To It》:全面转投 gpt-5-codex,3-8 并行同目录;批判 plan mode/subagents/plugins/MCP | just-talk-to-it |
| 2025-11-24 | Warelay 首发(WhatsApp 遥控 agent);11-25「Clawd 生日」;后改名 CLAWDIS | Wikipedia OpenClaw 词条、clawdbot.md |
| 2025-12-27 | OpenAI Codex 负责人:「几个月 250B+ tokens,大概率全球前 10」 | x.com/thsottiaux/status/2004789121492156583 |
| 2025-12-28 | 《Shipping at Inference-Speed》:「产量只受推理时间和硬思考限制」「基本不读代码」 | shipping-at-inference-speed |
| 2026-01-02 | 项目定名 Clawdbot,病毒式增长;Moltbook(agent 社交网络)助推 | Wikipedia、CNBC |
| 2026-01-27 | Anthropic 商标施压,凌晨 5 点社区改名 Moltbot | TechCrunch 2026-01-27、openclaw.ai/blog |
| 2026-01-29/30 | 再改名 OpenClaw;Forbes 报道时已 100k+ stars,伴随 typosquat/安全争议 | openclaw.ai/blog/introducing-openclaw、Forbes |
| 2026-02-14/15 | 宣布加入 OpenAI,「让 agent 人人可用」;OpenClaw 转基金会,OpenAI 赞助 | steipete.me/posts/2026/openclaw、Reuters |
| 2026-08 | 仍高频活跃:OpenClaw 387k stars;以 Founding Patron 身份向 DHH 的 Omacom Foundation 捐 $1M(仅 X 信源);当日金句「We need to get away from software that we can’t change with a prompt」 | gh api、x.com/steipete/status/2091923535513928015 |

**模型立场三段论**(方便快速记忆):Claude Code 布道(2025.4–9)→ codex/GPT-5 主力 + 公开批评 Claude Code UX(2025.10–)→ 分层使用:coding 用 codex、通用 agentic/人格化助手用 Opus(「Opus 有灵魂」,2025.12–2026)。

---

## 8. 争议、局限与翻车点

- **安全姿态激进**:长期 `--dangerously-skip-permissions`/`--yolo` 裸奔,自辩「6 个月啥事没有,最坏就是 API key 泄露」(clawdbot.md 草稿)——该风险评估被广泛质疑;OpenClaw 因同样的「全权限」设计遭安全界批评,Malwarebytes 记录了改名潮后立即出现的 typosquat 域名与克隆仓库(Forbes 2026-01-30)。他对 CNBC 承认:「这是需要仔细配置才安全的开源爱好项目,不适合非技术用户」(CNBC 2026-02-02)。
- **与 Anthropic 的摩擦**:Clawdbot 名称被 Anthropic 法务要求更改(TechCrunch 2026-01-27);更早还有 2025 年 7 月 Claude 周限流(他是被社区点名的重度用户群典型)与 12 月「signature flicker」等长期公开吐槽(self-hosting-ai-models、signature-flicker)。
- **「startup slop」事件**:2025-08-02 其博客因 AI 辅助写作被 Lobsters 封禁,引发「工具辅助写作何时算 slop」争论([https://steipete.me/posts/2025/startup-slop](https://steipete.me/posts/2025/startup-slop))。
- **成瘾与极端工时**:自述 16 小时工作日、凌晨 4 点 Black Eye Club、「为了更方便接触毒品而造了 VibeTunnel」;他自己承认这不可持续并刻意做了限制(状态栏显示 session 时长、手机端不合并代码)(just-one-more-prompt)。
- **经典翻车自述**:偷懒 prompt 导致 Claude 把虚拟键盘画进登录界面(「You stupid engine」);Gemini 为了让终端保持前台而执行 `killall Chrome`——「我第一次向一个模型道歉」(when-ai-meets-madness-peters-16-hour-days)。
- **灰色技巧自述**:草稿中直白描述用「编故事」诱导模型绕过反逆向护栏、逆向 EightSleep 等私有 API(clawdbot.md 草稿)——工程上有效,合规与伦理上明显存疑,引用需谨慎。
- **方法论适用边界(他自己承认的)**:commit-to-main/不读代码/无 PR 流程都以「单人项目、个人全责」为前提,「在大团队显然行不通」;其「不看代码也能感知架构」依赖 30 年工程功底,新手直接模仿容易失控(shipping-at-inference-speed、clawdbot.md)。
- **可复现性风险(调研者推断)**:他的结论强绑定其订阅套利(月 $1k 换准无限 token)、超长在线时间和公众影响力(问题能被官方团队看到);普通开发者迁移该工作流时应打折。

---

## 9. 金句集

1. “Your computer isn’t just a computer anymore. It’s Claude. And Claude is absurdly capable.”——你的电脑不再只是电脑,它是 Claude,而 Claude 能干得离谱。(claude-code-is-my-computer,2025-06-03)
2. “This isn’t about AI replacing developers—it’s about developers becoming orchestrators of incredibly powerful systems. The skill ceiling rises: syntax fades, system thinking shines.”——这不是 AI 取代开发者,而是开发者成为强大系统的编排者。技能天花板抬高了:语法退场,系统思维登场。(同上;即「写码让位于编排」的原始出处)
3. “Hi, my name is Peter and I’m a Claudoholic.”——大家好,我叫 Peter,我是个 Claude 成瘾者。(just-one-more-prompt,2025-08-19)
4. “AI was supposed to save time, yet I work more than ever before… One week in AI feels like a month in the real world.”——AI 本该省时间,结果我比以往任何时候都工作得多……AI 圈的一周像现实世界的一个月。(同上)
5. “Don’t waste your time on stuff like RAG, subagents … or other things that are mostly just charade. Just talk to it. Play with it. Develop intuition.”——别把时间浪费在 RAG、subagents 这类表演性的东西上。直接跟它说话。玩它。练直觉。(just-talk-to-it,2025-10-14)
6. “And yes, writing good software is still hard. Just because I don’t write the code anymore doesn’t mean I don’t think hard about architecture, system design, dependencies, features or how to delight users.”——写好软件依然很难。我不再亲手写代码,不代表我不苦思架构、系统设计、依赖、功能和如何取悦用户。(同上)
7. “The amount of software I can create is now mostly limited by inference time and hard thinking.”——我能造多少软件,如今主要受限于推理时间和硬思考。(shipping-at-inference-speed,2025-12-28)
8. “Building software is like walking up a mountain. You don’t go straight up, you circle around it and take turns.”——造软件像登山,不走直线,绕山盘旋。(同上)
9. “Those little monsters are incredibly resourceful - give them access to your system and they’ll just figure things out.”——这些小怪物机智得不可思议——给它们系统权限,它们自己就把事搞定了。(clawdbot.md 草稿,关于 Clawd 自己打通语音消息链路)
10. “The type of person that only cares about the code will eventually be replaced by someone who yields agents.”——只关心代码本身的人,终将被驾驭 agent 的人取代。(clawdbot.md 草稿)
11. “It’s literal catnip. You type it in and something amazing could come out that wows you.”——这是字面意义上的猫薄荷/老虎机:敲下去,可能蹦出让你惊叹的东西。(Mayank 访谈,2025-06-25)
12. “We need to get away from software that we can’t change with a prompt.”——我们得摆脱那些没法用一句 prompt 改掉的软件。(X,2026-08-24,<https://x.com/steipete/status/2091923535513928015>)

---

## 10. 调研方法与未覆盖项

**方法**:以 steipete.me 博客归档 + sitemap 为索引,通读 2025–2026 全部 AI 相关博文(经 r.jina.ai 与博客 GitHub 仓库 raw markdown 双通道);GitHub API 取 OpenClaw/工具仓库实时数据与全局 AGENTS.MD;X CLI 取实时时间线与关键引用推文(共 2 次调用);Exa 搜索交叉验证改名史与 OpenAI 入职(TechCrunch/CNBC/Forbes/Reuters/Wikipedia)。事实均标源;「推断」「未确认」显式标注。

**未覆盖/未确认**:

- 他在 OpenAI 的具体团队、title 与工作内容(仅有其自述使命 + AGENTS.MD 侧证,**未确认**);
- 多个播客/YouTube 长访谈(如 Lex 类长对谈若存在)未拉字幕逐条核对,仅覆盖 Mayank 访谈的官方摘要;
- clawdbot.md 为**未正式发表的演讲草稿**(公开仓库可见),引用时已注明,细节(如「每天 20-30 个 PR」)未经第三方验证;
- OpenClaw Foundation 的法律实体落地状态(Reuters 标题称「becomes foundation」,细节未核);
- Omacom Foundation 捐款仅有 DHH 推文单一信源;
- 其 X 海量单条推文(数千条)未穷尽,金句以博客沉淀版为准。

---

## 11. 参考链接全集

**一手(博客/仓库/X)**

- <https://steipete.me/posts> (归档) / <https://steipete.me/posts/2025/finding-my-spark-again> (2025-06-01)
- <https://steipete.me/posts/2025/the-future-of-vibe-coding> (2025-06-01)
- <https://steipete.me/posts/2025/stop-overthinking-ai-subscriptions> (2025-06-02)
- <https://steipete.me/posts/2025/claude-code-is-my-computer> (2025-06-03)
- <https://steipete.me/posts/2025/commanding-your-claude-code-army> (2025-06-05) / <https://steipete.me/posts/2025/command-your-claude-code-army-reloaded> (2025-07-03)
- <https://steipete.me/posts/2025/vibe-meter-2-claude-code-usage-calculation> (2025-06-15)
- <https://steipete.me/posts/2025/vibetunnel-turn-any-browser-into-your-mac-terminal> (2025-06-16) / <https://steipete.me/posts/2025/vibetunnel-first-anniversary> (2025-07-16)
- <https://steipete.me/posts/2025/understanding-codebases-with-ai-gemini-workflow> (2025-06-25)
- <https://steipete.me/posts/2025/when-ai-meets-madness-peters-16-hour-days> (2025-06-25) / 视频 <https://www.youtube.com/watch?v=fu7th5HiADo>
- <https://steipete.me/posts/2025/peekaboo-2-freeing-the-cli-from-its-mcp-shackles> (2025-07-02)
- <https://steipete.me/posts/2025/self-hosting-ai-models> (2025-07-31)
- <https://steipete.me/posts/2025/startup-slop> (2025-08-02)
- <https://steipete.me/posts/just-one-more-prompt> (2025-08-19)
- <https://steipete.me/posts/2025/optimal-ai-development-workflow> (2025-08-25)
- <https://steipete.me/posts/2025/claude-code-anonymous> (2025-09-09)
- <https://steipete.me/posts/just-talk-to-it> (2025-10-14)
- <https://steipete.me/posts/2025/signature-flicker> (2025-12-17)
- <https://steipete.me/posts/2025/shipping-at-inference-speed> (2025-12-28)
- <https://steipete.me/posts/2026/openclaw> (2026-02-14)
- clawdbot.md 草稿:<https://github.com/steipete/steipete.me> (src/content/blog/2026/clawdbot.md)
- <https://github.com/steipete/agent-scripts> (AGENTS.MD、docs-list.ts) / <https://github.com/steipete/oracle> / <https://github.com/steipete/summarize> / <https://github.com/openclaw/openclaw> / <https://github.com/amantus-ai/vibetunnel>
- <https://gist.github.com/steipete/d3b9db3fa8eb1d1a692b7656217d8655> (agent git 指令) / <https://gist.github.com/steipete/8396e512171d31e934f0013e5651691e> (statusline)
- X:[https://x.com/steipete](https://x.com/steipete);关键推文 <https://x.com/thsottiaux/status/2004789121492156583> (250B tokens)、<https://x.com/steipete/status/2091923535513928015> (2026-08-24)

**二手(媒体/百科)**

- <https://openclaw.ai/blog/introducing-openclaw> (2026-01-29)
- <https://techcrunch.com/2026/01/27/everything-you-need-to-know-about-viral-personal-ai-assistant-clawdbot-now-moltbot/> (2026-01-27)
- <https://www.forbes.com/sites/ronschmelzer/2026/01/30/moltbot-molts-again-and-becomes-openclaw-pushback-and-concerns-grow/> (2026-01-30)
- <https://www.cnbc.com/2026/02/02/openclaw-open-source-ai-agent-rise-controversy-clawdbot-moltbot-moltbook.html> (2026-02-02)
- <https://www.reuters.com/business/openclaw-founder-steinberger-joins-openai-open-source-bot-becomes-foundation-2026-02-15/> (2026-02-15)
- <https://techcrunch.com/2026/02/15/openclaw-creator-peter-steinberger-joins-openai/> (2026-02-15)
- <https://www.theverge.com/ai-artificial-intelligence/879623/openclaw-founder-peter-steinberger-joins-openai> (2026-02-15)
- <https://en.wikipedia.org/wiki/OpenClaw>
- <https://simonwillison.net/2025/Oct/7/vibe-engineering/> (他在 Just Talk To It 中引用的对照观点)
