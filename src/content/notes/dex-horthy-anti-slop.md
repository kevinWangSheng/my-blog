---
title: "Dex Horthy：12 条防 Slop 软件工厂实践与 Anti-Slop 宣言"
summary: "Slop Code Bench 16.3%、前压 × 背压、12 条规则、四层栈里买不到的顶层验证，以及为什么审查依然重要。"
publishedAt: "2026-11-23T12:00:00-08:00"
category: "视频精炼"
tags: ["coding-agents","software-factory","video-notes"]
series: "AI 软件工程活体系"
---
Dex Horthy（原 HumanLayer CEO，演讲前一周刚并入 Factory）完整还原：从 UW-Madison **Slop Code Bench（15% / 16.3%**）基准、30 年传统软件工程链路、**前压 × 背压**模型、12 条防 Slop 实践、四层技术栈边界，到现场发布的 **The Anti-Slop Manifesto** 完整条款。

https://www.youtube.com/watch?v=-NFMsM2y0Vk

> 另有 [另一版图文解读：12 Rules for a Software Factory That Doesn't Ship Slop](/notes/dex-horthy-anti-slop-software-factory-image-guide)。

> **来源**：AI Engineer CODE 2026 Keynote（`2026-11-23`，20:24）· [YouTube 原片](https://www.youtube.com/watch?v=-NFMsM2y0Vk) · 原始逐字稿  
> **演讲人**：Dex Horthy（原 HumanLayer CEO / 联合创始人，演讲前一周刚并入 [Factory](https://factory.com)）  
> **说明**：本篇按演讲原时间轴**完整保留全部实质信息、论证逻辑、数据与案例**（仅剔除开场寒暄、口语废话与现场插曲，不做内容精简）。

---

## 30 秒增量跳读卡（相对本库已有 4 份材料）

| 分类 | 内容与直达锚点 | 说明 |
| :--- | :--- | :--- |
| 🟢 **纯新增（直接跳读）** | [§2 Slop Code Bench（15% / 16.3%）与 Slop 放大](#02-slop-code-bench最好模型只拿-16且-slop-正在放大-00570142--06160920) | 首次量化「多检查点长期演进代码库」能力及新模型反退化例证 |
| 🟢 **纯新增（直接跳读）** | [§4 前压 × 背压框架](#04-前压--背压forward-pressure--back-pressure-04010531) | 用自动触发（前压）× 自动提质（背压）替代空泛的 Loops 叙事 |
| 🟢 **纯新增（直接跳读）** | [§5–§10 12 条实践中的新增概念](#05-12-条软件工厂实践12-factor-factories-05311439) | 预期痛苦值公式、`Show Me` 视觉对齐、Feature Flags、Unified Forge、买不到的验证层 |
| 🟢 **纯新增（直接跳读）** | [§11–§12 Anti-Slop Manifesto 完整条款与审查的 Alpha](#11-the-anti-slop-manifesto完整内容-14391824) | Slop 的精确不对称定义、5 条价值、4 大传播机制与 7 条行动承诺 |
| ⚪ **与已读重合（已完整保留，可按需跳过）** | 传统软件工厂链路、先 Plan 再写、给 Agent 自测环境、Lint 规则、人工审查仍重要 | 完整保留 Dex 的原话、具体工具名与权衡推理 |

---

## 01. 背景：从 Context Engineering 到并入 Factory `[00:00–00:57]`

- 演讲标题「12 Factor Factories and the War on Slop」最初是个玩笑名字，但大家叫顺口了就沿用了下来。
- Dex 回顾自己过去一年在 Coding Agents 领域的脉络：一年前主推 **Context Engineering**（在 YouTube 上获得大量播放）；截至本次演讲前约一周，他一直是多人协作 Coding Agent 工作区 **HumanLayer** 的 CEO 兼联合创始人，现已正式并入 **Factory**。
- 去年夏天（演讲前约三个月）整个行业都在狂热炒作「Software Factories（软件工厂）」，而 AI 领域的三个月感觉就像过了一辈子。

---

## 02. Slop Code Bench：最好模型只拿 16%，且 Slop 正在放大 `[00:57–01:42]` & `[06:16–09:20]`

- **从直觉到数据**：Dex 在 2026 年 6 月曾做过一次基于直觉的演讲——主张「我们大概还是应该读代码」，并分析 RL 和 Verifier 的工作方式如何导致模型倾向于**只顾着把测试刷绿**（这与 Google 团队的说法一致）。现在，他不再只有直觉，而是拿出了 **University of Wisconsin（Gabe Orlanski 实验室）** 在演讲当天刚发布论文与新数据的基准测试 **Slop Code Bench**。
- **为什么一次性克隆不代表真实软件工程**：
  - 今天的模型已经很擅长解决一次性问题、做小游戏、生成 Blender slop，甚至用 Agent Swarm 在几天或几小时内把整个 Excel 或 Redis 克隆出来。
  - **但那要求你提前知道全部需求。** 现实中绝大多数团队不是这样写软件的：我们是先发一个功能、再发下一个功能、再发下一个功能。纯手工写代码时，工程师会在演进过程中不断意识到“这个抽象很糟，需要收口或删掉”；而模型如果处于无人看管状态、只是不断往机器里塞新功能，它**不会**自主让代码库随时间推移变得更可维护。
  - （当然，如果你明确指挥模型去修代码库，它能修——但前提是**你自己得知道代码库里有什么、以及你想要什么**。）
- **Slop Code Bench 测什么 & 得分（高度未饱和）**：
  - 通过<strong>多检查点（checkpoints）</strong>衡量模型随时间持续演进同一代码库的能力，同时考察模型设计良好库与接口的能力。
  - **核心分数**：**GPT-5.5 得分 15%**，**Astra 得分 16.3%**——虽在缓慢进步，但距离饱和还有很长的路。
  - **200 条代码质量指标与自定义规则**：包含圈复杂度（cyclomatic complexity）、每符号行数（lines per symbol）、高复杂度函数占比等；其中 **50 条**基于传统成熟实践，其余 **~150 条**是通过对比 AI 生成代码与前 AI 时代人类仓库专门定制的。
- **令人震惊的「Slop 放大」退化现象**：
  - 虽有个别进步（例如模型学会了在 Python 里抛异常而不是返回元组），但**大量公认不好的编码模式在今天的新模型中的出现频率，远高于 6 个月前的旧模型**——几乎让人感觉 Slop 正在随训练代际被放大。
  - **具体例证**：Claude 和 GLM 现在甚至开始用 **Python 2 风格写 Python 3**——`%s` 格式化字符串卷土重来，默认不再使用 f-string。
  - 至于 Anthropic 博客声称给新模型（**Fable 4 / 5.2**）提示“你拥有这个代码库（you own the codebase）”就能让它保持整洁，Dex 表示目前尚无定论，团队正在后台跑 Slop Code Bench 验证。
  - **例外情况**：如果只是做一次性 FPS/FBS 游戏（如 Ben 做的酷炫游戏），可以不在意长期维护；但凡系统需要存活 3–6 个月以上、或本身已是长期演进的老仓库，就必须认清“模型不会自动维护代码”这一现实，并保持对系统和代码的理解。
- **叠加行业实证（Faros 研究）**：约 **30% 的 PR 在未经审查的情况下合并**，伴随更长的评论、更多的评论、更高的单 PR 事故率与更高的单开发者 Bug 数。

---

## 03. 软件工厂不是新魔法，而是 30 年来的好工程 `[01:42–04:01]`

- **澄清误解**：Dex 原拟标题是 *Why Software Factories Fail*，结果被贴上“反软件工厂”的标签。他澄清自己其实非常喜欢软件工厂，准确表述应是：**你的软件工厂里如果踩了某些坑（比如盲目搞 Dark Factory），就会导致它失败。**
- **核心共识**：软件工厂本质上就是**良好的软件工程**（前一天 Lauren 在同场大会上也讲了同样的观点；Factory 博客也强调“工厂思维是标准化**流程**，而不仅仅是输出”）。
- **还原 30 年前就已成型的「前 AI 软件工厂」完整链路**：
  1. 工程师、PM 或 CEO 确定愿景与要做的事，录入 **Tracker**；
  2. 有人从 Tracker 领任务，把东西做出来，跑单测、自动化测试，并在本地戳一戳验证；
  3. 准备好后提 **Pull Request**；其他人拉下来交互测试，同时 **CI** 跑一堆检查和静态 Linter；
  4. 发现问题就打回修改；
  5. 准备上生产时，用 **Canaries（金丝雀）、Rollouts（灰度发布）、Feature Flags（特性开关）** 等手段逐步放量；
  6. 最终触达用户——用户会抱怨坏掉的地方、提出还没做的新需求，信息回流给团队；
  7. 凌晨 3 点出故障时，不能等用户最先发现，于是引入 **Monitoring（监控报警）** 在凌晨 3 点叫醒工程师，在用户察觉前解决。
- **Agentic 化的本质**：把上述 30 年成熟流水线里的「有人来构建（someone builds the thing）」替换成「**Agent 来构建（an agent builds the thing）**」，其余关于沙箱、模型与编排只是实现载体。

---

## 04. 前压 × 背压（Forward Pressure × Back Pressure） `[04:01–05:31]`

相比行业里被炒得很热、却流于空泛的 **"Loops"** 概念，Dex 认为更有战术价值的心智模型是 **前压与背压的相互作用**：

1. **Forward Pressure（前压：是什么自动触发新工作启动？）**
   - 能否把所有 Feature Request 直接路由进工厂？
   - 能否把线上事故报警直接接入工厂——**让我在凌晨 3 点被叫醒时，看到的不再只是一段报错堆栈（stack trace），而是一个已经准备好、试图解决该故障的 Pull Request？**
2. **Back Pressure（背压：如何在不打扰人类的前提下，让 Agent 自主爬山提质？）**
   - 当构建时间从数小时/数天压缩到几分钟/几小时后，若审查与测试仍沿用旧方式（耗时数小时到数天），瓶颈立刻卡在下游。
   - 对策是引入 **Agentic Code Review**（现场调查显示已有不少听众开始用，但还不算普及）、**Agentic Testing**，并重资产投入 **CI/CD、Linter**，甚至 **Lean 形式化验证**（现场已有少数硬核团队在用）。
   - 核心目标：把所有低垂果实（low-hanging issues）全在自动环节修掉，让最终送到人类眼前的产出尽可能接近最优。

---

## 05. 12 条软件工厂实践（12 Factor Factories） `[05:31–14:39]`

Dex 提醒大家别天天刷 Twitter 被噪音和炒作搞崩心态（"Twitter is going to break your brain"）。就像 2025 年 6 月他在 RAG/Memory/State/History 的喧嚣中提炼出 Context Engineering 的永恒要素一样，他将最初的 9 条扩充为 **12 条经得起时间检验的软件工厂实践**：

### 实践 1：用「前压 × 背压」设计工厂，而非空谈 Loops
- 聚焦两个战术问题：如何自动启动工作（Forward Pressure），以及如何确保产出到达人类之前已完成最大化自治提质（Back Pressure）。

### 实践 2：Know Your Enemy（认清敌人：无人看管的模型不会维护代码）
- 详见 §02（Slop Code Bench 15% / 16.3% 与 Slop 放大现象）。任何需要长期演进的代码库都不能放任 Agent 盲目叠加特性。

### 实践 3：Plan Before You Build——用「预期痛苦值」决定规划深度 `[09:20–10:50]`
- 过去构建和测试都很慢，团队通过架构评审、Sprint Planning 对齐来降低返工概率；**如今即便构建变快了，如果你认真做，审查和测试依然很慢**，因此事前对齐依然值钱。
- 但**不要过度规划**（Dex 坦承自己也干过写 6 小时 Spec 结果觉得还不如直接 YOLO 的事）。他在三个档位间做量化权衡：
  1. **两句话 YOLO**：几乎零前期成本，适合小改动或不在乎细节的地方，大概 50% 概率需要再补几句 Prompt 就能搞定；
  2. **5 小时手写详尽 Spec**：前期投入高，事后大约只有 10% 需要修改；
  3. **20 小时纯手写代码**：不会因为 Agent 犯错而返工（当然人类自己还是会犯错）。
- **决策公式（Expected Pain / 预期痛苦值）**：
  > **预期痛苦值 = 未来需要修改的概率 × 修改它的难度**
  - Dex 绝不会在规划阶段跟模型争论“按钮是什么颜色”，但一定会把**数据库 Schema** 这类后期极难修改的底座在规划阶段彻底敲定。每个团队应根据问题与代码库特征，自己决定落在这个光谱的哪一点。

### 实践 4：Align Visually（视觉对齐） `[10:50–11:25]`
- 引用 Coda 的观点：人类躲避猛兽、采摘水果演化了数百万年，**阅读纯文本的历史只有大约 5,000 年**——人脑天生是高度视觉化的。
- Dex 发布了一个开源 Skill 叫 **`Show Me`<strong>（已有约 </strong>40,000 次安装<strong>），用 </strong>HTML 原型（mockups）、表格、图表** 替代令人麻木的大段文字墙，让人类以最高带宽与 Agent 对齐意图。

### 实践 5：Help Agents Test Their Work（让 Agent 能实测自己的工作） `[11:25–11:35]`
- 提供截图、浏览器、视频、curl 等一切手段，让 Agent 能对着真实运行结果“爬山（hill climb against an outcome）”。如果你在做 iOS App，就要确保 Agent 在它所处的环境里能**真正编译、运行并测试这个 App**。

### 实践 6：Fight Slop with Lint Rules（用 Lint 规则打 Slop） `[11:35–12:08]`
- 如果你在写 TypeScript，强烈推荐 Cloudflare Principal Engineer **Dylan Moroy** 的开源仓库 **`Anti Slop`<strong>（约 </strong>100 条**专门阻止 Agent 生成 Slop 的规则）；
- **Factory** 也提供了一个 ESLint 插件；
- 写 Python 可以直接把 **Slop Code Bench** 里的代码质量规则 Fork 出来用——各主流语言现在都已有对应工具，应该立刻用起来。

### 实践 7：Slop Is a Tool（Slop 也是工具，不必对每行代码洁癖） `[12:08–12:20]`
- 不是所有 Slop 都是坏事：**Vibe Coding、快速原型、副项目**，或者藏在 **Feature Flag 背后**、只是用来验证“用户到底想不想要这个功能”的实验代码，用 Slop 快速试错完全没问题，不必在验证需求前就精雕细琢每一行。

### 实践 8：Give Models Feature Flags（把特性开关交给模型） `[12:20–12:35]`
- 给模型接入 **PostHog、Statsig、LaunchDarkly** 等特性开关系统，让它能上线实验、观察真实表现数据，再决定什么才应该留在产品里。

### 实践 9：Compound Over Time & Eval Everything（持续复利、全面评估） `[12:35–12:40]`
- 对一切环节建立评估（Eval），并持续从历史 Session 中学习沉淀复利。

### 实践 10：Unify Your Forge（统一你的锻造台） `[12:40–13:20]`
- 过去大家靠邮件列表互相发 git patch（Linus 和 Linux 社区至今仍如此），后来绝大多数团队把代码统一收口到了 GitHub（Forge）。
- 但在 AI 时代，团队协作却在**倒退**：大家在 Slack 里把 Claude 的回答复制发给同事 → 同事粘进自己的 Agent → 得出回复再发回来 → 你再粘进自己的 Agent，来回当人肉传话筒。
- 必须把分散在 **Notion、Google Docs、设计文档、决策记录** 中的一切尽可能与代码收口在一起，让人不仅看到“写了什么代码”，还能看到**促成这段代码的全部决策脉络**。

### 实践 11：Know What You Can't Buy（认清什么是花钱买不到的） `[13:20–14:39]`
Dex 把软件工厂技术栈分成四层，划清「可外采」与「必须自建」的边界：
1. **VM / 开发环境**：可以买现成的，也可以带自己的环境（对大多数团队而言高度个性化）；
2. **Harness（执行底座）**：可以买前沿商用 Harness，也可以拿 **OpenCode** 或 **Pi** 这类极简底座深度魔改；
3. **Control Plane（控制平面）**：包括 Session 与 Plan 的多人协作、自动化、调度、事件响应与治理（这也是 Dex 兴奋加入 Factory 的原因——Factory 在这一层有更宏大的视角，已解掉很多问题）；
4. **最顶层——对你自己代码的「验证（Verification）」：绝对买不到！** 没有任何厂商能卖给你一个黑盒来验证你的业务代码。如果你有几百名工程师、几百个代码仓库，只有你自己拥有那些业务判断、知道该怎么测试它。底层组件是无差别的，但软件工厂本质上是一种**组织工作的方法论**。

---

## 11. The Anti-Slop Manifesto（完整内容） `[14:39–18:24]`

Dex 宣布与 **Swyx、Philipp** 以及多位大会演讲者和参会者联合推出 **[slopmanifesto.com](https://slopmanifesto.com)**（已获得来自 ZoomInfo、OpenAI 等公司人士签署）。他强调：软件工厂是为了放大人类杠杆（人时间的最高回报），而对抗 Slop 的意义远不止于写代码本身。

### 五条核心价值观
1. **Outcomes over outputs**（结果重于产出量）
2. **Understanding over speed**（理解重于速度）
3. **Our own thinking over whatever the model came up with as a first draft**（独立思考重于模型给的初稿）
4. **Better work over easier work**（更好的作品重于更省事的工作）
5. **Improving the system over dispatching/patching outputs**（改进系统重于修补/分发输出）

### 核心信念与四大 Slop 传播机制
- **能力与失控并存**：AI 是我们用过最有用的工具，但一个 Agent Swarm **一天能产出的工作量，超过一个人类一辈子能审完的量**（比如 OpenAI 最近的一些数学产出）。
- **Slop 的精确定义**：
  > **Slop is when we put less effort into producing something than we ask the consumer on the other end to spend understanding it.**  
  > （所谓 Slop，就是我们在生产某样东西上投入的精力，少于我们要求另一端的接收方理解它所付出的精力。）
- **用 AI ≠ Slop**：使用 AI 本身不会让产物变成 Slop；只有当你**不对 AI 输出的质量和接收者的阅读体验负责就直接甩给别人**时，它才是 Slop。
- **AI 无法替代判断力**：AI 不能替代人类判断力，它只能**放大我们的判断力——或者放大我们缺乏判断力**。
- **机制 1（极端不对称性）**：生成 1,000 行 PR 或 10 页文档的成本趋近于 0，但人工审阅它的成本依然基本恒定。
- **机制 2（绕问题与加法惯性）**：当我们反复绕过问题（work around）而不是正确解决它，且工具天生偏爱“做加法”而非“做减法”时，Slop 就会疯狂滋生。
- **机制 3（组织压力）**：许多 Slop 来自公司自上而下的施压——逼迫员工去“重新定义人类产能极限”。
- **机制 4（复利污染，Slop Compounds）**：留在知识库、聊天记录和代码里的 Slop 越多，下一个 Agent 读取并复制它的就越多；团队里到处飞的 Slop 越多，大家就越会丧失与之抗争的意志，最终沟通与质量一起螺旋恶化。

### 签署者的七条行动承诺
1. 承认人类的时间与注意力极其宝贵，致力于明智地使用它；
2. 对抗 Slop，因为 AI 应该让我们的工作**更好**，而不仅仅是**更省事**；
3. 优化我们的系统、工具与产品，使其服务于**高效提取人类意图**与**高效促进人类理解**；
4. 与模型协作时先做独立思考——调研资料、代码与先例，在动手前真正理解问题；
5. 无论 AI 帮了多少忙，**对我们交付物的意图、品味与后果全权负责**；
6. 当要发送由 Agent 写的内容给别人时，**明确告知对方这是 Agent 写的，并在丢进 Slack 或邮件前亲自确认它足够好**；
7. 当别人给我们发来 Slop 时，**必须礼貌而有同理心地 Push Back**，请对方先自己审一遍（Dex 坦承自己也曾站在两边，每个人都需要被这样提醒过）。

---

## 12. 为什么审查（Reviewing）依然重要 `[18:24–20:24]`

- **审查永远存在 Alpha**：随着模型变强，我们也许最终会停止阅读大部分代码，但我们依然会审查 **Plan（计划）、Design（设计）或 Result（结果）**。如果你什么都不审、不往桌面上带入任何自己的思考，你最终拿到的就只是**和所有人一模一样的平庸 AI 输出**。
- **自动审查有用，但不充分**：Agent Reviewer、Linter、Verifier 都很有用，但它们**远远不够（not sufficient）**。
- **按风险抽审，看结果不看虚荣指标**：当下我们仍需审查一部分产出，具体审哪些子集取决于风险（stakes）。真正重要的是**交付了什么、谁在用它、它帮了多大忙**——而不是代码行数、合并了多少 PR，更不是你同时开了多少个并行 Agent（并行跑得爽只有在它真正帮你达成结果时才有意义）。
- **重新划定 Slop 的善恶边界**：未经审查的输出并不总是坏的——一次性 Prompt、Vibe Coding 在合适场景下都是高杠杆工具。**只有当 Slop 损害了我们的目标（好产品、可维护系统、替人省时间精力）时，它才是坏的。**
- **没有标准答案，需要持续自我校准**：眼下没有人把这一切彻底想明白了，每个人都在重新学习自己能接受什么、不能接受什么。
- **全场 TL;DR**：**Give a shit —— 真正关心你在做的事。**

---

## 视频图解版（video-to-html skill，2026-12-06）

- **主产物**：`software-factory-anti-slop.html`（单文件，约 1.06 MB，截帧以 WebP base64 内嵌，可离线打开）
- **视频**：https://www.youtube.com/watch?v=-NFMsM2y0Vk ，12 Rules for a Software Factory That Doesn't Ship Slop，Dex Horthy，AI Engineer Code Summit 2026，20:24
- **文字稿来源**：本地 whisper（ggml-large-v3）；专有名词对照 `source/video.en-orig-auto.json3` 和视频描述校正（页面附录前附有勘误）

### 截帧
`frames/` 里共 23 张，全部打开检查过。页面实际用了 13 张：
92 SCB strict/core 柱状图 · 97 Faros 报告页（+31.3%）· 602 2022 软件工厂（含规划）· 292 Agentic 软件工厂 · 425 SCB checkpoint 出题方式 · 512 新旧模型坏模式表 · 542 Fable 5.2 "说清代码归谁" · 657 expected pain 曲线 · 677 show-me 安装 · 712 dmmulroy/anti-slop · 792 Forge Lifecycle · 832 工厂分层 · 885 宣言原文。
未使用的 10 张（82 V2 柱状图、142 Lauren 推文、148 Eno 推文、479 指标点图、486 Orlanski 文章头图、492 slop 趋势图、522 Python 2 代码、552 Ben Davis 推文、672 show-me 示例、845 building blocks）的信息已经用文字写进正文，或者与已选的帧重复。

### 重绘图（标注"解读重绘"）
1. forward / back pressure 流水线图（HTML/CSS，手机上自动改为纵向排列）
2. 12 条实践分组总览（可点击跳转到对应小节）
另有表格：规划深度 vs 返工概率、宣言五条价值观、证据表。

### 核实
`notes/evidence.md` 共 18 条：已核实 12，有出入 3（Faros 31.3% 是增幅而非占比；"slop 在放大"实为"上移到设计层"；anti-slop 实际 23 条规则而非约 100 条），未能核实 3（SCB "200/50 条规则"、签名者来自 ZoomInfo/xAI/OpenAI、Lauren 的演讲内容）。

### 文件说明
- `page.src.html`：页面源文件（含占位符）；`software-factory-anti-slop.html`：构建产物
- `notes/outline.md` 大纲 · `notes/evidence.md` 核实记录 · `notes/run-report.md` skill 测试反馈
- `frames/` 原分辨率截帧（已裁掉会场边框）
- `qa/`：contact-*.jpg 联系表；zoom-*.jpg 用 ffmpeg 生成的局部加密联系表；desktop.png / mobile.png（qa.sh 生成）；d-* / m-* 用 Playwright 截的局部图，覆盖深色模式、灯箱、手机端各区块
- `source/`：第 1 步取材产物

另有早期直接用提示词做的图解版：twelve-factor-factories-anti-slop.prompt-v1.html，仅作对照。
