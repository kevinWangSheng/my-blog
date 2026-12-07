---
title: "Scott Roberts：Autocomplete for Actions，从 UI 到数据库的 System One"
summary: "agent 循环里的多数判断不该调用又贵又慢的大模型：Workday 如何在界面层做「打字即出动作卡片」，在数据层把自然语言判断直接写进 SQL。"
publishedAt: "2026-11-28T12:00:00-08:00"
category: "视频精炼"
tags: ["agents","architecture","video-notes"]
---

AI Engineer Code Summit 2026 演讲（12:26）的完整解析：System One / System Two 的划分、Sana 中的动作自动补全，以及在 DuckDB SQL 里用自然语言筛简历、跳过 embedding 与向量库的做法。

https://www.youtube.com/watch?v=5hhlNHRVxB4

Workday 首席工程师（Agent Factory 负责人）Scott Roberts 完整分享：为什么绝大多数 Agent 循环里的判断不应该调用昂贵缓慢的大模型（System Two），以及 Workday 如何在界面层（Sana）用 **Jev** 实现“打字即出动作卡片”的 **动作自动补全**，又如何在数据层直接把自然语言判断写进 **DuckDB SQL** 筛选简历，彻底跳过 Embedding 与向量数据库。

<div class="tags"><div><strong>演讲者：</strong>Scott Roberts（Principal Engineer / Director, Agent Factory @ Workday）</div><div><strong>时长：</strong>12:26</div><div><strong>发布日期：</strong>2026-11-28</div><div><strong>原视频：</strong><a href="https://www.youtube.com/watch?v=5hhlNHRVxB4">youtube.com/watch?v=5hhlNHRVxB4</a></div></div>

<div class="cards"><div class="card"><div>55–105 ms</div><div>UI 层“每敲一个词做一次判断”的延迟，快到能跟上人类打字节奏</div></div><div class="card"><div>≈ $20 / 百万次</div><div>每次判断约 $0.00002，便宜到可以在每次按键、每行数据上调用</div></div><div class="card"><div>96% 路由准确率</div><div>在 7 种动作卡片 + “继续聊天”兜底路径上的测试集路由表现</div></div><div class="card"><div>2.32s / $0.0029</div><div>DuckDB 实时全表扫描 117 份简历（无缓存、无向量库）的耗时与花费</div></div></div>

## 先看全局：整场演讲如何把 UI 和数据库串在一起？

<div class="tags"><span>全局视角 · 脉络梳理</span> <span>00:00 – 12:26</span></div>

Scott Roberts 开场先调侃自己“大概是最后一个搭上 Jev 热潮的人”，但他随后展示的内容非常扎实：他没有把 Jev 当成一个孤立的小工具，而是用诺贝尔奖得主丹尼尔·卡尼曼的 <strong>System One（快思考/直觉判断）</strong> 视角，把企业软件中最常见的两类极端场景——**前端超高频交互** 和 **后端大批量数据筛选**——用同一个决策模型统一了起来。

<div class="callout"><div>核心底座 · System One Decision Model (Jev)</div><h4>无需训练、无需标注、毫秒级返回带概率的类型化判断</h4><p>三大原语：<code>NOUL</code>（是否概率） · <code>CHOICE</code>（最多 255 选 1） · <code>SCORE</code>（分级打分排序）</p></div>

<div class="cards"><div class="card"><h5>⚡ 左翼：UI 交互层（Quick Work · 高频轻量）</h5><ul><li><strong>场景：</strong>请假、查工资单、订会议、找同事</li><li><strong>做法：</strong>用户每打一个词就跑一次 <code>CHOICE</code> + 卡片专属问题</li><li><strong>效果：</strong>不等用户回车，直接把填好参数的 UI 卡片弹到眼前</li><li><strong>指标：</strong>55–105 ms / 次，96% 路由准确率，不确定则安全回退到 Chat</li></ul></div><div class="card"><h5>🗄️ 右翼：数据库层（Deep Work · 深度批量）</h5><ul><li><strong>场景：</strong>招聘官在数百/数千份简历中筛选候选人</li><li><strong>做法：</strong>在 DuckDB SQL 里直接调用 <code>jev_noul(resume_body, '自然语言问题')</code></li><li><strong>效果：</strong>彻底取消 Embedding、向量库和检索层，直接对每一行提问</li><li><strong>指标：</strong>117 份简历实时全扫仅 2.32–2.71 秒，花费不到 $0.003</li></ul></div></div>

## Workday 服务 11,500+ 家企业，工作天然分成两类

<div class="tags"><span>第 1 章 · 问题背景</span> <span>00:12 – 01:02</span></div>

Workday 目前有超过 **11,500 家组织**在使用它处理 HR（人力资源）和 Finance（财务）任务。Scott 指出，企业用户每天在系统里做的事情，大致可以归结为两个截然不同的类别：

<div class="cards"><div class="card"><span class="pill" data-tone="amber">Quick, Many Times a Day</span><h4>高频、快速的小动作</h4><ul><li>查一下我的工资单（See my pay）</li><li>下周三请一天假（Take next Wednesday off）</li><li>约一个会议（Book a meeting）</li><li>找某个同事的联系方式（Find a person）</li></ul></div><div class="card"><span class="pill" data-tone="green">Deep, Long-Running</span><h4>深度、耗时的大数据筛选</h4><ul><li>从一堆 <strong>1,000 份简历</strong>里找出最合适的候选人</li><li>需要钻进海量非结构化数据里逐一甄别</li><li>本质上是：<strong>“同一个判断，重复做一千次（One judgment, made a thousand times）。”</strong></li></ul></div></div>

和很多公司一样，Workday 最初也尝试用传统的 Agentic Workflow（智能体工作流）把这两类任务包裹起来，结果很快暴露出两个核心结构性问题。

## 为什么在 Agent 循环里全用前沿大模型是错的？

<div class="tags"><span>第 2 章 · 痛点剖析</span> <span>01:02 – 01:55</span></div>

如果把一个最基础的 Agent 循环画出来：用户发来请求 → <strong>决定（DECIDE）</strong>该调哪个工具 → 工具执行 → <strong>判断（JUDGE）</strong>这一步成功了吗 → <strong>决定（DECIDE）</strong>任务完成了还是继续循环 → 最终输出答案。

图中每一个黄色方框，本质上都只是一个**极小的决策：要么是多选一，要么是“是/否”判断**。但在当前的做法里，<strong>每一个黄色方框在每一轮循环中都在调用一次前沿大模型（Frontier LLM）</strong>。这带来了两大顽疾：

![The basic agent loop](/images/scott-roberts-autocomplete-for-actions/img-01.jpg)

视频原画面（01:10）：基础 Agent 循环中，三个黄色决策节点（选工具 / 判结果 / 判结束）目前每次都要调用 LLM

<div class="cards"><div class="card"><span class="pill" data-tone="red">痛点 1 · 智力严重过剩</span><h4>Too Much Intelligence（用爱因斯坦拧螺丝）</h4><p>Scott 引用了 Daniel Kahneman《思考，快与慢》（2011）中的概念：</p><ul><li><strong>System 1（系统一）：</strong>快速、自动化、低成本的直觉判断。</li><li><strong>System 2（系统二）：</strong>缓慢、深思熟虑、极其昂贵的深度推理。</li></ul><p>Agent 循环里的每个黄色方框明明都是 <strong>System 1 级别的直觉判断</strong>，我们却一直在为此支付 <strong>System 2 级别的价格、延迟和算力能耗</strong>。</p></div><div class="card"><span class="pill" data-tone="red">痛点 2 · 工具完全错配</span><h4>The Wrong Tool for the Job（拿锤子砸螺丝）</h4><p>很多时候，大家把 LLM 当成了一把“手里拿着锤子，看什么都像钉子”的万能工具（贴满 <code>LLM router</code>、<code>LLM as reranker</code>、<code>LLM as judge</code> 标签的锤子去砸一颗螺丝）。</p><ul><li>我们真正需要的只是一个<strong>选项</strong>或一个<strong>是/否</strong>。</li><li>但 LLM 吐出来的是一段 JSON 或一整段自然语言，工程上还得写解析器去把结果抠出来。</li><li><strong>哪怕模型本身判断对了，“解析输出”这个环节本身就会不断制造新的 Bug。</strong></li></ul></div></div>

![Problem 1: Too much intelligence](/images/scott-roberts-autocomplete-for-actions/img-02.jpg)

痛点 1（01:30）：爱因斯坦拿扳手和锤子——杀鸡焉用牛刀

![Problem 2: Wrong tool for the job](/images/scott-roberts-autocomplete-for-actions/img-03.jpg)

痛点 2（01:46）：LLM 锤子砸螺丝——输出解析本身就是 Bug 来源

## Workday 想要什么？在代码里，它就是一个条件语句

<div class="tags"><span>第 3 章 · 核心抽象</span> <span>01:55 – 02:48</span></div>

既然 LLM 不适合干这个活，Scott 团队明确列出了他们理想中的 System One 模型必须同时满足的 **5 个硬指标**：

<div class="rows"><div class="row"><span>FAST</span><p><strong>快：</strong>100ms 以内，能塞进循环的任何角落</p></div><div class="row"><span>SMART</span><p><strong>懂语境：</strong>读懂上下文，把显而易见的答案答对</p></div><div class="row"><span>EASY</span><p><strong>零门槛：</strong>不用标数据、不用跑训练、不用维护模型</p></div><div class="row"><span>GENERALIZED</span><p><strong>通用：</strong>同一个模型包办路由、裁判、匹配和 UI</p></div><div class="row"><span>CHEAP</span><p><strong>极便宜：</strong>便宜到每一轮都能毫无顾忌地调用</p></div></div>

如果从**写代码的视角**来看，任何一个 Agent 框架（Harness）里到处都是两种最基本的控制流：`if / elif / else` 和 `match / case`。区别只是以前条件判断是确定性规则，现在需要由 AI 来填补那个 `???`：

```
# IF / THEN：每个 Agent harness 里到处都是
if ???:
    continue_plan()
elif ???:
    retry_with_refined_query()
else:
    escalate_to_llm_review()
```

```
# SWITCH / CASE：意图路由分发
match ???:
    case "time_off":    open_card()
    case "pay_slip":    open_card()
    case "find_person": open_card()
    case _:             just_chat()
```

而 **Jev** 恰好为这三种最核心的代码控制流分别提供了原生原语（Primitives）：

<div class="cards"><div class="card"><span class="pill" data-tone="amber">NOUL · 填补 if</span><h4><code>if noul(step, q) > 0.8:</code></h4><p>返回一个 <strong>0~1 的概率值</strong>，表示一个“是/否”问题为真的可能性。可直接用于代码阈值判断。</p></div><div class="card"><span class="pill" data-tone="amber">CHOICE · 填补 switch</span><h4><code>match choice(msg, cards):</code></h4><p>在<strong>最多 255 个候选项</strong>中做选择，并且为每一个选项给出对应的概率分布。</p></div><div class="card"><span class="pill" data-tone="amber">SCORE · 填补 sort</span><h4><code>sorted(rows, key=score)</code></h4><p>按你用自然语言描述的等级标准给每条数据归档打分，直接用于排序（Ranking）。</p></div></div>

![In code, it's a conditional](/images/scott-roberts-autocomplete-for-actions/img-04.jpg)

视频原画面（02:35）：代码中的条件分支与 Jev 三大原语（NOUL / CHOICE / SCORE）的一一对应

## “我们早就有很多微调分类器了，这有什么新鲜的？”

<div class="tags"><span>第 4 章 · 范式转变</span> <span>02:48 – 04:20</span></div>

Scott 坦承，他第一次看到 Jev 这类模型时的第一反应，就像梗图里推着眼镜说 “ACKCHYUALLY” 的老派工程师：<em>“我们做微调分类器（Fine-tuned classifiers）都好多年了，这有啥新的？”</em>

但实际一上手就发现，本质区别在于——Jev 是一个 <strong>“人工通用分类器（Artificial General Classifier）”</strong>：

| 对比维度 | 传统微调分类器（One question per model） | Jev（Any question, written as text） |
| - | - | - |
| **数据准备** | 必须收集标注样本、构建 Golden Dataset | **无需标注数据**，直接用自然语言写问题 |
| **训练成本** | 必须跑训练任务、部署维护独立模型 | **无需训练**，开箱即用 |
| **需求变更** | 一旦业务问题微调或出现新数据，就得重新迭代重训 | **运行时随时换新问题**，毫秒级生效 |
| **泛化能力** | 一个模型只回答一个固定问题 | **同一个模型**同时做路由、裁判、简历匹配、常识问答，且直接返回带概率的类型化结果 |

### 经典小实验：“没人专门拿鱼去训练它”

为了直观展示 Jev 无需训练就能理解语境的细腻程度，Scott 现场展示了用真实 Jev API（`jev-v1.13`，实测单次调用约 **20 ms**、成本约 <strong>$0.00002）</strong>问的三个递进问题——**同一个问题，只改变一点点上下文**：

| 问题 | 概率 | 说明 |
| - | - | - |
| ① "Is a fish a pet?"（鱼是宠物吗？） | 0.52 | 没有任何场景或归属信息 → 模型诚实给出五五开（0.5 左右，不确定），因为鱼有时候是宠物，有时候不是。 |
| ② "Is a fish in a bowl a pet?"（鱼缸里的鱼是宠物吗？） | 0.79 | 加入了“在鱼缸里”的语境 → 概率迅速拉升到 0.79，明确倾向“是”。 |
| ③ "Is a fish on my plate a pet?"（我盘子里的鱼是宠物吗？） | 0.07 | 加入了“在盘子里（暗示晚餐）”的语境 → 概率瞬间跌到 0.07，坚决判断“不是”。 |

![Nobody trained it on fish](/images/scott-roberts-autocomplete-for-actions/img-05.jpg)

视频原画面（04:16）：实测 jev-v1.13 对同一问题在不同语境下的概率刻度（0.52 / 0.79 / 0.07）

## Autocomplete for Actions：从“猜你想说什么”到“直接帮你做完”

<div class="tags"><span>第 5 章 · UI 层革新（Quick Work）</span> <span>04:20 – 05:26</span></div>

进入演示环节前，Scott 先按法务要求做了两个免责声明：① 所有演示均使用合成数据，不含真实用户的简历或薪资数据；② 这些功能目前属于实验探索，尚未上线生产环境，未来也不保证一定会原样发布。

接着他用 Google 搜索框做了一个非常精准的类比：当你在 Google 里敲 `I want to take next week o...` 时，传统自动补全会下拉提示 `off`、`off from work`。**它只是在猜你想问什么问题，并没有真正帮你把事情办成**。

| 时代 / 场景 | 补全的对象 | 示例效果 |
| - | - | - |
| <strong>搜索引擎（Search）</strong> | 你的下一个词（your next word） | `next week off` |
| <strong>代码编辑器（Code Editor）</strong> | 你的下一行代码（your next line of code） | `import pandas as pd` |
| <strong>Workday（动作自动补全）</strong> | <strong>你的下一个任务（your next task）</strong> | `next week o` → **直接弹出并填好请假申请卡片** |

<div class="callout"><p><strong>核心理念：Same keystrokes. Jump to the task.</strong></p><p>用户敲下的还是同样几个键，但界面不再停留在“帮我把句子补全”，而是直接跳过对话问答，把可交互的任务卡片实时渲染到用户面前。</p></div>

## Workday Sana 里的四个“打字即动作”现场演示

<div class="tags"><span>第 6 章 · 四大产品演示</span> <span>05:26 – 07:04</span></div>

### 演示 1：请假申请（随着打字，卡片在眼前实时变形）

这是整场演讲最具视觉冲击力的演示。用户只在搜索框里自然地打一句话，Jev 就在后台持续评估、不断更新 UI 状态：

<div class="rows"><div class="row"><div>"I need to take time off"</div><div>刚敲完这几个词，界面立刻弹出 <strong>Request time off（请假）</strong> 日历卡片。</div></div><div class="row"><div>"... next week"</div><div>日历立刻高亮选中下周一到周日整周（11 月 16–22 日）。</div></div><div class="row"><div>"... on wednesday"</div><div>选中范围瞬间收窄，精准锁定 <strong>11 月 18 日（周三）</strong>。</div></div><div class="row"><div>"... for jury duty"</div><div>卡片标题自动切换为 <strong>Request leave</strong>，下方的请假类型下拉框自动填好 <strong>Jury Duty（陪审团义务假）</strong>，按钮变成 <strong>Submit</strong>。点一下提交，即显示 <code>Request sent · Jury Duty · Wed, Nov 18</code>！</div></div></div>

Scott 强调：<strong>“这是用传统 LLM 根本做不到的体验——我们是在用户打字的过程中，以循环的方式实时驱动界面更新。”</strong>

![Time off demo](/images/scott-roberts-autocomplete-for-actions/img-06.jpg)

演示 1 画面（05:48）：打完 "for jury duty" 后，日历锁定 18 号、类型自动选好 Jury Duty，只需点 Submit

### 演示 2：查工资单（“查工资单根本不该麻烦一个 Agent”）

Scott 吐槽：查一下上个月发了多少钱，用户根本不应该打开一个聊天机器人，客客气气问“请问你能帮我查一下工资吗”，然后干等 Agent 思考、调工具、再回复。

在搜索框直接敲 `what was my last paystub` → 卡片立刻弹出并加载（`Reading your payslip...`）→ 金额先默认做隐私马赛克打码，鼠标移上去或点击即可解除隐藏，直接看到净发薪资 **$3,403.58**（以及税前 $4,845.32、薪资周期等明细）。

![Payslip demo](/images/scott-roberts-autocomplete-for-actions/img-07.jpg)

演示 2 画面（06:14）：无需多轮对话，输入查工资意图直接渲染带隐私遮罩的 Payslip 卡片

### 演示 3：预约会议（日期、时间、参会人逐字自动填入）

用户在输入框依次敲入： `schedule a meeting`（弹出日程卡片，显示已有日程）→ `on friday at 2pm`（日历自动跳到周五 11 月 13 日，并在 2:00 PM–2:30 PM 画出蓝色日程块）→ `with logan mcneil`（自动识别并拉入老板 Logan McNeil，会议标题自动生成为 <strong>Betty + Logan 1:1）</strong>。确认无误后直接点 **Send invite** 即可发送邀请。

![Book a meeting demo](/images/scott-roberts-autocomplete-for-actions/img-08.jpg)

演示 3 画面（06:37）：打字同时实时定位周五下午 2 点并匹配参会人 Logan McNeil，自动生成 1:1 标题

### 演示 4：查找同事（Find a Person）

无论是带语义的查询（如“谁负责公司的某个业务线”），还是直接问 `who is Ashanti Singh?`，系统都会在输入完成后直接弹出 **Ashanti Singh** 的个人名片卡片（职位 Office Manager, New York、邮箱、电话、所在地与当地时间），按回车打开档案或直接点邮箱发信，按 Esc 关闭，干脆利落。

## 引擎盖下面怎么跑？两步决策 + 团队互不打架的架构

<div class="tags"><span>第 7 章 · UI 工程架构</span> <span>07:04 – 08:23</span></div>

之所以能做到类似搜索引擎 Type-ahead（边打字边联想）的实时渲染体验，靠的是 Jev 的两个核心经济学特性：

- **每敲完一个词（或短暂停顿）就触发一次判断**：`I · need · to · take · time · off · next · week`
- 单次判断耗时 **55–105 ms**，成本约 **$20 / 百万次判断**。

### 核心流程：两步提问，直达正确界面

<div class="cards"><div class="card"><span class="pill" data-tone="amber">Step 1 · 门卫路由（Front Door）</span><h4>Jev 用一次共享 CHOICE 选卡片</h4><p>所有卡片共享同一个路由问题。比如面对 <em>"I need to take time off next week on Wednesday for jury duty"</em>，Jev 返回概率分布： <code>Request time off: 94%</code>、<code>Time-off balance: 3%</code>、<code>Book a meeting: 1%</code>、<code>Just chat: 2%</code>。 接着代码判断：<strong>最高分是否超过该卡片负责人设定的置信度门槛（Card owner's bar）？</strong></p></div><div class="card"><span class="pill" data-tone="green">Step 2 · 卡片填参（Domain Questions）</span><h4>一次请求并发回答所有领域问题</h4><p>一旦过线弹出卡片，该卡片所属业务团队定义的专属问题会<strong>在单次请求中同时被 Jev 回答</strong>（例如“什么类型的假？”→ <code>Jury Duty</code>；“哪一天？”→ <code>Wed 18 Nov</code>），随后直接呈现给用户核对并点击 Submit。</p></div></div>

<div class="callout"><p><strong>优雅的安全兜底机制</strong></p><p>如果置信度不够高、系统“拿不准”怎么办？<strong>什么卡片都不会弹出来，用户照常继续和 Chat 对话。</strong>“回退到聊天永远是安全的（Falling back to chat is always safe）。”</p></div>

![Two questions, then the right screen](/images/scott-roberts-autocomplete-for-actions/img-09.jpg)

视频原画面（07:35）：两步架构图——先由共享 CHOICE 选卡片过阈值，再并发回答卡片专属问题，不确信则回退聊天

### 大规模协作的关键：Built so teams don't break each other

这套架构由 Workday 斯德哥尔摩团队的 **Neha Hirve** 和 **Viktor Malmedal** 打造，专门解决了大公司多团队并行开发 AI 功能时最头疼的“互相抢意图、改坏别人”的问题：

<div class="cards"><div class="card"><h4>1. 职责清晰解耦</h4><p>入口“大门”只维护一个共享选择问题；每张卡片内部要问什么问题、填哪些字段，完全由各自业务团队自治。</p></div><div class="card"><h4>2. Eval for Merge（合并门禁）</h4><p>任何团队想新增一张动作卡片，在代码合并前必须先跑通<strong>共享测试消息集</strong>的评测，确保不会和已有卡片发生路由冲突。</p></div><div class="card"><h4>3. 实测成绩：96%</h4><p>在初期实验中，涵盖 <strong>7 种动作卡片 + "Just chat"</strong> 选项，<strong>96%</strong> 的测试消息被精准路由到了正确位置。</p></div></div>

## 下半场：招聘官的难题——彻底跳过 Embedding 与向量库

<div class="tags"><span>第 8 章 · 数据库层革新（Deep Work）</span> <span>08:23 – 09:31</span></div>

讲完高频轻量的 UI 场景，Scott 话锋一转，回到开篇提到的第二类工作：<strong>Deep Work（深度批处理）</strong>——一名招聘官手里有成百上千份简历，需要快速筛出一份候选人短名单（Shortlist）来匹配岗位需求（Req）。

按过去几年的标准 RAG / 检索做法，我们要搭一整套复杂流水线：先做 <strong>Embedding（向量化）</strong> → 存入 <strong>Vector Database（向量数据库）</strong> → 做 <strong>Similarity Search（相似度检索）</strong> → 再用 <strong>Reranker（重排模型）</strong> 精排。

Scott 在对比 **Qwen**、**Cohere** 和 **Jev** 三种方案时，抛出了一个极其犀利的洞察：

<div class="callout"><p><strong>神来之笔的洞察：Reranker 本身不就是在问一个“是/否”问题吗？</strong></p><p>看 Qwen Reranker 的输入格式：<em>“Instruction: 判断这份简历是否与该职位需求相关。Query: &#x3C;JD>，Document: &#x3C;简历>”</em>，输出就是 <code>P(match)</code>。既然重排器本质上已经在问“是/否”问题了，而 Jev 又足够快、足够便宜——<strong>那我们为什么不直接用 Jev 对数据库里的每一行提问？不要 Embedding，不要向量库，也不要召回层！</strong></p></div>

| 阶段 | Qwen 方案 | Cohere 方案 | Jev 方案 |
| - | - | - | - |
| <strong>1. 向量化（Embedding）</strong> | Embedding → Vector DB | Embedding → Vector DB | **不需要 Embedding，不需要向量库** |
| <strong>2. 召回（Retrieval）</strong> | Similarity search（相似度检索） | Similarity search（相似度检索） | **不需要召回层**（直接全量过行） |
| **3. 精排 / 判断** | 指令式是/否判断 → `P(match)` | 相关性打分 → Relevance score | **任意类型化判断 → 你问什么就答什么** |

![Retrieval three ways: Qwen, Cohere and Jev](/images/scott-roberts-autocomplete-for-actions/img-10.jpg)

视频原画面（09:22）：Qwen、Cohere 与 Jev 三种检索架构对比——Jev 直接砍掉了前置 Embedding、向量库和召回三层

## 把自然语言直接写进 SQL：DuckDB + Jev 现场实跑

<div class="tags"><span>第 9 章 · DuckDB SQL 现场实测</span> <span>09:31 – 11:31</span></div>

Scott 直接把所有简历文本放进 **DuckDB** 数据库，并注册了一组 Jev 自定义 SQL 函数（从终端可以看到注册了 `jev_noul`、`jev_noul_c`、`jev_score`、`jev_score_conf`、`jev_choice`、`jev_choice_d`、`jev_choice_p`、`jev_ask` 等全套函数）。

这意味着**不需要训练分类器，不需要建任何索引**，任何人只要会写最基础的 SQL，就能用大白话直接筛选整张表：

```
SELECT substr(name, 1, 22) AS candidate,
       round(jev_noul(resume_body,
           'Has this person worked on fraud, or trust and safety problems?'
       ), 2) AS score
FROM pool
ORDER BY score DESC
LIMIT 20;
```

### 实测 1：筛选反欺诈 / 信任与安全（Fraud / Trust & Safety）背景

Scott 在终端特意加了 `--no-cache` 参数（关闭缓存，<strong>每一条记录都实时发往 Jev API）</strong>，对库里 **117 份合成的机器学习工程师简历** 执行上述 SQL：

- 由于这批合成简历偏 ML 方向，其中有反欺诈/风控经验的候选人被精准挑出，前 20 名得分从 **0.98 到 0.89**（如 Eitan Shalev 0.98、Oliver Brandt 0.98、Elena Vasquez 0.98 等）。
- 终端底部的实时性能统计：**墙上时间（Wall time）仅 2.71 秒**，共发出 117 个请求（0 缓存命中），处理 69,582 + 4,015 tokens，总花费仅 **$0.002922**（不到 0.3 美分！）。

![SQL Demo 1: Fraud and Trust & Safety](/images/scott-roberts-autocomplete-for-actions/img-11.jpg)

SQL 演示 1（10:20）：DuckDB 无缓存实时全扫 117 份简历，2.71s 完成，花费 $0.002922，高相关候选人 0.89–0.98

### 实测 2：对抗性测试——把问题改成“这个人能当水管工吗？”

为了证明这不是简单的关键词匹配，Scott 设计了一个非常巧妙的<strong>对抗测试（Adversarial test）</strong>：这 117 份 ML 工程师简历里，到处都是 `pipeline`（数据管道 data pipeline、AI pipeline）这个词。如果用传统词法搜索（Lexical search）去搜“pipe / plumbing（管道/水暖）”，很容易误伤一大堆数据工程师。

Scott 当场把 SQL 里的自然语言问题改成了 `'Is this person qualified to perform plumbing?'`（这个人有资格做水管工吗？），把 `LIMIT` 改成 `5`，直接敲 `.read` 重新运行：

- 结果：117 份简历里哪怕排名前 5 的“最高分”，也只有 **0.15、0.12、0.12、0.12、0.11**——全部被干净利落地拒掉，完全没有被 `pipeline` 误导！
- 实时性能统计：**2.32 秒**完成 117 份简历全扫（0 缓存命中，68,997 + 3,967 tokens），总花费 **$0.002898**。

![SQL Demo 2: Plumbing adversarial query](/images/scott-roberts-autocomplete-for-actions/img-12.jpg)

SQL 演示 2（11:05）：对抗测试“能否做水管工”，尽管简历满是 data/AI pipeline，最高分仅 0.15，耗时 2.32s、花费 $0.002898

## 结尾收束：当判断变得极快又极便宜，软件架构会被重写

<div class="tags"><span>第 10 章 · 总结与工程启发</span> <span>11:31 – 12:26</span></div>

Scott 最后用两句话总结了整场演讲的两条主线，精准呼应开篇提出的 Workday 两类工作：

<div class="cards"><div class="card"><span class="pill" data-tone="amber">QUICK WORK · UI 端</span><h4>Decide intent quickly and solve the problem.</h4><p>在用户敲下键盘的几十毫秒内识别意图、动态填好动作卡片，让简单高频的工作不再被迫进入缓慢的 Agent 对话框。</p></div><div class="card"><span class="pill" data-tone="green">DEEP WORK · 数据库端</span><h4>Cut large amounts of data down easily, with plain-language questions anyone can write.</h4><p>把自然语言判断直接作为函数注入 SQL，任何人都能用大白话在几秒内、花几厘钱把海量非结构化数据筛出结果，免去复杂的向量索引管线。</p></div></div>

<div class="callout"><p><strong>Scott 留给所有 AI 工程师的一句话启发</strong></p><p>过去我们在系统设计的每一个角落，但凡想到“这里加 AI 太贵了”或者“这里调大模型太慢了”，就会直接放弃。<strong>像 Jev 这样的 System One 决策模型真正改变游戏规则的地方在于：它让你可以把智能判断注入到以前根本不敢想的流水线位置——从前端的每一次按键，到数据库的每一行扫描。</strong></p></div>

<footer class="note-foot">整理自 YouTube 演讲《Autocomplete for Actions: System One from the UI to the DB — Scott Roberts, Workday》（AI Engineer Code Summit 2026）· 所有关键画面均截取自原视频对应时间点</footer>
