---
title: "Jason Liu：执行免费之后，野心看什么？"
summary: "AI Engineer Code Summit 2026 演讲（19:26）图文解读：OpenAI 开发者体验团队的 Jason Liu 认为，执行几乎免费之后，野心受限于你拥有什么、能描述什么、好奇到去追什么。附事实核实表。"
publishedAt: "2026-12-07T12:00:00-08:00"
category: "视频精炼"
tags: ["coding-agents","taste","video-notes"]
---
Jason Liu 把“野心”拆成三条原则，分别回应对 AI 的三种担心：拥有你交付的东西（回应 slop），能描述“好”长什么样（回应“AI 让人不再思考”，人要当好判别器），好奇到愿意去追放下的领域（回应“会被取代”）。本文按原视频顺序配图整理论证，标出哪些说法已核实、有出入或未能核实。

https://www.youtube.com/watch?v=bFcob2p6u3A

<div class="tags"><span>视频解读</span><span>AI Engineer Code Summit 2026</span><span>讲者 Jason Liu（OpenAI Developer Experience）</span><span>19:26</span><span>YouTube 发布于 2026-11-26</span></div>

Jason Liu《Execution Is Free. How Ambitious Are You?》图文解读

<div class="callout"><p><strong>讲了什么：</strong>OpenAI 开发者体验团队的 Jason Liu 说，在“执行几乎免费”的时代，野心不等于跑更多 agent、烧更多 token。野心受三样东西限制：<b>你是否把作品当成自己的</b>，<b>你能否说清“好”是什么样</b>，<b>你是否好奇到愿意去追别的领域</b>。这三条分别回应了人们对 AI 的三种担心：会不会更多 slop（粗制滥造的产出），会不会让人不再思考，会不会取代我们。</p><p><strong>结论：</strong>slop 的解药是主人翁意识；模型越强，人越要当好“判别器”，这要靠去看、去玩、去学设计词汇；被取代的担心可以换个看法：工程师的判断力在每个领域都用得上，AI 降低了跨界的门槛。整场以类比和个人经历为主，几乎没有数据。</p></div>

图注区分三种来源：**原始视频帧**（截自原片）、**据原视频画面重绘**（内容同幻灯片，只改版式）、**解读重绘**（本页自己画的）。<span class="pill" data-tone="blue">蓝底块</span> 是本页的解读，其余是讲者的话或幻灯片内容。核实状态：<span class="pill" data-tone="green">已核实</span> <span class="pill" data-tone="amber">有出入</span> <span class="pill" data-tone="gray">未能核实</span>，汇总见文末。

## 1. 开场：从“开发者体验”到“一切的体验”

Jason 自我介绍说他 3 月加入 OpenAI，当时 Codex app 刚出来几周，还没有 Astra [00:21](https://www.youtube.com/watch?v=bFcob2p6u3A\&t=21s)。这些产品上线后，他觉得自己不再只属于 developer experience 团队，而是 everything experience 团队，因为 AI 让每个人都能做东西 [00:27](https://www.youtube.com/watch?v=bFcob2p6u3A\&t=27s)。

他用一张幻灯片列了 OpenAI 这一年的工作 [00:44](https://www.youtube.com/watch?v=bFcob2p6u3A\&t=44s)，并说“几年前还在做小学数学，现在在啃 Navier–Stokes 了” [01:05](https://www.youtube.com/watch?v=bFcob2p6u3A\&t=65s)。下表按幻灯片重排，并附上本页的核实结果：

| 幻灯片标注 | 领域 | 核实 |
| - | - | - |
| Feb · Codex app | 编程 | <span class="pill" data-tone="green">已核实</span> 2026-02-02 发布 |
| Apr · GPT-Rosalind | 生物 | <span class="pill" data-tone="green">已核实</span> 2026-04-16 |
| Jun · Sites | Web 应用 | <span class="pill" data-tone="green">已核实</span> 6 月上线于 Codex，7 月 9 日随 ChatGPT 公开 beta |
| Jun · Daybreak | 网络安全 | <span class="pill" data-tone="amber">有出入</span> 5 月 12 日发布，8 月扩展 |
| Jul · GPT-Live | 语音 | <span class="pill" data-tone="green">已核实</span> 7 月 8 日（二手来源） |
| Sep · GPT-6 Astra | Computer use | <span class="pill" data-tone="green">已核实</span> 9 月 3 日 |
| Sep · Navier–Stokes | 数学 | <span class="pill" data-tone="green">已核实</span> OpenAI 9 月 8 日自称给出解，未见独立评审结论 |
| Oct · Quantum field theory | 物理 | <span class="pill" data-tone="green">已核实</span> 10 月公布的三项结果之一 |
| Nov · 3D and Simulation | 工程 | <span class="pill" data-tone="gray">未能核实</span> |

据原视频画面重绘（00:44 幻灯片“What we worked on this year”），“核实”列为本页添加。

接着他说明这场演讲的角度：这是一场编程大会，很多演讲会讲长时间运行的任务、dark factories（无人值守的软件工厂）和多 agent [01:29](https://www.youtube.com/watch?v=bFcob2p6u3A\&t=89s)，但“我有上千个 agent 在后台跑、token 无限”对多数人没有代入感 [01:40](https://www.youtube.com/watch?v=bFcob2p6u3A\&t=100s)。所以“用更多 token 不是我说的野心”。在执行已经免费的世界里，他把野心归结为三条原则 [01:58](https://www.youtube.com/watch?v=bFcob2p6u3A\&t=118s)：

![当执行免费，野心受限于三样东西（原视频 02:20）](/images/jason-liu-execution-is-free/img-01.webp)

**当执行免费，野心受限于三样东西** what you own（你拥有的）、what you can describe（你能描述的）、what you're curious enough to pursue（你好奇到愿意去追的）。\
原始视频帧 · [02:20 ↗](https://www.youtube.com/watch?v=bFcob2p6u3A\&t=140s)

这三条对应三种担心 [02:26](https://www.youtube.com/watch?v=bFcob2p6u3A\&t=146s)：会产出更多 slop 吗？AI 会毁掉我的批判性思维吗？AI 会取代我们吗？

## 2. 原则一：拥有你交付的东西

### 会有更多 slop 吗？“大概会。”

他先承认答案多半是“会” [02:53](https://www.youtube.com/watch?v=bFcob2p6u3A\&t=173s)，然后用相机的历史来看这个问题。他自述过去当过机器学习工程师、物理学者和艺术家 [03:25](https://www.youtube.com/watch?v=bFcob2p6u3A\&t=205s) <span class="pill" data-tone="gray">未能核实</span>。

![摄影算艺术吗？（原视频 03:55）](/images/jason-liu-execution-is-free/img-02.webp)

**摄影算艺术吗**？ 幻灯片配图是达盖尔 1838 年前后拍的巴黎圣殿大道，左侧写着：那些靠复制图像为生的画家当时相当焦虑。\
原始视频帧 · [03:55 ↗](https://www.youtube.com/watch?v=bFcob2p6u3A\&t=235s)

他的论证 [03:38](https://www.youtube.com/watch?v=bFcob2p6u3A\&t=218s)：相机刚出现时，忙着“复制图像”的画家很紧张，但当时没人想到摄影会改变整个艺术界，也想不到电影意味着什么；卓别林的片子一出来，很容易被当成傻乐子。后来人们才意识到摄影本身就是艺术，还带来了电影等新媒介。

他引用本雅明的《机械复制时代的艺术作品》[04:09](https://www.youtube.com/watch?v=bFcob2p6u3A\&t=249s)：

> “摄影把手从最重要的艺术功能中解放出来，交给了眼睛和声音。”（讲者转述）

他接着说，现在的 AI 也一样：用语音模式说“做这个、做那个”，就像导演说“把机位挪过去，我要一个广角” [04:22](https://www.youtube.com/watch?v=bFcob2p6u3A\&t=262s)。

<div class="callout"><p><strong>解读</strong>：本雅明原文（Zohn 英译）只说手的功能“交给了凝视镜头的眼睛”，随后才说复制的速度“能跟上说话”，并预示了有声电影。“交给声音”是讲者顺着原文的延伸，正好引到语音模式这个类比上。讲者还说这本书“在相机刚流行时”出版，其实这篇文章写于 1935–36 年，离摄影术公开（1839）已近百年。<span class="pill" data-tone="amber">有出入</span></p></div>

![现在人人都有相机（原视频 04:55）](/images/jason-liu-execution-is-free/img-03.webp)

**现在人人都有相机** 我能拍 1000 张照片，大概永远不会再看，那算 slop 吗？也许。我只需要抓住一个瞬间，每个人都值得拥有这样的瞬间。\
原始视频帧 · [04:55 ↗](https://www.youtube.com/watch?v=bFcob2p6u3A\&t=295s)

他讲了自己的经历 [05:03](https://www.youtube.com/watch?v=bFcob2p6u3A\&t=303s) <span class="pill" data-tone="gray">未能核实</span>：三十年前家里买不起相机，几乎没有童年照片。“如果当时有相机，哪怕多一些 slop，我也愿意。”

### 你是画家，还是艺术家？

[05:18](https://www.youtube.com/watch?v=bFcob2p6u3A\&t=318s) 如果把自己当成“画家”，照相写实的技能确实可能贬值；如果把自己当成“艺术家”，画笔、相机、代码、黏土都只是表达的媒介。他举了三个例子 [05:44](https://www.youtube.com/watch?v=bFcob2p6u3A\&t=344s)：

- 做了张桌子，我不会说“这是 DeWalt（电动工具品牌）做的”。
- 导演片场有上千人，电影仍然是导演的作品。
- 开源项目可能有成千上万的贡献者，现在甚至有 agent 参与，但对质量负责的是核心维护者。

所以他认为真正的危险不是 slop，而是**自我抹除（self-erasure）**[06:02](https://www.youtube.com/watch?v=bFcob2p6u3A\&t=362s)：你是作品的被动旁观者，还是创作的主动参与者？幻灯片上写着：“某个地方会有一个工程师一天合并一千个 PR。区别在于在不在乎。”[06:19](https://www.youtube.com/watch?v=bFcob2p6u3A\&t=379s)

**作为工程师，你要做的事**

1. 亲自用
2. 注意哪里坏了
3. 判断需要再来一遍
4. 好作品没有一次成型
5. 迭代

据原视频画面重绘（06:40 幻灯片“What do you do as an engineer”），原图是五张卡片，这里改成流程顺序。

他用 OpenAI 内部作例子 [06:46](https://www.youtube.com/watch?v=bFcob2p6u3A\&t=406s) <span class="pill" data-tone="gray">未能核实（内部信息）</span>。幻灯片 “Internally…” 列了三点：Codex 团队在网上和用户聊，问什么坏了、什么感觉别扭、该修什么；对产品质量有极强的主人翁意识；出货越多越容易走样，这种主人翁意识帮他们把东西收回来。他的小结 [07:07](https://www.youtube.com/watch?v=bFcob2p6u3A\&t=427s)：“治 slop 的药，就是真心相信这是你的作品。”

## 3. 原则二：能描述“好”长什么样

### AI 会毁掉思考能力吗？

[07:26](https://www.youtube.com/watch?v=bFcob2p6u3A\&t=446s) 如果作品归我负责，我怎么知道它够不够好？递给你一台相机，就省掉了创作的全部努力吗？他说不会，现在需要的是**描述它的语言**。他回忆艺术学校 [07:46](https://www.youtube.com/watch?v=bFcob2p6u3A\&t=466s) <span class="pill" data-tone="gray">未能核实</span>：就算只用 iPhone 拍、不会冲胶片，也得懂设计的基本要素。

![“不，我仍然需要知道好是什么样子”（原视频 07:50）](/images/jason-liu-execution-is-free/img-04.webp)

**“不，我仍然需要知道好是什么样子**” 周围是视觉设计的七个基本要素：线、形、色、体、质感、明度、空间。\
原始视频帧 · [07:50 ↗](https://www.youtube.com/watch?v=bFcob2p6u3A\&t=470s)

他说：不懂负空间，就去画一堆素描来体会；做软件也一样，可以做好几个 app，再想清楚为什么喜欢这个、不喜欢那个。在艺术学校时他发现“**我的品味超过了我的技能**”[08:20](https://www.youtube.com/watch?v=bFcob2p6u3A\&t=500s)，而且不能对着镜子说一百遍“make it pop”（让它更出彩）就指望变好。

### 品味到底是什么

他说自己很讨厌“taste is the moat（品味是护城河）”这句话，因为它没说清品味是什么 [08:34](https://www.youtube.com/watch?v=bFcob2p6u3A\&t=514s)。他的定义：

> **品味，是描述你喜欢什么、并预测别人会喜欢什么的能力**。[08:38](https://www.youtube.com/watch?v=bFcob2p6u3A\&t=518s)

“建立关于世界和他人的这个模型，就是新的思考。”他又引了一句“我语言的界限就是我世界的界限”[08:53](https://www.youtube.com/watch?v=bFcob2p6u3A\&t=533s)（没注明出处，通常认为出自维特根斯坦《逻辑哲学论》）。

![一条推文怎样教人一个新词（原视频 09:05）](/images/jason-liu-execution-is-free/img-05.webp)

**一条推文怎样教人一个新词** Steve Ruiz 的推文：好提示词是“找出我 app 里所有隐式状态机”。讲者说他得去 Google 这是什么意思，然后评论区里大家的 app 都快了 20%。\
原始视频帧 · [09:05 ↗](https://www.youtube.com/watch?v=bFcob2p6u3A\&t=545s)

这条推文的原帖本页没找到，二手来源把它记在 2025 年 10 月，与幻灯片上的日期（2026-10-31）不一致；“快了 20%”是讲者对评论区的概括 <span class="pill" data-tone="gray">未能核实</span>。

### 我们就是那个判别器

[09:21](https://www.youtube.com/watch?v=bFcob2p6u3A\&t=561s) 他借了机器学习里的“生成器–判别器差距”：一个模型生成，一个模型打分；打分的太强，生成的学不会；生成的太强，打分的也帮不上忙。“现在**我们**就是那个判别器。”

![生成器–判别器差距（原视频 09:55）](/images/jason-liu-execution-is-free/img-06.webp)

**生成器–判别器差距** 虚线是“你的品味”，蓝线是“作品”，白线是“模型能力”。作品质量被品味封顶，模型能力追上品味之后作品就停住了，直到你的品味再往上提。底部红字：失败模式是模型能生成的远多于我们能判断的。\
原始视频帧 · [09:55 ↗](https://www.youtube.com/watch?v=bFcob2p6u3A\&t=595s)

<div class="callout"><p><strong>解读</strong>：这张图是讲者的比喻，不是论文图表。学界相近的正式说法是 generation–verification gap（Song 等，ICLR 2025，讨论模型自我改进受“验证比生成容易多少”限制）；“判别器太强生成器学不到”对应 GAN 训练里判别器过强导致梯度消失的老问题（Arjovsky &#x26; Bottou 2017）。讲者把人放在“判别器”的位置，意思是：<b>人能分辨的上限，就是人机协作产出的上限</b>。<span class="pill" data-tone="amber">术语有出入</span></p></div>

[10:04](https://www.youtube.com/watch?v=bFcob2p6u3A\&t=604s) 所以我们得重新学习、重新思考。他这一年为了做出好看的应用，学了这些词：

<div class="cards"><div class="card"><b>排版 Typography</b><br><span>Kerning 字距微调 · Tracking 字间距 · Leading 行距 · X-height · Type scale 字号阶梯 · Line length 行长 · Tabular numbers 等宽数字</span></div><div class="card"><b>层级与布局</b><br><span>Information hierarchy · Visual weight · Optical center 视觉中心 · Negative space 负空间 · Proximity 接近 · Alignment · Grid</span></div><div class="card"><b>动效 Motion</b><br><span>Easing · Duration · Stagger 错峰 · Spring · Shared element transition · Interruptible animation · Origin-aware animation</span></div><div class="card"><b>交互 Interaction</b><br><span>Affordance 可供性 · Touch target · Focus state · Empty state · Progressive disclosure 渐进披露 · Optimistic update 乐观更新 · Layout shift</span></div></div>

据原视频画面重绘（10:10 幻灯片“Words I started learning, so I can describe this better to AI”）。原图每列可见 7 项，底部渐隐，可能还有未显示的词；这里转写可见部分，中文是本页加注。

他说起因是“这些网站真丑，为什么全是斜体？”[10:15](https://www.youtube.com/watch?v=bFcob2p6u3A\&t=615s)，然后依次去学排版、信息呈现、动效和交互模式。能描述才能做出差异 [10:45](https://www.youtube.com/watch?v=bFcob2p6u3A\&t=645s)：

![回想那些紫色的 app（原视频 10:55）](/images/jason-liu-execution-is-free/img-07.webp)

**回想那些紫色的 app** 三张典型的“AI 默认风”界面：日程、菜谱、行程，全是紫色。\
原始视频帧 · [10:55 ↗](https://www.youtube.com/watch?v=bFcob2p6u3A\&t=655s)

他的解释 [10:49](https://www.youtube.com/watch?v=bFcob2p6u3A\&t=649s)：这些 app 之所以存在，是因为做的人没有那个眼光，说不出哪里不对，就觉得这样也行。“语言的局限，就是我们面对的问题。”

### 想要好品味，就得多“吃”

[11:05](https://www.youtube.com/watch?v=bFcob2p6u3A\&t=665s) 那么新的语言从哪来？他的答案是：If you want good taste, you have to eat。

| 去做 | 他的具体例子 |
| - | - |
| 玩游戏 | 在 vibe coding 游戏？与其让模型“做得更好”，不如去玩游戏，体会什么好玩、什么动画舒服、要讲什么故事 [11:16](https://www.youtube.com/watch?v=bFcob2p6u3A\&t=676s) |
| 试别人的工具 | 花一个下午用别人的应用，弄清自己喜欢什么 [11:28](https://www.youtube.com/watch?v=bFcob2p6u3A\&t=688s) |
| 看美的东西 | 学工业设计：用 AI 做 3D 打印，设计出来全像“胶在一起的长方体”，反复说“更漂亮点”只会让人抓狂；后来去看跑车和工业设计、去商店研究曲线，设计才好看起来 [11:34](https://www.youtube.com/watch?v=bFcob2p6u3A\&t=694s) |
| 学动效设计 | 让自己的应用感觉更美 |
| 多看电影 | 帮市场团队时发现，自己让市场部多用 Codex app，自己却不看广告；看了更多电影，才发现有好故事可讲 [11:59](https://www.youtube.com/watch?v=bFcob2p6u3A\&t=719s) |

据原视频画面重绘（11:10 幻灯片“If you want taste, you have to eat”），右列例子取自讲者口述。幻灯片底部：然后问自己，“我能描述我喜欢什么吗？”

“我不是思考得更少，而是更多。”[12:22](https://www.youtube.com/watch?v=bFcob2p6u3A\&t=742s) 对带团队的人，他的建议是 [12:28](https://www.youtube.com/watch?v=bFcob2p6u3A\&t=748s)：如果你真相信 AI 让你更高效，就欠自己和团队一段时间，去探索、去试新应用、去体验世界，这样大家才能带着观点回来。

## 4. 原则三：好奇到愿意去追

[13:00](https://www.youtube.com/watch?v=bFcob2p6u3A\&t=780s) 他请大家想一个问题：**为了做软件，你放弃了或搁置了哪些东西**？你作为软件工程师练出的判断和经验，还能用在哪里？“人们担心被取代，但其实很多地方都需要人。”

![对创意工作者来说，跨领域一直是常态（原视频 13:50）](/images/jason-liu-execution-is-free/img-08.webp)

**对创意工作者来说，跨领域一直是常态** Eames 夫妇做家具、房子、电影和玩具；达芬奇是画家、发明家、科学家；米开朗基罗是雕塑家、画家、建筑师和诗人。\
原始视频帧 · [13:50 ↗](https://www.youtube.com/watch?v=bFcob2p6u3A\&t=830s)

但技术让跨界变难了 [13:57](https://www.youtube.com/watch?v=bFcob2p6u3A\&t=837s)：“我总不能拿四个博士学位，真拿了大概也五十岁了。”而跨界一旦发生，往往会改变一个领域：

![跨领域能改变领域，但很少见（原视频 14:20）](/images/jason-liu-execution-is-free/img-09.webp)

**跨领域能改变领域，但很少见** Max Delbrück：帮助开创分子生物学的物理学家；Eric Lander：领导人类基因组计划的数学家；John Hopfield：用描述磁体的数学来描述神经网络。\
原始视频帧 · [14:20 ↗](https://www.youtube.com/watch?v=bFcob2p6u3A\&t=860s)

他接着说 OpenAI 内部也在用 AI 设计芯片、写软件 [14:33](https://www.youtube.com/watch?v=bFcob2p6u3A\&t=873s)：

![Jalapeño，“我们的第一颗芯片”（原视频 14:40）](/images/jason-liu-execution-is-free/img-10.webp)

**Jalapeño，“我们的第一颗芯片**” 幻灯片文字：我们的工程师用 AI 设计了一颗让 AI 更快的芯片。照片里的两人幻灯片未标注姓名。\
原始视频帧 · [14:40 ↗](https://www.youtube.com/watch?v=bFcob2p6u3A\&t=880s)

然后举了两个“OpenAI 之外”的例子 [14:41](https://www.youtube.com/watch?v=bFcob2p6u3A\&t=881s)：

![“更有野心”可能意味着什么（原视频 14:50）](/images/jason-liu-execution-is-free/img-11.webp)

**“更有野心”可能意味着什么** 左：Paul Conyngham 和他的狗 Rosie，一位机器学习顾问学了分子生物学来救狗。右：Hiroki Tomiyasu 用 ChatGPT 和 Codex 经营北海道的西兰花农场。\
原始视频帧 · [14:50 ↗](https://www.youtube.com/watch?v=bFcob2p6u3A\&t=890s)

讲者口述把第二位说成“北海道的一位公务员，用 chat 和计算机视觉模型造机器人自动化农场” [14:52](https://www.youtube.com/watch?v=bFcob2p6u3A\&t=892s)。OpenAI 自己的专栏写的是：他做过公务员，后来转行务农，用 ChatGPT 识别病害、用 Codex 做传感器监测和自动化工具，文中没有提到“机器人” <span class="pill" data-tone="amber">部分有出入</span>。

[15:26](https://www.youtube.com/watch?v=bFcob2p6u3A\&t=926s) 回到“会不会被取代”：他说你现在拥有的是每个领域都需要的技能，可以回头想想大学时为了软件工程没去追的东西，问问 AI 能怎么让它变容易。

> “你又成了孩子，但带着在软件里练出来的判断。”（幻灯片 [16:00](https://www.youtube.com/watch?v=bFcob2p6u3A\&t=960s)）跨界之所以有效，是因为新手天真到敢问别人认为不可能的问题，又有勇气用 AI 去把它做出来。

他自己的例子 [16:20](https://www.youtube.com/watch?v=bFcob2p6u3A\&t=980s) <span class="pill" data-tone="gray">未能核实（个人经历）</span>：学打鼓，写定制的打鼓软件；让 AI 教他用 Ableton；把鼓通过 MIDI 接进电脑；用 computer use 学以前没时间学的软件；用 AI 做物理工程，3D 打印零件、做芯片。“AI 不只把时间还给我，其他一切也都加速了。有野心是去探索这些，而不是花更多 token 再做一个 app。”[16:51](https://www.youtube.com/watch?v=bFcob2p6u3A\&t=1011s)

## 5. 收尾：去启发下一代

[17:13](https://www.youtube.com/watch?v=bFcob2p6u3A\&t=1033s) 他强调不是要大家都去当生物学家，而是被启发，也去启发别人。以前有人问他怎么学编程，他从不让人去读 Python 教科书，总是说“去做个东西”：天气 app、笔记 app，找一个真实问题去解决 [17:29](https://www.youtube.com/watch?v=bFcob2p6u3A\&t=1049s)。现在能解决的问题规模大多了，所以软件开发者的工作不只是做出好东西并分享，还要给下一代更多希望。

他说 Codex app 和 Sites 都是“acts of love”[18:02](https://www.youtube.com/watch?v=bFcob2p6u3A\&t=1082s) <span class="pill" data-tone="gray">未能核实（内部信息）</span>：团队先为自己做，在网上和用户聊，PM 也写代码，工程师也做设计和原型。“它们好，是因为有人在乎。”最后他说 OpenAI 的使命是惠及所有人，不只是 OpenAI 自己用 agent 集群，而是让每个人都有这项技术，以自己的方式做贡献 [18:29](https://www.youtube.com/watch?v=bFcob2p6u3A\&t=1109s)。

<div class="cards"><div class="card"><b>own</b><br>想清楚哪些东西是你的</div><div class="card"><b>describe</b><br>出去获得启发，发展描述美的语言</div><div class="card"><b>pursue</b><br>足够好奇，花时间去追新兴趣</div></div>

解读重绘：讲者 [18:43](https://www.youtube.com/watch?v=bFcob2p6u3A\&t=1123s) 的总结，按开场三原则排列。

## 6. 我的解读

<div class="callout"><p><strong>解读</strong>：<b>这是一场态度型演讲，不是方法论。</b>三条原则都靠类比（相机、画家、导演、GAN）和个人经历支撑，没有给出“怎样衡量 ownership”“怎样系统地建立品味”的具体做法。最接近可操作的是两点：一是 06:40 那张“用产品 → 找坏处 → 再来一遍 → 迭代”的循环；二是“学设计词汇表”，也就是把模糊的不满翻译成模型能执行的指令（kerning、easing、empty state 等）。</p><p><b>“人是判别器”是全场最有分量的论点。</b>它和近期 AI 编程讨论里的“验证才是瓶颈”是同一个判断：生成已经过剩，上限由人能分辨多细决定。讲者给的补法不是加测试、加评审流程，而是扩充审美和领域词汇。两者互补，前者管“对不对”，后者管“好不好”。</p><p><b>要注意演讲的立场。</b>讲者是 OpenAI 员工，开场的成果清单、Jalapeño、Codex app 和 Sites 的“acts of love”都是公司叙事；结尾还邀请观众去展位。这些产品和成果大多能查到公开发布，但 Navier–Stokes 等科学成果在视频发布时仍是 OpenAI 的单方面声明。</p><p><b>适用条件：</b>“去追放弃的领域”对有时间余量、AI 确实帮自己省下时间的人最适用。如果团队把省下的时间全部转成更多产出，这条建议就落不了地，所以他才专门对管理者说“要给团队留出时间”。</p></div>

## 7. 证据与来源

### 核实结果

| 说法（时间戳） | 状态 | 来源与说明 |
| - | - | - |
| Codex app 2 月发布 [00:47](https://www.youtube.com/watch?v=bFcob2p6u3A\&t=47s) | <span class="pill" data-tone="green">已核实</span> | [Simon Willison, 2026-02-02](https://simonwillison.net/2026/Feb/2/introducing-the-codex-app/) |
| GPT-Rosalind 4 月（生物） | <span class="pill" data-tone="green">已核实</span> | [OpenAI, 2026-04-16](https://openai.com/index/introducing-gpt-rosalind/) |
| Sites 6 月 | <span class="pill" data-tone="green">已核实</span> | [Mervin Praison, 2026-06-03](https://mer.vin/2026/06/codex-sites-build-and-host-internal-web-apps-from-a-single-sites-prompt/) 介绍 Codex 中的 Sites；[flaviocopes.com](https://flaviocopes.com/chatgpt-sites/) 写 2026-07-09 在 ChatGPT 公开 beta |
| Daybreak 6 月（网络安全） | <span class="pill" data-tone="amber">有出入</span> | [TNW, 2026-05-12](https://thenextweb.com/news/openai-daybreak-anthropic-mythos-cyber-defence)：5 月发布 |
| GPT-Live 7 月（语音） | <span class="pill" data-tone="green">已核实</span> | [NYU Shanghai RITS, 2026-07-08](https://rits.shanghai.nyu.edu/ai/openai-launches-gpt-live-full-duplex-voice-for-chatgpt/)（二手来源） |
| GPT-6 Astra 9 月（computer use） | <span class="pill" data-tone="green">已核实</span> | [Fortune, 2026-09-03](https://fortune.com/2026/09/03/openai-debuts-gpt-6-astra-computer-use-greg-brockman-says-start-of-agi/) |
| Navier–Stokes [01:05](https://www.youtube.com/watch?v=bFcob2p6u3A\&t=65s) | <span class="pill" data-tone="green">已核实</span> | [OpenAI, 2026-09-08](https://openai.com/index/navier-stokes-solution/)：OpenAI 自称给出解并附 Lean 形式化，检索未见独立评审结论 |
| 量子场论 10 月（物理） | <span class="pill" data-tone="green">已核实</span> | [Al Jazeera, 2026-10-27](https://www.aljazeera.com/news/2026/10/27/ai-makes-discoveries-in-mathematics-computer-science-physics-openai-says) |
| 3D and Simulation 11 月（工程） | <span class="pill" data-tone="gray">未能核实</span> | 检索摘要指向 OpenAI 11 月 3 日的物理工程计划，但来源页打不开 |
| 达盖尔《圣殿大道》约 1838 年 | <span class="pill" data-tone="green">已核实</span> | [Wikipedia](https://en.wikipedia.org/wiki/Boulevard_du_Temple_\(photograph\)) |
| 本雅明引文与成书时间 [04:09](https://www.youtube.com/watch?v=bFcob2p6u3A\&t=249s) | <span class="pill" data-tone="amber">有出入</span> | [Zohn 英译全文（MIT 课程页）](https://web.mit.edu/21w.784/www/BD%20Supplementals/Materials/Unit%20Three/Benjamin%20work%20of%20art.html)：前半句一致，“交给声音”是讲者的延伸；文章写于 1935–36 年，不是“相机刚流行时” |
| “我语言的界限……” [08:53](https://www.youtube.com/watch?v=bFcob2p6u3A\&t=533s) | <span class="pill" data-tone="gray">未能核实</span> | 通常认为出自维特根斯坦《逻辑哲学论》5.6，本页未逐字核对原文 |
| Steve Ruiz 推文、“快了 20%” [08:58](https://www.youtube.com/watch?v=bFcob2p6u3A\&t=538s) | <span class="pill" data-tone="gray">未能核实</span> | 未找到原帖；二手来源（tessl.io 上的 Stately 技能页）把这句提示词记在 2025 年 10 月，与幻灯片日期不符 |
| “生成器–判别器差距” [09:21](https://www.youtube.com/watch?v=bFcob2p6u3A\&t=561s) | <span class="pill" data-tone="amber">有出入</span> | 不是通行术语。相近的有 [generation–verification gap（arXiv 2412.02674）](https://arxiv.org/abs/2412.02674)；判别器过强的问题见 [Arjovsky & Bottou 2017](https://arxiv.org/abs/1701.04862) |
| Delbrück / Lander / Hopfield [14:12](https://www.youtube.com/watch?v=bFcob2p6u3A\&t=852s) | <span class="pill" data-tone="green">已核实</span> | [Delbrück](https://en.wikipedia.org/wiki/Max_Delbr%C3%BCck)、[Lander](https://en.wikipedia.org/wiki/Eric_Lander)、[Hopfield](https://en.wikipedia.org/wiki/John_Hopfield)（Hopfield 网络的灵感来自自旋玻璃） |
| Jalapeño 是第一颗芯片，用 AI 参与设计 [14:33](https://www.youtube.com/watch?v=bFcob2p6u3A\&t=873s) | <span class="pill" data-tone="green">已核实</span> | [TechCrunch, 2026-06-24](https://techcrunch.com/2026/06/24/openai-unveils-its-first-custom-chip-built-by-broadcom/)：与 Broadcom 合作的推理芯片，OpenAI 称自家模型参与了开发 |
| 机器学习顾问用 AI 帮狗治癌 [14:41](https://www.youtube.com/watch?v=bFcob2p6u3A\&t=881s) | <span class="pill" data-tone="green">已核实</span> | [Fortune, 2026-03-15](https://fortune.com/2026/03/15/australian-tech-entrepreneur-ai-cancer-vaccine-dog-rosie-unsw-mrna/)：悉尼科技创业者 Paul Conyngham 与澳大利亚科学家做出定制 mRNA 疫苗 |
| 北海道农户 [14:52](https://www.youtube.com/watch?v=bFcob2p6u3A\&t=892s) | <span class="pill" data-tone="amber">部分有出入</span> | [ChatGPT Pro 专栏, 2026-06-01](https://chatgptpro.substack.com/p/hiroki-tomiyasu)：前公务员，经营约 100 公顷农场，用 ChatGPT 和 Codex；文中未见“机器人” |
| 讲者 3 月入职、物理与艺术背景、童年照片 | <span class="pill" data-tone="gray">未能核实</span> | [AI Engineer 讲者页](https://www.ai.engineer/speakers/jason-liu)只能确认他在 OpenAI Developer Experience 的身份 |
| Codex app / Sites 团队内部做法 | <span class="pill" data-tone="gray">未能核实</span> | 内部信息 |

### 文字稿来源

文字稿由 whisper large-v3 从原视频音频转写（无重复循环段），并对照了 YouTube 自动字幕和 [AI Engineer 官方演讲页](https://ai.engineer/talks/bFcob2p6u3A-execution-is-free-ambitious-are-you)的摘要。已知问题：结尾的 “HENRY FAULKNER: Thank you.” 是转写错误，自动字幕为 “come by to the booth to chat. Thank you.”；11:08 的 “punished to” 两份转写一致，疑为口误，本页没有引用。全片只有 Jason Liu 一位讲者，没有主持人或嘉宾发言。

### 版权说明

原视频 [Execution Is Free. How Ambitious Are You? — Jason Liu, OpenAI](https://www.youtube.com/watch?v=bFcob2p6u3A) 由 AI Engineer 频道发布，版权归原作者和主办方所有。本页的截帧和文字稿摘录仅用于评论与学习，重绘和解读由本页作者完成。

## 附录：原始文字稿

文字稿来源：whisper:ggml-large-v3

<details><summary>00:00　From developer experience to everything experience</summary><div><p><a href="https://www.youtube.com/watch?v=bFcob2p6u3A&#x26;t=0s">00:00</a> Jason from the developer experience team at OpenAI. And I'm super excited to kick off this track on raising your ambitions. I joined in March, and the Codex app wasn't really a thing for a couple weeks. There was no Astra yet. And when these things launched, I kind of realized that I stopped becoming</p><p><a href="https://www.youtube.com/watch?v=bFcob2p6u3A&#x26;t=30s">00:30</a> someone that worked on the developer experience team, and I worked on the everything experience team, now that AI can be a tool that allows everyone to make things. And so I want this talk to not only to be addressable to the people here in this room as developers, but for everyone online as well. In this year, we've done a lot of different things. We wanted a better coding app. We built the Codex app. We've been contributing to things like biology. Folks have wanted to make personal applications, so we launched sites, cybersecurity, voice, computer use. And in this past couple of months, we've done some really ambitious things like our contributions</p><p><a href="https://www.youtube.com/watch?v=bFcob2p6u3A&#x26;t=60s">01:00</a> to math and physics and a lot of new physical engineering capabilities. It's kind of crazy to think that a couple of years ago, we were doing grade school math, and now we're like tackle Navier-Stokes. So when I got asked to talk a little bit more about what ambition meant, I think the question I keep going back to is like, ambition isn't sort of how you do things, but like how you approach these things, right? What do you wanna make and how ambitious are you in thinking about the things that you make? I know this is a coding conference after all,</p><p><a href="https://www.youtube.com/watch?v=bFcob2p6u3A&#x26;t=90s">01:30</a> and many of the talks here will talk about things like how to run like longer running tasks, or they talk about like dark factories and multi-agents. But I think from someone like me, like it might not be as relatable to just say</p></div></details>

<details><summary>01:42　Three principles of ambition</summary><div><p><a href="https://www.youtube.com/watch?v=bFcob2p6u3A&#x26;t=90s">01:30</a> I have thousands of agents running in the background. I have unlimited tokens. And so, really, I want to give a talk that talks a little bit more about what I think is the role and responsibility for developers in the future, right? And so, like, using more tokens isn't what I mean by being more ambitious. To me, in a world where execution is now free,</p><p><a href="https://www.youtube.com/watch?v=bFcob2p6u3A&#x26;t=120s">02:00</a> I think ambition is summed up by these three principles, right? Do you actually believe that you've created this work and that you have ownership of this work? Can you describe what your tastes are and understand how you can tell the model to make things better and can you describe what good looks like and then lastly are you actually curious enough to use ai to pursue other fields right are you actually able to expand your horizon rather than thinking that you're going to be replaced or something like that and this mostly comes from three different fears that</p></div></details>

<details><summary>02:27　Will AI just create more slop?</summary><div><p><a href="https://www.youtube.com/watch?v=bFcob2p6u3A&#x26;t=150s">02:30</a> people have when it comes to like using ai more are we just going to create more slop in the world you know is ai going to destroy my ability to think critically and is ai going to replace us and so i want to talk about these things one at a time and use that as a way of framing this conversation about ambition and so the first thing is you really want to think about owning the work that you ship so the first question is like are we going to ship more slop right and probably the answer is yes but i try to think about this the same that we thought about the camera when it</p><p><a href="https://www.youtube.com/watch?v=bFcob2p6u3A&#x26;t=180s">03:00</a> first came out right as a rate of raise of like show of hands like how many people here feel like the technical work they do is a creative pursuit you know me too uh these days i don't think of</p></div></details>

<details><summary>03:16　The painter and the camera</summary><div><p><a href="https://www.youtube.com/watch?v=bFcob2p6u3A&#x26;t=180s">03:00</a> myself as a developer i'm mostly i'm thinking about myself as someone who's trying to will things into existence, right? And I have to, again, feel this ownership and describe what I like. In a past life, not many people know this, I used to be a machine learning engineer, I used to be a physicist, and I used to be an artist. And the story of the camera is something</p><p><a href="https://www.youtube.com/watch?v=bFcob2p6u3A&#x26;t=210s">03:30</a> I keep thinking about as we introduce more ways of doing this kind of replication, right? As this way of creating things. When the camera first came out, painters who were busy focusing on their ability to recreate images, yeah, they were a little stressed out. But at that time, people weren't even thinking about whether or not photography could change the art world. We weren't thinking about what a movie meant. You see a Charlie Chaplin film when it comes out. It's really easy to dismiss that as some silly thing. But at some point, you realize that not</p><p><a href="https://www.youtube.com/watch?v=bFcob2p6u3A&#x26;t=240s">04:00</a> only is photography art, but it has changed the art world, right? And now we have film and all these other mediums, and there's amazing things that you can explore. Walter Benjamin says this in a book, The Work of Art in the Age of Mechanical Reproduction, a book that came out right when the camera became popular. He says, photography freed the hand of the most important functions and brought them to the eyes and to the voice, right? This is kind of the same with like AI now. So I just get to use voice mode on chat. I can just say, you know, do this and do that in the same</p><p><a href="https://www.youtube.com/watch?v=bFcob2p6u3A&#x26;t=270s">04:30</a> way that at some point, if you're a photographer or director, you can just say, you know, move that camera over there. I want a wider shot. I want to capture some kind of feeling and maybe have a team around me that helps me capture that vision. And now we live in a world where everyone has a camera And sure, maybe I have a thousand photos in my background, in my camera roll that I never look at. Maybe that is slop. But it only matters whether or not I have captured a couple of really important moments in my life, right?</p><p><a href="https://www.youtube.com/watch?v=bFcob2p6u3A&#x26;t=300s">05:00</a> And having ownership over those moments is the thing that's important. Like, for example, like, 30 years ago, like, I didn't really have childhood photos because we just grew up in a place where we couldn't afford a camera, right? And now technology has allowed everyone the ability to have that kind of access. And I sure would have liked to have a camera back then, even if it meant a little bit more slop, right? And so if you go back to this idea of this painter, I think the question you have to ask yourself is do you identify yourself as the painter in this example or as the artist, right? Maybe it means that painting photorealistically isn't the skill that's really valuable, but if you think about yourself as the artist, right, whether it is the paintbrush or the camera, whether it is code or clay or anything else, these are not just mediums that allow you to express yourself and to make things, right?</p></div></details>

<details><summary>05:31　Self-erasure vs ownership</summary><div><p><a href="https://www.youtube.com/watch?v=bFcob2p6u3A&#x26;t=330s">05:30</a> I don't make a table and I say like, DeWalt made this table. Just because a director has thousands of people on set, it's still the director's movie. And even in open source, we might have thousands of contributors or even agents now running the system, but it's the core maintainers that help hold the responsibility for the</p><p><a href="https://www.youtube.com/watch?v=bFcob2p6u3A&#x26;t=360s">06:00</a> quality of the work. And I don't think the danger these days is whether or not AI is going to create more slop, but instead it's about self-erasure. Are you going to be a passive observer of the work that's being created which results in the slot are going to be someone who is an active participant in the act of creation right i think many people have been sort of moving themselves away from this right and the only difference between like a person who's making a thousand prs versus another is whether or not they actually care about the work and whether they are an active participant you know and so</p><p><a href="https://www.youtube.com/watch?v=bFcob2p6u3A&#x26;t=390s">06:30</a> as an engineer what this means is you just have to like use your products more notice when things break and decide whether things need another pass like a lot of the great examples you see online are not one-shot examples right these are things that you iterate over time because you feel proud to create this kind of work. You know, internally we have a lot of amazing work with like our ownership over like the Codex app, right? Most people here have an incredible sense of ownership over the product and as things slip as we ship more, we want to bring them together. And again,</p><p><a href="https://www.youtube.com/watch?v=bFcob2p6u3A&#x26;t=420s">07:00</a> this is mostly because of the fact that we care. So in terms of worrying about slop, I think that</p></div></details>

<details><summary>07:05　Describing what good looks like</summary><div><p><a href="https://www.youtube.com/watch?v=bFcob2p6u3A&#x26;t=420s">07:00</a> the the medicine for slop is really just the fact that you really need to believe that you own this work. I think the second thing to address is whether or not you feel like you can actually describe what good looks like. And for that, you need to go out and be inspired. So the second question people are asking now, it's like, do you think AI is going to destroy our ability to think</p><p><a href="https://www.youtube.com/watch?v=bFcob2p6u3A&#x26;t=450s">07:30</a> critically, right? If I own the work, how do I know if something's good enough? If I just hand you a camera and this analogy, like, does it mean that it takes away all the effort of creation? I don't think the answer is yes, right? Instead, it's now about having language to describe what's going on. So when I first started art school, you know, maybe I don't know how to develop film. I just use my iPhone but I still need to understand like the elements of design and what does beautiful look like right space value shape texture you know when I would just spend a lot of time thinking you know what I don't think I</p><p><a href="https://www.youtube.com/watch?v=bFcob2p6u3A&#x26;t=480s">08:00</a> understand what negative space means let me go do a lot of sketches and explore a little bit it's the same thing with like development now right I can make multiple apps and I have to think about why I like something and why I don't and most of my time in art school was just thinking man like I can make things and I can look at them I just say I don't like how this looks and what I was noticing was that my taste and my judgment exceeded my skill. I could not do the thing I liked, right? And I can't just look in the mirror and tell myself, like, make it pop a hundred times and know that it's going to be better. I have to go out and develop that language, right? People</p><p><a href="https://www.youtube.com/watch?v=bFcob2p6u3A&#x26;t=510s">08:30</a> say, like, taste is the moat, but I think I generally hate that line because it doesn't tell</p></div></details>

<details><summary>08:35　What taste really means</summary><div><p><a href="https://www.youtube.com/watch?v=bFcob2p6u3A&#x26;t=510s">08:30</a> you what taste really means, right? To me, taste is the ability to describe what you like and predict what others will like, right? And building this model of the world and of other people, that's That's the new thinking, right? The limits of my language means the limits of my world and I think that's very much the case on pursuing ambitious projects. A funny example of the use of language, I don't know if Steve is in the room, but he</p><p><a href="https://www.youtube.com/watch?v=bFcob2p6u3A&#x26;t=540s">09:00</a> made a tweet a couple days ago that says, find all the implicit state machines in my app. I had to go Google what that meant. And all of a sudden, all the comments are just how everyone's apps are 20% faster. These are now really simple ways of developing some language to understand what good looks like and how to make things better.</p></div></details>

<details><summary>09:20　You are the discriminator</summary><div><p><a href="https://www.youtube.com/watch?v=bFcob2p6u3A&#x26;t=540s">09:00</a> If you think of model progress, in machine learning, there's a really helpful concept called the generator discriminator gap. You'll have two models.</p><p><a href="https://www.youtube.com/watch?v=bFcob2p6u3A&#x26;t=570s">09:30</a> One grades the model, and then one actually creates the outputs. And what happens is if the grader is too good, then the model can't learn. And if the generator is too good, the discriminator can't help the model improve. We are now that discriminator. As model capabilities go up, at some point, maybe the model's outputs hits your own taste levels. Then it's really hard to actually improve. And then to make things that are better, you have to go out develop that language and know what good looks like. And the failure mode is here, just not being able to discern</p><p><a href="https://www.youtube.com/watch?v=bFcob2p6u3A&#x26;t=600s">10:00</a> whether or not a model can improve. And again, what this means is we have to go out</p></div></details>

<details><summary>10:05　Learning typography, motion and design</summary><div><p><a href="https://www.youtube.com/watch?v=bFcob2p6u3A&#x26;t=600s">10:00</a> and learn again, we have to think again. And this is an example of a bunch of things I spent my past year learning, like in just building software. Or like, as I build these applications, I realized, oh man, these websites look really ugly. Like, I need to learn about typography. Like, why is everything italic? Like, I don't understand. And I spent a lot of time learning about typography. Then it was about like how the information was presented to avoid looking like slop. And then it was about motion design and how can I make things move in a beautiful way.</p><p><a href="https://www.youtube.com/watch?v=bFcob2p6u3A&#x26;t=630s">10:30</a> And I got to spend so much time learning about animation and then learning about interaction patterns and what makes an app feel beautiful. And this is really fun. And this is, again, spending more time learning in order to make great things. And most importantly, having the ability to describe things is what allows you to differentiate. If you think about these purple apps, the reason these existed was because the people making</p></div></details>

<details><summary>10:54　If you want good taste, you have to eat</summary><div><p><a href="https://www.youtube.com/watch?v=bFcob2p6u3A&#x26;t=630s">10:30</a> these applications didn't have the site. They couldn't actually describe what was wrong, and they thought this was OK.</p><p><a href="https://www.youtube.com/watch?v=bFcob2p6u3A&#x26;t=660s">11:00</a> And this limiting in language is sort of the problem that we face. And then so the question now is, okay, how do we develop this new language? And honestly, the line that I've sort of been like punished to now is just like, if you want good taste, you have to eat. You have to go out and explore things, right? People are like vibe coding video games. Maybe the answer isn't just to like tell the model to do better, but like play some video games and understand what feels good, what animations feel good, what stories matter, what stories do I wanna tell, right? If you're building tools, try other people's tools</p><p><a href="https://www.youtube.com/watch?v=bFcob2p6u3A&#x26;t=690s">11:30</a> and applications and understand what you like. Look at beautiful things. I've been doing a lot of 3D printing with AI, and everything just looks like rectangles glued together. And I just kept saying, make it more beautiful. And that's a really frustrating experience. And then I started looking at sports cars and industrial design. I started going to stores and looking at things and going, let me describe and understand what good curves look like. And again, it's a really fun experience. And now more of my designs are incredibly beautiful for what I think is beautiful. I've been helping with marketing,</p><p><a href="https://www.youtube.com/watch?v=bFcob2p6u3A&#x26;t=720s">12:00</a> and I realize that I tell the marketing team that they should use like the Codex app more, but I'm not watching more ads. And as I'm watching more movies, I realize there's great stories to tell and everything becomes better again, right? And this is kind of the really exciting part of using these tools, right? And like thinking about why I like things and why things are amazing, why things feel good now is how I spend my time, right? So I'm not thinking less, I'm thinking more,</p></div></details>

<details><summary>12:24　Make space to explore</summary><div><p><a href="https://www.youtube.com/watch?v=bFcob2p6u3A&#x26;t=720s">12:00</a> and it's really enriching my world and making me see things differently. And if you're running a team, I think that the one takeaway here is that like,</p><p><a href="https://www.youtube.com/watch?v=bFcob2p6u3A&#x26;t=750s">12:30</a> If you really believe that AI is making you more productive, I think you owe it to yourself and the rest of the team to make space to go out and explore things and try new applications and just actually go out and like experience the world, right? And if you are someone that makes really great work, inspiring others as well, right? And that's how you can come back with a point of view. So go out and be inspired, learn to be a better critic and recognize that you're not actually thinking less, you're thinking more.</p><p><a href="https://www.youtube.com/watch?v=bFcob2p6u3A&#x26;t=780s">13:00</a> And the last thing is actually just being curious, really, really curious to pursue new ideas. One question I want you guys to think about as you are thinking about your role as software</p></div></details>

<details><summary>13:09　Pursue the fields you gave up</summary><div><p><a href="https://www.youtube.com/watch?v=bFcob2p6u3A&#x26;t=780s">13:00</a> engineers is like what were the things you gave up or put aside to pursue software, right? Where else could use your judgment and your experience you've developed as a software engineer? Because I think people worry about being replaced, but really I think people are needed in way more places. If you think about when the, you know, invention of like the pencil or sculpting became more easy,</p><p><a href="https://www.youtube.com/watch?v=bFcob2p6u3A&#x26;t=810s">13:30</a> all these different industries in the creative world became really very much multidisciplinary. Right. It completely made sense that if you were a furniture designer, you could be an architect and you could like make a movie and design kids toys and playgrounds. Right. Like Michelangelo is a sculptor and a painter and an architect and a poet. You know, it completely made sense that you could do all of these things. And this is a creative world. You invent the pencil. You can do a lot of really amazing things. But with technology, it's become even more complicated to do so.</p><p><a href="https://www.youtube.com/watch?v=bFcob2p6u3A&#x26;t=840s">14:00</a> I just can't get like four PhDs. And if I could, like maybe I'll just be like 50. right? And so being technical has become incredibly difficult. But when you do cross-pollinate these different industries, amazing things happen. Like the physicist was, sorry, the founder of the molecular biology was a physicist, right? A mathematician started leading the human genome project, right? And the mathematics around magnets is what is used to help understand neural networks. But this is now, like, super hard to do because you need so much information, right? Even in our</p><p><a href="https://www.youtube.com/watch?v=bFcob2p6u3A&#x26;t=870s">14:30</a> own world, like, we have a bunch of AI helping us design, like, chips and writing software. And And these again are just very multidisciplinary pursuits. If you look at what it means to be ambitious outside in the real world, there's a machine learning consultant using AI and molecular biology to like help treat their dog's cancer. There was this public servant in Hokkaido who used like chat and like computer vision models to build like robots to automate their farm, right?</p><p><a href="https://www.youtube.com/watch?v=bFcob2p6u3A&#x26;t=900s">15:00</a> This cross pollination and this will to create these things and learn and cross pollinate across these different paths is what's really inspiring, right? I think earlier today I saw folks are using AI to like make more robots and also like discover exoplanets, right? And it's that curiosity and that enablement of what AI allows you to do and lowering that barrier is what allows you to be ambitious in those fields, right? And so when it comes to thinking about whether or not you can you're going to be replaced, a lot of it really is the fact that you now have the skills that everyone needs in every field. It's not just about</p><p><a href="https://www.youtube.com/watch?v=bFcob2p6u3A&#x26;t=930s">15:30</a> like writing more apps, but actually thinking about, you know, what were the things I didn't pursue in college to pursue software engineering? How can I go back to those worlds? And how can AI make those things easier, right? You can, again, develop new language and understand what makes things amazing and go pursue those things. And the great joy of this and the reason why these multidisciplinary artists are so successful is as they pursue new mediums, the act of being a kid</p><p><a href="https://www.youtube.com/watch?v=bFcob2p6u3A&#x26;t=960s">16:00</a> again means that you have the naivety to ask for what might be impossible, right? The reason this cross-pollination works is if you have the judgment you've built in software and you pursue another field, it means that you can ask a question that people might not think is possible. And you have</p></div></details>

<details><summary>16:13　Drums, 3D printing and chips</summary><div><p><a href="https://www.youtube.com/watch?v=bFcob2p6u3A&#x26;t=960s">16:00</a> the courage to use AI to help you get there. And so there's great benefits in being able to feel new again in a field while having all this experience in AI as well. In my personal life, I've been learning the drums. I've been building custom drumming software. AI is helping me learn</p><p><a href="https://www.youtube.com/watch?v=bFcob2p6u3A&#x26;t=990s">16:30</a> how to use Ableton. I'm connecting my drums at the midi and learning there. I've been using computer used to teach me new software that i never really had time to learn and i've even been using ai to help me design like physical soft physical engineering so i'm 3d printing parts building chips and again these are things i was always curious about but never had the time and again part of having ai is not only getting my time back everything else is accelerated right and so being ambitious is about exploring those pursuits not just spending more tokens like building an app</p><p><a href="https://www.youtube.com/watch?v=bFcob2p6u3A&#x26;t=1020s">17:00</a> and so this is also what i want you guys to think about right again what fields did you put aside how can you pursue them now that you have more time with AI? And so when I'm talking about increasing ambition, I'm not just saying become a biologist, right? What I'm really saying is that part of your job now to become more ambitious is to be really inspired, pursue these things, learn that language, and also for that next generation to be inspiring, right? When people used to ask me how to learn how to code,</p><p><a href="https://www.youtube.com/watch?v=bFcob2p6u3A&#x26;t=1050s">17:30</a> it was never a case where I said, you know what? You should go read a textbook on Python. It was always build something, right? It was always go build a weather app, or build a note-taking app, have a real problem and solve it.</p></div></details>

<details><summary>17:43　Inspire the next generation</summary><div><p><a href="https://www.youtube.com/watch?v=bFcob2p6u3A&#x26;t=1050s">17:30</a> And now the scope of these problems are much bigger. And so as software developers, I think our job now is to not only build amazing things and share them, but also inspire the next generation to have more hope too. Because maybe software is changing, but really we're going to be able to contribute to so much more things.</p><p><a href="https://www.youtube.com/watch?v=bFcob2p6u3A&#x26;t=1080s">18:00</a> And we see this everywhere. For example, the Codex app and Sites, these are all things that were acts of love. Codex app, the Sites product were all built by people who really cared about these things talking to people online, and working through these things, right? And now our PMs can do engineering, our engineers can do design, and this cross-pollination is inspiring others to do the same and take ownership of that work, right? And most of the things here that exist are here because people are tenacious and are trying and want things to be beautiful, you know? And ultimately, our mission at OpenAI is to benefit all, and ultimately what that means</p><p><a href="https://www.youtube.com/watch?v=bFcob2p6u3A&#x26;t=1110s">18:30</a> isn't just having OpenAI have all these AI to control and, you know, use agent swarms or whatever but also making sure that everyone has this technology so they can contribute in their own ways and so that's basically it you know think about the things that you own go out get inspired develop the language you need to describe what beautiful things look like and just make sure you're actually curious enough and take the time to pursue these new interests and then that's how</p><p><a href="https://www.youtube.com/watch?v=bFcob2p6u3A&#x26;t=1140s">19:00</a> you become more ambitious so i'm really excited to see what you guys are building and come by to to the booth to-- HENRY FAULKNER: Thank you.</p></div></details>
