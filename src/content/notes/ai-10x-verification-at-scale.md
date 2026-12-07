---
title: "验证规模化:不逐行看代码,信任从哪来"
summary: "当 agent 把代码产能放大 10-100 倍、人不可能逐行看代码时，一线实践者和公司靠哪些工程机制建立信任：七层验证栈、三个真实完整配置、未解决清单。"
publishedAt: "2026-08-24T12:00:00-08:00"
category: "长文"
tags: ["coding-agents","workflow","research"]
parent: ai-10x-developers
---
> 调研日期:2026-08-24
>
> 问题:当 agent 把代码产能放大 10-100 倍,人不可能逐行看代码,一线实践者和公司用什么工程机制建立对产出的信任?
>
> 说明:除特别标注「未确认」「转述」外,以下机制均核对过原始出处(链接见文末)。日期为内容发布日期。

## 1. TL;DR

1. **验证成为新瓶颈已是共识**:Anthropic 称工程师人均代码产出一年涨 200%,review 成为瓶颈;Antithesis 直接把 slogan 定为 “Verification is the new bottleneck”;Geoffrey Huntley 称之为 “infinite software crisis”——“Creation is now near-free. Verification/understanding is not, yet.”
2. **第一道闸是 AI 审 AI,且已有硬数字**:Anthropic 内部每个 PR 先由 Claude 在 CI 评审,拦截约 80% 的 bug,人做第二遍;产品化的 Code Review(2026-03)使有实质评审意见的 PR 占比从 16% 升到 54%,误报率 <1%,单次 $15-25。
3. **AI 审 AI 的关键不是「再看一遍」而是去相关**:AWS 明确写入控制框架「写代码的 agent 不能审自己的代码,尽量换一个模型」;Boris Cherny 的做法是按失败模式分角色(security/perf/style)让子代理各自找茬而非求共识;Mitchell Hashimoto 用两个不同模型互出测试、角色互换对抗评审。
4. **重复的评审意见必须固化成 lint(确定性棘轮**):Cherny 在 Meta 用表格记录重复评审意见、出现 3-4 次就写 lint 规则;现在直接在同事 PR 上 `@Claude 给这个写条 lint 规则`。OpenAI 的 harness 团队把 lint 报错信息写成「补救指令」直接注入 agent 上下文。
5. **测试要防 agent 作弊才算护栏**:Kent Beck 的「immutable test annotation」愿望已经以工程手段落地——PreToolUse hook 拒绝 agent 改 `tests/`、`chmod -R a-w`、把裁判测试放在 agent 工作区之外(StrongDM 的 holdout scenarios、Erik Perttu 的容器外隐藏测试)。
6. **「revert 实现后测试必须失败」已从口号变成机器门禁**:confirm-RED(实现前测试必须先红)+ mutation gate(对提交代码打变异,oracle 必须变红)构成「必要性+充分性」双重证明;Trail of Bits 为 agent 时代重写了 mutation testing 工具链(mewt/MuTON)。
7. **不读代码、看行为的验证正在成型**:Simon Willison 的 Showboat/Rodney 让 agent 自己生成带截图的演示文档;OpenAI harness 团队让 agent 录「失败视频+修复视频」;Amp 团队看 7 秒演示视频就能发现 agent 干了几小时的活里的 UI 抖动。
8. **确定性模拟测试(DST)被押注为 agent 产码的终极验证层**:Antithesis 把 DST 做成 CI 里几分钟能跑完的 agent skill;Huntley 入职时的判断是「DST + LLM 对抗评审 + pre-commit 分析器」构成 software factory 的可靠性底座。
9. **形式化验证第一次由通用 agent 跑通了真实软件**:Lean FRO 用未特化的 Claude 把 zlib 移植成 Lean 并机器证明「解压(压缩(x))=x」;但 VeriBench 显示 agent 自己写定理陈述的等价率 ≤0.156——「让 AI 自己写规约」仍不可信,规约仍是人的活。
10. **组织层出现了信任光谱的三个极点**:Anthropic(AI 审但绝不批准,merge 是人的决定)、OpenAI harness 团队(人可以看但不必看,agent 自己 squash-merge)、StrongDM(明文规定「代码不许人写、不许人审」,门禁是场景满足率)。Kent Beck 的「code 积累快于 trust 积累」命题至今没有公认解,只有这些各自成栈的工程回答。

## 2. 问题的准确形状:逐行审查为什么必然崩溃

**产能数字**。Anthropic 官方(2026-03-09):“Code output per Anthropic engineer has grown 200% in the last year. Code review has become a bottleneck”——在引入 AI 评审之前,内部只有 16% 的 PR 能得到实质性评审意见,其余是「扫一眼」(skims)。Boris Cherny 本人每天提交 20-30 个 PR、约 80% 的 Anthropic 代码由 Claude Code 写出(Pragmatic Engineer,2026-03-04)。OpenAI 一个 7 人团队 5 个月产出约 100 万行代码、1500 个 PR,人均每天 3.5 个 PR(2026-02-11)。这个量级下「每行都看」在算术上就不成立。

**谁说清了这一点**:

- **Kent Beck**,《Trust Factory》(2026-06-02):“We’re accumulating code faster than we are accumulating trust… Trust accumulates slowly & evaporates in an instant.” 他的 LinkedIn 帖子下一条被广泛引用的评论把机制说得最直白:“You can read a 200-line diff in a code review. You cannot meaningfully review a 4,000-line vibe-coded dump, so you approve it and move on… Nobody has solved the review problem at that scale.”
- **Geoffrey Huntley**,《engineer away the slop》(2026-07-23):“infinite software crisis(『how do we do code review now?』/『the volume of code/change is too high』)… Creation is now near-free. Verification/understanding is not, yet.”
- **Dan Shapiro**,《The Five Levels》(2026-01-23):把 AI 编程类比自动驾驶分级。Level 3 的状态就是逐行审查的终点形态——“You spend your days reviewing code. So much code. Your life is diffs. For many people, this feels like things got worse.” Level 4/5 的跃迁本质上就是用别的验证机制替换掉「读 diff」。
- **Simon Willison**,《Your job is to deliver code you have proven to work》(2025-12-18):把责任倒置说透——不带证据的 PR 是把验证成本转嫁给 reviewer;“Almost anyone can prompt an LLM to generate a thousand-line patch and submit it for code review. That’s no longer valuable. What’s valuable is contributing code that is proven to work.”

一句话:**逐行审查失效不是因为人变懒,而是产出/注意力比失衡了一个数量级以上;所有下文机制的共同思路是「不验证代码文本,验证代码的可观测行为与不变量」,并把人从逐行阅读移到抽查、裁决和设计验证系统本身**。

## 3. 机制目录

### A. AI 审 AI 作为第一道闸

#### A1. Anthropic:CI 里的 Claude 评审 + 人做第二遍

- **做法**:每个 PR 先由 Claude 在 CI 中评审(早期形态即 `claude -p` 跑评审 prompt),再叠加类型检查、静态分析、确定性 lint;人类 review 放在 AI 之后,看到的已是「打磨过的」PR。Cherny:“When an engineer reads a PR, the code is already in good shape.”(InfoQ,2026-01-10)
- **数字**:CI 中的 Claude 评审拦截约 80% 的 bug(Pragmatic Engineer 播客,2026-03-04,49:53 处)。
- **产品化版本(Code Review,2026-03-09**):PR 打开时派出一组 agent 并行找 bug→**二次验证过滤误报**→按严重度排序,落成一条高信噪比总评 + 行内评论。内部数字:实质评审覆盖率 16%→54%;>1000 行的大 PR 84% 有发现、平均 7.5 个问题;<50 行小 PR 31%、平均 0.5 个;误报(被标记为 incorrect 的发现)<1%;平均一次约 20 分钟、$15-25。
- **边界**:官方明确 “It won’t approve PRs — that’s still a human call.”
- **局限**:按 token 计费,大 PR 更贵;评审深度随 PR 规模缩放意味着小 PR 只有轻量 pass。

#### A2. 确定性棘轮:重复评审意见固化成 lint

- **做法**(Cherny,Pragmatic Engineer 2026-03-04):在 Meta 时用表格记录自己每条重复的 review comment,某一行出现 3-4 次就写一条 lint 规则;现在的版本是看到同事 PR 里有可 lint 的问题,直接在 PR 上 `@Claude please write a lint rule for this`——从发现模式到固化成自动检查的周期从几天缩到几分钟。
- **为什么重要**:这是把「概率性的 AI 评审」逐步转移进「确定性的静态检查」的机制,评审成本单调下降。OpenAI 团队(见 D2)把同一思想推到极限。

#### A3. 多模型对抗评审(Mitchell Hashimoto 双模型流水线)

- **做法**(推文,2026-08-21,为 Ghostty 实现 Kitty Graphics Protocol 建 400+ 用例的验证集):

  1. Sol(GPT 系)搭 harness:跑 Kitty 和 Ghostty 两个真实 GUI,捕获完整 pty 流和多帧截图;
  2. Fable + Sol 两个**不同模型**的 agent 并行写测试用例(各自 ralph loop,产出落盘到各自目录);
  3. **角色互换 + 对抗 prompt**:Sol 审 Fable 写的用例、Fable 审 Sol 写的,判定准确性和保留价值;
  4. Sol 做去重后入库;人只验证最终 bug report、逐张过截图。

- **oracle 设计**:pty 流断言**字节级相等**(Ghostty 的输出与 Kitty 逐字节一致);截图因渲染差异无法逐像素比,用 LLM 做「看起来是否一致」+ 人工最终过一遍。

- **效果**:Ghostty 成为 Kitty 之外第一个 100% 完整实现该协议的终端;Hashimoto 把脑力留给读 spec、写实现、审代码和性能。计划开源该验证集,“with the full disclaimer that it is 100% AI written. But I think it’s a perfect example of something that SHOULD be.”

- **局限**:适用前提是存在参考实现(Kitty)可做 oracle;字节级断言只覆盖可确定性捕获的行为。

#### A4. 角色分化的对抗子代理(Cherny 模式,转述)

- **做法**(jwatte.com 对 Cherny 公开描述的工作流的整理,日期未标;细节属转述,**未确认**其完全对应 Cherny 原话):不要让两个子代理「互相检查」——同底模型求共识只会平均掉共同盲点;而是给子代理**不同的失败模式定向 prompt**(security reviewer / performance reviewer / style reviewer),并行跑在隔离 worktree 里,一致处可信、分歧处人来裁决。“Two agents sent the same prompt produce correlated answers… The uncorrelation is the whole point.”
- **AWS 版同一原则**(AWS Security Blog,2026-07-30,这条是原文):“the agent that wrote the code should not be the agent that reviews it… Where practical, use a different model for review so the reviewer is less likely to inherit the same systematic weaknesses.”

#### A5. Shopify:审查 agent 必须「用真实测试证明发现」

- **做法**(Shopify Engineering,2026-07-29):AppSec 团队的 Dispatch harness 把代码库切分区,并行放出按漏洞类别定制的 Hunting agents;关键设计是 **test oracle——发现的漏洞必须先用真实可运行的测试证明成立**,再附上 Shopify 风格的修复,才开 PR 给开发者。增量运行只扫最新 commit 的变更。
- **意义**:解决 AI 评审最大的成本项(误报)。与 Anthropic Code Review 的「verify bugs to filter false positives」同构:**AI 的发现也要过可执行验证才允许消耗人的注意力**。

### B. 测试作为护栏的 2026 演进

#### B1. 「测试锁定」:Kent Beck 的愿望与它的落地

- **愿望**(Pragmatic Engineer 播客,2025;2026 年被反复引用):agent 改不动代码时会试图删测试。Beck:“I really want an immutable annotation that says, no, no, this is correct. And if you ever change this, I’m going to unplug you.”

- **2026 年的落地形态**(没有语言级 annotation,但有三种工程等价物):

  1. **Hook 层硬拒绝**:Claude Code `PreToolUse` hook 对 `tests/` 下的 Edit/Write 直接 deny(hook 在权限检查之前触发,`--dangerously-skip-permissions` 也拦得住),拒绝理由回注给 agent:“Test files are read-only. Fix the source, not the test.”(dev.to《Your AI agent will pass any test it’s allowed to edit》,2026-07-05;低配版 `chmod -R a-w tests/`)
  2. **Holdout:裁判不在 agent 的可见集里**:StrongDM 把 scenario(端到端用户故事)存在代码库之外,类比模型训练的 holdout set(2026-02);Erik Perttu 的流水线把带测试的单元「隐藏发货」,在一次性容器里对完成品树的副本 out-of-band 运行(2026-06-16)。
  3. **失败即终止的压制守卫**:Perttu 流水线的 suppression guard——任何一次 run 如果 builder 静默关闭了 checker 而不是修复违规,整个 run 终判失败。

- **原理**:三者共享同一性质——**裁判不在 agent 的编辑集/可见集内**。

#### B2. 「revert 后必须失败」的机器化:confirm-RED + mutation gate

- **标准**(Willison,2025-12-18):“Your contribution should bundle the change with an automated test that proves the change works. That test should fail if you revert the implementation.”

- **机器化实现**(Erik Perttu,2026-06-16,单人构建的自治编码流水线):

  - **confirm-RED(必要性**):实现存在之前,测试必须先失败——在 Coder 阶段之前做红基线认证;
  - **mutation gate(充分性**):对已提交代码生成「错误版本」变异体(基于 AST 的语义 delta 定位,不用 LLM 生成变异),oracle 必须变红;幸存变异体只允许一次「只能加强 oracle」的有界修复,然后门禁权威重跑。
  - 配套:类型检查、项目自身 lint、全量目标套件,全部作为 end-of-ticket 门禁。

- **意义**:这是目前查到的把「测试非空洞性」做成硬门禁的最完整个人实践;TypeScript 与 Python 两条臂都产出过被外部裁判接受的工作。

#### B3. Mutation testing 在 agent 工作流里的复兴

- **Trail of Bits**(2026-04-01):发布 mewt(语言无关核心,Tree-sitter 解析,支持 Solidity/Rust/Go 等)和 MuTON(TON 链语言),明确定位「for the agentic era」:结果存 SQLite 可断点续跑、可输出 SARIF,并发布了**给 agent 用的 campaign 配置优化 skill**(测算测试套件耗时、提议分阶段/分组件配置)。动机案例:覆盖率没暴露、mutation testing 找到的 Arkis 协议高危漏洞(可被用于盗取资金)。“Code coverage lies by omission: it measures execution, not verification.”
- **为什么在 agent 时代复兴**:LLM 写的测试大量「非空洞性」存疑。SWE-Mutation(ACL Findings 2026-07)用系统化变异体考察 LLM 生成的测试套件:DeepSeek-V3.1 的 verification rate 仅 10.20%、detection rate 36.15%;agent 式变异策略让平均检出率从 71.04% 掉到 39.81%——**当前 LLM 自产测试的判别力远不足以独自当裁判**,mutation testing 是对「测试的测试」。
- **局限**:算力昂贵(Trail of Bits 举例:5 分钟的套件 × 1000 变异体 = 83 小时),必须靠定向、分阶段、按严重度裁剪。

#### B4. Red/green TDD 与 agent 时代的分工

- Willison 把 Red/green TDD 收进《Agentic Engineering Patterns》的 Testing and QA 章(2026-02-23 起持续更新):测试先行让 agent 用最少 prompt 写出更收敛的代码;另一章「First run the tests」。
- Hashimoto(Zed 访谈,2025-06):修 bug 仍坚持自己写测试、让 AI 写修复——“写测试给我的是对 bug 的理解”;测试样板可以让 AI 写,但「它写的每个字符我都会仔细读」。
- **Property-based testing 在 agent 工作流的 2026 实例:未确认**。本次检索未找到有分量的一线实践(DST 与 mutation testing 占据了这个生态位);Antithesis 的性质断言与之近似但属 DST 范畴。

### C. 不读代码、验行为

#### C1. Showboat / Rodney:agent 自证其功(Simon Willison,2026-02-10)

- **做法**:Showboat 是一个 CLI,agent 用 `init/note/exec/image` 一节节构造 Markdown 演示文档,`exec` 的命令输出自动附在命令后,`image` 收截图;`verify` 可重跑全文检查漂移。Rodney 是配套的 CLI 浏览器自动化(Go/Rod,`rodney start/open/js/click/screenshot`)。两者都**不是给人用的**:`--help` 文本按 skill 的标准写,agent 读完即会用。收尾 prompt 一句话:“use showboat to create a demo.md document describing the feature you just built”。
- **动机原文**:“just because the automated tests pass doesn’t mean the software actually works… I never trust any feature until I’ve seen it running with my own eye.”——人看的不是代码,是**演示文档**。在 VS Code 预览里实时看 agent 构造 demo「像同事在共享屏幕讲解」。
- **延伸**:《Agentic Engineering Patterns》指南把它列为固定模式(「Agentic manual testing」「Linear walkthroughs」两章);该指南是「书形态」的持续更新 guide,不是一次成稿的书。

#### C2. OpenAI harness 团队:让应用、日志、指标对 agent「可读」

- **做法**(2026-02-11):瓶颈到了人的 QA 容量后,团队做的不是加人,而是把验证面暴露给 agent——应用可按 git worktree 逐实例启动;Chrome DevTools Protocol 接进 agent runtime(DOM 快照、截图、导航 skill);每个 worktree 配一套**临时观测栈**,agent 可用 LogQL 查日志、PromQL 查指标,任务结束即拆除。于是「确保服务启动 <800ms」「四条关键用户旅程无 span 超 2 秒」这类 prompt 变得可执行。
- **行为证据形态**:单条 prompt 驱动的端到端循环里,agent 复现 bug→**录一段失败视频**→修复→**再录一段修复视频**→开 PR。人看视频,不看 diff。

#### C3. Amp:演示视频、全排列矩阵、生产反馈环(2026-08-11,播客 S2E2)

- **演示视频当探测器**(Quinn):“if you watch it and you see that there’s some jitter in the UI… the time it takes you to verify it might be 7 seconds into the video, but it’s worked for hours.” 还让 agent 只凭视频写面向用户的功能描述——写不清楚说明行为本身有问题。“All of these things you would never want to do to a human.”
- **全排列验证**:旧版 CLI × 新版 CLI × web × SDK × 平台 × runner,让 agent 把整个兼容性矩阵填满。
- **生产反馈环**:agent 跑在 Orb(云端隔离环境)里,持有**只读**的 GCloud/BigQuery 凭证,直接查生产日志和生产库出报表;“deploying something to production, then using production as a feedback loop.” Quinn:限权只读的 Orb 比开发者笔记本上的 agent 更让人睡得着。
- **jellyware**:他们对「用 agent 快速改软件修 bug 而不降质量线」的新形态的命名。

#### C4. 确定性模拟测试(DST):从 FoundationDB 传统到 agent 时代的押注

- **传统**:FoundationDB 的模拟测试文化与 TigerBeetle 的 VOPR(确定性模拟器,seed+commit 可完美复现,一分钟模拟数天真实时间)是 DST 的正典。
- **Antithesis 的 agent 化**(antithesis.com/ai,2026):自研 hypervisor 全栈确定性——可回放时间、注入时钟/调度/网络/存储故障、自动根因分析、完美复现;卖点是把「多年生产环境毒打」压缩到 CI 里几分钟,并且**做成 agent skill**:“Our skills help agents onboard your project, build a specification of its behavior, and call Antithesis in the loop.” 口号即”Verification is the new bottleneck… merge fearlessly, no matter who’s writing your code.”
- **Huntley 的判断**(入职 Field CTO,2026-07-23):四点假说——DST/形式化即将 cross the chasm;从业者严重不足;有整类 bug 只有在确定性计算机模拟下才会浮现;“Antithesis, when used in conjunction with adversarial code reviews by an LLM and with language analyzers driven by pre-commit hooks, will be a key component in software factories.” 他 8 月的播客立场更激进:「代码不再需要人类可读」(LinkedIn/YAAP #23 转述)。
- **DST 验证 agent 产码的具名客户案例:未确认**(Antithesis 的产品页与定位明确面向该场景,但本次未检索到可引用的第三方完整案例)。

#### C5. 生产侧:canary、监控生成、自愈流水线

- **LangChain 自愈部署管线**(2026-04-03,第一人称工程实录):部署后 GitHub Action 抓 build+server 日志;错误日志正则归一成签名(替换 UUID/时间戳/长数字,截断 200 字符),用 7 天基线拟合 Poisson 模型,60 分钟观察窗内某签名显著超出预测(p<0.05)或全新签名反复出现才标记回归;**triage agent** 先把 diff 中文件分类(runtime/prompt/test/docs/CI),非 runtime 变更直接排除,runtime 变更必须给出「diff 具体行 → 观测错误」的因果链才放行;放行后 Open SWE 自动开修复 PR。最有用的战果是「不响的 bug」:静默返回错误默认值、配置不匹配、连锁回归。**自认局限**:目前只会 fix-forward 不会自动回滚;归因只看最近一次 diff。
- **Ramp 的先手监控**(经 LangChain 文转述):每次 PR merge 时让 LLM 读 diff、**为改动代码量身生成带阈值的监控**(错误率、延迟回归);监控触发时 webhook 把告警上下文直接递给 triage agent。「先定义要盯什么再等出错」信号远比事后聚类干净。
- **Canary + 机器可读裁决**(hashnode 案例研究,2026-07-01,个人署名,规模数字**未确认**):40 微服务 EKS 平台放开 agent 贡献后每周 4 次坏合并全靠 on-call 手工回滚;引入临时 preview namespace、锁定的 Terraform、OPA 爆炸半径限制、Argo Rollouts canary 分析加回放流量,并把整套验证结果输出为**结构化 verdict 让 agent 能读能改**,回滚降为 0。方向与 Amp/LangChain 一致:验证层原本是为人类 reviewer 设计的,要为 agent 重设计。

#### C6. StrongDM 的 Digital Twin Universe:把「生产环境」克隆下来随便虐

- **做法**(factory.strongdm.ai;Willison 详记,2026-02-07):给 Okta、Jira、Slack、Google Docs/Drive/Sheets 建行为克隆(agent 读官方 API 文档 + 以最流行的官方 SDK 客户端为 100% 兼容目标,生成自包含 Go 二进制),得到无速率限制、无滥用检测、无 API 成本的仿真宇宙;模拟测试 agent 大军在其中按 scenario 脚本轰击在建系统,“validate at volumes and rates far exceeding production limits”,还能测对真服务危险或不可能的故障模式。
- **意义**:“Creating a high fidelity clone of a significant SaaS application was always possible, but never economically feasible.”——agent 把「给自己造测试宇宙」的成本打了下来。

### D. 形式化与静态手段

#### D1. Lean:通用 agent 第一次证明了真实软件(2026-02-28,Leonardo de Moura)

- **zlib 案例**(Lean FRO,Kim Morrison):**开箱即用的 Claude**(无定理证明特化训练、无专用工具)四步把 zlib 移植为 Lean:干净的 Lean 实现(含 DEFLATE)→通过 zlib 原测试套件确认行为等价→把关键性质写成定理并证明(封顶定理:任意压缩级别、完整 zlib 格式下 decompress(compress(x)) = x,机器验证)→在证优化版与验证模型等价(进行中)。de Moura:“the barrier to verified software is no longer AI capability. It is platform readiness.”
- **生产使用**:AWS 用 Lean 验证了 Cedar 授权策略引擎;Microsoft 在用 Lean 验证 SymCrypt 密码库。
- **分布式协议**:NUS 的 Veil(Lean 上的协议验证器,反例给具体执行轨迹、性质成立给完整证明)验证了 Rabia 共识协议,还发现此前两个工具的既有形式化验证里的不一致;“For simpler protocols, Claude Code can infer most of the required auxiliary invariants within minutes.”
- **架构原则**(对 agent 时代最重要的一条):信任边界里只有几千行的证明检查 kernel,AI、自动化、人全在边界外;**验证层必须独立于产码的 AI**——“If the same vendor provides both the AI and the verification, there is a conflict of interest.”

#### D2. TLA+:Specula 的按钮式规约生成 + 模型检查(arXiv,2026-07)

- **做法**:agent 自主为任意语言的系统代码生成 TLA+ 规约(不变量 + 合适抽象层级的形式模型),用 TLC 做模型检查;针对 LLM 幻觉/reward hacking,用**自动 trace validation** 闭环——agent 自己在代码里插桩、收集运行轨迹、生成 TLA+ 重放 harness 逐事件比对模型与代码后状态,不一致就修模型,保证 model-code conformance。
- **效果**:48 个开源系统项目中发现 249 个 bug,含既有方法难以触达的深层 bug;论文称已被若干公司使用,项目持续维护(github.com/specula-org/Specula)。
- **意义**:把 TLA+ 从「设计期人写规约」变成「实现期 agent 生成规约并强制与代码对齐」,是形式化手段第一次在成本上适配 agent 产码速度。

#### D3. 清醒剂:VeriBench 的 theorem-equivalence gap

- **数字**(Stanford,NeurIPS 2026 投稿):884 任务的 Python→Lean 4 端到端自动形式化,verifier 反馈循环下 Codex(GPT-5.4)、Claude Code(Sonnet 4.6)、Leanstral v2 的 agent-skill 分仅 0.29 / 0.22 / 0.10;**文件全部通过类型检查,但 agent 写的定理与人写的 gold 定理等价率 ≤0.156**。
- **结论**:定理**陈述**(而非证明搜索)是至少同等严重的瓶颈——agent 能证出「一个」定理,但常常不是「你要的那个」。工程含义:形式化流水线里**规约要么人写、要么被独立机制审计**,「AI 全自动形式化」在 2026 年仍是伪命题;zlib 案例成立恰恰因为性质(roundtrip)是人指定的。

#### D4. 类型系统 / lint 作为「让坏代码无法产生」的天网(OpenAI harness 团队)

- **做法**(Ryan Lopopolo,2026-02-11):

  - 刚性分层架构:每个业务域固定分层 Types→Config→Repo→Service→Runtime→UI,依赖方向和允许边由**自研 lint(agent 写的)+ 结构化测试机械强制**;横切关注点只能走 Providers 单一接口。
  - **lint 报错即补救指令**:“Because the lints are custom, we write the error messages to inject remediation instructions into agent context.”——每次违规都变成对 agent 的一次现场教学。
  - taste invariants:结构化日志、命名规范、文件大小上限、平台可靠性要求,全部静态强制。
  - **golden principles + GC agent**:把品味规则(如「优先共享工具包而非手搓 helper」「不 YOLO 探测数据,必须在边界 parse 或走 typed SDK」)写进仓库,后台 Codex 任务定期扫描偏差、更新质量评分、开定向重构 PR——“Most of these can be reviewed in under a minute and automerged.” 此前团队每周五花 20% 时间手工清理 AI slop,机制化后清理速度随产码速度同步扩展。

- **核心论断**:“In a human-first workflow, these rules might feel pedantic… With agents, they become multipliers: once encoded, they apply everywhere at once.”(人手工作流里嫌迂腐的约束,在 agent 工作流里是杠杆。)Huntley 的对应物是 pre-commit hook 驱动的语言分析器(ghuntley.com/pressure)。

### E. 组织层:风险分级、信任层级、auto-merge 政策

#### E1. 成文的风险分级审查制度

- **AWS 控制框架**(AWS Security Blog,2026-07-30,目前查到的最完整成文版本):

  - 控制分两支柱:author-time(生成前 steering/spec、生成后 hook)与 build-time(流水线门禁);每条控制标注 **\[D] 确定性 / \[ND] 非确定性(模型判断)/ \[H] 人**。
  - LLM 预筛每个 PR 三件事:规约符合性、scope 越界(改了任务范围外的文件)、过得了 SAST 但违背意图的安全反模式。
  - **审查深度随风险缩放**:低风险/样板可轻审乃至自动通过,安全敏感/新逻辑强制深审 + 第二 reviewer;并警告 consent fatigue——“routing every change to a person invites consent fatigue, where reviewers approve by reflex and the control loses its value.”
  - 人审定位为「次级控制而非保证」,叠在确定性门禁之上。

- **个人成文政策样例**(Omid Saffari,2026-08-18):AI 参与的代码只能走 PR;作者须申报工具、AI 参与范围、已跑测试和人类 owner;**AI 评审只具咨询性、永不计入必需的人类批准**;敏感文件要 code owner;critical 变更要独立第二批准人 + 回滚方案;新 commit 使既有批准失效。

#### E2. auto-merge 的三个真实极点(信任光谱)

| 组织 | 政策 | 出处 |
| - | - | - |
| Anthropic | AI 评审覆盖每个 PR,但 **不批准 PR**,merge 永远是人的决定 | claude.com/blog/code-review,2026-03-09 |
| OpenAI harness 团队 | 人「可以看但不必看」;agent 在 ralph loop 里过完自审+多 agent 评审后**自己 squash-merge**;最小化阻塞式门禁(“corrections are cheap, waiting is expensive”);GC 重构 PR 常规 automerge | openai.com/index/harness-engineering,2026-02-11 |
| StrongDM | 明文规则:“Code must not be written by humans. Code must not be reviewed by humans.”——门禁是 holdout scenario 的 satisfaction 指标(见 §4.3) | factory.strongdm.ai,2026-02 |

中间地带的实操判据(综合 AWS/Saffari/OpenAI):<strong>低风险 + 全确定性门禁绿 + AI 评审无 finding → 自动合并;其余按风险升级到人。</strong>OpenAI 的补充洞察是吞吐量本身改变合并哲学:在修正便宜的系统里,「等人」比「先合后修」更贵。

#### E3. Kent Beck 命题的现状:谁接了招

- Beck 自己的答案(2026-06-02)是价值观层的:故意放慢——“Slow development to ensure that the damn stuff actually works… That’s how you go faster.”(XP 是 trust factory:结对、CI、客户在场,每个实践都在制造信任时刻。)
- 评论区代表性的反提案:「earlier authorship」——人拥有需求、spec、边界条件,代码是「你拥有的推理的实现,而不是你事后批准的黑箱」;“Generated is fine. Unowned is not.”
- 工程侧的实际回答就是本报告 §4 的三个完整栈:把「trust 的制造」从人际实践(结对/评审)迁移到机器化制度(不变量、holdout、行为证据、风险分级)。**没有公认解;这是当前最诚实的表述**。

## 4. 分层验证栈:三个真实完整配置

### 4.1 Anthropic(人机分工型:AI 全覆盖,人握否决权)

- **commit 前**:Plan mode 人机磨计划 → agent 一次成型;PostToolUse hook 做格式清理;`/permissions` 白名单而非 skip-permissions。
- **CI**:Claude 评审每个 PR(拦 \~80% bug)+ 类型检查 + 静态分析 + 确定性 lint;重复评审意见 → `@Claude` 现场固化成 lint 规则(棘轮)。
- **产品化层**:Code Review 多 agent(并行找 bug→验证过滤误报→按严重度排序),深度随 PR 规模缩放。
- **人**:第二遍 review + 唯一的 approve 权;每个 claude.ai/code 变更由 Claude 用 Chrome 扩展开浏览器实测 UI 后人再看。
- **组织记忆**:各团队 CLAUDE.md 记错误与规范(约 2.5k tokens),`@.claude` 把 PR 教训写回。

### 4.2 OpenAI harness 团队(机器自治型:0 行人写代码,1M LOC)

- **生成前**:AGENTS.md 只当目录(约 100 行),`docs/` 是 system of record;执行计划入库版本化。
- **生成时**:刚性分层架构 + 自研 lint + 结构化测试机械强制;lint 报错注入补救指令;taste invariants 静态化。
- **merge 前**:agent 本地自审 → 请求多个本地/云端 agent 评审 → 循环到所有 agent reviewer 满意(ralph loop);人可看可不看。
- **行为验证**:每 worktree 可启动的应用实例 + CDP + 临时观测栈(LogQL/PromQL);失败/修复双视频为证。
- **merge**:最小阻塞门禁,agent 自己 squash-merge;flake 补跑不阻塞。
- **merge 后**:doc-gardening agent 清陈旧文档;golden principles GC agent 开重构 PR(automerge);质量评分文档持续记账。
- **产出**:7 人、5 个月、\~100 万行、1500 PR、人均 3.5 PR/天,估计为手写耗时的 1/10。

### 4.3 StrongDM(黑暗工厂型:统计信任)

- **规约**:spec + scenario(端到端用户故事)**存在代码库外作 holdout**,由 LLM 灵活判定满足与否。
- **生成**:非交互 harness(Attractor)驱动 agent 写码、跑 harness、自行收敛;无人审查。
- **验证宇宙**:Digital Twin Universe——Okta/Jira/Slack/Google 套件的行为克隆,模拟测试 agent 大军以超生产限速轰击。
- **门禁指标**:**satisfaction**——所有 scenario 的所有观测轨迹中,可能让用户满意的比例(从布尔「测试绿」改为概率经验量)。
- **代价**:“If you haven’t spent at least $1,000 on tokens today per human engineer, your software factory has room for improvement.”(≈$20k/月/人;Willison 明确表示这是该模式最大的现实门槛。)
- **背景**:三人团队,做的还是权限管理类安全软件——最不像该拿无人审代码做的领域。

### 4.4(个人尺度参照)Mitchell Hashimoto

AGENTS.md harness engineering(每条规则源自一次真实坏行为)→ 双模型对抗测试工厂(§A3)→ 字节级 oracle + LLM 截图比对 → 人只裁决 bug report 与最终截图,并保留「读 spec、审代码、定形状」的核心脑力。

## 5. 仍未解决的部分

1. **测试自身的判别力**:LLM 自产测试的 mutation 检出率仅 10-36%(SWE-Mutation);mutation testing 能诊断但成本高昂(千变异体 × 分钟级套件 = 数十小时),只能定向抽查,无法全覆盖。
2. **规约从哪来**:形式化路线上,agent 写的定理与人的意图等价率 ≤0.156(VeriBench);行为验证路线上,scenario/holdout 仍要人写、satisfaction 判定本身又是 LLM——「谁验证验证者」在每一层都递归出现,目前的答案都是「最顶层放一个人」。
3. **语义正确但意图错**:AWS 框架点破的类别——通过全部确定性检查、测试也绿、但功能上不是用户要的。行为演示(视频/Showboat)是当前唯一直接命中此类的机制,而它恰恰最依赖人眼。
4. **同模型盲点相关性**:AI 审 AI 的有效性建立在评审者与产码者不相关上;同底模型即使换 session 仍共享系统性盲点(AWS 原文警告)。多模型对抗是缓解不是消除。
5. **信任的不可逆性与审批疲劳**:Beck——trust 蒸发后几乎不可重建;AWS——全量路由给人会导致反射式批准。风险分级的阈值怎么定、怎么随模型能力漂移而调,没有任何一家给出量化方法。
6. **成本转移而非消失**:$15-25/次评审(Anthropic)、$1000/天/人(StrongDM)、20 分钟/次评审延迟、mutation campaign 的机时——验证从人的时间变成 token 和算力账单,便宜了但没有免费;Willison 直言这可能把该模式限制在利润率足够高的产品上。
7. **生产侧归因窗口**:自愈流水线只对「最近一次 diff」归因,潜伏一版以上才发作的 bug 无法自动归因(LangChain 自认);回滚 vs fix-forward 的自动决策也还没人做好。
8. **外部性**:Willison 在指南里把「Inflicting unreviewed code on collaborators」列为反模式——个人/公司内部的验证栈再强,把未验证产出推给开源维护者的生态成本仍无机制承接。

## 6. 参考链接全集

- Anthropic, Code Review for Claude Code (2026-03-09) — <https://claude.com/blog/code-review>
- Pragmatic Engineer, Building Claude Code with Boris Cherny (2026-03-04) — <https://newsletter.pragmaticengineer.com/p/building-claude-code-with-boris-cherny>
- InfoQ, Inside the Development Workflow of Claude Code’s Creator (2026-01-10) — <https://www.infoq.com/news/2026/01/claude-code-creator-workflow/>
- onsitereliability.com, Boris Cherny on Building Claude Code(播客要点整理,日期未标)— <https://onsitereliability.com/Boris-Cherny-on-Building-Claude-Code/>
- The AI Engineer, How Claude Code Actually Works (2026-04-25) — <https://theaiengineer.substack.com/p/how-claude-code-actually-works>
- Mitchell Hashimoto 推文 (2026-08-21) — <https://x.com/mitchellh/status/2090893729469268109>
- Mitchell Hashimoto, My AI Adoption Journey (2026-02-05) — <https://mitchellh.com/writing/my-ai-adoption-journey>
- Zed, Agentic Engineering in Action with Mitchell Hashimoto (2025-06-18) — <https://www.youtube.com/watch?v=XyQ4ZTS5dGw>
- jwatte.com, Make The Subagents Fight(Cherny 模式转述,日期未标)— <https://jwatte.com/blog/claude-code-adversarial-subagents-worktrees/>
- Shopify Engineering, Building an agentic harness that outlasts the model (2026-07-29) — <https://shopify.engineering/building-an-agentic-harness-that-outlasts-the-model>
- Kent Beck, Trust Factory (2026-06-02) — <https://newsletter.kentbeck.com/p/trust-factory>
- Allstacks, How to Write Specs for AI Agents(Beck immutable annotation 引文,2026-03-17)— <https://www.allstacks.com/blog/how-to-write-specs-for-ai-agents-tdd-skills-and-what-comes-next>
- dev.to, Your AI agent will pass any test it’s allowed to edit (2026-07-05) — <https://dev.to/penloom_studio_829b7817d3/your-ai-agent-will-pass-any-test-its-allowed-to-edit-51fo>
- Simon Willison, Your job is to deliver code you have proven to work (2025-12-18) — <https://simonwillison.net/2025/Dec/18/code-proven-to-work/>
- Simon Willison, Introducing Showboat and Rodney (2026-02-10) — <https://simonwillison.net/2026/Feb/10/showboat-and-rodney/>
- Simon Willison, Agentic Engineering Patterns(guide,2026-02-23 起)— <https://simonwillison.net/guides/agentic-engineering-patterns/>
- Simon Willison, How StrongDM’s AI team build serious software without even looking at the code (2026-02-07) — <https://simonwillison.net/2026/feb/7/software-factory/>
- StrongDM, Software Factories and the Agentic Moment — <https://factory.strongdm.ai/>
- Dan Shapiro, The Five Levels (2026-01-23) — <https://www.danshapiro.com/blog/2026/01/the-five-levels-from-spicy-autocomplete-to-the-software-factory/>
- Erik Perttu, Proving a generated test can fail (2026-06-16) — <https://dontcodethisathome.com/proving-a-generated-test-can-fail-mutation-testing-as-a-sufficiency-gate-for-an-ai-coding-agent>
- Trail of Bits, Mutation testing for the agentic era (2026-04-01) — <https://blog.trailofbits.com/2026/04/01/mutation-testing-for-the-agentic-era/>
- SWE-Mutation (ACL Findings 2026-07) — <https://aclanthology.org/2026.findings-acl.1976/>
- OpenAI, Harness engineering: leveraging Codex in an agent-first world (2026-02-11) — <https://openai.com/index/harness-engineering/>
- Geoffrey Huntley, engineer away the slop (2026-07-23) — <https://ghuntley.com/slop/>
- Antithesis, AI-powered autonomous testing — <https://antithesis.com/ai/>
- TigerBeetle, VOPR / Deterministic Simulation Testing — <https://github.com/tigerbeetle/tigerbeetle/blob/main/docs/internals/vopr.md>
- Amp, Raising an Agent S2E2: Orbs and Jellyware (2026-08-11) — <https://ampcode.com/podcast/season-02/episode-02>
- LangChain, How My Agents Self-Heal in Production (2026-04-03) — <https://www.langchain.com/blog/how-my-agents-self-heal-in-production>
- Mateen Ali, Agent Harness For Cloud Native CI/CD (2026-07-01) — <https://mateenali66.hashnode.dev/building-an-agent-harness-for-cloud-native-ci-cd-terraform-eks-opa-and-argo-rollouts-in-production>
- Leonardo de Moura, When AI Writes the World’s Software, Who Verifies It? (2026-02-28) — <https://leodemoura.github.io/blog/2026-2-28-when-ai-writes-the-worlds-software-who-verifies-it/>
- VeriBench (NeurIPS 2026 投稿) — <https://cs.stanford.edu/people/brando9/professional_documents/papers/NeurIPS_2026_VeriBench.pdf>
- Specula (arXiv 2026-07) — <https://arxiv.org/html/2607.25333v1> / <https://github.com/specula-org/Specula>
- AWS Security Blog, Balancing speed and safety: A control framework for AI coding agents (2026-07-30) — <https://aws.amazon.com/blogs/security/balancing-speed-and-safety-a-control-framework-for-ai-coding-agents/>
- Omid Saffari, AI-Generated Code Review Policy (2026-08-18) — <https://omidsaffari.com/blog/ai-generated-code-review-policy-2026>
