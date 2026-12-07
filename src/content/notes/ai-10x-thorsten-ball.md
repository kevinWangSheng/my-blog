---
title: "Thorsten Ball:他如何使用 AI(调研报告)"
summary: "Amp 联合创始人 Thorsten Ball 对 agent 的定义(LLM + 工具 + 循环),以及让 agent 变好的两大要素:反馈回路与上下文窗口管理。"
publishedAt: "2026-08-24T12:00:00-08:00"
category: "长文"
tags: ["coding-agents","workflow","research"]
parent: ai-10x-developers
---
> 调研日期:2026-08-24 调研人:深度调研代理(基于一手信源:ampcode.com 播客文字稿、Register Spill newsletter 原文、LinkedIn/X 原帖)

---

## 1. TL;DR

1. **他没有加入 Anthropic**。截至 2026-08-24,Thorsten Ball 是 Amp(2025-12-02 从 Sourcegraph 拆分出的独立公司)的 Co-Founder,与 Quinn Slack 共同创业。“加入 Anthropic” 一说没有任何一手证据,判定为讹传。
2. 他对 agent 本质的定义只有一句话:**“an LLM with access to tools, giving it the ability to modify something outside the context window”**——LLM + 循环 + 足够的 token,其余全是 “elbow grease”(苦功)。这是《How to Build an Agent》(2025-04)的核心,该文用 \~315 行 Go 代码写出一个能编辑代码的 agent,成为 2025 年传播最广的 agent 祛魅文本。
3. 他认为让 agent 变好的第一要素不是模型也不是工具,而是**反馈回路**:“give the agent the right feedback at the right time for the thing that it’s trying to do… That’s the one that we have to get right.”(Raising an Agent Ep1,2025 初)
4. 第二要素是**上下文窗口管理**:上下文=工作记忆,一个会话只做一件事(“你不会在切过鸡胸肉的砧板上切蔬菜”),用 subagent 隔离搜索与机械修改,用更强的推理模型做 “Oracle” 子代理负责审查/规划/调试。
5. 他的观点演进非常清晰:2023–2024 挣扎两年视 LLM 为”老虎机”→ 2024 底(Zed 时期,Cursor Tab + 亲手微调模型)转变 → 2025 全年布道 agent → 2025 底提出 **“The assistant is dead, long live the factory”**:一对一助手模式已解决,下一步是 agent-native codebase + 工厂式并行 agent。
6. 2026 年他的日常工作流已迁移到云端隔离沙箱(Amp “orbs”)+ 远程控制(手机/网页/TUI)+ 生产环境反馈回路,并公开宣称 **“local dev is dead”**——本地开发环境的存在理由已经过时。
7. 他给出了 agent 时代的新版 Joel Test:**“2026: can your agent ship something in the first 10 minutes of you letting it loose?“**,并主张 “weld the agent to the codebase”(把 agent 焊接到代码库上):为 agent 修改主程序加反馈接口(截图 flag、headless 子命令)是正当工程,如同为可测试性改代码。
8. 他反对重前期规划的 spec-driven agentic 工作流,立场是 **“building software is learning”**:尽快让东西撞上现实、拿到反馈,比写完美 PRD 更重要(引 Kent Beck 佐证,2026-01/06)。
9. 他反复警告:**人们对模型能力的预期落后于前沿 2–6 个月**;不要为非前沿模型做优化(“你是在造一个半年后就过时的东西”);不要用给人类设计的流程(ticket→PR→emoji review)套 agent,那是人为制造瓶颈。
10. 他对经济账极其直白:$200/月订阅是重度补贴,“$200 can’t buy you all the things that people have been doing with those subscriptions”;Amp 因此不做订阅、不做 model selector,自称 “model-house independent”。

---

## 2. 人物背景

- 德国软件工程师,居住在巴伐利亚 Großwallstadt(LinkedIn)。X: [@thorstenball](https://x.com/thorstenball),个人站 [thorstenball.com](https://thorstenball.com),newsletter [Register Spill](https://registerspill.thorstenball.com)(Substack,每周日发 “Joy & Curiosity” 链接评注 + 不定期长文)。

- 以自出版技术书成名:《Writing an Interpreter in Go》(2016)与《Writing a Compiler in Go》(2018),书中从零实现 Monkey 语言,是解释器/编译器入门的经典读物。(背景知识,书目信息未在本次调研中重新核对)

- 职业轨迹(依据 LinkedIn 资料与其公开帖子):

  - 2019–2024:Sourcegraph,Staff Engineer(LinkedIn 上另有 “Head of Source” 头衔,具体职责未确认);
  - 2024–2025.01:Zed Industries,做 Edit Predictions(Cursor Tab 类功能),期间参与微调 LLM;
  - 2025-01-24 从 Zed 离职,理由写得很直白:“I’m rejoining now because I think programming is fundamentally changing and I want to be at Sourcegraph when it happens.”([LinkedIn,2025-01-25](https://www.linkedin.com/posts/thorsten-ball-3142b652_today-was-my-last-day-at-zed-in-a-year-activity-7288872684849954816-Wdmk))
  - 2025-02 起与 Sourcegraph CEO Quinn Slack 从零 hack 出 Amp(agentic coding 工具),全程以播客《Raising an Agent》公开记录;
  - 2025-12-02:Sourcegraph 与 Amp 拆分为两家独立公司([Sourcegraph 官方博客](https://sourcegraph.com/blog/why-sourcegraph-and-amp-are-becoming-independent-companies)、[ampcode.com/news/amp-frontier-corporation](https://ampcode.com/news/amp-frontier-corporation)),Thorsten 任 Amp Co-Founder(团队约 20 人,全员写代码,无 PM、几乎无企业销售——Raising an Agent Ep9)。

- **关于”是否加入 Anthropic**”:未找到任何证据。其 LinkedIn(2026-04 抓取)、2026 年 6–8 月的 X 发帖与播客均显示他持续在 Amp 全职工作。判定:**讹传/不实**。

---

## 3. 信息源盘点

| 类型 | 标题 | 链接 | 日期 | 含金量 |
| - | - | - | - | - |
| 教程长文 | How to Build an Agent | <https://ampcode.com/notes/how-to-build-an-agent> | 2025-04-15 | ★★★★★ 核心文本,全文精读 |
| 播客(文字稿) | Raising an Agent Ep1(与 Quinn Slack) | <https://ampcode.com/podcast/episode-1> | 2025 春(具体日期未确认) | ★★★★★ 全文精读 |
| 播客(文字稿) | Raising an Agent Ep7(与 Beyang Liu):agentic coding 101、context window、subagents、Oracle | <https://ampcode.com/podcast/episode-7> | 2025 年中(未确认,内容提及 “context engineering” 刚被造出) | ★★★★★ 全文精读 |
| 播客(文字稿) | Raising an Agent Ep9:“the assistant is dead, long live the factory” | <https://ampcode.com/podcast/episode-9> | 2025-12 前后(Gemini 3 / Opus 4.5 发布后,拆分已完成) | ★★★★★ 全文精读 |
| 播客(文字稿) | S2E1 “The Local Dev Env is Dead” | <https://ampcode.com/podcast/season-02/episode-01> | 2026 年中 | ★★★★ 长段摘录 |
| 播客(文字稿) | S2E2 “Orbs and Jellyware” | <https://ampcode.com/podcast/season-02/episode-02> | 2026-08-11 | ★★★★ 长段摘录 |
| 随笔 | They all use it | <https://registerspill.thorstenball.com/p/they-all-use-it> | 2024-11-20 | ★★★★ 主体精读 |
| 随笔 | Judging Code(用 Claude 对代码下断言的 Rust 小工具) | <https://registerspill.thorstenball.com/p/judging-code> | 2025-01-22 | ★★★ |
| 随笔 | How might AI change programming?(17 个开放问题) | <https://registerspill.thorstenball.com/p/how-might-ai-change-programming> | 2025-01-30 | ★★★★ 全文精读 |
| 随笔 | There’s Beauty in AI(个人转变自述) | <https://registerspill.thorstenball.com/p/theres-beauty-in-ai> | 2025-05-06 | ★★★★ 全文精读 |
| 随笔 | A New Kind of Code(“胶水代码按钮”) | <https://registerspill.thorstenball.com/p/a-new-kind-of-code> | 2025-09-21 | ★★★★ 全文精读 |
| 内部信公开 | Building Software Is Learning | <https://registerspill.thorstenball.com/p/building-software-is-learning> | 2026-06-02 | ★★★★ 全文精读 |
| 内部信公开 | Ownership | <https://registerspill.thorstenball.com/p/ownership> | 2026-07-08 | ★★★ 主体精读 |
| 周刊 | Joy & Curiosity #69(订阅补贴、agent-native codebase、反 spec-driven) | <https://registerspill.thorstenball.com/p/joy-and-curiosity-69> | 2026-01-11 | ★★★★ 全文精读 |
| 周刊 | Joy & Curiosity #75(“the coding agent is dead / solved”) | <https://registerspill.thorstenball.com/p/joy-and-curiosity-75> | 2026-02-21 | ★★★(仅摘要) |
| 公告 | Why Sourcegraph and Amp are becoming independent companies | <https://sourcegraph.com/blog/why-sourcegraph-and-amp-are-becoming-independent-companies> | 2025-12-02 | ★★★ 事实核验用 |
| 社交 | LinkedIn 时间线、X @thorstenball 近 30 帖 | <https://x.com/thorstenball> | 2025–2026 | ★★★ 事实核验用 |
| 访谈(未深读) | Agents At Work #4: the future of coding with Thorsten Ball | <https://www.youtube.com/watch?v=J1-W9O3n7j8> | 2025-02-27 | 未深读 |

---

## 4. 核心工作流(具体、可复现)

### 4.1 起点:亲手写一个 agent(祛魅仪式)

《How to Build an Agent》给出的完整配方(全文可跟做):

- 依赖只有两样:Go + `ANTHROPIC_API_KEY`。
- 骨架:一个 `Agent` struct 持有 `anthropic.Client` 和 `getUserMessage`;`Run()` 里一个 `for` 循环把对话数组喂给模型;
- 关键机制:模型返回 `tool_use` 块 → 你本地执行工具 → 把结果作为消息发回去 → 继续推理。“It’s all ‘wink if you want me to use read_file’“——工具调用本质上只是字符串协议。
- 三个工具就够了:`read_file`、`list_files`、`edit_file`(edit 用最朴素的 old_str/new_str 替换)。
- 全文结论:“This is essentially all there is to the inner loop of a code-editing agent… All that was required was practical engineering and elbow grease.”
- 他在 LinkedIn 上的宣传语:“From 0 to 315 lines of code. All you need is an Anthropic key and Go.”([2025-04-15](https://www.linkedin.com/posts/thorsten-ball-3142b652_after-having-worked-on-ampcodecom-the-last-activity-7317945015459078144-FnT1))

### 4.2 派单方式:一次说清,然后放手

- 心智模型(Ep7):“an agent is like this little robot that you can send on its tracks… once you set it on the tracks, it will go and try and find the end of that track.”
- 因为模型被训练得 eager(急于动手),**第一条 prompt 必须给足信息**,否则它会直接猜一个方案烧掉你的 token:“You want to put as much information as possible in that original prompt and then send it off on its way.”(Ep7)
- 指令的颗粒度可以低到近似伪代码。他的实例(Ep7):“can you change this so that it only keeps track of, say, the last 50 lines? And if it’s more, it adds this to the start.”——他明知自己能写,但把易错的 off-by-one 细节交给 agent。
- 反模式:micromanage、逐条 approve 编辑(“People were talking about needing to approve every single edit… Now we know that agents can just steamroll past those things”,S2E1)。
- 大任务”关脑袋”必翻车(Ep7):“when you do bigger stuff and you just shut your brain off… you end up after 10 minutes and it says, I’m done. And you’re like, what did you do?”

### 4.3 反馈回路:agent 好不好用的第一变量

- 原始洞察(Ep1,2025 初):人写代码依赖编译器/测试/linter/squiggly lines 的持续反馈,“if you give a model the same kind of feedback, it gets better at writing code… give the agent the right feedback at the right time for the thing that it’s trying to do. That’s the crucial bit.”

- 2025 底升级为**为 agent 改造应用本身**(Ep9,两个可复现案例):

  1. Rust 终端模拟器渲染出 bug,他不再反复贴截图,而是给应用加了一个 CLI flag:`--capture <path>`,启动、执行命令、落一张截图。“Once I had this, the agent went off flying.”
  2. 给 amp-tui 新命令写测试:先让 agent 在 tmux 里操作 TUI(能做但慢且易超时),后来干脆加一个只输出数据的 headless 子命令让 agent 反复跑。“It was this hamster wheel of the agent running in the feedback loop.”

  - 对”你为了 agent 改主程序?”的回应:“Yeah, it’s the same like how I would make a codebase easier to test.”

- 2026 年反馈回路延伸到生产环境(S2E2):Amp 同事让 agent 每 30 分钟查一次生产日志中的 500 错误并发 Slack 报告;Quinn 在飞机上让 agent 先加 warning log(tracer bullet)、观察 6 小时日志分类,再逐步收紧鉴权强制——“turn the vise a little bit”。

### 4.4 上下文管理:一个会话一件事 + subagent

- 基础认知(Ep7):“The context window is the most important concept to grasp… everything in that context window matters in subtle or major ways.”(transformer 里所有 token 互相相乘)
- 换任务必开新线程,他的两个著名比喻(Ep7):“You leave the party and go to the funeral and you keep your costume on… it’s not appropriate”;“You wouldn’t cut your vegetables on the same board on which you just cut chicken breast.”
- **Subagent 的用途是保护主 agent 的工作记忆**(Ep7 档案室实习生比喻):派实习生找文件,他中途绕多少弯路都不占你的工作记忆,“You only have to send it along and get back.” 搜索型 subagent 天然合理;通用 subagent 适合”自包含、无需中途纠偏”的任务(如同构改动铺到多个文件、并行改多个慢测试)。
- 小改动别用 subagent:“It’s another inference call. It’s another system prompt that needs to be cached… there’s a cost.”(Ep7)
- **Oracle 模式**(Ep7,后成为 Amp 正式功能):把更强推理模型(当时是 o3)挂成子代理,prompt 成”负责 review/planning/debugging 的高层顾问”,只给读文件工具;执行仍由主 agent(当时 Sonnet 4)完成。用法:在对话里写 “Ask the Oracle whether there is a better solution”。价值:不用再复制粘贴到 ChatGPT,一个输入框完成模型混编。

### 4.5 2026 形态:orbs、并行、远程、“local dev is dead”

- Amp 的 orbs = 与线程绑定的临时隔离沙箱(cattle);runners(`amp --no-tui`,可跑在 dev box 或 Raspberry Pi 上)= pets。约定俗成两个脚本:`.agents/setup`(orb 启动时跑)与 `.agents/resume`。(S2E1)
- 他的日常(S2E1/S2E2):在 orb 里异步修 CI;让 agent 回答 “What did I do yesterday”;每天进同一个 orb 说 “Rerun the query” 让它重新出生产数据图表贴到 Slack;同事在 Mac 上开 runner,orb 里的线程发消息让本机 agent 用 Xcode 截图传回。
- 宣言(S2E1):“I don’t care about the text editor shortcuts anymore. I don’t care about my shell tab completion anymore. I don’t care about the language server anymore… I send prompts to my agent and then review the work.”以及:“If you start from first principles, a lot of people miss that the reasons why they think local dev is required, they’re obsolete.”
- 团队协作层(S2E2):multiplayer threads(他人可接管/围观你的 agent 线程)、Slack 集成(在讨论 bug 的频道里 @Amp “Fix this”)、agent 间互发消息/文件。Quinn 的判断:“people assume that agents are single-player tools”——同队共用一个 agent 工具有被低估的复利。
- 流程侧:Amp 团队从第一天起 push to main;Quinn(Ep9)观察到越来越多公司接受”资深工程师 + agent 写码并 review agent 的代码 ≥ 人写 + 人 review 的质量水位”。(注意:此判断出自 Quinn,Thorsten 在场认同)

---

## 5. 思维模型与策略

1. **祛魅模型**:agent 没有护城河式的秘密。“It’s an LLM, a loop, and enough tokens… The rest? Elbow grease.”(How to Build an Agent)推论:每个工程师都应该亲手写一次,“I need you to feel how little code it is.”
2. **反哺定义**:agent 的分界线不是聪明程度,而是**能否改变上下文窗口之外的世界**(工具)。助手是”肩膀上的幽灵”,agent 是 Jarvis。(Ep7)
3. **模型看涨主义**:“Prepare for the models to get better”;人们的信任水位落后前沿 2–6 个月(Ep9);为省钱优化非前沿模型 = “building something that will be outdated in half a year”(Ep9)。但他也说过反向版本:即使模型冻结在 Claude 3.7,“we could build so much stuff over the next few years. It’s not even tapped 5% of what it could do.”(Ep1)——两者不矛盾:上限来自模型,已开发比例取决于 harness 与反馈回路。
4. **代码贬值论**(A New Kind of Code,2025-09):coding agent 是”一分钟产出 500 行能跑的笨代码的按钮”;代码从螺栓变成胶水。正确问题不是 “can it write the code I would write?” 而是 “what can we do with this new kind of code?”
5. **工厂论**(Ep9,2025-12):“The assistant is dead, long live the factory.” 一对一助手模式已成定局,下一阶段是把代码库变成 agent-native、从任何地方向 agent 群投喂任务。人的两个新职责(Quinn 总结、他认同):(a) 持续投喂你直觉上它能完成的任务;(b) 通过改进代码库反馈回路扩大”它能完成的任务”的范围,并让它给你”最小充分证据”证明工作完成。
6. **agent-native codebase**:“Think of your codebase as an application. Does the agent know how to use it?…You want to weld the agent to the codebase.”(Ep9)对应的新 Joel Test:“2026: can your agent ship something in the first 10 minutes of you letting it loose?” 2026 年他的口号升级为:“2026 will be the year in which agents and codebases melt”(J\&C #69)。
7. **技术选型新约束**(Ep9):选型从来不只看技术本身(他举例:别在法兰克福开 Haskell 公司,招不到 200 个人),现在多了一条——agent 用这套技术顺不顺手,哪怕它不合你的品味。
8. **反 spec 万能论**(J\&C #69 + Building Software Is Learning):“Building software is learning”——你不可能提前完整规格化一个新东西,因为”完整规格化”本身就是编程;所以关键指标是”从’让我试试’到被现实抽脸的时间”。这是他对 PRD/计划驱动 agentic 工作流的系统性怀疑(引 Kent Beck:spec-driven 假设你在实现中什么都学不到)。
9. **别拿人类流程套 agent**(Ep9):linear ticket、PR、emoji review 全部建立在”人写代码很贵”的假设上;“You’re treating agents like a human. And you’re creating bottlenecks that shouldn’t be there.” 建 ticket 的时间不如直接派 agent 先去调查。
10. **好奇心伦理**(They all use it,2024-11):在 Kling/Hashimoto/Carmack/antirez/Bellard 都在用的情况下,“I don’t get how you can be a programmer in the year twenty twenty-four and not be the tiniest bit curious about a technology that’s said to be fundamentally changing how we’ll program.”
11. **经济清醒**:$200 订阅是补贴/优化,不是 token 真实价格(J\&C #69);无自有模型的公司卖”$200 换 $2000”订阅是庞氏(“endorsing a terrible rug pull”,Quinn,Ep9);Amp 的对策是不做订阅、不做 model selector、“model-house independent”。
12. **人的新美德 = Ownership**(Ownership,2026-07):agent 写代码的时代,人的价值在端到端拥有问题——想清问题本身、边界情况、失败模式、数据流、验证方式、部署确认、通知同事与客户。合并前自问:“Would I show this to John Carmack and say ‘here’s what I built, under these constraints, with these tradeoffs?’”

---

## 6. 可操作技巧清单(逐条带出处)

1. **花一下午写一个 300 行 agent**(Go + Anthropic SDK,read_file/list_files/edit_file 三工具),亲手感受”没有魔法”。— [How to Build an Agent](https://ampcode.com/notes/how-to-build-an-agent),2025-04-15
2. **第一条 prompt 前置尽可能多的约束与上下文**,模型是 eager 的,少给信息=烧 token 猜错。— [Ep7](https://ampcode.com/podcast/episode-7)
3. **指令可以精确到近伪代码**(“只保留最后 50 行,超出时在开头加提示”),把机械易错部分交给 agent。— Ep7
4. **一个会话 = 一个任务**,换话题开新线程,别污染上下文(砧板比喻)。— Ep7
5. **贴截图当 bug 报告**:“user reported this, can you fix it?” + 截图,模型读图能力足以定位 UI 问题。— Ep7(他 6 点起床用此法修 cursor 样式 bug)
6. **用 subagent 做搜索和同构批量修改**,保护主线程上下文;小改动不要用(有推理与缓存开销)。— Ep7
7. **挂一个”Oracle”子代理**:强推理模型只负责 review/plan/debug(只读工具),执行模型写码;对话内一句 “ask the Oracle…” 触发。— Ep7
8. **给 agent 造反馈接口**:GUI 应用加 `--capture <截图路径>` flag;TUI 加只输出数据的 headless 子命令;这与”为可测试性改代码”同理。— [Ep9](https://ampcode.com/podcast/episode-9)
9. **把 git commit 喂给模型当上下文**:一个 commit 里的多文件关联、测试更新、import 变化是高密度元信号(“Git commits is the new meta”)。— [Ep1](https://ampcode.com/podcast/episode-1)
10. **写 AGENT.md / agents.md 指明验证方式**:让 agent 知道”改了这个之后用什么命令确认它真的工作”。— Ep9
11. **并行 agent 不要共享机器**:worktree 在真实技术栈上会因数据库/端口/dev server 冲突失效,每个 agent 一台(云)机器(orbs 模式)。— [S2E1](https://ampcode.com/podcast/season-02/episode-01);另见他转发的 CJ Hess 工作流帖([X,2026-08-23](https://x.com/businessbarista/status/2091596162625163643),内含 prompt “give me irrefutable evidence that this works”——注意此句出自 CJ Hess,Thorsten 转发背书)
12. **让 agent 上生产反馈回路(只读)**:定时查 500/可疑日志并 Slack 汇报;上线高危变更先让 agent 加 warning log 观察分类,再分阶段收紧。— [S2E2](https://ampcode.com/podcast/season-02/episode-02)(前者是 Amp 同事实践,后者是 Quinn 实践;Thorsten 在场认同)
13. **bug 先派 agent 调查,再决定要不要建 ticket**:建 ticket 的成本已高于让 agent 先跑一遍。— Ep9
14. **压缩”想法→挨现实打脸”的时间**:1 小时原型、30 分钟 spec、假 demo 视频、先写 README 里的示例 API、每天 ship 一小片。— [Building Software Is Learning](https://registerspill.thorstenball.com/p/building-software-is-learning),2026-06-02
15. **合并前的 ownership 检查单**:问题是什么(而非方案)、边界情况、失败处理、数据流、如何验证(可让 agent 跑测试场景)、部署确认、周知同事/客户。— [Ownership](https://registerspill.thorstenball.com/p/ownership),2026-07-08

---

## 7. 观点演进时间线

| 时间 | 节点 | 出处 |
| - | - | - |
| 2016/2018 | 出版《Writing an Interpreter in Go》《Writing a Compiler in Go》,以”亲手造一遍来理解”成名——这个方法论后来原样复用到 agent 上 | 背景知识 |
| 2023–2024 | “For two years I fought with AI”——视 LLM 为老虎机,看 Karpathy 视频像”晴天下午做作业” | There’s Beauty in AI,2025-05-06 |
| 2024(Zed) | 两个转折:Cursor Tab 让他(15 年 Vim 老手、130 WPM)承认”this is faster than I could ever be”;亲手微调 LLM 让”老虎机变透明”(“elaborate marble run”) | 同上 |
| 2024-11-20 | 《They all use it》:以顶尖工程师全在用为据,质问同行的好奇心哪去了 | [链接](https://registerspill.thorstenball.com/p/they-all-use-it) |
| 2025-01-24 | 离开 Zed 回 Sourcegraph:“programming is fundamentally changing” | LinkedIn |
| 2025-01-30 | 《How might AI change programming?》:17 个开放问题(CONTEXT.md 会不会成为新 robots.txt、代码会否为 token 化优化等),多条在 2026 年应验 | [链接](https://registerspill.thorstenball.com/p/how-might-ai-change-programming) |
| 2025-02/03 | 与 Quinn Slack 两三周 hack 出 Amp 原型;《Raising an Agent》开播(“diary of excitement”);核心发现:模型+工具+反馈回路,“how easy it is to do this” | Ep1 |
| 2025-04-15 | 《How to Build an Agent》爆红:“The Emperor Has No Clothes” | ampcode.com |
| 2025-05-06 | 《There’s Beauty in AI》:完成从抵触到审美层面接纳的个人叙事(“Each prompt I write is a line I cast into a model’s latent space”) | Register Spill |
| 2025 年中 | Ep7:系统化输出方法论——context window 是第一约束、subagents、Oracle 多模型混编;“context engineering” 一词刚出现 | Ep7 |
| 2025-09-21 | 《A New Kind of Code》:代码=胶水,“500 行按钮” | Register Spill |
| 2025-11/12 | Gemini 3 → Opus 4.5 拐点;Karpathy 从 “agents are slop” 转向;antirez、Ryan Dahl 改口。Ep9 提出 “the assistant is dead, long live the factory”、agent-native codebase、“weld the agent to the codebase” | Ep9 |
| 2025-12-02 | Amp 从 Sourcegraph 拆分独立,Thorsten 任 Co-Founder | Sourcegraph blog |
| 2026-01 | Amp Free(广告补贴 $10/天 Opus 额度);“I felt like I’m entering a new stage of agentic programming and burned more tokens than ever before”;口号:2026 = agents 与 codebase 相融之年 | J\&C #69 |
| 2026-02 | “We at Amp think the coding agent is dead. Or maybe we should’ve said it’s solved… what we have right now isn’t the future.”(触发点:GPT-5.3-Codex) | J\&C #75,2026-02-21 |
| 2026-05 | Amp 全量重构上线:remote control、新架构(agent 可跑在任何机器、从任何界面控制) | LinkedIn 2026-05-06 |
| 2026-06–08 | orbs(线程绑定沙箱)→ runners → portals → multiplayer → Slack 集成 → Puck(meta-agent);S2E1 “The Local Dev Env is Dead”、S2E2 “Orbs and Jellyware”(“jellyware”:用 agent 快速改软件修 bug 但不降质量水位的团队形态) | S2E1/S2E2 |

演进主线:**个人怀疑者 → tab 补全受益者 → agent 构建者/布道者 → “助手模式已解决”的工厂论者**。每一步转变都由亲手构建触发(微调模型 → 写 Amp → 造 orbs),而非围观他人结论——这与他写书的方法论一脉相承。

---

## 8. 争议、局限与翻车点

- **利益相关必须打折**:2025 年起他的全部公开输出同时是 Amp 的市场内容。“local dev is dead""不做 model selector""订阅是 rug pull”既是观察也是 Amp 的产品立场与竞争叙事(直接对着 Claude Code / Cursor 打)。他自己也承认布道动机:“seeing engineers constantly ascribe to other AI tools some magical properties I had to write something”(LinkedIn,2025-04-15)。

- **自我预判的”诉诸权威**”:《They all use it》通篇是名人名单,他在文内自己抢答了这个批评(“Yes, yes, you’re right”),辩护是:重点不在权威正确,而在好奇心缺失。

- **公开的翻车记录**(值得肯定的是他主动讲):

  - 大任务关脑袋:10 分钟后 agent 说 “I’m done”,而你连架构都看不懂(Ep7);
  - 加速测试案例中 agent mock 掉了不该 mock 的东西(“at the end of the day it marked out a bunch of stuff it shouldn’t have marked out”,Ep7);
  - 他有一类”明知成功率 5% 也派出去”的探索性运行,目的是学习失败边界(Ep7)。

- **Anthropic 订阅 crackdown 表态引发争议**(J\&C #69,2026-01):他站在”规则本来就清楚”一边(“we’ve been told early on that we can’t reuse these Claude Code subscriptions in Amp”),讽刺震惊的用户是”装不知道要检票”。此文在 HN/X 上有对立评价(对立评价的具体帖子未逐条核实,标注:未确认)。

- **与 Karpathy 的时间差分歧**(Ep9):Karpathy 2025-10/11 说 “agents are slop”,他当时判断”this does not match what I see at all”;圣诞后 Karpathy 试了 Opus 4.5 + 新 harness 改观。他借此论证”预期落后前沿”——但也暴露该圈子的判断高度依赖”你上周用的是哪个模型+哪个 harness”,结论保质期极短。

- **“local dev is dead” 的适用边界**:整套工厂/orbs 叙事的前提是团队愿意先付出改造代码库的成本(setup 脚本、反馈回路、隔离环境)。Quinn 在 Ep9 明说 Amp 只为”愿意付出这个成本的人”构建。对存量大、合规重、反馈回路难建的组织,可迁移性未被验证(推断)。

- **无自有模型的结构性风险**:Amp 的”model-house independent”是优势叙事,但同时意味着议价与供给风险(Anthropic 掐断 xAI 经由 Cursor 的访问一事被他引为”feels good to be model-house independent”的注脚,J\&C #69)——这恰说明模型厂对下游有生杀权(推断)。

---

## 9. 金句集(原文 + 译文 + 出处)

1. “It’s not that hard to build a fully functioning, code-editing agent… There isn’t \[a secret]. It’s an LLM, a loop, and enough tokens. The rest… elbow grease.” ——构建一个功能完整的代码编辑 agent 没那么难……没有秘密。就是一个 LLM、一个循环、足够的 token。剩下的都是苦功。 ([How to Build an Agent](https://ampcode.com/notes/how-to-build-an-agent),2025-04-15)
2. “What’s an agent? Here’s my definition: an LLM with access to tools, giving it the ability to modify something outside the context window.” ——什么是 agent?我的定义:一个能调用工具的 LLM,从而有能力修改上下文窗口之外的东西。 (同上;Ep7 有变体)
3. “300 lines of code and three tools and now you’re able to talk to an alien intelligence that edits your code.” ——300 行代码、三个工具,你就能和一个会编辑你代码的外星智能对话了。 (How to Build an Agent 结尾)
4. “Give the agent the right feedback at the right time for the thing that it’s trying to do. That, I think, is the crucial bit. That’s the one that we have to get right.” ——在正确的时间、针对它正在做的事,给 agent 正确的反馈。这是最关键的一环,是我们必须做对的那一环。 ([Raising an Agent Ep1](https://ampcode.com/podcast/episode-1),2025 春)
5. “My postulation is if progress with the models would stop today… we could build so much stuff over the next few years. It’s not even tapped 5% of what it could do.” ——我的论断是:即使模型进步今天就停止……未来几年我们也能造出海量的东西。它的潜力连 5% 都还没被挖掘。 (Ep1)
6. “You wouldn’t cut your vegetables on the same board on which you just cut chicken breast… it’s a different surface. You don’t want that stuff to be contaminated.” ——你不会在刚切过鸡胸肉的砧板上切蔬菜……上下文窗口同理,别让它被污染。 ([Ep7](https://ampcode.com/podcast/episode-7),论一个会话只做一件事)
7. “I don’t get how you can be a programmer in the year twenty twenty-four and not be the tiniest bit curious about a technology that’s said to be fundamentally changing how we’ll program in the future.” ——我无法理解,你怎么能在 2024 年当程序员,却对一项据说将从根本上改变编程方式的技术连一丁点好奇心都没有。 ([They all use it](https://registerspill.thorstenball.com/p/they-all-use-it),2024-11-20)
8. “Each prompt I write is a line I cast into a model’s latent space.” ——我写下的每一条 prompt,都是抛进模型潜空间的一根钓线。 ([There’s Beauty in AI](https://registerspill.thorstenball.com/p/theres-beauty-in-ai),2025-05-06)
9. “An agent doesn’t have to be able to write code like a human to be useful… If code up until this year has been bolts and screws, with agents we now have glue.” ——agent 不必写得像人一样好才有用……如果说今年之前代码是螺栓螺钉,有了 agent,我们现在有了胶水。 ([A New Kind of Code](https://registerspill.thorstenball.com/p/a-new-kind-of-code),2025-09-21)
10. “The assistant is dead, long live the factory.” ——助手已死,工厂万岁。 ([Ep9](https://ampcode.com/podcast/episode-9),2025-12 前后)
11. “You want to weld the agent to the codebase… 2026: can your agent ship something in the first 10 minutes of you letting it loose?” ——你要把 agent 焊接到代码库上……2026 年的问题是:放开手的头 10 分钟内,你的 agent 能不能 ship 出东西? (Ep9)
12. “What you’re doing is you’re treating agents like a human. And you’re creating bottlenecks that shouldn’t be there.” ——(把 ticket→PR→review 流程套在 agent 上)你是在把 agent 当人对待,人为制造本不该存在的瓶颈。 (Ep9)
13. “The most important thing you can do when you’re building something new: reducing the time it takes you to go from ‘let me try something’ to getting your ass whooped by reality.” ——做新东西时你能做的最重要的事:缩短从”让我试试”到”被现实抽一顿”之间的时间。 ([Building Software Is Learning](https://registerspill.thorstenball.com/p/building-software-is-learning),2026-06-02)
14. “But people do know that just saying ‘the models aren’t good enough’ doesn’t automatically make them a better engineer, right?” ——大家应该知道,光说一句”模型还不够好”,并不会自动让你变成更好的工程师吧? ([X](https://x.com/thorstenball/status/2091796564134056182),2026-08-24)

---

## 10. 调研方法与未覆盖项

**方法**:以 ampcode.com 播客文字稿(Ep1、Ep7、Ep9 全文精读,S2E1/S2E2 长段摘录)与 Register Spill 原文(8 篇全文/主体精读)为主干,Exa 语义搜索定位信源,r.jina.ai 抓取全文,LinkedIn/X 原帖核对职业时间线与近况,Sourcegraph 官方博客核实公司拆分。引语均出自抓取到的原文文本。

**未覆盖 / 未确认**:

- Raising an Agent S1 的 Ep2–Ep6、Ep8、Ep10 未读全文(仅官方摘要);各集精确发布日期未确认(页面不带日期)。
- 《Agents At Work #4》访谈(2025-02-27)、其他外部访谈未深读。
- LinkedIn 所列 “Head of Source at Sourcegraph” 头衔的实际含义:未确认。
- Zed 时期微调的具体模型/功能细节(据 There’s Beauty in AI 为 Edit Predictions 相关):细节未确认。
- 两本书的销量、出版细节:未重新核对(背景知识)。
- 他 X 时间线的系统性回溯(twitter 命令有配额限制,仅抓最近 30 帖)。
- 对 Anthropic crackdown 表态的社区反对声音:知道存在,具体帖子未逐条核实。
- 「the models are the product」这句话:**未能在 Thorsten 本人的一手文本中找到出处**,同名说法另有他人(如 Tom Hipwell 的 “The Model is the Product”)。他本人可核实的相近立场是 “model-house independent” 与 “we can pick and choose \[models]“(Ep7/J\&C #69)。此句作为他的语录:未确认,建议不要引用为他的话。

---

## 11. 参考链接全集

**一手核心**

- <https://ampcode.com/notes/how-to-build-an-agent> (2025-04-15)
- <https://ampcode.com/podcast> (Raising an Agent 索引,S1 十集 + S2)
- <https://ampcode.com/podcast/episode-1> / episode-7 / episode-9
- <https://ampcode.com/podcast/season-02/episode-01> (The Local Dev Env is Dead)
- <https://ampcode.com/podcast/season-02/episode-02> (Orbs and Jellyware, 2026-08-11)
- <https://registerspill.thorstenball.com/p/they-all-use-it> (2024-11-20)
- <https://registerspill.thorstenball.com/p/judging-code> (2025-01-22)
- <https://registerspill.thorstenball.com/p/how-might-ai-change-programming> (2025-01-30)
- <https://registerspill.thorstenball.com/p/theres-beauty-in-ai> (2025-05-06)
- <https://registerspill.thorstenball.com/p/a-new-kind-of-code> (2025-09-21)
- <https://registerspill.thorstenball.com/p/joy-and-curiosity-69> (2026-01-11)
- <https://registerspill.thorstenball.com/p/joy-and-curiosity-75> (2026-02-21)
- <https://registerspill.thorstenball.com/p/building-software-is-learning> (2026-06-02)
- <https://registerspill.thorstenball.com/p/ownership> (2026-07-08)

**事实核验**

- <https://sourcegraph.com/blog/why-sourcegraph-and-amp-are-becoming-independent-companies> (2025-12-02)
- <https://ampcode.com/news/amp-frontier-corporation> (2025-12-02)
- <https://www.linkedin.com/posts/thorsten-ball-3142b652_today-was-my-last-day-at-zed-in-a-year-activity-7288872684849954816-Wdmk> (2025-01-25)
- <https://www.linkedin.com/posts/thorsten-ball-3142b652_after-having-worked-on-ampcodecom-the-last-activity-7317945015459078144-FnT1> (2025-04-15)
- <https://de.linkedin.com/in/thorsten-ball-3142b652>
- <https://x.com/thorstenball/status/2091796564134056182> (2026-08-24)
- <https://x.com/businessbarista/status/2091596162625163643> (2026-08-23,Thorsten 转发的 orbs 工作流帖)

**周边**

- <https://www.youtube.com/watch?v=J1-W9O3n7j8> (Agents At Work #4,2025-02-27,未深读)
- <https://registerspill.thorstenball.com/archive> (Register Spill 归档)
