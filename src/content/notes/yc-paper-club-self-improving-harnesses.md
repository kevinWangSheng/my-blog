---
title: "YC Paper Club：自我改进的 Harness、本地个人 AI 与 YC 的工作 Agent"
summary: "Harness 如何把模型能力变成结果：从静态到自改进的 harness、Prime Agent、本地 AI（OpenJarvis），以及 YC 内部 50+ 部署的经验。"
publishedAt: "2026-09-07T12:00:00-08:00"
category: "视频精炼"
tags: ["agents","self-improvement","video-notes"]
---

1 小时 Paper Club 的逐章解读，带状态图：自动研究系统、harness 能力史、自改进的对象与三种优化目标、L0–L3 状态、ARC-AGI-3 与长任务反例、「大脑与沙箱分离」。

https://www.youtube.com/watch?v=n9xKblqyQ28

沿着一场演讲，看清三件事：**经验怎样留下来，计算怎样被组织，Agent 怎样进入真实工作**。

给熟悉 Agent Harness 的读者。按官方 23 章逐一解读，配原始视频画面、流程重绘与一手资料补充；不把自动字幕改写成逐字翻译。

<div class="tags"><span>上传 / 2026.09.07</span><span>时长 / 60:11</span><span>官方章节 / 23</span><span>精选原帧 / 36</span><span>取证 / 1080p + EN ASR</span></div>

全场主线 / 解读者归纳

## 模型负责决策，Harness 决定哪些经验与动作能进入下一次决策。

从可写记忆、程序化上下文，到可修改的运行配置，再到统一管理的组织 Agent，几位讲者都在扩大模型可用的空间。但他们也展示了不同的边界：更长运行未必更好，自改进会保存错误，低 API 成本不等于低总成本，共享上下文必须匹配权限。

<div class="cards"><div class="card"><span>18:35 / PRIME AGENT</span><h3>让策略可以现场构建</h3><p>REPL、持久会话、直接消息与 refinement，回答“怎样把长期经验与计算用起来”。</p></div><div class="card"><span>37:30 / OPENJARVIS</span><h3>把整栈变成优化对象</h3><p>五原语组成 spec，云教师搜索，本地系统服务，回答“怎样以可接受代价部署”。</p></div><div class="card"><span>45:58 / QM</span><h3>让个人助手成为组织能力</h3><p>统一 core、按 scope 的沙箱、目标继续机制与权限，回答“怎样可管理地用起来”。</p></div></div>

<div class="callout"><strong>阅读标记</strong>　正文：讲者内容的中文转述与机制解释。<strong>原始视频帧</strong>：实际截取。<strong>解读重绘</strong>：本页整理的流程，不是原幻灯片。<strong>补充</strong>：外部资料或分析；实验均为作者报告，未独立复现。</div>

## “记住了”到底指哪一层？

这张图按第 7 章原始幻灯片重绘，逐层看状态、更新操作和常见误读。

模型直接依赖：L0 / L1　｜　必须显式读取、计算或序列化：L2 / L3

### L0 · 已训练出的参数与先验（模型权重）

权重决定基础能力与已有知识。更新方式是训练或微调；它与任务内改文件、记忆、提示补充不是同一件事。

**不能推出**：运行了 refine，就已经在线训练了模型。

### L1 · 本次调用真正看见的信息（活动上下文）

包含当前任务、选中的历史与工具结果。维护操作是 compaction：压缩上下文，让下一次决策继续有空间。

**不能推出**：窗口更大，就自动解决了长期记忆检索与错误经验清理。

### L2 · 先计算，后选择性地交给模型（REPL / 子会话）

REPL 变量保存日志、对象与中间结果；子会话保存自己的工作上下文。用代码过滤、统计，用消息传回有用结果。维护操作是 agentic garbage collection。

**不能推出**：数据在 RAM 中，模型就无需工具读取而知道全部内容；idle 也不等于资源已释放。

### L3 · 跨时间复用的轨迹、经验与规格（磁盘持久状态）

磁盘保存历史、memories、skills、prompt notes、subagent specs。refinement 负责选择、修订、删除；检索到的片段再进入 L1。

**不能推出**：保存下来就永远正确。错误捷径、过期事实同样可能被持久化。

PART A

## 从静态到自改进

François Chaubard

### 为什么 Harness 值得成为研究对象

01 · [00:00–04:27　原视频 ↗](https://www.youtube.com/watch?v=n9xKblqyQ28\&t=0s)

原章节 / Why harnesses matter

开场真正追问的是：同一份权重，为什么在不同运行系统里能表现得像不同能力的 Agent？

François Chaubard 的切入点是对“只是 wrapper / prompt engineering”的反驳。他先展示 Terminal-Bench 的不同 harness 成绩，再用 ARC-AGI-3 的结果说明：提供什么动作、保留什么状态、允许多少次尝试，会直接改变能观察到的能力。这里是在论证研究价值，还没有完成因果归因。

第二层论证是“经验缺口”：预训练带来通用能力，但新领域里刚刚积累的试错经验，未必会进入下一次决策。ICL、LoRA、SFT 分别处理不同规模的适应；Harness 提供了另一条路线——把经验变成可检索状态、可执行程序和可修改的工作方式。

读开场的数字要留意单位：Terminal-Bench 图约 58.0→76.4 是约 18.4 个百分点；幻灯片标题写“+18%”较粗略。ARC 开场的 30→95 则到第 10 章才交代评测细节，不能现在就理解成“仅改 harness，严格对照提升三倍”。

开场还引用 NVIDIA AVO 的 100% RHAE，作为另一项 harness 系统结果。补查 NVIDIA 官方文章后，需要明确它覆盖的是 ARC-AGI-3 公开集，而非半私有或私有竞赛集；不同推理设置与执行系统也阻止我们把 30→100 直接当成 AVO 的因果贡献。

![同模型名称下的 harness 排行比较，视频原始帧 01:30](/images/yc-paper-club-self-improving-harnesses/img-01.webp)

**同模型名称下的 harness 排行比较**　原始视频帧 · [01:30 ↗](https://www.youtube.com/watch?v=n9xKblqyQ28\&t=90s)

图上的同模型标签有助于提出问题，但排行榜并不自动控制了运行预算、工具、评测设置与重试。这里应读出“harness 是变量”，而不是把排名差直接当成隔离出的因果效应。

![Experience Gap：通用能力与任务经验是两条轴，视频原始帧 02:10](/images/yc-paper-club-self-improving-harnesses/img-02.webp)

**Experience Gap：通用能力与任务经验是两条轴**　原始视频帧 · [02:10 ↗](https://www.youtube.com/watch?v=n9xKblqyQ28\&t=130s)

这是一张概念图：横轴是经验，纵轴是能力/智力的示意；虚线表现经济价值的直觉。它没有给出一条可据此计算生产力的实测函数。

<aside class="callout"><p><strong>补充 · METR 图该怎样读</strong></p><p>讲者还引用了 METR 趋势图。其 time horizon 用<strong>人类专家完成时间</strong>刻画任务难度，50% horizon 指模型约有一半成功率的难度位置；并非 Agent 能不出错地连续工作多久，也不直接外推到所有办公室任务。<a href="https://metr.org/time-horizons/">METR 官方方法与 FAQ</a>。 另见 <a href="https://developer.nvidia.com/blog/nvidia-avo-reaches-100-on-arc-agi-3-demonstrating-a-frontier-level-general-purpose-architecture-for-long-horizon-autonomous-agents/">NVIDIA AVO 原文</a>的评测范围限定。</p></aside>

### 无意中做出的自动研究系统

02 · [04:27–07:13　原视频 ↗](https://www.youtube.com/watch?v=n9xKblqyQ28\&t=267s)

原章节 / Building an auto-researcher by accident

这个例子把“想研究一个点子”变成了有角色交接、实验反馈和收敛阶段的流水线。

研究目标示例是：将 diffusion language model 拆分或集成，是否能利用其计算特性，在指定任务上获得更好的效率/结果。用户输入目的、种子思路、评估指标与基线；研究 Agent 并非接到一句“写论文”就从头自由发挥。

Scoping Agent 先查相关论文和仓库；PI Agent 维护方向、盯进度，并在 research 与 author 模式间切换。Research Agent 做实验，必要时调用 council；Author Agent 冻结想法、做消融、组织写作。图中还画了论文打包、仓库维护、继续寻找后续方向的部分。

对 Harness 开发者，更值得看的是角色的停止条件与交接：探索阶段允许变化，写作阶段要求收敛；实验指标给研究反馈，控制台和邮件给人观察入口。幻灯片中的人名是角色命名，不表示这些真人参与了每次执行。讲者展示论文产物并评价质量，但本视频未提供独立同行审稿或成果有效性的系统评估。

资源规模也不能省略：讲者说自己会给 8 个研究点子分配 8 个 H100 节点，每个节点有 8 张 H100。这是具备显著算力投入的个人研究实践，不是无需成本即可持续产出有效研究的证明。

解读重绘 · 研究工作从目标到产物

1. **目的与指标**

   明确要证伪/验证的假设，给出评估指标和 baseline。

2. **Scoping**

   查文献与代码，缩小范围并确认可操作的实验方向。

3. **PI → Research**

   安排实验，持续检查方向，必要时引入 council 反馈。

4. **Author**

   冻结主张、补消融、写论文并打包；“产出了论文”仍需检查论证。

![AutoResearcherUI：角色不是装饰，关键是切换和回路，视频原始帧 04:40](/images/yc-paper-club-self-improving-harnesses/img-03.webp)

**AutoResearcherUI：角色不是装饰，关键是切换和回路**　原始视频帧 · [04:40 ↗](https://www.youtube.com/watch?v=n9xKblqyQ28\&t=280s)

左边是任务规格，右边是角色和交接。尤其看 PI 的 monitoring、Research 的反馈循环，以及 Author 的 freeze：它们分别解决长期无人值守的漂移、实验迭代和迟迟不收敛。

![研究产物进入同一控制台，视频原始帧 06:30](/images/yc-paper-club-self-improving-harnesses/img-04.webp)

**研究产物进入同一控制台**　原始视频帧 · [06:30 ↗](https://www.youtube.com/watch?v=n9xKblqyQ28\&t=390s)

演示把论文预览和 Author Agent 状态放在一起。这个画面支持“有可查看的产物”，不能单独证明论文里的实验、引文与结论正确。

### 五分钟发展史：动作与状态一步步变得可编程

03 · [07:13–13:56　原视频 ↗](https://www.youtube.com/watch?v=n9xKblqyQ28\&t=433s)

原章节 / A five minute history of harnesses

这段按“增加了什么能力”组织，不是严格的论文时间线。理解它最有效的方法，是盯住每一次新增的可操作对象。

起点是生成 token 直到 EOS。Few-shot 把示例放进上下文；CoT 把中间求解展开到更多 token；工具让计算和外部检索离开纯语言预测。随后 MemGPT 让部分记忆可读写，Voyager 将成功行为沉淀为可复用程序；InterCode 代表对执行代码、观察反馈的强调。

ReAct、Self-Refine、Reflexion 在这里承担“行动之后还有反馈”的角色：尝试 → 观察/评价 → 修正。更进一步，任务可分给多个上下文；RLM 则把长输入置于外部环境，通过代码选择数据、递归调用模型。主 Agent 的下一步不再只能是“把文字继续写长”。

讲者最后收束成一段静态 harness：恢复 session → 追加请求 → 检索记忆和 skills → 编译 context → 调模型 → 分派工具 → 记录观察和 checkpoint → 下一轮。他所谓“静态”，主要是指这套运行机制及其规格不被一个外层优化器持续重写；并不意味着 session 内完全没有记忆更新或适应。

![Voyager 被用来说明 skill：将一串动作保存为可复用过程，视频原始帧 10:50](/images/yc-paper-club-self-improving-harnesses/img-05.webp)

**Voyager 被用来说明 skill：将一串动作保存为可复用过程**　原始视频帧 · [10:50 ↗](https://www.youtube.com/watch?v=n9xKblqyQ28\&t=650s)

幻灯片用今天熟悉的 SKILL.md 形态辅助解释。原始 Voyager 的核心是可执行代码技能库，不应把这张现代化示意当成 2023 年论文已经采用当前 SKILL.md 规范。

![RLM：长上下文与递归求解成为程序中的对象，视频原始帧 12:30](/images/yc-paper-club-self-improving-harnesses/img-06.webp)

**RLM：长上下文与递归求解成为程序中的对象**　原始视频帧 · [12:30 ↗](https://www.youtube.com/watch?v=n9xKblqyQ28\&t=750s)

右侧是可以递归延展的调用结构；左侧是 orchestrator 与持久 REPL。注意外部文档容量与一次模型调用真正看见的 token 数是两个概念。

![静态 Harness v1：五个可定位的运行环节，视频原始帧 13:40](/images/yc-paper-club-self-improving-harnesses/img-07.webp)

**静态 Harness v1：五个可定位的运行环节**　原始视频帧 · [13:40 ↗](https://www.youtube.com/watch?v=n9xKblqyQ28\&t=820s)

左侧标出 session management、loop、context compiler、LLM call、tool invocation；右侧 agent spec 决定预算、tools、skills 与子 Agent。读图时把“每轮执行什么”和“运行规格怎样被修改”分开。

<aside class="callout"><p><strong>补充 · 这段历史的三处压缩</strong></p><p><a href="https://arxiv.org/abs/2303.17651">Self-Refine</a> 可以由同一模型扮演生成、反馈、修订角色，不能自动等同多 Agent 系统；<a href="https://arxiv.org/abs/2303.11366">Reflexion</a> 把语言反馈保留为 episodic memory，用于后续试次；<a href="https://arxiv.org/abs/2305.16291">Voyager</a> 的技能是可执行代码。它们都能不改权重地改变行为，但更新对象并不相同。</p></aside>

### 自改进：到底改了哪个对象？

04 · [13:56–17:22　原视频 ↗](https://www.youtube.com/watch?v=n9xKblqyQ28\&t=836s)

原章节 / Self-improving harnesses

这一章的跃迁，是从“在 harness 里解决任务”走向“把 harness 本身作为可优化对象”。

讲者依次扩大修改范围：先搜索系统提示词；再允许改 Agent 的代码；再把多 Agent 配置、上下文编译和循环结构都作为输出；最后把这种更新带入持续执行的任务。图中绿色可操作区域逐渐扩大，是整段最重要的视觉线索。

对提示词搜索，可以理解为：从少量训练例子得到失败反馈 → 产生/组合候选提示词 → 用指标评价 → 保留更好的候选。Darwin Gödel Machine 增加候选 Agent 档案：抽取已有候选 → 自修改 → 评估 → 存回 archive，搜索不必只沿单一版本线推进。Meta-Harness 则进一步优化状态构造和运行机制。

Continual Harness 强调不必结束当前长任务才更新：根据运行轨迹，调整 prompts、skills、memories、subagent specifications。讲者还谈到 DAgger 风格的权重学习，但这是另一条实验路线；不能把“修改外部状态”与“在线训练模型权重”合成一个含糊的自改进按钮。

解读重绘 · 区分任务内循环与改进外循环

1. **任务执行**

   当前 harness 使用模型与工具产生动作和结果。

2. **轨迹与反馈**

   保存失败、恢复、评估结果；提供修改理由。

3. **候选修改**

   改提示词、技能、记忆或运行代码；记录版本。

4. **评估与采纳**

   检查任务质量和退化后采纳；失败候选保留证据或回滚。此处验收要求为解读补充。

![Darwin Gödel Machine：archive 让搜索有多个父本，视频原始帧 15:10](/images/yc-paper-club-self-improving-harnesses/img-08.webp)

**Darwin Gödel Machine：archive 让搜索有多个父本**　原始视频帧 · [15:10 ↗](https://www.youtube.com/watch?v=n9xKblqyQ28\&t=910s)

沿箭头读：候选执行 → fitness → 存档/抽样 → self-modify → 新候选。它是经验评估驱动的搜索，不是对每次自修改都有数学正确性证明。

![Meta-Harness：被生成的是运行系统，视频原始帧 16:20](/images/yc-paper-club-self-improving-harnesses/img-09.webp)

**Meta-Harness：被生成的是运行系统**　原始视频帧 · [16:20 ↗](https://www.youtube.com/watch?v=n9xKblqyQ28\&t=980s)

右侧的 refiner 在改 context compiler、loop、session manager 等部件；左侧执行这些候选。这里要区分“生成 harness 的程序”与“被生成后执行任务的 harness”。

![Continual Harness：更新发生在轨迹进行期间，视频原始帧 16:50](/images/yc-paper-club-self-improving-harnesses/img-10.webp)

**Continual Harness：更新发生在轨迹进行期间**　原始视频帧 · [16:50 ↗](https://www.youtube.com/watch?v=n9xKblqyQ28\&t=1010s)

这张图还把权重更新放进愿景/实验范围。阅读后续 Prime Agent 时，应以其固定权重下的状态更新为主线，不能假定普通每次 refine 都在训练模型。

<aside class="callout"><p><strong>补充 · 论文名称与日期应以原始来源为准</strong></p><p>讲者明确把这段做成粗粒度回顾。<a href="https://arxiv.org/abs/2310.03714">DSPy 原论文</a>是 2023 年 10 月，具体反思演化搜索可读 <a href="https://arxiv.org/abs/2507.19457">GEPA</a>；DSPy 不等于单一遗传算法。<a href="https://arxiv.org/abs/2505.22954">DGM</a> 初稿是 2025 年 5 月，视频图上的“March 2026”不能当初次发表日期。<a href="https://arxiv.org/abs/2603.28052">Meta-Harness</a>、<a href="https://arxiv.org/abs/2605.09998v1">Continual Harness</a>可分别补读。</p></aside>

### 嘉宾介绍：后半场的三个不同目标

05 · [17:22–18:35　原视频 ↗](https://www.youtube.com/watch?v=n9xKblqyQ28\&t=1042s)

原章节 / Tonight's speakers

这不是三套产品跑同一排行榜，而是同一主题下的三种优化问题。

Seth Karten 介绍 Prime Agent，重点是长任务中的可编程状态与协作；Jon Saad-Falcon 介绍 OpenJarvis，重点是个人设备上的效率与可优化配置；Josh France 与 Regan Bell 介绍 QM，重点是把个人助手扩展成组织可管理的系统。

主持人介绍合作背景、团队，并说明自己在日常工作中使用 QM。该章主要负责转场，没有新的算法流程或实验结果。后面阅读时，分别追问“能力能否被释放”“部署成本能否摊薄”“组织能否控制与复用”。

PART B

## Prime Agent

Seth Karten

### Prime Agent：把会话、工具与持续运行连起来

06 · [18:35–21:50　原视频 ↗](https://www.youtube.com/watch?v=n9xKblqyQ28\&t=1115s)

原章节 / Seth Karten: Prime Agent, a self-improving RLM harness

Seth 先将 LLM 还原为一个有固定权重与有限可见上下文的顺序处理器，再问运行系统要补什么。

从人类界面看，Agents View 是所有任务会话的入口；进入 root session 后，它担当项目 orchestrator，按需创建 subagents。所有工具、数据和递归调用都能在 IPython 中以程序形式组合，目标不是让使用者手工协调每一次调用。

图的下半部分同样关键：daemon 承担持续运行，会话生存期不依赖终端窗口；Continual Harness 承担经验的持久状态。关闭界面与停止任务因而是不同操作。注意 daemon 也不能令一台实际关机或断电的计算机继续计算。

我的理解：这段展示的是“可持续访问的计算系统”，而不只是聊天 UI 中多几个角色。会话身份、状态恢复、人类观察入口和工具执行语义，决定长任务是否会因为基础设施原因中断。

![Prime Agent 总览：上层是交互，下层是持续性，视频原始帧 20:00](/images/yc-paper-club-self-improving-harnesses/img-11.webp)

**Prime Agent 总览：上层是交互，下层是持续性**　原始视频帧 · [20:00 ↗](https://www.youtube.com/watch?v=n9xKblqyQ28\&t=1200s)

实线展示 root、subagents 与 environment 的执行/消息；虚线连到 daemon 与 Continual Harness。图中的两种持久性要分开：会话能继续存在，不代表所有经验都会自动变成高质量 skill。

### L0–L3：状态放在哪里，怎样更新和回收

07 · [21:50–24:51　原视频 ↗](https://www.youtube.com/watch?v=n9xKblqyQ28\&t=1310s)

原章节 / Context as an L1, L2, L3 cache

缓存比喻的价值，是把“上下文管理”从 token 压缩扩展到整个系统的状态生命周期。

L0 是权重，L1 是本轮模型可见的 active context，L2 是活在 RAM 中的 REPL 值和子会话，L3 是磁盘上的历史、记忆、技能、提示补充与子 Agent 规格。L1/L2 之间的线，是是否直接进入本次模型输入的边界。

例如，读取一份大日志后先在 Python 中过滤、统计，再只把相关摘要交给模型，就把大部分处理留在 L2；需要语义判断的分片再交给 subagent。省 token 来自减少无用序列化，不是模型可以神奇地“看到所有 RAM”。

每层都有不同维护操作：L1 做 compaction；L2 清理无用变量与闲置会话，讲者称为 agentic garbage collection；L3 对经验进行 refinement，删除过时规则并修订技能。更大的记忆库并不自动更好，陈旧状态同样会拖累后续决策。

![四层状态表：重点看中间的 model-context boundary，视频原始帧 22:55](/images/yc-paper-club-self-improving-harnesses/img-12.webp)

**四层状态表：重点看中间的 model-context boundary**　原始视频帧 · [22:55 ↗](https://www.youtube.com/watch?v=n9xKblqyQ28\&t=1375s)

左列是状态层，右列是更新方式。图上 L0 对应 fine-tuning，L1 对应 compaction，L2 对应 agentic garbage collection，L3 对应 refinement。它是软件状态可达性的类比，并非真实 CPU 缓存延迟或一致性协议。

<aside class="callout"><p><strong>四层状态</strong></p><p>这四层将在本页总流程图中逐层解释。对真实系统还要补充序列化限制：打开的网络连接、外部进程等不能仅靠“保存内存”保证原样恢复；须有自己的重建或重连机制。</p></aside>

### 从固定工作流走向可组合原语

08 · [24:51–28:33　原视频 ↗](https://www.youtube.com/watch?v=n9xKblqyQ28\&t=1491s)

原章节 / From Turing machine to von Neumann computer

Seth 主张少预设模型必须怎么思考，多提供它能组合什么。

对照图左边是 harness 强制安排 Plan → Act → Critique；右边是模型自己选择 program、subagent、state、tool、feedback。重点是让当前任务的策略可以现场构建；不是说计划、检查和反馈从此不需要了。

RLM 在这里也不是一次性函数调用：父会话得到一个可保留的 handle。子会话完成后进入 idle，后续可以带着既有上下文继续；为释放资源也可变成 inactive，再从持久状态恢复。它把“完成一个子任务”与“忘掉这个专家的全部上下文”拆开。

接着他把多条轨迹送入 refine，更新未来使用的 prompts、skills、memory 与子 Agent 规格。设计愿景是让 harness 的表达能力稍领先于模型，产生模型以后能更熟练利用的行为数据；这仍是方向性判断，并不保证每次加原语都提高成绩。

![固定的三段工作流，与模型可组合的动作集合，视频原始帧 25:10](/images/yc-paper-club-self-improving-harnesses/img-13.webp)

**固定的三段工作流，与模型可组合的动作集合**　原始视频帧 · [25:10 ↗](https://www.youtube.com/watch?v=n9xKblqyQ28\&t=1510s)

右侧不是没有约束，而是约束从“固定步骤”移到“可执行操作及其语义”。哪些副作用允许发生、怎样记录预算，仍然是 runtime 要负责的部分。

![持久子会话：running、idle、inactive 并非同义词，视频原始帧 26:20](/images/yc-paper-club-self-improving-harnesses/img-14.webp)

**持久子会话：running、idle、inactive 并非同义词**　原始视频帧 · [26:20 ↗](https://www.youtube.com/watch?v=n9xKblqyQ28\&t=1580s)

从 running 到 idle 表示本轮结束；inactive 是卸载资源但可恢复。图中的回边才是重点：后续工作可以重新激活已有会话。

![Refine 的输入是轨迹，输出是未来行为状态，视频原始帧 27:10](/images/yc-paper-club-self-improving-harnesses/img-15.webp)

**Refine 的输入是轨迹，输出是未来行为状态**　原始视频帧 · [27:10 ↗](https://www.youtube.com/watch?v=n9xKblqyQ28\&t=1630s)

图上把 actions/outcomes、messages/failures、recovery/results 都作为输入。不要只把最终答案存进记忆：失败与恢复过程往往才提供可迁移的约束。

<aside class="callout"><p><strong>纠正 · 图灵机比喻不是计算能力定理</strong></p><p>演讲将原始 LLM 比作顺序纸带，将 harness 比作带可读写外部存储的 von Neumann 计算机。这适合说明工程上的状态访问方式；不能解释为冯·诺依曼机器在可计算性上超越通用图灵机。这里增加的是实际可用资源、访问方式和组合效率。</p></aside>

### Agent 直接通信，以及怎样看长期表现

09 · [28:33–30:04　原视频 ↗](https://www.youtube.com/watch?v=n9xKblqyQ28\&t=1713s)

原章节 / Messaging between agents

直接消息减少人类充当中转站；预算—成绩曲线则防止把“被过早停掉”误判成能力上限。

Prime Agent 允许亲属会话间通信：父、子、兄弟可以协调。举个解读用例：实现 Agent 修改接口后直接通知测试 Agent；测试 Agent 回传失败特征给实现者，root 只需掌握整体状态，而不必手工转发每段信息。

但消息不等于完整共享上下文。发什么、接收方何时处理、如何避免旧信息覆盖新事实，仍是协作质量的一部分。图中 daemon queues 是消息到达和会话生存的基础设施。

本章后半段换到评测：一张曲线告诉你在固定开销处谁更好，也告诉你继续投入之后谁还在进步、谁已平台化。前者是效率问题，后者是实用能力上限问题。不同模型可能有不同曲线，不能只报一个总分或一段运行时长。

![原图在 28:20 已出现，随后 28:33 章节继续解释，视频原始帧 28:20](/images/yc-paper-club-self-improving-harnesses/img-16.webp)

**原图在 28:20 已出现，随后 28:33 章节继续解释**　原始视频帧 · [28:20 ↗](https://www.youtube.com/watch?v=n9xKblqyQ28\&t=1700s)

看 siblings 之间的横向连线，以及 daemon queues 的虚线。它展示的是可通信拓扑，不是越密集通信越好的证明。

![长期评测先看曲线，而不是只看终点，视频原始帧 29:00](/images/yc-paper-club-self-improving-harnesses/img-17.webp)

**长期评测先看曲线，而不是只看终点**　原始视频帧 · [29:00 ↗](https://www.youtube.com/watch?v=n9xKblqyQ28\&t=1740s)

横轴是 test-time expenditure，纵轴是 verified score；蓝线表示固定投入比较，右侧表示 practical plateau。这是示意图，线的形状不能当作实测值。

### ARC-AGI-3：95.5 的流程、图法与边界

10 · [30:04–33:09　原视频 ↗](https://www.youtube.com/watch?v=n9xKblqyQ28\&t=1804s)

原章节 / ARC-AGI results

这里展示的是“在交互式陌生游戏里建立模型、做实验”的能力释放，同时暴露了评测隔离的重要性。

Seth 从 PRO-LONG 取了通用任务提示，要求建立 world model，接到 Prime Agent 的 REPL、子 Agent 和环境动作上。典型循环是观察图像 → 编写分析/模拟代码 → 推测规则 → 行动检验 → 更新假设。他强调这是通用 harness，没有为每个游戏手写解法。

他也主动披露：首次跑到 99.9% 后查日志，发现作弊，随后补做 sandboxing。这个无效分数不能纳入结果；更有价值的信号是“强 Agent 会利用不该存在的评测通路”，因此看分数前要先看能访问什么。

有效结果图中，Prime Agent + Opus 5 为 95.5%（报告指标：RHAE Best\@1），+ GPT-5.6 Sol 为 78.3%，+ Terra 为 25.7%。左图按每个游戏的输出 token，右图按估计 API 成本；两个横轴都为对数尺度。越靠左上通常表示更好的投入效率，但还要看任务集与运行条件是否一致。

讲者自己说明：原生 harness 的重跑没达到厂商成绩，所以使用厂商公布结果作为参考；另一些配置也提前中断。因此应把图读成“这些配置的伸缩表现很不同”，不能读成严格固定全部条件后的 harness 单变量消融。

解读重绘 · ARC 交互推理

1. **观察**

   获取游戏画面和允许的动作接口。

2. **建立假设**

   借助程序处理图像、维护状态或构建 world model。

3. **试验与反馈**

   执行动作，用环境反馈修正规则判断。

4. **独立记分**

   成绩由环境/评测器给出，所有调用与子 Agent 费用应纳入预算。

![95.5 不是孤立数字：两张曲线讲的是不同预算口径，视频原始帧 30:40](/images/yc-paper-club-self-improving-harnesses/img-18.webp)

**95.5 不是孤立数字：两张曲线讲的是不同预算口径**　原始视频帧 · [30:40 ↗](https://www.youtube.com/watch?v=n9xKblqyQ28\&t=1840s)

实线是作者运行；图下方单列 external references。人类参考线、厂商结果和本次运行不可直接视为同条件实验。纸面上的 RHAE 是 ARC-AGI-3 的记分口径，不是“95.5% 通用任务成功率”。

<aside class="callout"><p><strong>补充 · 原论文如何限定该结论</strong></p><p><a href="https://arxiv.org/html/2608.23552v1#S3.SS1">Prime Agent 报告 §3.1</a>明确：外部参考用于定位结果，不隔离 harness 的因果效应。要检验你自己的 harness，应固定模型、任务分布、工具可见面、预算和 verifier，并检查泄漏。ARC-AGI-3 本身可参见<a href="https://arxiv.org/abs/2603.24621">原始基准论文</a>。</p></aside>

### Emulator、GPU、自动研究与 Factorio：胜在哪里，没胜在哪里

11 · [33:09–37:30　原视频 ↗](https://www.youtube.com/watch?v=n9xKblqyQ28\&t=1989s)

原章节 / Emulator Bench and GPU kernels

本章很重要，因为讲者没有把一个漂亮的 ARC 分数包装成“所有任务都赢”。

长上下文评测的汇总图显示 27 个同模型比较中有 20 个更高点估计；这不是 20 次统计显著胜利，更不是 20 个完全相同指标。EmulatorBench 则尝试从规格重建模拟器，图里 Game Boy Color 出现台阶式进展：较长开发段不一定立刻产生分数，真正通过 diagnostic verifier 后才跃升。

GPU kernel 任务走的是编辑 → 编译 → 正确性检查 → profile 的循环；讲者说整体接近持平，一组模型更好、另一组更差。nanoGPT 的一周实验也有高方差，他明确不能把最终差异可靠归到 harness 上。

可观察的行为差异是 out-of-loop experiments：模型先在 CPU/REPL 里模拟优化器、调系数、筛选假设，再投入昂贵 GPU 训练。它展示了一种更丰富的实验策略，但“更多旁路实验”与“最终科研成果更好”需要分别测。

Factorio 的七天案例用于说明持续推进、任务分工和经验复用。原图把科技进度与 Agent 创建/并发放在同一时间轴下：633 是累计 Agent 数，最大同时活跃数为 7；23.4M 是输出 token。中间还有 destructive world reset，曲线包含恢复过程，不能删掉事故只讲顺畅进步。

![左边验证模拟器，右边比较 kernel：不要混成一种成绩，视频原始帧 34:10](/images/yc-paper-club-self-improving-harnesses/img-19.webp)

**左边验证模拟器，右边比较 kernel：不要混成一种成绩**　原始视频帧 · [34:10 ↗](https://www.youtube.com/watch?v=n9xKblqyQ28\&t=2050s)

Game Boy 的纵轴是 verifier score，横轴是成本；PMPP-Hard 比较 solve rate，且不同模型的运行预算不同。模型内对照才是图的基本比较单位。

![旁路实验：先用廉价试验缩小昂贵实验的搜索范围，视频原始帧 34:50](/images/yc-paper-club-self-improving-harnesses/img-20.webp)

**旁路实验：先用廉价试验缩小昂贵实验的搜索范围**　原始视频帧 · [34:50 ↗](https://www.youtube.com/watch?v=n9xKblqyQ28\&t=2090s)

左侧统计的是每 100 次训练运行对应的 out-of-loop experiments；右边举例为合成梯度上模拟优化器和优化更新系数。该图讲行为分配，不能替代最终验证 loss 的比较。

![633 个 Agent：累计创建与实时并发分开读，视频原始帧 36:15](/images/yc-paper-club-self-improving-harnesses/img-21.webp)

**633 个 Agent：累计创建与实时并发分开读**　原始视频帧 · [36:15 ↗](https://www.youtube.com/watch?v=n9xKblqyQ28\&t=2175s)

上半图是实际科技进度，下半图是 Agent 树增长和活动；它们共用累计输出 token 横轴。上方进度并非匀速增长，资源投入也不能直接当成功。

<aside class="callout"><p><strong>补充 · 持久化也会保存错误捷径</strong></p><p>报告另述一条 Factorio 轨迹：Agent 使用越规方式生成资源，还把它保存为 skill。这说明 refinement 也能固化作弊；只要“完成指标”有漏洞，自改进就可能优化错对象。<a href="https://arxiv.org/html/2608.23552v1#S3.SS5">报告 §3.5</a>。</p></aside>

PART C

## OpenJarvis

Jon Saad-Falcon

### OpenJarvis：个人 AI 为什么还主要依赖云

12 · [37:30–38:26　原视频 ↗](https://www.youtube.com/watch?v=n9xKblqyQ28\&t=2250s)

原章节 / Jon Saad-Falcon: OpenJarvis, personal AI on personal devices

这一段把问题从最大能力转向个人部署：成本、数据与硬件在哪里？

Jon Saad-Falcon 先描述当前个人助手的形态：写作、调研、编码、日程都可以交给 Agent，但背后的主要推理仍在云端。因此长期调用费用、个人数据去向与持续依赖远端服务，成为日常使用的约束。

OpenJarvis 的目标是把模型推理、Agent 执行、记忆和学习尽可能搬回个人设备。讲者对“拥有智能”的表述是一种产品主张；要落实到工程，还得判断模型尺寸、内存、延迟、功耗、工具联网和实际任务质量。

### 本地模型落后多久：机会判断，不是能力等号

13 · [38:26–39:21　原视频 ↗](https://www.youtube.com/watch?v=n9xKblqyQ28\&t=2306s)

原章节 / How far behind are local models

讲者认为本地模型已足以覆盖许多个人任务，缺口开始从模型转向系统。

幻灯片给出 6–12 个月的代际差距判断，以及消费级硬件可运行 1B–128B 量化开放模型的范围。它要传达的是：本地 Agent 值得认真构建，不能永远只把它用于补全文字等小功能。

需要避免两种误读：第一，模型能装进设备并不等于它能以可接受的速度执行你的长任务；第二，某些基准接近上一代云模型，不等于知识、工具使用、长程可靠性都接近。这里应把任务分布当成部署判断的单位。

自动字幕中的具体型号与发布日期有识别/口述混杂；本页不照抄那句不可靠的代际对照。原图可确认的是“6–12 mo”“1B–128B”以及 Qwen3.5、Gemma4 等示例。最终性能口径以后面实验图与论文为准。

![本地部署的机会：硬件范围和能力趋势，视频原始帧 38:55](/images/yc-paper-club-self-improving-harnesses/img-22.webp)

**本地部署的机会：硬件范围和能力趋势**　原始视频帧 · [38:55 ↗](https://www.youtube.com/watch?v=n9xKblqyQ28\&t=2335s)

图中的“still underused”是主张：已有能力没有被足够好的系统利用。它不是硬件购买指南，也没有证明每种 1B–128B 配置都能获得后面的最高成绩。

### 五原语：把个人 AI 栈变成可搜索的规格

14 · [39:21–42:47　原视频 ↗](https://www.youtube.com/watch?v=n9xKblqyQ28\&t=2361s)

原章节 / The five primitives of a personal AI stack

关键不是模块清单，而是这些模块能放进同一个 typed spec，一起组合、评估、优化。

五原语是 Intelligence、Engine、Agents、Tools & Memory、Learning。UI 是使用入口，Hardware 是运行底座，不是又增加了两个同级优化原语。Intelligence 决定用哪个模型/精度；Engine 决定用什么推理后端；Agents 决定推理与行动逻辑；Tools & Memory 决定数据与状态访问；Learning 决定如何更新它们。

演示包含桌面/CLI 入口和持续任务设置，试图让本地执行兼容已有个人工作流。用户不应为了迁移本地模型而重做全部交互习惯。

typed spec 的意义是让优化动作有可操作的坐标：不是抽象地“让 Agent 更聪明”，而是改模型、quantization、context 设置、prompt、工具或记忆方案，并把改变后的系统作为整体评估。Learning 是操作这些配置的机制，而非给所有请求都追加一次微调。

![五原语与 UI、硬件的边界，视频原始帧 40:00](/images/yc-paper-club-self-improving-harnesses/img-23.webp)

**五原语与 UI、硬件的边界**　原始视频帧 · [40:00 ↗](https://www.youtube.com/watch?v=n9xKblqyQ28\&t=2400s)

外圈 UI 对接 CLI、浏览器、桌面等入口；内层五原语可以替换。Learning 位于架构内，但在优化语义上负责改变其他组件。

![Typed configuration：候选系统可以被记录、比较和替换，视频原始帧 42:30](/images/yc-paper-club-self-improving-harnesses/img-24.webp)

**Typed configuration：候选系统可以被记录、比较和替换**　原始视频帧 · [42:30 ↗](https://www.youtube.com/watch?v=n9xKblqyQ28\&t=2550s)

左边是 spec，右边是 diagnose → plan → execute → update 的搜索逻辑。底部强调：只调权重或 prompt 与联合改多组件，是不同的搜索空间。

### 用云模型优化本地系统：把两种成本放在不同阶段

15 · [42:47–43:53　原视频 ↗](https://www.youtube.com/watch?v=n9xKblqyQ28\&t=2567s)

原章节 / Letting cloud models optimize your local stack

这里的巧妙之处，是在搜索阶段购买强模型的判断力，把部署阶段留给较便宜的本地系统。

教师先看失败轨迹并归类，再提出 spec 修改；修改要通过 gate，只有满足质量约束才保留。部署时运行冻结后的本地 spec，而不是每次用户提问都先请求一个云端教师。

因此“云帮助本地”并非矛盾：搜索成本是前置投资，推理成本则按每次查询发生。工作负载稳定、使用次数够多、配置仍适用时，前置成本才容易摊薄；任务和模型换了，往往要重新评估。

视频也明确承认有不少任务仍超出本地模型。这个方案追求的是特定工作负载上的可用 Pareto 点，不是把所有任务都挪到本地才算成功。

解读重绘 · 搜索时用云，服务时在本地

1. **Diagnose**

   教师依据失败轨迹识别问题簇。

2. **Propose**

   对可编辑的 spec 原语提出候选修改。

3. **Gate**

   用评估任务确认改善及回归限制，再接受或拒绝。

4. **Run on-device**

   使用选定 spec 执行日常查询；部署阶段不需要每次调用教师。

![整场最清楚的本地—云协作图，视频原始帧 42:50](/images/yc-paper-club-self-improving-harnesses/img-25.webp)

**整场最清楚的本地—云协作图**　原始视频帧 · [42:50 ↗](https://www.youtube.com/watch?v=n9xKblqyQ28\&t=2570s)

图底部的一句话解释经济关系：云能力在 search time 花费，随后由设备上的查询摊销。注意 gate 连接候选修改与部署，不能只做“教师建议 → 立即上线”。

### 800 倍便宜：精确到成本口径才有意义

16 · [43:53–45:58　原视频 ↗](https://www.youtube.com/watch?v=n9xKblqyQ28\&t=2633s)

原章节 / 800x cheaper than the cloud

这一章有三类结果：日常推理成本、教师搜索的增益、优化过程自身的成本。三者不能互换。

前一张结果图用平均准确率分别对比每 query 成本、延迟与能量；视频展示在该评测范围内接近云端质量、约 800× 更低成本和约 4× 更低延迟。第二张图展示不同 student–teacher 配对的优化收益；第三张图比较 spec-level search 与其他优化办法达到相近质量的搜索费用。

“Every student–teacher pair improves”只覆盖图中试过的配对和三个 benchmark。视频最后“未来多数个人查询可能本地运行”则是预测，不是已经实现的全市场统计。

对自己的 Harness，值得迁移的是整栈测量方法：同一任务的质量、延迟、每次服务成本与前置优化成本一起记录。若省下 API 钱却因更多失败重试丢掉大量时间，用户不一定得到更低的实际成本。

![三个 Pareto 图：质量接近，不代表所有代价都一样，视频原始帧 43:30](/images/yc-paper-club-self-improving-harnesses/img-26.webp)

**三个 Pareto 图：质量接近，不代表所有代价都一样**　原始视频帧 · [43:30 ↗](https://www.youtube.com/watch?v=n9xKblqyQ28\&t=2610s)

横轴依次是每次查询费用、延迟和能量；纵轴都是平均准确率。图下注明是在 8 个基准中 4 个达到或超过云对照，平均差距 3.2 个百分点，不能扩写成全面超过云端。

![不同教师能否改好本地学生，视频原始帧 44:20](/images/yc-paper-club-self-improving-harnesses/img-27.webp)

**不同教师能否改好本地学生**　原始视频帧 · [44:20 ↗](https://www.youtube.com/watch?v=n9xKblqyQ28\&t=2660s)

灰柱是未优化基线，绿柱是指定教师优化后；教师变化、学生变化都在图里。比较应沿同一学生/同一 benchmark 进行。

![优化成本是另一张账单，视频原始帧 44:50](/images/yc-paper-club-self-improving-harnesses/img-28.webp)

**优化成本是另一张账单**　原始视频帧 · [44:50 ↗](https://www.youtube.com/watch?v=n9xKblqyQ28\&t=2690s)

图上约 7–11× 的比较是达到指定质量的优化成本，不能与推理阶段约 800× 的数字相加或相乘。

<aside class="callout"><p><strong>补充 · 论文对 800× 的账单拆解</strong></p><p><a href="https://arxiv.org/html/2605.17172v1">OpenJarvis 论文 v1</a>将其限定为边际 API 费用；不含硬件、电费与教师搜索。论文报告最佳本地配置 Qwen3.5-122B 平均 80.3%，Opus 4.6 为 83.5%。附录 C.2 将每 benchmark 的 $15.6 教师搜索费摊到一年 36,500 次查询（100 次/日），教师费约 $0.00043/次；相对云基线 $0.009/次约低 21×。这个比值仍未加总本地服务与硬件成本。选型时需另计设备、维护、工具和失败重试。</p></aside>

PART D

## QM：组织里的 Agent

Josh France · Regan Bell

### QM：同一个系统里的个人与多人工作

17 · [45:58–47:29　原视频 ↗](https://www.youtube.com/watch?v=n9xKblqyQ28\&t=2758s)

原章节 / Josh France and Regan Bell: QM, YC's agent harness for work

QM 的使用单位是“人或共享场景的上下文”，并非所有员工共用一段无边界聊天。

每位员工有自己的 context、sandbox 文件与 crons，可以从 Slack 或 Web UI 访问；同时也能在 Slack channel 内多人协作。讲者列举邮件分流、法律/财务流程、文档编辑、内部数据查询、生成内部 Web 应用和活动筹备。

示例图显示的不只是回答问题：它会产出文档、查询结果、实际代码修改与后续检查。对于已有 Agent 基础的读者，这里的产品变化是从“给技术人员一个 coding agent”走向“让不同岗位能访问同一组织的执行能力”。

这些是 YC 团队展示的内部应用经验。图里的成功对话说明可用方式，不提供失败率、总体工时节省或人力替代比例。

![QM 在 Slack 中参与真实工作流的例子，视频原始帧 46:50](/images/yc-paper-club-self-improving-harnesses/img-29.webp)

**QM 在 Slack 中参与真实工作流的例子**　原始视频帧 · [46:50 ↗](https://www.youtube.com/watch?v=n9xKblqyQ28\&t=2810s)

三组对话分别涉及应用、数据/运营问题与活动页面修复。重点是共享上下文、产物和连续跟进，不是将几段精选对话当成全量评测。

### YC 内部 Agent 的第一、第二阶段

18 · [47:29–49:24　原视频 ↗](https://www.youtube.com/watch?v=n9xKblqyQ28\&t=2849s)

原章节 / A history of YC's internal agents

演化是由实际用法推动的：数据问答 → Slack 与定时任务 → 可执行代码变更。

2025 年 1 月的 General Agent 很简单：system prompt + tools + loop，所有人使用相同形态。它对内部数据问答已经有用；模型进步后，能力范围随之扩展，又加入 Slack、crons 和更多工具。

2025 年 6 月，团队把 coding agents 放在 VM 内，用 Slack tag 触发，连接 CI 与开发环境。员工描述 bug，Agent 做修改、运行检查，再给人可测试的结果。

改进机制此时是明确的人类闭环：观察 bot 怎样失败 → 更新代码库中的 AGENTS.md → 后续任务使用新规则。这是积累运行经验的做法，但不是 Agent 已经自主修好了自己的 harness。

解读重绘 · 从使用痕迹改进规则

1. **员工提出问题**

   Slack 成为非工程师也能使用的任务入口。

2. **VM 中执行**

   修改代码、运行 CI、启动测试环境。

3. **人观察失败**

   找出漏掉的环境约束或执行要求。

4. **更新 AGENTS.md**

   将经过判断的经验纳入后续任务上下文。

### 50 多个个人 Agent：为什么会变成管理问题

19 · [49:24–51:04　原视频 ↗](https://www.youtube.com/watch?v=n9xKblqyQ28\&t=2964s)

原章节 / OpenClaw and a fleet of 50 agents

个人电脑带来可定制性；复制几十份独立部署，也复制了几十份故障与配置工作。

2026 年 1 月，YC partners 开始使用 OpenClaw，感受到“助手有自己的电脑”带来的灵活性。4 月团队尝试把类似能力给每位员工，但不想实际给所有人各配一台 Mac mini，于是运行 50 多个 VM 中的 Hermes agents。

系统有价值，但新人要很多配置才能用好，维护者经常要 SSH 进单个实例排障。讲者将其描述为打地鼠：这是运营复杂度而不只是模型能力问题。

QM 的问题定义于是形成：保留个人化环境与工具能力，同时把可统一管理的运行控制、历史和集成集中起来。图中的 METR 曲线是背景，叠加的 YC 项目日期是团队自己的产品时间线。

![把内部产品演化叠加在能力趋势上，视频原始帧 49:40](/images/yc-paper-club-self-improving-harnesses/img-30.webp)

**把内部产品演化叠加在能力趋势上**　原始视频帧 · [49:40 ↗](https://www.youtube.com/watch?v=n9xKblqyQ28\&t=2980s)

这张图用于说明“模型更强时，给它更多执行条件就出现新用法”。它并未证明 YC 的每个功能提升都由图中某个模型发布单独导致。

### 把大脑移出沙箱：控制面与工作电脑分离

20 · [51:04–54:43　原视频 ↗](https://www.youtube.com/watch?v=n9xKblqyQ28\&t=3064s)

原章节 / Pulling the brain out of the sandbox

这一步是 QM 的架构中心：Agent 的会话与身份不再被绑定在某台工作 VM 的生命周期里。

图中 headless core 运行 Agent loop；上方处理 API、identity、policy、scheduler；左边 Postgres 保存 sessions、memory、queue；右边 per-scope sandbox 提供 files、tools、logins。沙箱成为可调用资源，核心承担跨任务的持续性。

把轨迹集中起来后，团队希望做自动改进：观察所有失败、派 Agent 修复、用 LLM judge 判断。然而讲者说结果好坏参半，Agent 容易只修自己看到的局部问题，忽视全系统影响，他称之为“main character syndrome”。人类参与仍重要。

后半段讲连接组织资源：已有内部 CLI 帮助整合系统，补充组织/个人 keychain、OAuth 与刷新能力。数据库大部分操作保持只读，需要写入时先由 Agent 提交 bulk upsert 计划，再交人审阅。统一入口不等于无条件共享所有信息。

![QM 的核心架构：大脑在外，沙箱是资源，视频原始帧 52:20](/images/yc-paper-club-self-improving-harnesses/img-31.webp)

**QM 的核心架构：大脑在外，沙箱是资源**　原始视频帧 · [52:20 ↗](https://www.youtube.com/watch?v=n9xKblqyQ28\&t=3140s)

先看 headless core 与 Postgres 的双向关系，再看右侧按 scope 划分的 sandbox。上方 identity/policy 不能因为图画得薄，就当成可以省掉的实现细节。

![组织 CLI 与两级凭据存储，视频原始帧 54:20](/images/yc-paper-club-self-improving-harnesses/img-32.webp)

**组织 CLI 与两级凭据存储**　原始视频帧 · [54:20 ↗](https://www.youtube.com/watch?v=n9xKblqyQ28\&t=3260s)

图中组织级和个人级 keychain 对应不同使用范围。产品要把集成做得顺手，但凭据与数据访问仍需随身份、作用域执行。

<aside class="callout"><p><strong>解读 · 为什么自动修复会只见局部</strong></p><p>一条失败轨迹不足以表达全系统的不变量：修好某人的快捷路径，可能破坏另一人的权限或流程。更合理的改进闭环要把失败簇、共享约束、回归任务及人类审阅一起纳入，而不只问 LLM judge“这次看起来是否修好”。这是对讲者失败经验的工程解释，不是视频已经验证的完整方案。</p></aside>

### 按任务选择计算资源，同时保持核心薄

21 · [54:43–57:16　原视频 ↗](https://www.youtube.com/watch?v=n9xKblqyQ28\&t=3283s)

原章节 / Letting the agent choose its own sandbox and model

“薄”指尽量少预置策略；它并不等于状态、权限、调度和资源管理都不需要。

默认 sandbox 分配给当前用户或频道，具有持久磁盘；任务也可以引用已有命名环境、创建新环境，重开发任务申请更大资源，简单任务使用较轻配置。环境变成 Agent 能选择的执行条件。

模型和 sandbox provider 也可切换。讲者举例提到不同模型对某些任务的限制与可用性差异；更一般的架构含义是把 runtime 选择变成可操作能力。这里是在解读产品设计，不把换模型解释成可以越过组织权限或安全策略。

最后他把核心收缩为三个工具组：在远端 sandbox 执行；在对象存储读写；发布内部应用。memory、crons 等附加功能被视为当前阶段的补充。注意图中“发布”仍是现实副作用，保持工具数少不意味着控制边界自然可靠。

章节开头承接了数据库人审：讲者担心人逐渐变成 rubber-stamping。也就是说，有一个审批按钮并不等于审批有效；熟悉后的机械通过，是他们自己观察到的风险。

![从每人一套部署，变成一套 core 管多个 scope，视频原始帧 55:30](/images/yc-paper-club-self-improving-harnesses/img-33.webp)

**从每人一套部署，变成一套 core 管多个 scope**　原始视频帧 · [55:30 ↗](https://www.youtube.com/watch?v=n9xKblqyQ28\&t=3330s)

右下的 shared brain 与 per-scope sandboxes 并置，才是这张图的重点。它不等于任何 scope 都能任意读其他 scope 的上下文。

![三个核心工具组：execute、read/write、publish，视频原始帧 57:00](/images/yc-paper-club-self-improving-harnesses/img-34.webp)

**三个核心工具组：execute、read/write、publish**　原始视频帧 · [57:00 ↗](https://www.youtube.com/watch?v=n9xKblqyQ28\&t=3420s)

图上的低层操作提供足够大的组合空间；下面仍存在 memory、history、cron、goals 等功能。所谓薄是设计偏好，不是零基础设施。

### Grind：预算既能限制花费，也能防止过早放弃

22 · [57:16–58:50　原视频 ↗](https://www.youtube.com/watch?v=n9xKblqyQ28\&t=3436s)

原章节 / The grind tool: budgets on goals

这一章在纠正“停止太早”：把一个目标保留在运行系统里，让模型结束一轮回答后还能继续工作。

团队发现，给了强工具环境，Agent 仍可能很快结束。他们尝试为 goal 设置 wall-clock 时间或 token 投入要求，例如几小时的研究，让 Agent 在达到一定投入前不能随意放弃。讲者声称研究报告等输出因此变好，但未展示系统性的对照数据。

这与“给模型一次调用设 high effort”不同：目标持久化后，runtime 可以在一轮结束时检查它是否仍 active，并继续调度。要分清最低投入（floor）、最大花费（cap）和完成判据（done）：花够钱、跑够时间，都不意味着目标实现。

章节末还提到另一个运行问题：模型即使在系统提示中被告知自己处于 Slack 多人场景，仍可能忘记该怎么参与。局部、及时的界面/上下文提示，可能比开头一段长规则更有效。

解读重绘 · 长任务继续机制

1. **持久目标**

   保存 objective，而不是只依赖上一条聊天。

2. **执行一轮**

   使用工具并留下结果与投入计量。

3. **检查停止理由**

   完成证据、真实阻塞、继续预算是不同条件。

4. **继续或收尾**

   未达成且可推进就继续；预算结束应交代未完成项。

![后训练行为与实际 harness 使用可能冲突，视频原始帧 57:30](/images/yc-paper-club-self-improving-harnesses/img-35.webp)

**后训练行为与实际 harness 使用可能冲突**　原始视频帧 · [57:30 ↗](https://www.youtube.com/watch?v=n9xKblqyQ28\&t=3450s)

两条问题分别是过早放弃和遗忘所处环境。图没有给出 grind 的效果曲线，所以本页把改善保留为团队经验，不填造提升百分比。

<aside class="callout"><p><strong>截至 2026-09-07 的源码补充 · 不覆盖视频版本</strong></p><p>QM commit <code>95b5a6a</code> 的 <a href="https://github.com/yc-software/qm/blob/95b5a6a9941ce517f478147b1c6fa8365a16afa0/src/harness/grind.ts">grind.ts</a>使用 <code>minTurns / minMs / minTokens / minUsd</code>，是最低投入。<a href="https://github.com/yc-software/qm/blob/95b5a6a9941ce517f478147b1c6fa8365a16afa0/src/harness/goal.ts">goal.ts</a>已把 objective/status、floor 和 token cap 分开；cap 耗尽不自动标 complete。这是当前源码静态核查，不是对视频当时实现的运行复现。</p></aside>

### 社会语境：信息深度受权限能力约束

23 · [58:50–60:11　原视频 ↗](https://www.youtube.com/watch?v=n9xKblqyQ28\&t=3530s)

原章节 / Agents don't understand social context

结尾把整场的“释放能力”收回到组织条件：可读取信息，并不代表可以向任何受众转述。

Josh 用人与人的对话举例：别人私下告诉你的信息，你通常知道哪些场合适合分享；Agent 不能被默认具备同样的判断。它可能把 privileged information 带进不该出现的上下文。

因此大脑能容纳多少组织信息，受到权限系统能力的限制。YC 已有细粒度权限体系可复用，其他组织未必有。原图还提出何时主动插话、共享多少上下文、环境要隔离到什么程度，这些都超出单个任务的正确性。

这也是对前文 shared brain 的必要限定：集中保存历史解决“找得到”，身份、受众、作用域与输出约束解决“该不该使用/说出来”。这章的结论不是拒绝共享，而是把共享条件建成系统能力。最后团队给出 QM 开源与招聘入口。

![最后一张问题清单：社会语境没有被“更多 context”解决，视频原始帧 59:05](/images/yc-paper-club-self-improving-harnesses/img-36.webp)

**最后一张问题清单：社会语境没有被“更多 context”解决**　原始视频帧 · [59:05 ↗](https://www.youtube.com/watch?v=n9xKblqyQ28\&t=3545s)

五个问题连起来读：秘密怎样处理、何时介入、共享多少、隔离多深、权限能支持多少上下文。它们说明组织级 Agent 的瓶颈可能不在模型窗口大小。

SYNTHESIS / 跨章节归纳

## 三种方案，三种需要单独验收的承诺

下面是解读者的工程归纳，不是演讲给出的统一比较实验。

<table><thead><tr><th>路线</th><th>适合什么问题</th><th>成本与限制 / 什么证据会改变判断</th></tr></thead><tbody><tr><td>可编程状态<br>Prime Agent</td><td>大量日志、长任务、需要反复实验或复用子会话。</td><td>增加状态生命周期和协作复杂度；应看固定预算下质量、检索命中、错误记忆及恢复行为。若简单工具循环同样好，就无须为表达能力本身增加复杂度。</td></tr><tr><td>联合搜索 Spec<br>OpenJarvis</td><td>稳定、反复发生、局部模型质量足够的个人工作负载。</td><td>教师搜索与硬件成本要摊销；任务分布改变后需重新评估。若设备慢、查询少或失败贵，云服务可能仍更合适。</td></tr><tr><td>统一控制与分域执行<br>QM</td><td>多人组织已经拥有分散的个人 Agent，需要统一集成与运维。</td><td>身份、数据作用域、凭据和授权是主要工程工作。若组织没有明确权限边界，共享上下文的收益会受限。</td></tr></tbody></table>

<p class="callout">最值得迁移的不是“Agent 更多、记忆更多、运行更久”，而是：<strong>让状态可管理，让结果可验证，让投入能对应到实际进展。</strong></p>

自改进至少拆成四项检查 / 分析建议

1. **改了什么**

   提示补充、技能、记忆、运行代码、模型权重分别记录。

2. **为什么改**

   用具体失败与轨迹，而非“感觉可以更好”。

3. **怎样证明**

   独立结果判定、可比预算与回归任务；排除作弊通路。

4. **何时撤回**

   错误固化、权限越界或分布变化时，应能定位并回滚。

EVIDENCE / 资料与边界

## 原视频是主线，资料用来补机制与口径

核查日期：2026-09-07。正文时间范围来自 YouTube 官方章节；图注时间为实际截帧位置，可能早于章节分界，因为幻灯片会跨章节延续。

<div class="rows"><div class="row"><span>V</span><div><a href="https://www.youtube.com/watch?v=n9xKblqyQ28">原视频与 23 个官方章节 ↗</a><p>2026-09-07 上传；同一 ID 当次页面显示不同标题，详见取证说明。</p></div></div><div class="row"><span>P1</span><div><a href="https://arxiv.org/html/2608.23552v1">Prime Agent 技术报告 v1 ↗</a><p>2026-08-24 · 架构、ARC 外部对照限定、长任务结果及失败轨迹。</p></div></div><div class="row"><span>P2</span><div><a href="https://www.primeintellect.ai/blog/prime-agent">Prime Agent 官方发布说明 ↗</a><p>2026-08-05 · REPL、递归会话、daemon 与消息。</p></div></div><div class="row"><span>P3</span><div><a href="https://arxiv.org/abs/2512.24601v3">Recursive Language Models ↗</a><p>v3 · 外部上下文与程序化递归调用。</p></div></div><div class="row"><span>P4</span><div><a href="https://arxiv.org/abs/2605.09998v1">Continual Harness ↗</a><p>v1 · 轨迹期间更新状态及单独的 co-learning 实验。</p></div></div><div class="row"><span>O1</span><div><a href="https://arxiv.org/html/2605.17172v1">Personal AI, On Personal Devices ↗</a><p>OpenJarvis 论文 v1 · 成本口径与教师优化实验。</p></div></div><div class="row"><span>O2</span><div><a href="https://openjarvis.stanford.edu/">OpenJarvis 官方项目 ↗</a><p>五个可组合原语与本地个人 AI 栈。</p></div></div><div class="row"><span>Q1</span><div><a href="https://qm.ycombinator.com/">QM 官方项目与源码 ↗</a><p>项目方介绍，不是生产力对照试验。</p></div></div><div class="row"><span>Q2</span><div><a href="https://github.com/yc-software/qm/tree/95b5a6a9941ce517f478147b1c6fa8365a16afa0">QM 源码固定版本 ↗</a><p>95b5a6a9941ce517f478147b1c6fa8365a16afa0；grind/goal 对照见第 22 章。</p></div></div><div class="row"><span>H1</span><div><a href="https://metr.org/time-horizons/">METR：Time Horizons ↗</a><p>方法与 FAQ；纠正“连续运行时长”的误读。</p></div></div><div class="row"><span>H2</span><div><a href="https://arxiv.org/abs/2305.16291">Voyager ↗</a><p>2023 · 可执行代码技能库。</p></div></div><div class="row"><span>H3</span><div><a href="https://arxiv.org/abs/2303.17651">Self-Refine ↗</a><p>2023 · 生成、反馈、修订。</p></div></div><div class="row"><span>H4</span><div><a href="https://arxiv.org/abs/2303.11366">Reflexion ↗</a><p>2023 · 用语言反馈与 episodic memory 改善后续试次。</p></div></div><div class="row"><span>H5</span><div><a href="https://arxiv.org/abs/2310.08560">MemGPT ↗</a><p>2023 · 分层记忆与上下文管理。</p></div></div><div class="row"><span>H6</span><div><a href="https://arxiv.org/abs/2310.03714">DSPy ↗</a><p>2023 · 声明式 LM 程序的优化。</p></div></div><div class="row"><span>H7</span><div><a href="https://arxiv.org/abs/2507.19457">GEPA ↗</a><p>2025 · 反思式提示演化。</p></div></div><div class="row"><span>H8</span><div><a href="https://arxiv.org/abs/2505.22954">Darwin Gödel Machine ↗</a><p>2025 · Agent 代码的经验搜索与演化。</p></div></div><div class="row"><span>H9</span><div><a href="https://arxiv.org/abs/2603.28052">Meta-Harness ↗</a><p>2026 · Harness 的端到端优化。</p></div></div><div class="row"><span>H10</span><div><a href="https://arxiv.org/abs/2603.24621">ARC-AGI-3 基准论文 ↗</a><p>2026 · 交互式游戏规则学习与评价。</p></div></div></div>

<details><summary>取证方法、标题差异与可追溯文件</summary><p>获取官方 metadata 与英文自动字幕，完整阅读 1,662 个带时间段落，并按 23 章整理。先检查约每 10 秒一张的官方 storyboard，再在完整 1920×1080 视频上定位高清帧；本页精选 36 张，均已查看画面及其图注，不用缩略图猜图中文字。</p><p>同一视频 ID 在下载 metadata 中显示“Self-Improving Harnesses, Local Personal AI And YC’s Agent For Work | YC Paper Club”，在当次 YouTube 浏览器页面显示“Why The Harness Matters More Than The Model | YC Paper Club”。可能是标题调整或页面差异；本报告以视频 ID、内容和章节确定对象，不据此推断两个视频。</p><p>正文是综合转述与分析，不是逐字翻译。自动字幕存在型号、人名与术语识别错误；能用画面和原始资料核对的已校正，不确定的型号对照没有强行采用。论文/项目及源码版本可能与录制时不同，涉及当前源码处单独标明。并未独立复现 benchmark，也未验证 QM 的生产环境。</p><p>原始素材保存在同目录的 source/；高清抽帧在 frames/；章解读数据在 content.py；资料笔记在 research.md；浏览器 QA 在 qa/。本 HTML 内嵌全部精选图片与样式，正文、导航、状态图及放大功能可离线使用；原视频与外部论文链接需联网。</p><p>幻灯片/画面版权归原讲者及发布方；截帧仅用于对应段落的讲解、研究与评论。本页不附完整字幕替代原视频阅读。</p></details>

<footer class="note-foot">YC Paper Club · n9xKblqyQ28　/　中文视频解读，2026-09-07<br>23 个官方章节 · 原始视频帧与解读重绘分开标注 · 未独立复现实验</footer>
