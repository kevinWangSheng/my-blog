---
title: "Mitchell Hashimoto:他如何使用 AI(调研报告)"
summary: "Mitchell Hashimoto 从 AI 怀疑论者硬练成重度用户的六步采纳路径,以及他当架构师、AI 当带护栏初级工程师的分工。"
publishedAt: "2026-08-24T12:00:00-08:00"
category: "长文"
tags: ["coding-agents","workflow","research"]
parent: ai-10x-developers
---
> 调研日期:2026-08-24 调研对象:Mitchell Hashimoto(HashiCorp 联合创始人,Terraform/Vagrant/Packer 等作者;现全职开发 Ghostty 终端模拟器;X: @mitchellh;mitchellh.com)

---

## 1. TL;DR

1. **他是从”AI 怀疑论者”一步步强迫自己练出来的重度用户**:2025 年 3-5 月初试 Claude Code 时”并不惊艳”,随后用”把自己每个手写 commit 用 agent 复现一遍”的双倍工作量硬练出手感([https://mitchellh.com/writing/my-ai-adoption-journey](https://mitchellh.com/writing/my-ai-adoption-journey),2026-02-05)。
2. **他的完整六步采纳路径已成公开框架**:弃聊天机器人 → 复现自己的工作 → 每天最后 30 分钟启动 agent → 把”必进球”外包 → harness engineering → 目标是任何时刻都有一个 agent 在跑(同上)。
3. **最重要的公开实证**:2025-10-11《Vibing a Non-Trivial Ghostty Feature》完整公开了一个上线功能(macOS 无打扰更新)的全部 16 个 agent 会话原文,总 token 花费 $15.98,墙钟约 8 小时([https://mitchellh.com/writing/non-trivial-vibing](https://mitchellh.com/writing/non-trivial-vibing))。
4. **核心角色定位:他当架构师,AI 当”带护栏的初级工程师**”;prompt 风格像给 junior 布置有护栏的小任务(“bowling with bumpers”),绝不让 agent 一次画完整只猫头鹰([https://zed.dev/blog/agentic-engineering-with-mitchell-hashimoto](https://zed.dev/blog/agentic-engineering-with-mitchell-hashimoto),2025-06-19)。
5. **审查铁律**:进 Ghostty 的代码”我审查每一行”;不能理解的 AI 代码直接 back out;“Please don’t ever ship AI-written code without a thorough manual review”(vibing 一文脚注 5)。但审查强度按 stakes 校准——给家人做的婚礼网站”完全不看代码”(Pragmatic Engineer 访谈,2026-02-25)。
6. **独特实践:把 AI prompt 原文写进 git commit message**,附带人工修改说明,让 AI 参与度可审计、可教学(例:ghostty commit 3de3f48,2025-06-08)。
7. **Ghostty 的 AI 治理是开源界标杆**:AI 使用必须披露 → AI PR 必须关联已接受的 feature request → 2026-02 上线 vouch(担保)/denounce(公示封禁)制度;立场是”问题在人不在工具”(<https://github.com/ghostty-org/ghostty/blob/main/AI_POLICY.md;PR> #10559)。
8. **工具演进**:Gemini 网页版(惊艳一次)→ Claude Code(2025)→ Amp + “oracle” 规划子代理(2025-10 主力)→ Amp deep mode/GPT-5.2-Codex(2026-02)→ 2026-08 用 Claude(Fable)与另一家模型(Sol)搭对抗式多 agent 验证流水线。
9. **2026-08 最新工作流**:为 Kitty 图形协议实现搭了 400+ 用例的验证 harness,两个不同厂商的 agent 互相出题、互相对抗评审、去重入库,三周循环,最后他本人逐张核对截图([https://x.com/mitchellh/status/2090893729469268109](https://x.com/mitchellh/status/2090893729469268109),2026-08-21)。
10. **他反复强调的价值观**:AI 的最大价值不是快,而是”让我选择自己思考什么”(“a way to choose what you think about”);他不为任何 AI 公司工作、投资或站台。

---

## 2. 人物背景

- HashiCorp 联合创始人(2012),Terraform、Vagrant、Packer、Consul、Vault 等基础设施工具的主要作者;公司 2021 年 IPO,2023 年底他离开,2025-02 IBM 完成对 HashiCorp 的收购。
- 离开后全职开发 **Ghostty**:Zig 编写的跨平台(macOS/Linux)GPU 加速终端模拟器,2024-12 发布 1.0;2025-12 转为非营利组织(Ghostty is Now Non-Profit,2025-12-03);核心正在抽取为可嵌入的 **libghostty**。
- 有趣的时代背景:他在 Pragmatic Engineer 访谈中说,AI 编程工具(Claude Code 等 CLI)意外让终端使用量大涨,“如果你 2023 年告诉我终端使用量会上升,我会说不可能”——这让 Ghostty/libghostty 意外站上了 agentic coding 的基础设施位。
- 2023 年 4 月他就写过两篇被广泛引用的 prompt 工程方法论文章(见时间线),但真正拥抱 agent 是 2025 年。
- 个人约束:家有幼儿,“每天电脑时间约 4 小时、高度日程化”——这解释了他对”agent 在我不在时干活”的极高估值(vibing 一文脚注 4)。

---

## 3. 信息源盘点

| 类型 | 标题 | 链接 | 日期 | 含金量 |
| - | - | - | - | - |
| 博客(一手) | Vibing a Non-Trivial Ghostty Feature | <https://mitchellh.com/writing/non-trivial-vibing> | 2025-10-11 | ★★★★★ 全部 16 个会话 prompt 原文+成本 |
| 博客(一手) | My AI Adoption Journey | <https://mitchellh.com/writing/my-ai-adoption-journey> | 2026-02-05 | ★★★★★ 六步采纳框架 |
| 访谈实录(一手引语) | Agentic Engineering in Action(与 Zed 的 Richard Feldman 逐 commit 走读) | <https://zed.dev/blog/agentic-engineering-with-mitchell-hashimoto> | 2025-06-19 | ★★★★★ 大量直接引语 |
| 视频访谈 | The Pragmatic Engineer: Mitchell Hashimoto’s new way of writing code(本报告采集了字幕全文) | <https://newsletter.pragmaticengineer.com/p/mitchell-hashimoto> / <https://www.youtube.com/watch?v=WjckELpzLOU> | 2026-02-25 | ★★★★★ AI 章节约 45 分钟 |
| 项目文档(一手) | Ghostty AI_POLICY.md / CONTRIBUTING.md | <https://github.com/ghostty-org/ghostty/blob/main/AI_POLICY.md> | 2026(现行版) | ★★★★★ |
| PR(一手) | Introduce the Vouch/Denouncement Contribution Model(#10559,本人提交) | <https://github.com/ghostty-org/ghostty/pull/10559> | 2026-02-03 提交,02-15 合并 | ★★★★★ |
| commit(一手) | macos: fix undo/redo…(prompt 写进 commit message 的实例) | <https://github.com/ghostty-org/ghostty/commit/3de3f48faf830fe1326f44b08fb9f27fa65cefcd> | 2025-06-08 | ★★★★★ |
| X 推文(一手) | Kitty Graphics Protocol 100% 完成 + Fable/Sol 验证流水线 | <https://x.com/mitchellh/status/2090875695346139621> 与 /2090893729469268109 | 2026-08-21 | ★★★★★ 最新工作流 |
| X 推文(一手) | 关闭 unsolicited PR 的话术 | <https://x.com/mitchellh/status/1986933060643045646> | 2025-11-07 | ★★★★ |
| 播客 | Fragmented #310: Ghostty & His Agentic Coding Workflow | <https://fragmentedpodcast.com/episodes/310/> | 2026-04-14 | ★★★ 六步框架再阐述 |
| 博客(一手,早期) | Prompt Engineering vs. Blind Prompting / …is for Transactional Prompting | <https://mitchellh.com/writing/prompt-engineering-vs-blind-prompting> | 2023-04-14 / 04-24 | ★★★ 思想前史 |
| 博客(一手,间接) | You Have to Feel It | <https://mitchellh.com/writing/feel-it> | 2025-08-30 | ★★★ 解释他的验收哲学 |
| 二手 | Simon Willison 对 vibing 与 adoption journey 的解读 | <https://simonwillison.net/2025/Oct/11/vibing-a-non-trivial-ghostty-feature/> | 2025-10 / 2026-02 | ★★ |
| 直播/客串 | ThePrimeagen 直播客串(vibing 一文提及,内容未采集) | <https://www.twitch.tv/theprimeagen> | 2025-10 | 未确认 |

---

## 4. 核心工作流(具体、可复现)

以下流程主要复原自《Vibing a Non-Trivial Ghostty Feature》(2025-10-11,以下简称 Vibing)与《My AI Adoption Journey》(2026-02-05,以下简称 Journey),辅以 Zed 访谈(2025-06)与 Pragmatic Engineer 访谈(2026-02,以下简称 PE)。

### 4.1 动工前:人类先规划,AI 后进场

- 新功能第一步**绝不是打开 AI**。Vibing 里他专门写:“~~So I pulled out my AI tooling.~~ **Absolutely not.**” 他先自己读 Sparkle 框架文档、确认技术路径(自定义 `SPUUserDriver` 协议可行),形成”够粗但方向明确”的计划再进场。
- 对模糊需求,第一个 agent 会话**只做规划、禁止写码**:“Create a plan… We’ll ONLY work on UI… Consult the oracle.”(“oracle” 是 Amp 的只读规划子代理,用更慢更贵的模型;“I consult the oracle for all planning”)。
- 规划产物由 agent 落盘为 `spec.md`,后续会话直接 “Consult the @spec.md and work on some task”,实现跨会话上下文复用。

### 4.2 会话切分:小步、单一目标

- 不让 agent 一次做完整功能:一是他自己都还不知道想要什么 UI/UX,“不可能指望 AI 替我知道”;二是”smaller chunks of work are easier to review, understand, and iterate on”(Vibing)。
- Journey 第 2 步总结的三条第一性经验:①把会话拆成清晰可执行的小任务,别”draw the owl”;②模糊需求拆成规划会话+执行会话;③给 agent 验证手段,它多半能自己修错、防回归。

### 4.3 脚手架模式(“画剩下的猫头鹰”)

- 他手写一个只有函数签名、参数、`TODO` 注释的骨架文件,然后一句话让 agent 填完:“Complete the @…/UpdateDriver.swift. Read the Sparkle documentation as necessary… <文档 URL>”。
- 原话:“AI is very good at fill-in-the-blank or draw-the-rest-of-the-owl. My pattern here of creating scaffolding with descriptive function names, parameters, todo comments, etc. is a really common one for me and it works very well.”(Vibing)
- 同型用法:“I broke a bunch of things, please fix my mess.”——自己改坏了 build,开会前丢给 agent “Run the build and fix the errors”。

### 4.4 “anti-slop session”:清理即审查

- 每轮生成后必跟若干**清理会话**:挪方法、改命名、拆视图、补文档(prompt 均为一两句话的精确指令,见 Vibing 原文)。他戏称这是 “anti-slop session”。
- 清理的双重目的:“To cleanup effectively you have to have a pretty good understanding of the code, so this forces me to not blindly accept AI-written code. Subsequently, better organized and documented code helps future agentic sessions perform better.”(Vibing)
- 关键手法:当 agent 把后端写得一团糟时,他判断根因是 view model 结构不佳,于是**亲手**把 struct+一堆 optional 重构为 tagged union,再让 agent 基于新结构重做——“这点中间的人工投入会让 agent 在前后端的后续会话里都成功”(Vibing)。

### 4.5 调试:递进式 prompt + “Hail Mary” 止损

- 遇到 bug 先给模糊 prompt,失败后逐步给更具体、含他人工调研成果的 prompt(Vibing 里展示了同一个 titlebar bug 的 4 连败 prompt 序列)。
- 止损哲学:“I’ll often make these few hail mary attempts to fix a bug. If the agent can figure it out, I can study it and learn myself. If it doesn’t, it costs me very little. If the agent figures it out and I don’t understand it, I back it out. **I’m not shipping code I don’t understand.**”(Vibing)
- Agent 失败期间他同步自己查资料;都失败则**改设计绕开**(把更新提示从 titlebar 移到窗口右下角 overlay)。

### 4.6 验证:模拟器、测试与”手感”

- 让 agent 生成**多场景模拟代码**(happy path/not found/errors),专门用来人肉体验各状态;“模拟代码写得挺恶心但能用,不进 release 二进制,质量无所谓”(Vibing)。
- 他一边让 agent 清理代码,一边自己”running and clicking and stress testing”,借此发现了 agent 没发现的 bug(Zed 访谈)。这与他《You Have to Feel It》(2025-08-30)的验收哲学一致:规格、指标、演示都不够,“You have to sit with it, use it, live with it.”
- 收尾仪式:**最后一个 prompt 永远是问”我还漏了什么**”——“Are there any other improvements you can see…? Don’t write any code. Consult the oracle. Consider parts of the code that can also get more unit tests added.”(Vibing;“无论代码是不是我手写的,我都会这么问”)

### 4.7 并行与日程:agent 填满”我不在”的时间

- **End-of-Day agents**(Journey 第 3 步):每天最后 30 分钟启动 agent 做三类事——深度调研(如”找出某语言下某 license 的全部库并逐个写多页评估”)、并行尝试他没空开工的模糊想法、issue/PR triage(“agent 很会用 `gh`”;只出报告,**不允许 agent 直接回复**)。目的不是通宵跑,而是第二天”warm start”。
- **Outsource the Slam Dunks**(第 4 步):早晨人工筛选前夜 triage 报告,把”agent 几乎必成”的任务一次一个地后台跑,自己同时做真正想做的深工作。
- 边界时间原则(PE):“我永远在边界处花 30 分钟——起床时、出门前、收工前——想’有什么慢任务可以交给 agent’“;开车一小时,路上就让 deep research 跑(“On the drive here, I had some deep research going”)。
- 规模自限:通常一个 agent,最多两个(“一个写码、一个调研”,或两个模型竞赛);“我不跑 Gastown 式的 agent 农场,我是市长,不想收拾太多烂摊子”(PE)。Journey:“babysitting my kind of stupid and yet mysteriously productive robot friend.”
- **关掉桌面通知**:“Context switching is very expensive… it was my job as a human to be in control of when I interrupt the agent, not the other way around.”(Journey/PE)

### 4.8 Harness engineering(他自造的叫法)

- 定义:“anytime you find an agent makes a mistake, you take the time to engineer a solution such that the agent never makes that mistake again.”(Journey 第 5 步;也是他 2026 年度目标,PE)
- 两种形态:①**AGENTS.md 隐式提示**——Ghostty 的 `src/inspector/AGENTS.md` 每一行都对应一次真实的坏行为(如何找 `dcimgui.h`、用哪个构建 flag 验证、“本包没有单测”),“几乎完全消除了那些错误”;②**真实工具**——截图脚本、过滤后的测试命令等,并写进 AGENTS.md 让 agent 知道存在。
- 底层逻辑(PE):“要让 agent 变好,它必须能验证自己的工作”,所以测试要比人类时代更全面,CI/CD 的资源模型也得变。

### 4.9 2026-08 最新形态:对抗式多 agent 验证流水线

为 Ghostty 的 Kitty Graphics Protocol 100% 实现做验证(<https://x.com/mitchellh/status/2090893729469268109,2026-08-21>):

1. Sol(一个 agent)搭 harness:裸 shell 脚本用例 + 同时驱动 Kitty 与 Ghostty GUI,捕获完整 pty 字节流 + 多张截图(含动画);
2. Fable 与 Sol 两个 agent **并行**在 ralph loop(同一 prompt 循环重跑)里写测试用例,各自落盘到自己的目录;
3. 两者**角色互换、用对抗性 prompt 评审对方的用例**,判断准确性/价值,过关的放入下一个目录;
4. Sol 监听最终目录,查重后入库;
5. 他本人验证 bug 报告,自己修或手动开新 agent(“just Codex app or Claude app”);
6. pty 流断言**字节级相等**;截图因渲染差异无法逐像素比,用 LLM 判断”看起来是否一样”,**最后他自己把所有截图人工过了一遍**,并重跑全套验证。

配套立场:计划开源这套”100% AI 写的”验证集与 harness——“I think its a perfect example of something that SHOULD be \[AI-written].” 同时强调主实现是他自己读了”一百遍”规范、读 Kitty 源码验证行为写出来的,“agents 主要用于验证”。

### 4.10 让 AI 参与度可审计:prompt 进 commit message

- 实例 commit 3de3f48(2025-06-08):正文先写常规变更说明,然后 “AI prompts that generated this commit are below”,逐条引用整个会话的 prompt,中间插入人工说明(“Manual: made some tweaks to comments… didn’t change any logic”)。
- 这个 commit 的过程本身示范了他的标准:功能在第一个 prompt 后已经 work,但”code quality and organization wasn’t up to my standards”,于是又追加了 6+ 轮重构 prompt 才提交。

---

## 5. 思维模型与策略

1. **架构师/初级工程师模型**:“I’m more or less the architect… I still like to come up with the code structure, the expected data flow, where state lives. I give tooling that guidance… ‘achieve this end goal, but using this shape.’”(Zed)对应的教练术:“给 junior 一个 well-scoped 问题加一堆护栏……像装了护栏的保龄球”;开放式问题给 junior 是灾难,“AI is sort of in that state right now”。

2. **能力边界地图(截至各时点)**:

   - 几乎完美:重构、重命名、搬代码(“they’re almost perfect. Anytime I ask it to do that, it’s always perfect”,Zed 2025-06);测试与模拟代码生成;调研/文献综述;“fix my mess”。
   - 很好:UI 原型/从零到一(“AI is excellent at being my muse”);fill-in-the-blank。
   - 差:Zig(“Anything more than trivial changes to Zig code bases is still hopeless”,Zed 2025-06;变通:让它用 C/Rust/Swift/Python 写,再**自己**手工转回 Zig);“senior 视角”——可维护性、防回归、团队可理解性(“Most of the work I do right now with LLMs is just getting it to more of a senior quality point of view… it’s not very good at that”)。
   - 他同时提醒:模型迭代太快,“我必须不断重估这些先验”(Journey 脚注)。

3. **负空间意识**:效率的一大来源是知道**什么时候不用 agent**;“Using an agent for something it’ll likely fail at is obviously a big waste of time”(Journey)。

4. **AI 是”选择思考对象”的工具,不是省脑子的工具**:“if you instead view it as a way to choose what you think about, then you don’t need to sacrifice that thinking”(PE)。他刻意用”继续手写自己热爱的部分”来对冲 Anthropic 技能形成研究指出的退化风险(Journey 第 4 步),但坦承”没有扎实基础的 junior 的技能形成问题让我深感担忧”(Journey 脚注)。

5. **快慢之争是伪命题(对他而言)**:“the faster/slower argument for me personally is missing the thing I like the most: the AI can work for me while I step away to do other things.”(Vibing,配了一张边做早饭边跑清理会话的照片)

6. **审查强度=风险函数**:Ghostty 每行必审;两个月寿命、无网络请求、无 secrets 的婚礼网站零审查直接发(PE)。这不是双标,而是同一套风险模型。

7. **开源治理:effort for effort + 默认拒绝**:“如果你花几分钟没读过就扔过墙,我也应该只花几分钟说’不,谢谢’就关掉”;“open source has always been a system of trust. Before, we’ve had default trust. Now it’s just default deny.”(PE)以及著名的”merge 按钮是最容易的一步,之后的多年维护才是难的”。

8. **对工具生态的判断(PE,2026-02)**:一切都在变——编辑器忠诚度瓦解、测试必须扩容以服务 agent 自验证、CI/CD 资源模型不适配、沙箱环境让”最小计算单元”数量斜率式暴涨、Git/GitHub 现有形态可能撑不过 agent 时代(“We’re at the Gmail moment for version control… never delete, archive everything”;失败分支的信息也应该保留)。

9. **反炒作的表达纪律**:“This blog post was fully written by hand… I hate that I have to say that”;“I’m really, really not trying to convince you. I’m not associated financially with any AI company”;“I don’t work for, invest in, or advise any AI companies.”(Journey/Vibing)

---

## 6. 可操作技巧清单(逐条带出处)

1. 别用聊天网页写代码,必须用能读文件/执行程序/发请求的 agent(Journey Step 1)。
2. 新手最快成长法:**把自己刚手写完成的 commit,再逼 agent 复现一遍**(不给它看你的答案),直到质量对齐;不想让 AI 写码就先复现自己的”调研”部分(Journey Step 2;PE:“My first advice would be reproducing your work with an agent”)。
3. 模糊任务先开”只规划、不写码”的会话,人审计划后再放行(Vibing)。
4. 规划结果存 `spec.md`,后续会话 @ 引用(Vibing Tip)。
5. 有”更慢更强的只读规划模型”就用它做规划(Amp oracle / 类似的 deep-mode;Vibing、Journey Step 6)。
6. 手写脚手架(签名+TODO)→ 让 agent 填空,并直接贴官方文档 URL(Vibing)。
7. 每轮生成后跑 anti-slop 清理会话:挪位、命名、拆文件、补 docstring——清理逼你读懂代码,文档喂肥未来会话(Vibing)。
8. AI 写歪时先怀疑**你给它的结构**不好:亲手重构关键中间层(如 view model 改 tagged union),再让 agent 重做(Vibing)。
9. bug 修复 prompt 从模糊到具体递进,3-4 次失败就止损:要么自己上,要么改设计绕开;不懂的修复一律 back out(Vibing)。
10. 让 agent 生成多场景模拟/演示代码专供人肉 QA;一次性代码不追求质量(Vibing)。
11. 每个功能的最后一个 prompt:“还有什么可改进?不要写码。顺便看哪里能加单测。“(Vibing)
12. 修 bug 时把清理工作丢给 agent,自己**并行**做人肉 QA/压测——你和 agent 处在同一上下文但干不同的事(Zed)。
13. 同一任务、同一 prompt,在 ghostty/ghostty2/ghostty3/ghostty4 多个 checkout 上跑不同模型/agent 竞赛,择优(Zed);没把握的难题跑 “Claude versus Codex”(PE)。
14. LLM 不擅长你的小众语言?让它用擅长的语言(C/Rust/Swift/Python)写出解法,你手工移植回去(Zed)。
15. 每天收工前 30 分钟布置过夜 agent:深度调研/并行试错/issue triage 报告(不许它公开回复)(Journey Step 3)。
16. 每天开工先人工筛 triage 报告,只把”必进球”给 agent,一次一个,自己做别的(Journey Step 4)。
17. 关掉 agent 桌面通知;你在自然停顿时主动去看它,而不是被它打断(Journey/PE)。
18. 见一次坏行为,写一行 AGENTS.md 或造一个工具,让它永不再犯(Journey Step 5;实例 [https://github.com/ghostty-org/ghostty/blob/main/src/inspector/AGENTS.md](https://github.com/ghostty-org/ghostty/blob/main/src/inspector/AGENTS.md))。
19. 按目录放 AGENTS.md(子系统级),而不是只有仓库根一份(同上,Ghostty 实践)。
20. 把 prompt 原文连同”哪些是人工改的”写进 commit message,让 AI 参与度可审计(commit 3de3f48)。
21. 给 agent 可执行的验证器:测试、截图脚本、byte-diff harness;“给它验证手段,它多半自己修错”(Journey;2026-08 推文)。
22. 高风险实现自己写、读规范;把 agent 用在**对抗性验证**上:双模型互出题、互评审、LLM 判等价、人类终审(2026-08 推文)。
23. 审查强度按风险分级:核心项目逐行审;一次性低风险产物只验行为(PE)。
24. 招聘/团队视角:要求”AI 工具胜任力”但不要求万事用 AI;POC 就该”slop it up”一天验证想法,别花一周手搓(PE)。

---

## 7. 观点演进时间线

- **2023-04**:写《Prompt Engineering vs. Blind Prompting》《…is for Transactional Prompting》——把 prompt 工程当可实验的工程学科,区分交互式/事务式用法;当时已预判 agent 属于”事务式”并适用 prompt 工程([https://mitchellh.com/writing/prompt-engineering-vs-blind-prompting](https://mitchellh.com/writing/prompt-engineering-vs-blind-prompting))。同期《Growth of AI Through a Cloud Lens》(2023-04-04)。
- **2023–2024**:自称”重度 AI 怀疑论者”时期;唯一的”oh wow”是把 Zed 命令面板截图丢给 Gemini 生成 SwiftUI——今天 Ghostty macOS 命令面板仍”只轻微修改自 Gemini 的产出”;但复制该成功屡屡失败,聊天界面在 brownfield 项目上”明显比我自己做慢”(Journey)。
- **2025-03/05**:Claude Code 发布即试用,“wasn’t super impressed”;夏天因怕落后被迫认真练——“我看到太多正面评价,开始害怕自己会不会用这个工具”(PE 字幕 01:48)。
- **2025 上半年**:Ghostty 引入 AI 披露政策(“一年前开始要求披露”,PE 2026-02 访谈语;确切日期未确认)。
- **2025-06-08**:commit 3de3f48 展示 prompt-in-commit-message 实践;**2025-06-19** Zed 访谈系统阐述”架构师+护栏 junior”模型;当时”最成功的是 Claude”,“Gemini 话太多”。
- **2025-08-30**:《You Have to Feel It》——验收哲学(不点名 AI,但显然针对 checkbox 式交付)。
- **2025-10-11**:《Vibing a Non-Trivial Ghostty Feature》,公开全部会话;主力工具已是 Amp(脚注:“不是广告,只是我目前用得最多的 agentic 工具”;还打趣”最诗意的本该是用 OpenAI Codex 修 OpenAI 发布会的乌龙”)。同期 PR #9116 “macOS: Unobtrusive Updates (a.k.a. OpenAI Demogate Fix)” 合并(2025-10-10)。
- **2025-11-07**:开始用固定话术关闭 unsolicited PR:“I’m not interested in the transfer of maintenance for this to us…”(推文)。此后政策收紧:AI 写的 PR 必须关联已接受的 feature request,否则不读内容直接关(“每天两三个,我看出是 AI、没有关联 issue,直接关,代码好坏不知道也不关心。这是政策问题,没时间。“PE)。
- **2026-02-03/15**:提交并合并 vouch/denounce 制度(PR #10559,灵感来自 Lobsters 邀请树 + badlogic 的 Pi 项目);愿景是跨项目共享 VOUCHED 文件形成 web of trust,“in the age of relentless AI attack”。
- **2026-02-05**:《My AI Adoption Journey》发布,六步框架定型;当前状态 = harness engineering + “always have an agent running”(自评达成率 10–20%);明确”不\[还?]想跑多 agent”。
- **2026-02-25**:PE 访谈:“default trust → default deny”;Git/GitHub 的”Gmail 时刻”;招聘要求 AI 胜任力。
- **2026-04-28**:《Ghostty Is Leaving GitHub》——原因是 GitHub 可靠性(几乎每日故障日志),**与 AI 无关**(原文通篇未提 AI;这点常被外界误读)。
- **2026-08-21**:Kitty Graphics Protocol 推文:已在跑 Fable+Sol 对抗式验证流水线、ralph loop、三周循环——相对 2026-02 “不想跑多 agent” 的立场,他已在**验证类任务**上转向多 agent(写码主力仍是单 agent + 人审,推断)。

---

## 8. 争议、局限与翻车点

- **他自己公开的翻车**(Vibing):①首个 UI 会话产出”一大堆 polish 问题”,并埋了一个 agent 连续 4 个递进 prompt 都修不掉的 titlebar bug,最终**人也没修掉**,靠改设计绕开;②后端 UpdateDriver 第一版被整体扔掉(“worked,但方案明显错误,关注点混杂、状态存放明显不对”);③收尾会话里 agent 钻进 main actor 兔子洞,他喊停:“Stop stop stop. Undo all the main actor stuff.”
- **“slop zone”**:他给 agent 连续失败、人也不懂的状态起的名字——此时”AI is no longer the solution; it is a liability.”
- **Ghostty 遭受的 AI slop 冲击**:峰值时每天 2-3 个 drive-by AI PR;有人 PR 被关后 10 分钟换个分支重开;他能靠”Claude 开 PR 的指纹”(先开无正文 draft、一分钟内补正文再转 review)识别未披露的 AI PR(PE)。他也承认宣布关闭 PR 想法的那一刻”I was crashing out in that moment”(情绪上头)。
- **vouch/denounce 的争议面**:公开”denouncement list”(封禁名单可被其他项目复用)在社区引发过公平性讨论(HN 等处有批评,具体讨论未逐条核实,标注:未确认);他在 PR 里自己承认”It isn’t a perfect system \[yet]“,且访谈里表态对道歉者”我不会开模拟法庭,会再给机会”。
- **对他人风格的保留意见**:不搞 agent 农场/通宵循环(“我不去 Gastown 那么远”);反对”为跑 agent 而跑 agent”。
- **承认的结构性担忧**:junior 技能形成(Anthropic 论文);agent 目标导向导致”为达目的破坏既有行为”需要更重的测试护栏;GitHub/Git 在 agent 洪水下的可持续性。
- **语言局限**:Zig 上 LLM 长期拉胯(2025-06 结论;2026 年是否仍成立,他未再公开更新,未确认)。
- **本地模型**:未见他公开谈论使用本地/开源权重模型做编码(未确认/无证据)。

---

## 9. 金句集(原文 + 译文 + 出处)

1. “~~So I pulled out my AI tooling.~~ **Absolutely not.**” —— “(于是我掏出了 AI 工具。)绝对不是。“(Vibing,2025-10-11;动工前先人工规划)
2. “I’m not shipping code I don’t understand.” —— “我不会发布我不理解的代码。“(Vibing)
3. “Good AI drivers are experts in their domains and utilize AI as an assistant, not a replacement.” —— “好的 AI 驾驶员是其领域的专家,把 AI 当助手而非替代品。“(Vibing)
4. “It’s at this point that I know I need to step back… AI is no longer the solution; it is a liability.” —— “到这一步我就知道该退后一步了……AI 不再是解药,而是负债。“(Vibing)
5. “I find the ‘zero to one’ stage of creation very difficult and time consuming and AI is excellent at being my muse.” —— “我觉得’从零到一’的创造阶段极难又耗时,而 AI 是绝佳的缪斯。“(Vibing)
6. “Please don’t ever ship AI-written code without a thorough manual review.” —— “请永远不要在没有彻底人工审查的情况下发布 AI 写的代码。“(Vibing 脚注 5)
7. “It’s sort of like bowling with bumpers, so that they can reach the pins with guardrails along the way.” —— “就像装了护栏的保龄球道,让他们一路有护栏地击中球瓶。“(Zed,2025-06-19;论给 junior/AI 布置任务)
8. “All these agents are really good at refactoring… they’re almost perfect.” —— “这些 agent 都特别擅长重构……几乎完美。“(Zed)
9. “Anything more than trivial changes to Zig code bases is still hopeless with that language.” —— “对 Zig 代码库做任何非琐碎的修改,仍然毫无希望。“(Zed)
10. “Sometimes I actually have multiple checkouts of Ghostty—ghostty, ghostty2, ghostty3, ghostty4… It’s a competition.” —— “有时我会有多份 Ghostty 检出……同一任务同一 prompt 跑不同模型,这是一场竞赛。“(Zed)
11. “I forced myself to reproduce all my manual commits with agentic ones. I literally did the work twice.” —— “我强迫自己用 agent 复现我所有的手工 commit。我真的把活干了两遍。“(Journey,2026-02-05)
12. “Anytime you find an agent makes a mistake, you take the time to engineer a solution such that the agent never makes that mistake again.” —— “每当发现 agent 犯错,就花时间做出工程化方案,让它永远不再犯这个错。“(Journey,harness engineering 定义)
13. “…babysitting my kind of stupid and yet mysteriously productive robot friend.” —— ”……照看我那个有点蠢却神秘地高产的机器人朋友。“(Journey)
14. “This blog post was fully written by hand, in my own words. I hate that I have to say that.” —— “这篇博客完全由我亲手、用我自己的话写成。我讨厌自己不得不声明这一点。“(Journey)
15. “If I’m coding, I want an agent planning. If they’re coding, I want to be reviewing.” —— “如果我在写码,就该有个 agent 在规划;如果它们在写码,我就该在审查。“(PE,2026-02-25)
16. “It’s effort for effort. If you put in hours I’m going to put in hours back… But if you put in a few minutes and never read anything and threw it over the wall, then I should be able to read it in a few minutes, say ‘No, thank you.’ and close it.” —— “投入对等投入。你花了几小时,我也会花几小时回报……但如果你只花几分钟、看都没看就扔过墙来,那我也只需几分钟读完、说声’不用了谢谢’然后关掉。“(PE)
17. “Open source has always been a system of trust. Before, we’ve had default trust. Now it’s just default deny.” —— “开源一直是信任系统。以前是默认信任,现在只能默认拒绝。“(PE)
18. “The most important rule: you must understand your code.” —— “最重要的规则:你必须理解你的代码。“(Ghostty CONTRIBUTING.md)
19. “**Our reason for the strict AI policy is not due to an anti-AI stance**… It’s the people, not the tools, that are the problem.” —— “我们严格的 AI 政策并非出于反 AI 立场……问题在人,不在工具。“(Ghostty AI_POLICY.md)
20. “I do think this is the biggest gap I worry about with AI-assisted development: bridging between the ‘it works’ stage at a junior quality and the ‘it works and is maintainable’ stage at a senior quality.” —— “我认为这是 AI 辅助开发中我最担心的鸿沟:从初级水平的’能跑了’到高级水平的’能跑且可维护’之间的跨越。“(commit 3de3f48,2025-06-08)
21. “If you instead view it as a way to choose what you think about, then you don’t need to sacrifice that thinking.” —— “如果你把它看作’选择思考什么’的方式,你就不必牺牲思考本身。“(PE)
22. “I read the spec myself a hundred times… I also utilized agents, primarily for validation.” —— “规范我自己读了一百遍……agent 我也用了,主要用于验证。“(X,2026-08-21)

---

## 10. 调研方法与未覆盖项

**方法**:以他本人博客(mitchellh.com)为骨架,交叉验证 GitHub 一手材料(AI_POLICY.md、CONTRIBUTING.md、PR #10559、PR #9116、commit 3de3f48 均通过 `gh api` 直接拉取原文与时间戳)、X 推文原文(twitter CLI 拉取 @mitchellh 时间线与指定推文)、Pragmatic Engineer 访谈 YouTube 字幕全文(yt-dlp,采集并精读 01:06–01:52 的 AI 章节)、Zed 官方博客访谈实录、Exa 语义搜索补面。所有关键论断均标注出处与日期;引语除明确标注外均为一手原文。

**未覆盖/未确认**:

- ThePrimeagen 直播客串(2025-10)与 Fragmented #310 的完整音频内容(仅采集了 show notes);“Hail Mary prompts across twenty GitHub issues” 的具体做法出自该播客简介,细节未核。
- Ghostty AI 披露政策的**首次**引入确切日期与 PR(访谈中说”一年前”≈2025 年初,未定位到具体 commit)。
- “Sol” 具体是哪家模型(推断为 OpenAI 系,与 “Fable”=Anthropic Claude Fable 对举;未确认)。
- 任务开头线索中提到的”先写详细 prompt 文件再执行”的独立 gist:未找到独立 gist;经查证,其公开 prompt 记录实为 ① Vibing 一文链接的 16 个完整 Amp 会话线程,② 写进 commit message 的 prompt。若存在更早的 prompt 文件 gist,未确认。
- HN/Reddit 对 vouch/denouncement 制度的具体批评言论未逐条采集。
- 他是否使用本地模型:无证据,未确认。

---

## 11. 参考链接全集

**本人博客(一手)**

- <https://mitchellh.com/writing/non-trivial-vibing> (2025-10-11)
- <https://mitchellh.com/writing/my-ai-adoption-journey> (2026-02-05)
- <https://mitchellh.com/writing/feel-it> (2025-08-30)
- <https://mitchellh.com/writing/prompt-engineering-vs-blind-prompting> (2023-04-14)
- <https://mitchellh.com/writing/prompt-engineering-transactional-prompting> (2023-04-24)
- <https://mitchellh.com/writing/ai-through-a-cloud-lens> (2023-04-04)
- <https://mitchellh.com/writing/ghostty-leaving-github> (2026-04-28,与 AI 无关)
- <https://mitchellh.com/writing/ghostty-non-profit> (2025-12-03)

**Ghostty 项目一手材料**

- <https://github.com/ghostty-org/ghostty/blob/main/AI_POLICY.md>
- <https://github.com/ghostty-org/ghostty/blob/main/CONTRIBUTING.md>
- <https://github.com/ghostty-org/ghostty/pull/10559> (vouch/denounce,2026-02)
- <https://github.com/ghostty-org/ghostty/pull/9116> (Unobtrusive Updates,2025-10-10 合并)
- <https://github.com/ghostty-org/ghostty/commit/3de3f48faf830fe1326f44b08fb9f27fa65cefcd> (2025-06-08)
- <https://github.com/ghostty-org/ghostty/blob/main/src/inspector/AGENTS.md>

**访谈/播客**

- <https://zed.dev/blog/agentic-engineering-with-mitchell-hashimoto> (2025-06-19)
- <https://newsletter.pragmaticengineer.com/p/mitchell-hashimoto> (2026-02-25)
- <https://www.youtube.com/watch?v=WjckELpzLOU> (同上视频)
- <https://fragmentedpodcast.com/episodes/310/> (2026-04-14)
- <https://changelog.com/podcast/622> (2024-12,Ghostty 1.0)

**X 推文**

- <https://x.com/mitchellh/status/2090875695346139621> (2026-08-21)
- <https://x.com/mitchellh/status/2090893729469268109> (2026-08-21)
- <https://x.com/mitchellh/status/1986933060643045646> (2025-11-07)

**二手解读**

- <https://simonwillison.net/2025/Oct/11/vibing-a-non-trivial-ghostty-feature/>
- <https://simonwillison.net/2026/Feb/5/ai-adoption-journey/>
- <https://simonwillison.net/2023/Apr/23/mitchell-hashimoto/>

**相关背景**

- <https://ampcode.com/news/oracle> (Amp oracle 子代理)
- <https://github.com/badlogic/pi-mono> (vouch 制度灵感来源 Pi)
- <https://www.anthropic.com/research/AI-assistance-coding-skills> (他引用的技能形成研究)
