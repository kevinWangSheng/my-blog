---
title: "Ryan Lopopolo:他如何使用 AI(调研报告)"
summary: "“harness engineering” 一词的提出者 Ryan Lopopolo:团队在 OpenAI 用 5 个月、0 行人写代码让 Codex 生成约 100 万行代码——“Humans steer. Agents execute.”"
publishedAt: "2026-08-24T12:00:00-08:00"
category: "长文"
tags: ["coding-agents","workflow","research"]
parent: ai-10x-developers
---
> 调研日期:2026-08-24 身份锚点:GitHub [lopopolo](https://github.com/lopopolo) · X [@\_lopopolo](https://x.com/_lopopolo)(注意前缀下划线,任务线索中的 @lopopolo 不是他) · 博客 [hyperbo.la](https://hyperbo.la) · Artichoke Ruby 作者

## 1. TL;DR

1. **他是 “harness engineering” 一词的提出者**(“As the guy who coined the term”,[推文 2026-05-03](https://x.com/_lopopolo/status/2051039234346438723)),并且是 OpenAI 官方工程博文《Harness engineering: leveraging Codex in an agent-first world》(2026-02-11)的署名作者。
2. 核心实验:在 OpenAI 内部,他的团队用 5 个月、**0 行人写代码**,让 Codex 生成约 **100 万行代码、约 1500 个 PR**(3 名工程师起步、后扩到 7 人,平均 3.5 PR/人/天),做出一个有内部日活用户的真实产品,估计耗时是手写的 1/10([OpenAI 博文](https://openai.com/index/harness-engineering/))。
3. 他的方法论一句话版:**“Humans steer. Agents execute.”** 工程师的工作从写代码变成”设计环境、指定意图、构建反馈回路”;harness engineering = “very fancy just-in-time context management over long horizon headless agent trajectories”([推文 2026-06-01](https://x.com/_lopopolo/status/2061478505552974207))。
4. 具体抓手高度可复现:AGENTS.md 只当**目录/地图**(约 100 行)而非百科全书、docs/ 作为 system of record、执行计划入库、自定义 lint 把”品味”机械化、reviewer agent 人格化(appsec/reliability/frontend)、PR 必须自带证据(测试、日志、截图、视频)、定期 “doc-gardening”/垃圾回收 agent。
5. 配合编排系统 **Symphony**(OpenAI 2026-04-27 开源,以 SPEC.md 为发行物的 “ghost library”),他的团队达到 **75 PR/人/周**;他的名言:“The end state … is: my life is beach 🏖️ I check linear maybe twice per day”([推文 2026-03-05](https://x.com/_lopopolo/status/2029660475039043913))。
6. 履历(简历 PDF 核实):MIT CS(2007–2012)→ Box → Citadel → Stripe(支付 + AWS 成本优化创始工程师)→ Brex(开发者生产力组 Group TL)→ OpenAI 西雅图(ChatGPT Record、OpenAI Frontier)→ **2026-07-08 宣布加入 Google Cloud 任 Principal Engineer, Agentic GCP**([推文](https://x.com/_lopopolo/status/2074977994356212026),X bio 已核实)。
7. 思想演进有完整弧线:2023-06 他还自称 “AI 怀疑者”,在 nvim 和 ChatGPT 网页间复制粘贴写了 4000 行 Rust([博文](https://hyperbo.la/w/chatgpt-4000/));2025-11 主张”每家公司都该有一支被禁止手写代码的 5 人团队”([推文](https://x.com/_lopopolo/status/1991024524410958066));2026 年已经数月不手写代码。
8. 2025-11-03 他将 Artichoke Ruby 归档,原因之一正是 AI:手写 Rust 的”原始火花”已被 agent 时代稀释,但那段手写经历”makes me effective using coding agents”([博文](https://hyperbo.la/w/winding-down-artichoke-ruby/))。
9. 离开 OpenAI 后,他把方法论整理成公开仓库 [lopopolo/harness-engineering](https://github.com/lopopolo/harness-engineering)(2.5k+ stars),定位是给 agent 喂的 context bundle:“point their agents at my writing … and improve the output of their agents by 100x”。
10. 注意立场:他是 OpenAI/Codex 阵营的实践者(现 Google),不是 Claude Code 用户;但他明确把方法论定义为对模型和 agent 保持黑盒(anthology 仓库同时提供 AGENTS.md 和 CLAUDE.md),绝大多数做法对 Claude Code 直接适用。

## 2. 人物背景

- **教育/履历**(来源:[简历 PDF](https://hyperbo.la/contact/resume/lopopolo.pdf),更新至 Brex 时期):MIT 计算机科学学士(2007–2012);Box 高级工程师(2012–2016);Citadel 平台工程师(2016–2017);Stripe Staff 工程师(2017–2021,先做 AWS 成本优化团队创始工程师——自动化 RI 采购省 $40M+、游戏化省 $70M+,后任 LATAM 支付 Tech Lead,巴西月增利 R$26M);Brex Senior Staff(2021 起,开发者生产力组 5 团队 35 工程师的 Group Tech Lead)。
- **OpenAI 时期**(约 2024 – 2026-07,入职具体时间未确认):西雅图办公室早期工程师。他称 ChatGPT Record(macOS 会议转录功能)是”史上第一个 vibe coded 的功能”——5 人团队用 o1-preview、o3 和极早期 Codex 写 Swift/SwiftUI,全员无 Apple 生产经验,2025-03 alpha 代码完成、2025-06 GA([推文 2026-05-20](https://x.com/_lopopolo/status/2057223578236735518))。之后进入 OpenAI Frontier(企业 agent 平台),主导 harness engineering 实践与传播(Member of Technical Staff)。
- **现职**:Google Cloud Principal Engineer, Agentic GCP(2026-07-08 宣布;X bio 2026-08-24 核实:“Principal Engineer, Agentic GCP @googlecloud • prev @OpenAI”)。注:hyperbo.la 首页 “Current Pursuits” 仍写 OpenAI,是过期信息。
- **开源**:Artichoke Ruby(Rust 实现的 Ruby,2019–2025,RubyConf 2019 演讲,被 O’Reilly《WebAssembly: The Definitive Guide》收录),2025-11 归档;此外维护 intaglio、rand_mt 等 Rust crate,并已给它们”装上 harness”。

## 3. 信息源盘点

| 类型 | 标题 | 链接 | 日期 | 含金量 |
| - | - | - | - | - |
| 官方博文(一手) | Harness engineering: leveraging Codex in an agent-first world | <https://openai.com/index/harness-engineering/> | 2026-02-11 | ★★★★★ 方法论总纲,已读全文 |
| GitHub 仓库(一手) | lopopolo/harness-engineering(anthology + playbooks + 764 条推文 JSON 语料) | <https://github.com/lopopolo/harness-engineering> | 2026-07-18 建 | ★★★★★ 可直接喂给 agent |
| 博客(一手) | The Production Function Changed | <https://hyperbo.la/w/production-function-changed/> | 2026-03-13 | ★★★★★ 个人工作流最具体的一篇 |
| 博客(一手) | Stop Treating Code as the Artifact | <https://hyperbo.la/w/code-is-not-the-artifact/> | 2026-03-13 | ★★★★ ghost library / spec 蒸馏循环 |
| 博客(一手) | Agent Utilization Is the New Performance Ceiling | <https://hyperbo.la/w/agents-agents-agents/> | 2026-03-13 | ★★★★ 利用率思维 + 数字 |
| 博客(一手) | What Does It Mean to Do a Good Job? | <https://hyperbo.la/w/what-does-it-mean-to-do-a-good-job/> | 2026-04-10 | ★★★★ 验证观 + reviewer agent 细节 |
| 博客(一手) | A Lazy Prompt Turned Into a RustSec Advisory | <https://hyperbo.la/w/lazy-prompt-rustsec/> | 2026-03-30 | ★★★★ 可复制的安全 prompt |
| 博客(一手) | Code Reds Need Maintenance Loops / Token Mandates / Software Work Is No Longer Scheduled / Coding Agents for Technical Non-Engineers | hyperbo.la/w/ 各页 | 2026-03\~07 | ★★★ 组织层思考 |
| 博客(一手) | I Wrote 4,000 Lines of Code with ChatGPT in a Weekend | <https://hyperbo.la/w/chatgpt-4000/> | 2023-06-13 | ★★★ 思想起点 |
| 博客(一手) | Winding Down Artichoke Ruby | <https://hyperbo.la/w/winding-down-artichoke-ruby/> | 2025-11 | ★★★ AI 与手艺的关系 |
| X 时间线(一手) | @\_lopopolo 764 条公开推文(2025-11 \~ 2026-07 归档语料 + 实时抓取至 2026-08-24) | <https://x.com/_lopopolo> | 持续 | ★★★★★ 大量操作细节 |
| 播客(二手转述) | Latent Space: Extreme Harness Engineering for Token Billionaires | <https://www.latent.space/p/harness-eng> | 2026-04-07 | ★★★★ 数字与细节丰富;本报告经摘要工具转述,引语未逐字核对 |
| 播客(二手转述) | Aakash Gupta: How PMs Ship 100K Lines of Code at OpenAI | <https://www.news.aakashg.com/p/ryan-lapopolo-podcast> | 2026-05-25 | ★★★ PM/设计师视角;同上转述 |
| 演讲(未看) | AI Engineer Europe keynote / Tessl AI Native DevCon / ODSC / \[un]prompted | <https://www.youtube.com/watch?v=am_oeAoUhew> 等 | 2026-04\~06 | 未确认(未取字幕,内容应与博文重叠) |
| 简历(一手) | Resume PDF | <https://hyperbo.la/contact/resume/lopopolo.pdf> | 更新至 Brex 期 | ★★★★ 履历核实 |

## 4. 核心工作流(具体、可复现)

以下除标注外均出自 [OpenAI 博文](https://openai.com/index/harness-engineering/)或他本人推文/博文。

**约束先行:no manually-written code**。 从空仓库开始(2025-08 底首次 commit),脚手架、CI、格式化规则、乃至第一版 AGENTS.md 全部由 Codex CLI + GPT-5 生成。人为规定”进度只能靠让 Codex 干活取得”,于是每次失败都被转译成同一个问题:“what capability is missing, and how do we make it both legible and enforceable for the agent?”

**知识库:地图,不是千页手册**。

- AGENTS.md 约 100 行,只做目录(“give Codex a map, not a 1,000-page instruction manual”),指向 docs/ 结构化知识库(system of record):设计文档带验证状态、ARCHITECTURE.md 顶层地图、每个领域/层有质量评分文档。
- 计划是一等工件:小改动用轻量临时计划,复杂工作用入库的 execution plans(含进度与决策日志)。
- 机械强制:专门 linter + CI 校验知识库的新鲜度/交叉链接/结构;一个定期 “doc-gardening” agent 扫描过期文档并开修复 PR。
- 原则:“anything it can’t access in-context while running effectively doesn’t exist”——Slack 讨论、Google Docs、脑子里的共识必须搬进仓库。

**架构与品味的机械化**。

- 刚性分层:每个业务域固定分层 Types → Config → Repo → Service → Runtime → UI,横切关注点只能走 Providers 单一入口;用(Codex 自己写的)自定义 linter 和结构化测试强制。
- “taste invariants”:结构化日志、命名规范、文件大小上限等静态强制;**lint 报错信息里直接写补救指令**,给 agent 注入即时 context。
- 边界处强制 parse-don’t-validate,但不指定库(“the model seems to like Zod”)。
- 口号:“enforce boundaries centrally, allow autonomy locally”;代码不合人类审美没关系,“correct, maintainable, and legible to future agent runs” 即达标。

**PR 生命周期:Ralph Wiggum Loop + 证据驱动 review**。

- 单条 prompt 驱动全流程,他的宏写法:`$task $launch-app $local-obs $commit $push $land $github-pr-media`([博文](https://hyperbo.la/w/production-function-changed/));小事直接在 Slack 回 “@Codex do it”。
- Codex 被指示:本地自审 → 请求特定 agent review(本地+云)→ 响应人/agent 反馈 → 循环到所有 reviewer 满意(他明确引用 Geoffrey Huntley 的 Ralph Wiggum Loop)。
- reviewer agent 人格化:frontendarchitect.md、reliabilityengineer.md、appsecengineer.md 等(Aakash 播客转述);为避免 reviewer “无限霸凌” implementer,明文规定 reviewer 偏向放行、只报 P2 以上,implementer 可以 accept-fix / accept-defer / push back([博文](https://hyperbo.la/w/what-does-it-mean-to-do-a-good-job/))。
- **PR 必须自带证据**:测试输出、QA 计划、staging 日志、截图或操作视频;“如果证据不足,就像对同事一样要求补证”。agents.md 还规定**所有用户输入的 prompt 附在 PR 描述里**,让人类互相学习([推文 2026-04-24](https://x.com/_lopopolo/status/2047728593615434154))。
- 人可以 review 但不是必需;merge gate 极少,flaky test 用补跑而非阻塞:“corrections are cheap, and waiting is expensive”。

**让应用对 agent 可见(legibility)**。

- 每个 git worktree 可独立启动一份 app 实例;Chrome DevTools Protocol 接进 agent runtime,配 DOM 快照/截图/导航 skills → agent 自己复现 bug、验证修复、录像。
- 每个 worktree 配一套临时本地可观测栈,agent 用 LogQL 查日志、PromQL 查指标,于是 “ensure service startup completes in under 800ms” 这类 prompt 变得可执行。
- 单次 Codex run 常连续工作 6 小时以上;他的笔记本整夜跑 `caffeinate -sdi`,“riding buckled into the back seat of my SUV”,睡觉时 PR 被写完、审完、合并。

**熵与垃圾回收**。

- 团队曾每周五花 20% 时间手动清 “AI slop”,不可持续 → 把品味写成 “golden principles”(如:优先共享工具包而非手搓 helper;禁止 “YOLO-style” 探测数据形状),再用一组定期后台 Codex 任务扫描偏差、更新质量评分、开小型重构 PR,多数一分钟内可审完并自动合并。“Technical debt is like a high-interest loan … pay it down continuously.”

**Symphony 编排(2026-04-27 开源)**。

- issue-tracker 驱动:轮询任务 → 建隔离 workspace → 跑 agent → 暴露状态,支持大量并发 run,失败 PR 直接进 “rework state” 扔掉重来。效果:GPT-5.2 无 Symphony 时 3–5 PR/人/天,加 Symphony 后约 75 PR/人/周([博文](https://hyperbo.la/w/agents-agents-agents/),截至 2026-03)。
- **ghost library 玩法**:Symphony 以 SPEC.md 为发行物。spec 不是憋出来的,而是蒸馏出来的——“agent 1, create a spec from the existing impl; agent 2 take the spec and implement; agent 3 look at existing impl, spec, and new impl and refine the spec”,循环至 spec 能高保真复现系统([博文](https://hyperbo.la/w/code-is-not-the-artifact/)、[推文 2026-05-04](https://x.com/_lopopolo/status/2051410617937125508))。

**Skills 哲学(与主流用法明显不同)**。

- “我基本不为 workflow 建 skill。可重复的工作是 runbook,那就是普通文档。**我用 skill 教 Codex 该怎么做好这份工作**,而不是步骤清单”——过度约束会杀死 creative reasoning([推文 2026-06-06](https://x.com/_lopopolo/status/2063148351885918623))。
- 每个 session 链接的 skills 不超过 6 个;团队应收敛到 6–10 个反复打磨([推文 2026-07-14](https://x.com/_lopopolo/status/2077149347528261712)、[2026-07-15](https://x.com/_lopopolo/status/2077306653540749667))。
- skills 目录当作 **gitignore 掉的 JIT 动态链接区**:skill 源文件放仓库别处,按团队/任务即时接线。
- “The skills are for the model, not for humans. If you need to invoke a skill, in some sense you have failed”([推文 2026-07-16](https://x.com/_lopopolo/status/2077629953366282318))。
- Codex app automations 同理:automation prompt 只有两句话,runbook 放 docs/automations 下的 markdown,从而 code-reviewed、repo-owned、versioned([推文 2026-04-17](https://x.com/_lopopolo/status/2045245935228510213))。

**Agent 自我改进回路**。

- system prompt 加观测指令:“Please make note of mistakes you make in MISTAKES.md. If you find you wish you had more context or tools, write that down in DESIRES.md. If you learn anything about your env write that down in LEARNINGS.md.”——这是给 harness 工程师看的遥测,不是回灌 context([推文 2026-03-26](https://x.com/_lopopolo/status/2037307669464363433))。
- 元 prompt(纠偏时用):“every bit of steering I have given you is very high signal feedback that you are failing to operate effectively. you must refine your environment so I never give the same feedback twice”([推文 2026-05-12](https://x.com/_lopopolo/status/2054011131572990266))。
- CTF 式技能训练:在 UI 里”埋旗”,用 automations 反复 “ralphing” Codex 攻旗,每次自我反思后 commit 改进自己的 skills([推文 2026-04-22](https://x.com/_lopopolo/status/2047052450604212728))。
- 换模型仪式:“新模型出来我通常花一周调 skills 和本地配置找手感。The model is still my lil guy but it is a different lil guy. Every time.”([推文 2026-04-23](https://x.com/_lopopolo/status/2047378881129410972))

**个人/OSS 项目的轻量版 harness**。

- OSS 仓库模板(rand_mt 已验证,AGENTS.md 结构为:这仓库是什么 → operating loop → 按变更类型路由到 guardrails 文档;CONTRIBUTING.md 服务人+agent 双读者;供应链加固、全部 pin 死、用 Codex + runbook 带冷却期地推进依赖版本)([推文 2026-05-30](https://x.com/_lopopolo/status/2060767456302428343),[repo](https://github.com/artichoke/rand_mt))。
- 家用:Codex 自动升级扫地机器人上的自研 Tailscale arm64 构建,自己设计 canary 验证 ssh 可达再 “prod” 切换,并设为每周 automation([推文 2026-04-19](https://x.com/_lopopolo/status/2045903061290512660));GitHub Actions runner 镜像”永久保持 pinned 且最新”,5 分钟 prompt 解决([推文 2026-07-16](https://x.com/_lopopolo/status/2077904710003228694))。
- 棕地策略:把遗留 Python 服务切块,改写成小型 Rust 包 + PyO3 绑定——强制换语言以切断对”泥球”的依赖,并让静态强制更容易([推文 2026-05-14](https://x.com/_lopopolo/status/2054955223609680303))。

## 5. 思维模型与策略

- **角色反转**:“Harness engineering is a big mindset shift. You are a tool for the model. Not the other way around.”([推文 2026-02-21](https://x.com/_lopopolo/status/2025330852985799052))高配版:给 agent 整个任务闭包,“have it invoke you as a tool iff it needs to”([推文 2026-07-11](https://x.com/_lopopolo/status/2075863856275226709))。
- **稀缺资源重排序**:唯一硬约束是人的同步注意力;其次是 context(“Based on current model architecture, context is fundamentally … the scarce resource”,[推文 2026-03-07](https://x.com/_lopopolo/status/2030356581792293212))。harness engineering 两件事:把全部非功能需求放进可拉取的空间 + 最小化高质量工作的 context 开销。
- **利用率经济学**:“Intelligence deployed from these models is 1:1 with tokens”;目标是每位知识工作者每天提取 1B tokens 的智能([推文 2026-03-07](https://x.com/_lopopolo/status/2030079327422083238));利用率掉在 agent 看不到/摸不着的地方(Datadog、Slack、部署工具、本地环境)——“Idle agents usually mean missing access, missing context, or a human gate”([博文](https://hyperbo.la/w/agents-agents-agents/))。
- **验证观**:“Verification was always the problem.” 每个任务都欠一个从未写下的问题:“What does it mean to do a good job?” 人类过去靠组织设计和共同语境走私这份 spec,模型必须明说。
- **生产函数变了**:代码免费后,资本配置测试对”线下工作”失效——lint 全开、100% 覆盖率、理想中的偏好系统(`on | off | unset` + 可演化默认值)现在”doing it correctly costs the same as doing it shittily”([博文](https://hyperbo.la/w/production-function-changed/));大量工作从”排期项目”降格为”后台任务”([博文](https://hyperbo.la/w/software-work-not-scheduled/))。
- **AI slop 是技能问题**:“AI slop is slang for ‘code I don’t like’. So make it impossible to produce code you don’t like … Write lints and tests that fail”([推文 2026-03-05](https://x.com/_lopopolo/status/2029613271242920342));“识别 5 个 slop 模式,让 Claude 或 Codex 给你写一个 100% 覆盖率的 lint 禁掉它”([推文 2026-06-03](https://x.com/_lopopolo/status/2062259570756505848))。
- **in-distribution 优先**:“boring” 技术对 agent 更友好;训练集里 JSON/HTML 多到难以想象,“this is why CLIs win over MCP”([推文 2026-03-11](https://x.com/_lopopolo/status/2031821445454876896));小依赖直接内化重写(如自研 map-with-concurrency 代替 p-limit)。注:2025-08 他也写过 MCP 解决的是工具发现问题([博文](https://hyperbo.la/w/tool-discovery/)),两者并不矛盾——发现用 MCP 语义,执行偏 CLI。
- **一致性即杠杆**:“Just make all the code the same. Same structure, same patterns, same language, same build system, same docs, same skills”([推文 2026-03-07](https://x.com/_lopopolo/status/2030325081868837216));“all code in the repository is itself a prompt”——六种竞争模式并存会烧掉模型注意力。
- **框架而非规则**:“Using agents effectively requires embracing their stochastic nature and setting up a framework for them to reason rather than giving them a pile of rules”;autocompaction 时代不能假设任何东西留在 context 里,要教 agent”何时、去哪、找什么 context”([推文 2026-06-05](https://x.com/_lopopolo/status/2062950475989725465))。
- **管理学的平移**:他 2023 年写的带人经验《Scaling Myself by Letting My Team Fail》被他直接标注 “Harness engineering is the same”([推文 2026-06-30](https://x.com/_lopopolo/status/2072102011546591295));reviewer/implementer 协商规则、“enforce boundaries centrally, allow autonomy locally” 都是平台组织管理经验的机器版。
- **组织层**:token mandates 是”组织发现机制”——大约只有 5% 的人有能力 “build the machine that builds the machine”,必须找到他们并给无限预算([博文](https://hyperbo.la/w/token-mandates/));code red 应该留下由 agent 长期持有的维护回路(`/goal` 而非 task)([博文](https://hyperbo.la/w/code-reds-need-maintenance-loops/))。

## 6. 可操作技巧清单

1. AGENTS.md 写成约 100 行的地图 + 指针,知识放 docs/,用 CI/linter 强制文档新鲜度,配 doc-gardening agent — [OpenAI 博文](https://openai.com/index/harness-engineering/)。
2. 自定义 lint 的**报错文本里写补救指令**,让 verifier 在 agent 恰好需要时注入 context — 同上 + [博文](https://hyperbo.la/w/production-function-changed/)。
3. 要求 agent 的每个 PR 附证据(测试、日志、截图、视频)+ 附产生它的 prompt — [OpenAI 博文](https://openai.com/index/harness-engineering/)、[推文](https://x.com/_lopopolo/status/2047728593615434154)。
4. reviewer agent 明文规定”偏向合并、只报 P2+“,implementer 可推回,防止 review 死循环 — [博文](https://hyperbo.la/w/what-does-it-mean-to-do-a-good-job/)。
5. 安全审计 prompt 模板:“you are red teaming this repo … you must prove impact or exploitability for anything you report to me”(实战产出 RUSTSEC-2026-0078)— [博文](https://hyperbo.la/w/lazy-prompt-rustsec/)。
6. system prompt 加 MISTAKES.md / DESIRES.md / LEARNINGS.md 三件套,作为 harness 遥测 — [推文](https://x.com/_lopopolo/status/2037307669464363433)。
7. 纠偏元 prompt:“refine your environment so I never give the same feedback twice” — [推文](https://x.com/_lopopolo/status/2054011131572990266)。
8. skill 教”如何做好工作”而不是步骤;每 session ≤6 个;skills 目录做 gitignored JIT 链接区 — [推文](https://x.com/_lopopolo/status/2063148351885918623) 等。
9. spec 蒸馏三角循环(提炼→盲实现→对比修订)制造 “ghost library” — [博文](https://hyperbo.la/w/code-is-not-the-artifact/)。
10. 每 worktree 可启动的 app 实例 + CDP + 临时 observability 栈(LogQL/PromQL),把”验证”交还 agent — [OpenAI 博文](https://openai.com/index/harness-engineering/)。
11. 慢查询等待用一句 “if you get pending, use Python to sleep” 省 3 倍 wall clock——rollout 的退避不该靠模型推理产生 — [推文](https://x.com/_lopopolo/status/2052066301821255929)。
12. 新模型发布后专门花约一周重调 prompts/skills/docs;同家族新版本也一样 — [推文](https://x.com/_lopopolo/status/2047378881129410972)、[推文](https://x.com/_lopopolo/status/2055157677496443281)。
13. 给非工程师铺 “paved lane”:装 uv + 企业级下发 AGENTS.md(use Python, use uv, prefer small scripts)+ pandas/numpy/poppler — [博文](https://hyperbo.la/w/coding-agents-for-technical-non-engineers/)。
14. 用文档里的 mermaid 图(ER 图、时序图)组织信息,人审起来远快于文字墙 — [推文](https://x.com/_lopopolo/status/2048803314683576527)。
15. 让 agent 长期持有目标而非任务:SLO 类工作交给 `/goal` 式持续回路,code red 结束时必须留下回路 — [博文](https://hyperbo.la/w/code-reds-need-maintenance-loops/)。

## 7. 观点演进时间线

- **2023-06**:自称 AI 怀疑者,周末与 ChatGPT 复制粘贴写 4000 行 Rust,结论是”像结对编程,但没有 ego” — [博文](https://hyperbo.la/w/chatgpt-4000/)。2026-03 回看:“模型变强了,但协作模式——context, constraints, iteration, feedback——没变。Build more harness plz.”([推文](https://x.com/_lopopolo/status/2032882451538977204))
- **2024–2025 上半年**(OpenAI 西雅图):ChatGPT Record,“第一个 vibe coded 功能”(2025-03 alpha,2025-06 GA)。
- **2025-08 底**:空仓库开始 no-manually-written-code 实验。
- **2025-08-10**:博文肯定 MCP 的工具发现价值(后期立场转向 CLI 优先)。
- **2025-11**:归档 Artichoke;发出标志性推文”每家公司都该有被禁止手写代码的 5 人团队”。
- **2026-02-11**:OpenAI 官方博文发布,“harness engineering” 出圈;随后 9 小时内让 Codex 把自己博客改造成 agent-legible([推文](https://x.com/_lopopolo/status/2023624441960288278))。
- **2026-03**:博客高产期(Production Function、Ghost Library、Utilization 等);内部 3 周堆出 Symphony,75 PR/人/周;上 Latent Space。
- **2026-04**:AI Engineer Europe 主题演讲;Symphony 开源;robot vacuum 等”harness 生活化”演示。
- **2026-05–06**:skills 哲学系列输出;开始给个人 OSS(rand_mt 等)装 harness;反思”12 个月了 harness engineering 仍然必要且难,Something is broken”([推文](https://x.com/_lopopolo/status/2054967972096283045))。
- **2026-07-08**:加入 Google Cloud(Agentic GCP Principal Engineer);07-18 发布 harness-engineering anthology 仓库,把私有经验开源化为可喂 agent 的语料。
- **2026-08**:话题转向安全 × harness engineering(“Good security programs are SRE; good security programs are harness engineering”,[推文 2026-08-24](https://x.com/_lopopolo/status/2091769352874082554))。

## 8. 争议、局限与翻车点

- **数字口径需小心**:3.5 PR/人/天是 OpenAI 博文口径(5 个月均值);他博客说 GPT-5.2 时代 3–5/天、Symphony 后 75/周;Latent Space 转述有 5–10/天、1B tokens/天(约 $2–3k/天)、构建时间 <1 分钟等,后者未逐字核对。
- **已删推文**:corpus 中唯一被删的帖子(2026-05-02)是”第三方 harness 会被 bitter lesson 掉,我看衰任何不出自模型实验室的 harness——你在和 post-training 作对”。立场敏感(当时他在 OpenAI),删除原因未确认。
- **“几乎不需要 subagents”**:“You almost never want subagents in a world where autocompaction is as good as it is”([推文 2026-05-06](https://x.com/_lopopolo/status/2051892678254854359))——与 Claude Code 社区的重度 subagent 用法相左;但他也承认高质量 subagent 在”agent 调用人类”的反转模式中有用。
- **少人审 + 弱 merge gate** 引来质疑,他的回应:“Nowhere once have I said that I do not spot the agent doing the wrong things. Making the wrong things statically disallowed is the entire point … having done that work is why I can run 75 agents in the first place”([推文 2026-04-17](https://x.com/_lopopolo/status/2044956579653673136));OpenAI 博文也自带 caveat:该结果依赖特定仓库结构与工具投入,“should not be assumed to generalize without similar investment”。
- **对模型的抱怨**:GPT-5 系列”几乎总是字面化解读用户 prompt”,不找 “the prompt behind the prompt”;skill 指令跟随 RL 过强导致 push-pr skill 在合理例外下 100% 拒绝([推文](https://x.com/_lopopolo/status/2030395671166230796));单行纠错不会被泛化到同类问题([推文](https://x.com/_lopopolo/status/2054027190967349685))。
- **未解之谜(他自己承认)**:全 agent 生成系统的架构一致性能否跨年维持;为何 12 个月后 harness engineering 仍必要——“Something is broken”。
- **立场提示**:他先后受雇于 OpenAI 与 Google,对 Codex/自家生态的判断存在利益关联;其 anthology 仓库明言方法论对模型/agent 保持黑盒,可部分对冲这一点。

## 9. 金句集

1. “Humans steer. Agents execute.” — 人类掌舵,agent 执行。([OpenAI 博文](https://openai.com/index/harness-engineering/))
2. “You are a tool for the model. Not the other way around.” — 你是模型的工具,而不是反过来。([推文 2026-02-21](https://x.com/_lopopolo/status/2025330852985799052))
3. “Give Codex a map, not a 1,000-page instruction manual.” — 给 Codex 一张地图,而不是千页说明书。([OpenAI 博文](https://openai.com/index/harness-engineering/))
4. “AI slop is slang for ‘code I don’t like’. So make it impossible to produce code you don’t like.” — “AI slop” 只是”我不喜欢的代码”的俚语。那就让不喜欢的代码根本无法产生。([推文 2026-03-05](https://x.com/_lopopolo/status/2029613271242920342))
5. “In a system where agent throughput far exceeds human attention, corrections are cheap, and waiting is expensive.” — 当 agent 吞吐远超人类注意力,纠错便宜,等待昂贵。([OpenAI 博文](https://openai.com/index/harness-engineering/))
6. “Every company should have a full stack team of 5 building a product who are banned from directly writing code; they must force the agents to do it. In 2 months they will be your most productive team.” — 每家公司都该有一支被禁止手写代码的 5 人全栈团队;两个月后他们会是你最能打的团队。([推文 2025-11-19](https://x.com/_lopopolo/status/1991024524410958066))
7. “I haven’t written code by hand in months. My laptop hums with its lid half closed at night … so a PR or three can get authored, pushed, reviewed, and merged while I’m asleep.” — 我已数月没手写代码。夜里笔记本半合着盖嗡嗡作响……我睡觉时两三个 PR 被写好、推送、审完、合并。([博文](https://hyperbo.la/w/production-function-changed/))
8. “Now doing it correctly costs the same as doing it shittily.” — 现在,把事情做对和做烂成本一样。([博文](https://hyperbo.la/w/production-function-changed/))
9. “Harness engineering is very fancy just in time context management over long horizon headless agent trajectories.” — harness engineering 就是长视界无头 agent 轨迹上的高级即时上下文管理。([推文 2026-06-01](https://x.com/_lopopolo/status/2061478505552974207))
10. “The scarce work is choosing the invariant and deciding whether the proof is sufficient.” — 稀缺的工作是选定不变量,并判断证据是否充分。([博文](https://hyperbo.la/w/production-function-changed/))
11. “Verification was always the problem. AI makes that obvious.” — 验证从来都是那个问题,AI 只是让它显形。([博文](https://hyperbo.la/w/what-does-it-mean-to-do-a-good-job/))
12. “Do the reasoning. Don’t do the tedious thing.” — 做推理,别做苦役。([推文 2026-04-27](https://x.com/_lopopolo/status/2048801220014608849))

## 10. 调研方法与未覆盖项

**方法**:以 GitHub lopopolo + hyperbo.la + Artichoke 为锚定;全文读取 OpenAI 官方博文与 12 篇 hyperbo.la 博文(r.jina.ai);gh api 读取 lopopolo/harness-engineering 仓库(README、AGENTS.md、playbooks、evals、sources)与 artichoke/rand_mt 的 AGENTS.md;下载并分析他自己归档的 764 条推文 JSON 语料(2025-11\~2026-07,含 oembed 验证的 provenance),再用 twitter CLI 实时核实其 X profile 与 2026-08 最新推文;简历 PDF 核实履历;Latent Space 与 Aakash Gupta 播客经 WebFetch 摘要转述(已标注)。

**未覆盖/未确认**:① 4 场演讲视频与 Tessl 播客未取字幕逐字核对(预计与博文高度重叠);② 入职 OpenAI 的确切时间(推断 2024 年,依据 ChatGPT Record 时间线,未确认);③ Latent Space 转述中的 “$2–3k/天 token 开销”、“约 500 npm packages”、“构建 <1 分钟” 等细节未逐字核对;④ 他在 Google Cloud 的具体工作内容(入职仅一个多月,公开信息极少);⑤ 删推的确切原因;⑥ anthology 仓库 docs/ 下 12 个 thesis 的逐篇内容(仅读了索引与路由,该仓库本身即设计为直接喂给 agent 使用)。

## 11. 参考链接全集

- OpenAI 博文:<https://openai.com/index/harness-engineering/> (2026-02-11)
- Symphony 开源发布:<https://openai.com/index/open-source-codex-orchestration-symphony/> (2026-04-27) · <https://github.com/openai/symphony>
- Anthology 仓库:<https://github.com/lopopolo/harness-engineering>
- 博客索引:<https://hyperbo.la/w/> ;关键篇目:production-function-changed / code-is-not-the-artifact / agents-agents-agents / what-does-it-mean-to-do-a-good-job / lazy-prompt-rustsec / code-reds-need-maintenance-loops / token-mandates / software-work-not-scheduled / coding-agents-for-technical-non-engineers / tool-discovery / chatgpt-4000 / winding-down-artichoke-ruby / robot-vacuum-canary-tailscale / harness-engineering-the-blog-build
- X:<https://x.com/_lopopolo> (764 条归档:harness-engineering 仓库 sources/twitter/lopopolo-public-x-2026.json)
- 播客/演讲:<https://www.latent.space/p/harness-eng> (2026-04-07) · <https://www.news.aakashg.com/p/ryan-lapopolo-podcast> (2026-05-25) · <https://tessl.io/podcast/109/> · <https://www.youtube.com/watch?v=am_oeAoUhew> (AI Engineer Europe) · <https://www.youtube.com/watch?v=MFQIKbr1IEo> (Tessl)
- 履历:<https://hyperbo.la/contact/resume/lopopolo.pdf> · <https://www.linkedin.com/in/ryanlopopolo/>
- Artichoke:<https://github.com/artichoke/artichoke> (已归档) · RubyConf 2019: <https://www.youtube.com/watch?v=QMni48MBqFw>
- OSS harness 实例:<https://github.com/artichoke/rand_mt> · RUSTSEC-2026-0078: <https://rustsec.org/advisories/RUSTSEC-2026-0078.html>
