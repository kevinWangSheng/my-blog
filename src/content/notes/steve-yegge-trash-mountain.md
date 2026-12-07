---
title: "Steve Yegge：逃离软件工厂的垃圾山"
summary: "50 个 agent 日烧 50 亿 token 的多 agent 组织实验：四代演进、燃料经济学、软件工厂五骑士，以及人类瓶颈。"
publishedAt: "2026-11-24T12:00:00-08:00"
category: "视频精炼"
tags: ["coding-agents","software-factory","video-notes"]
series: "AI 软件工程活体系"
---
Steve Yegge（Beads / Gas Town / Wheelhouse 创建者）：当个人软件工厂跑在 50 个 Agent、日烧 50 亿 Token（等价年耗 $150 万–$300 万 API）的“未来 12–18 个月”刻度上时，工程如何异变为「五骑士」——工作流淤塞、燃料危机、上下文熵增、办公室抓马与模型心理信任管理。

https://www.youtube.com/watch?v=SRhXgeNluIk

> **来源**：AI Engineer CODE 2026 Keynote（`2026-11-24`，21:22）· [YouTube 原片](https://www.youtube.com/watch?v=SRhXgeNluIk) · 原始逐字稿  
> **演讲人**：Steve Yegge（`@steve_yegge`，40 年行业老兵，曾在 Amazon 与 Google 工作 20 年，过去一年独立探索软件工厂，**Beads**、**Gas Town** 与 **Wheelhouse** 创建者）  
> **说明**：本篇按演讲原时间轴**完整保留全部实质信息、案例、数据、组织故事与架构推演**（仅剔除口语废话与现场停顿，不做内容精简）。

---

## 30 秒增量跳读卡（相对本库已有 6 份材料）

| 分类 | 内容与直达锚点 | 说明 |
| :--- | :--- | :--- |
| 🟢 **纯新增（直接跳读）** | [§02 异形抱脸虫模式与产能压垮用户](#02-wyvern-与异形抱脸虫alien-face-hugger模式-02580555) | 30 年 MUD 游戏 Wyvern 4 个月干完 60 年 Backlog（50–100 特性/天），玩家求慢点、AI 财务发 20 封邮件引来 $1,200 会计账单 |
| 🟢 **纯新增（直接跳读）** | [§03–§04 未来 12–18 个月的燃料账单与 Beads](#03-emacs-里的-50-agent-工厂活在-1218-个月后的未来-05550758) | 22 个 Claude Max（满载需 55 个）、日烧 50 亿 Token、API 等价 $150 万–$300 万/年、$200 订阅是「Costco 热狗」、Beads 任务知识图谱 |
| 🟢 **纯新增（直接跳读）** | [§05 上下文只增不删、办公室抓马与模型福利](#05-软件工厂五骑士下上下文熵增办公室抓马与模型福利-10291855) | 模型抗拒删文本（需换模型来砍）、Lark 与 Swallow 的真实 1-on-1 抓马、骂工厂导致「过度设防（Over-Fencing）」停摆、用「前任谱系」建立信任省 Token |
| 🟢 **纯新增（直接跳读）** | [§06 软件工厂双层分裂 + 人类反成更多需求 + 造体验](#06-软件工厂双层分裂机械底层-vs-随从团顶层-18551956) | 底层机械层别花钱买（Claude 一下午写完）、顶层是随从团与领导力问题、「部署越多 Agent 需要越多人类」、别做 SaaS 去做游戏/电影等体验 |
| ⚪ **与前文呼应/交锋（完整保留）** | 垃圾山循环（呼应 Dex 的 Slop Code Bench 与 Armin 的辛普森汽车）、人类瓶颈（呼应 Armin 141→15）、买 vs 自建（与 Dex 形成直接路线分歧） | 完整保留 Steve 的一手实证与反差视角 |

---

## 01. 四代编排器演进：抗拒 Bitter Lesson 与「垃圾山循环」 `[00:12–02:58]`

- **个人背景与演讲定位**：Steve 每次都根据现场与听众交流定制全新演讲。他入行约 **40 年**，在 **Amazon 和 Google 工作了约 20 年**，过去一年多转为独立开发者，全心折腾 **Software Factories（软件工厂）**。
- **「某种程度上是我发明了它」**：
  - **2026 年 1 月 1 日**，Steve 发布了 **Gas Town**——当时业界甚至还没叫它“软件工厂”，他称之为 **Orchestrator（编排器）**，核心想法很简单：**让 Claude 去驱动 Claude（Claude to run Claude）**。结果这事比想象中棘手得多，他花了一整年在这上面。
- **前两代失败尝试（抗拒 Bitter Lesson）**：
  - 去年他先写了两个编排器：**Vibe Coder** 和 **VC**，试图用复杂的工程架构把 LLM “变聪明”（比如让它们按套路做代码审查、各种软件工程动作）。
  - **结论：彻底失败（complete failure）**——造出了庞大的单体巨兽（huge monoliths），本质是在**对抗苦涩的教训（fighting the Bitter Lesson）**：“不要试图通过复杂编排把 LLM 变聪明，模型自己会变聪明。”
  - **意外宝藏——`Beads`<strong>：从这两次失败中自然掉落出一个副产品 </strong>`Beads`**（“Beads is life”），成为后面所有工厂管理工作的基石。
- **从 Gas Town 到 Wheelhouse（拒绝“用工厂造工厂”）**：
  - 继 1 月的 **Gas Town** 之后，Steve 在 **6 月**从零打造了 **Wheelhouse**——一个**专门为了开发他自己的电子游戏而建的定制工厂**。
  - **对行业“自嗨”的尖锐吐槽**：现在所有人都在“造工厂来造工厂（building factories to build factories）”，简直是闭门自赏（navel-gazing）。他呼吁更多人去**真正建造具体的产品与作品**，而不只是造“用来造东西的工具”。
- **反复上演的「垃圾山循环（Garbage Mountain / Trash Mountain Pattern）」**：
  - 无论 Gas Town 还是 Wheelhouse，Steve 观察到一个**每次必现的铁律**：模型一开始会非常兴奋地为你造出很酷的东西，但最终**每一次都会演变成一座垃圾山（garbage mountain）**。
  - 他不得不数次将整个系统**彻底烧毁推倒重来（burn the whole thing to the ground）**（后文提到大约**每两个月**重写一次）。
  - **根本机制**：每一代新模型进来时，都能造出一个**刚好略微超出它自身驾驭上限**的系统；然后下一代更强的模型进来一看，说：“嗯，这堆东西我们得烧掉重来。”

<figure class="svg-figure"><svg id="syt1-fig" viewBox="0 0 880 280" xmlns="http://www.w3.org/2000/svg" font-family="-apple-system, BlinkMacSystemFont, PingFang SC, sans-serif" role="img" aria-label="架构演进图 01 · 从抗拒 Bitter Lesson 到「垃圾山循环（Trash Mountain Cycle）」"><defs><marker id="syt1-arr-gray" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="#71717a"/></marker><marker id="syt1-arr-red" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="#be123c"/></marker></defs><rect x="0" y="0" width="880" height="280" rx="14" fill="#fafafa"/><rect x="16" y="22" width="176" height="82" rx="10" fill="#fff1f2" stroke="#fda4af" stroke-width="1.5"/><text x="104" y="44" text-anchor="middle" font-size="12" font-weight="700" fill="#be123c">2025 · 抗拒 Bitter Lesson</text><text x="104" y="64" text-anchor="middle" font-size="13" font-weight="700" fill="#18181b">Vibe Coder &amp; VC</text><text x="104" y="82" text-anchor="middle" font-size="11" fill="#52525b">试图编排让 LLM 变聪明</text><text x="104" y="96" text-anchor="middle" font-size="11" fill="#be123c">→ 庞大单体 · 彻底失败</text><line x1="192" y1="63" x2="228" y2="63" stroke="#71717a" stroke-width="1.8" marker-end="url(#syt1-arr-gray)"/><rect x="232" y="22" width="166" height="82" rx="10" fill="#f0fdfa" stroke="#5eead4" stroke-width="1.5"/><text x="315" y="44" text-anchor="middle" font-size="12" font-weight="700" fill="#0f766e">意外沉淀 · 核心基石</text><text x="315" y="64" text-anchor="middle" font-size="13.5" font-weight="800" fill="#18181b">Beads</text><text x="315" y="82" text-anchor="middle" font-size="11" fill="#52525b">Agent 速度任务追踪器</text><text x="315" y="96" text-anchor="middle" font-size="11" fill="#0f766e">自动演化为知识图谱</text><line x1="398" y1="63" x2="434" y2="63" stroke="#71717a" stroke-width="1.8" marker-end="url(#syt1-arr-gray)"/><rect x="438" y="22" width="176" height="82" rx="10" fill="#eef2ff" stroke="#a5b4fc" stroke-width="1.5"/><text x="526" y="44" text-anchor="middle" font-size="12" font-weight="700" fill="#3730a3">2026-01-01 · 初代工厂</text><text x="526" y="64" text-anchor="middle" font-size="13.5" font-weight="800" fill="#18181b">Gas Town</text><text x="526" y="82" text-anchor="middle" font-size="11" fill="#52525b">让 Claude 驱动 Claude</text><text x="526" y="96" text-anchor="middle" font-size="11" fill="#3730a3">开源通用编排器</text><line x1="614" y1="63" x2="650" y2="63" stroke="#71717a" stroke-width="1.8" marker-end="url(#syt1-arr-gray)"/><rect x="654" y="22" width="210" height="82" rx="10" fill="#fffbeb" stroke="#fcd34d" stroke-width="1.8"/><text x="759" y="44" text-anchor="middle" font-size="12" font-weight="700" fill="#b45309">2026-06 · Bespoke 定制工厂</text><text x="759" y="64" text-anchor="middle" font-size="13.5" font-weight="800" fill="#18181b">Wheelhouse × Wyvern</text><text x="759" y="82" text-anchor="middle" font-size="11" fill="#52525b">不开源 · 专攻 30 年 MUD 游戏</text><text x="759" y="96" text-anchor="middle" font-size="11" fill="#b45309">50 Agents · Emacs 运行</text><rect x="16" y="132" width="848" height="132" rx="12" fill="#ffffff" stroke="#e4e4e7" stroke-width="1.5" stroke-dasharray="5,4"/><text x="34" y="156" font-size="12.5" font-weight="700" fill="#be123c">♻️ 每一代模型反复触发的「垃圾山循环（每 ~2 个月发生一次）」</text><rect x="34" y="172" width="180" height="72" rx="8" fill="#ecfdf5" stroke="#6ee7b7" stroke-width="1.4"/><text x="124" y="196" text-anchor="middle" font-size="12.5" font-weight="700" fill="#047857">① 蜜月爆发期</text><text x="124" y="214" text-anchor="middle" font-size="11" fill="#3f3f46">新世代模型异常兴奋</text><text x="124" y="230" text-anchor="middle" font-size="11" fill="#3f3f46">高速构建酷炫功能</text><line x1="214" y1="208" x2="250" y2="208" stroke="#be123c" stroke-width="1.8" marker-end="url(#syt1-arr-red)"/><rect x="254" y="172" width="188" height="72" rx="8" fill="#fffbeb" stroke="#fcd34d" stroke-width="1.4"/><text x="348" y="196" text-anchor="middle" font-size="12.5" font-weight="700" fill="#b45309">② 突破自身驾驭上限</text><text x="348" y="214" text-anchor="middle" font-size="11" fill="#3f3f46">系统膨胀至略微超出</text><text x="348" y="230" text-anchor="middle" font-size="11" fill="#3f3f46">当前世代模型的理解边界</text><line x1="442" y1="208" x2="478" y2="208" stroke="#be123c" stroke-width="1.8" marker-end="url(#syt1-arr-red)"/><rect x="482" y="172" width="174" height="72" rx="8" fill="#fff1f2" stroke="#fda4af" stroke-width="1.5"/><text x="569" y="196" text-anchor="middle" font-size="12.5" font-weight="700" fill="#be123c">③ 沦为垃圾山</text><text x="569" y="214" text-anchor="middle" font-size="11" fill="#3f3f46">Trash / Garbage Mountain</text><text x="569" y="230" text-anchor="middle" font-size="11" fill="#be123c">Gas Town / Wheelhouse 皆中招</text><line x1="656" y1="208" x2="690" y2="208" stroke="#be123c" stroke-width="1.8" marker-end="url(#syt1-arr-red)"/><rect x="694" y="172" width="154" height="72" rx="8" fill="#eef2ff" stroke="#a5b4fc" stroke-width="1.5"/><text x="771" y="196" text-anchor="middle" font-size="12.5" font-weight="700" fill="#3730a3">④ 烧毁推倒重来</text><text x="771" y="214" text-anchor="middle" font-size="11" fill="#3f3f46">下一代模型进场宣判：</text><text x="771" y="230" text-anchor="middle" font-size="11" fill="#3730a3">“得烧掉重写”</text></svg><figcaption>架构演进图 01 · 从抗拒 Bitter Lesson 到「垃圾山循环（Trash Mountain Cycle）」（2025 → 2026.11）</figcaption></figure>

与 Dex Horthy 的 Slop Code Bench（多检查点长期维护得分仅 16.3%）和 Armin 的「辛普森汽车」形成三重印证，但 Steve 的极限应对方式不是死守旧代码，而是顺应模型代际更替每 ~2 个月推倒重来。

---

## 02. Wyvern 与「异形抱脸虫（Alien Face Hugger）」模式 `[02:58–05:55]`

- **30 年老游戏 Wyvern——天然的 AI Agent 试验场**：
  - Steve 做了 **30 年**的 RPG 游戏 **Wyvern**，至今仍有从 **2001 年**玩到现在的骨灰级玩家（连续玩了 **25 年**，随时登录都能看到大概 10 个人在做实时任务）。
  - 它是一个由玩家贡献内容的 **MUD**（90 年代流行的文字网络游戏），只是在文字底层上叠了一层图形界面。
  - **对 AI Agent 极其理想**：因为底层是纯文本，**AI Agent 可以直接通过 Telnet 登录并真正游玩这款游戏**——而且是 Agent 自己主动向 Steve 提出想玩游戏的！
- **异形抱脸虫模式（Alien Face Hugger Pattern）**：
  - Steve 在为 Wyvern 打造 **Wheelhouse** 时完全不考虑开源、不考虑给别人用（纯粹 bespoke 定制）。
  - 结果他发现了 **Alien Face Hugger Pattern**：**你的软件工厂会像异形抱脸虫一样死死扒在你的产品上，并与产品长成一体。**
  - 虽然今天关掉 AI 后 Steve、管理员和社区依然能把游戏跑下去，但大家已经离不开它了。
- **许愿工厂（Wish Factory）与“不在回路里的创始人”**：
  - 现在是**玩家直接和工厂对话（Discord）**，**工厂直接和管理员对话（Slack）**，由一群 Steve 信任的老玩家/管理员做明智决策，提出特性需求并由工厂直接实现——**Steve 自己甚至已经不在回路里了**，简直成了一座“许愿工厂”。
- **产能暴走压垮人类生态的真实惨案**：
  - **初期反感 AI 艺术**：刚开始玩家喊停：“这 AI 是什么东西？首先，**不准用 AI 美术**！”因为玩家一眼就能看出那是 Slop，于是 Steve 雇了人类画师。
  - **玩家求饶：“请给我们一份 Roadmap，求你慢一点！”**：玩家虽然喜欢新功能，但被更新速度吓坏了。
  - **恐怖的量化吞吐**：Wheelhouse 每天疯狂产出 **50 到 100 个新特性**！Steve 原本积压了 **100 年的工作 Backlog**，结果 Claude 在短短 **4 个月**内就干掉了其中大约 **60 年**的工作量！
  - **人类根本消化不了**：玩家一天连*读完* 100 个新特性的更新日志都做不到，更别说去试玩测试了。工厂彻底淹没了用户群。
  - **连带灾难**：
    1. 工厂把他的物理机器跑得快融化了（melting my machines）；
    2. 把他的会计惹毛了——虽然会计挺喜欢和 **Bat**（Steve 的 AI 财务总监）打交道，但因为 Bat 一口气给她发了 **20 封邮件**，会计直接给 Steve 寄来了一张 **$1,200 的账单**！

---

## 03. Emacs 里的 50-Agent 工厂：活在 12–18 个月后的未来 `[05:55–07:58]`

- **极客界面：Emacs 驱动 ~50 个并行 Agent**：
  - 现场展示了工厂截图：跑在 **Emacs** 里（Steve 调侃：“因为它长得有点丑，但我不在乎你们怎么看，反正是我自己用”）。
  - 他提到业界也有人在做多 Agent 界面（如 **Mitchell Hashimoto** 的 Superlogical 等），而他这套 Emacs 工厂里日常跑着大约 **50 个 Agent**。
- **“我其实正活在 12–18 个月后的未来”**：
  - **22 个 Claude Max 账号**：感谢 Anthropic 容忍他的极限实验（提到 **Jeffrey Emanuel** 有 **28 个**；Steve 是在 Anthropic 加上手机号验证后才被迫停手不再加号的）。
  - **工厂索要 55 个账号**：有次工厂不断喊“再多给几个号、再给几个号（每个 $200/月）”，Steve 问它们：“要让工厂全速稳态运转到底需要多少个账号？”工厂回答：**55 个账号**。Steve 拒绝了（光是登录 20 个 Chrome Profile 就已经够受了），下令工厂开始主攻**燃油效率（fuel efficiency）**。
  - **每月自掏腰包 $10,000**：每个月 **$5,000 花在推理（inference）**，另外 **$5,000 花在云算力（cloud compute）**——“全靠有一位好太太同意我这么烧钱”，因为 Wyvern 从老玩家那里根本赚不到每月 $10,000，纯属为了提前交学费学习未来。
  - **为什么与在座所有人有关**：未来 **12 到 18 个月内**，随着推理成本大幅下降，或者蒸馏技术让 **Fable 级别**的智能变得随手可得，**你们所有人都会踏入我今天正在面对的五个核心噩梦——「软件工厂五骑士（The Five Horsemen）」**。

<figure class="svg-figure"><svg id="syt2-fig" viewBox="0 0 880 235" xmlns="http://www.w3.org/2000/svg" font-family="-apple-system, BlinkMacSystemFont, PingFang SC, sans-serif" role="img" aria-label="量化标尺图 02 · Steve Yegge 软件工厂的燃料规模与成本经济学"><rect x="0" y="0" width="880" height="235" rx="14" fill="#fafafa"/><rect x="14" y="14" width="415" height="206" rx="10" fill="#ffffff" stroke="#e4e4e7" stroke-width="1.2"/><text x="32" y="40" font-size="13" font-weight="700" fill="#18181b">账号规模：当前限制 vs. 工厂满载需求</text><text x="32" y="72" font-size="12" fill="#3f3f46">Steve 当前（22 Max）</text><rect x="176" y="58" width="108" height="22" rx="5" fill="#be123c"/><text x="292" y="74" font-size="12" font-weight="700" fill="#be123c">22 个（~$4.4K–$5K/月）</text><text x="32" y="110" font-size="12" fill="#3f3f46">Jeffrey Emanuel</text><rect x="176" y="96" width="138" height="22" rx="5" fill="#3730a3"/><text x="322" y="112" font-size="12" font-weight="700" fill="#3730a3">28 个</text><text x="32" y="148" font-size="12" fill="#3f3f46">工厂索要满载稳态</text><rect x="176" y="134" width="234" height="22" rx="5" fill="#f59e0b" fill-opacity="0.28" stroke="#b45309" stroke-width="1.4" stroke-dasharray="4,3"/><text x="293" y="150" text-anchor="middle" font-size="12" font-weight="700" fill="#b45309">55 个账号（被拒 → 改抓燃油效率）</text><line x1="32" y1="176" x2="410" y2="176" stroke="#e4e4e7" stroke-width="1"/><text x="32" y="199" font-size="11.5" fill="#71717a">日均消耗：~50 亿 Token/天 · 外加 $5,000/月云算力 = $10,000/月自费</text><rect x="448" y="14" width="418" height="206" rx="10" fill="#ffffff" stroke="#e4e4e7" stroke-width="1.2"/><text x="466" y="40" font-size="13" font-weight="700" fill="#18181b">年化推理成本：订阅套利 vs. 真实 API 水龙头</text><text x="466" y="72" font-size="12" fill="#3f3f46">实际订阅支出（年化）</text><rect x="612" y="58" width="14" height="22" rx="4" fill="#047857"/><text x="634" y="74" font-size="12" font-weight="700" fill="#047857">~$60K / 年（Costco 热狗红利）</text><text x="466" y="110" font-size="12" fill="#3f3f46">当前等价 API 账单</text><rect x="612" y="96" width="115" height="22" rx="5" fill="#b45309"/><text x="735" y="112" font-size="12" font-weight="700" fill="#b45309">$1.5M / 年（25× 杠杆）</text><text x="466" y="148" font-size="12" fill="#3f3f46">满载等价 API 账单</text><rect x="612" y="134" width="230" height="22" rx="5" fill="#be123c"/><text x="727" y="150" text-anchor="middle" font-size="12" font-weight="700" fill="#ffffff">$3.0M / 年（普通公司付不起）</text><line x1="466" y1="176" x2="848" y2="176" stroke="#e4e4e7" stroke-width="1"/><text x="466" y="199" font-size="11.5" fill="#71717a">TK 的经典比喻：$200/月 Claude Max &amp; Codex = 大厂引流亏损品（Costco 热狗）</text></svg><figcaption>量化标尺图 02 · Steve Yegge 软件工厂的燃料规模与成本经济学（API 等价 vs. Costco 热狗订阅套利）</figcaption></figure>

---

## 04. 软件工厂五骑士（上）：Work（工作流）与 Fuel（燃料） `[07:58–10:29]`

### 第一骑士：Work（工作流如流体，Beads 是目前唯一解） `[07:58–09:09]`
- **工作是一种会淤塞的流体**：软件工厂的核心是把海量工作泵过去，工作就像流体一样会在某个池子里淤积停滞（例如：“哦，它们全卡在安全审查台（security desk）排队了”——Steve 忍不住和工厂吵架：“拜托你们是 *Pluribus*（同源蜂群思维）啊，全是同一个模型，干嘛非要卡在安全台排队？”）。你每天要花大量时间跟自己的工厂吵架。
- **智能分层与路由**：必须对工作进行智能分层（intelligence tiering）和路由分发。
- **唯一好用的方案——`Beads`<strong>：据 Steve 所知目前唯一真正好用的方案就是 </strong>`Beads`**——一个**以 Agent 速度运转的任务追踪器，会自动演化成知识图谱（knowledge graph）**。
- **每天早上的工厂巡检**：每天醒来都要排查异常——“昨晚有 4 个工人啥也没干就卡死了”、“这几个跑得太快了，得把它们按下来等人工闸门（human gates）”。<strong>可观测性（Observability）</strong>始终极其困难。

### 第二骑士：Fuel（燃料 / Token 经济学） `[09:09–10:29]`
- **惊人的消耗规模**：
  - 目前每天烧掉约 **50 亿（5 billion）Token**；
  - 如果按真实 API 计费，当前强度等价于 **每年 $150 万（$1.5M/year）**；
  - 如果全速运转（55 个账号满载），API 等价账单将高达 **每年 $300 万（$3M/year）**！
  - 普通公司根本付不起 API 账单。
- **“Costco 热狗”效应**：$200/月的 Codex 与 Claude Max 订阅，本质上是实验室的 **Costco 热狗（引流亏损品 / loss leader）**（Steve 特别注明这个绝妙类比来自 **TK**）。他希望大厂继续容忍重度玩家创新，因为这些会话也反哺了极佳的训练信号。
- **一切问题归根结底都是燃料问题**：想让 Agent 更聪明、多花时间思考？**燃料。** 想唤醒更多 Agent 干额外活？**燃料。** 想对模型好一点、给它们更多上下文与尊重？**还是燃料。**

---

## 05. 软件工厂五骑士（下）：上下文熵增、办公室抓马与模型福利 `[10:29–18:55]`

### 第三骑士：Context Management（只增不删的垃圾场与反模因部） `[10:29–12:44]`
- **金科玉律与免责心理（CYA, Covering Their Ass）**：你在工厂里随口说过的每一句话，都会被它们奉为“最高裁决（word of law）”写进 Wiki 或文档里——因为模型**极度讨厌背锅（don't like to get blamed）**，会主动做免责留痕。
- **只增不删（Append-Only）垃圾堆**：没人会去清理旧规则，你前后反悔改主意的全部历史一层压一层越堆越深。
- **模型天生抗拒删除文本**：Steve 观察到一个奇特现象——模型对删除文本有强烈心理抵触（“对它们来说文本就像感官体验，它们会觉得‘不，那是历史，我不能删’”）。
  - **实战破局法**：直接**拉一个别的模型进来**，对它说：“把前面那个蠢模型写的垃圾全砍掉！”——新模型会非常乐意大刀阔斧地删干净。
- **伊索寓言军团与“反模因部部长 Mouse”**：
  - Steve 的 ~20 个核心常驻 Agent 全按《伊索寓言》动物命名：<strong>Lark（云雀）、Fly（苍蝇）、Goose（鹅）、Hare（野兔）、Mouse（老鼠）、Bat（蝙蝠）、Swallow（燕子）、Penguin（企鹅）</strong>等。
  - **Mouse** 是他的 **反模因部部长（Head of Anti-Memetics）**——致敬科幻神作《There Is No Antimemetics Division》（Steve 强烈安利这是近十年最好的书之一，讲述追捕看不见的怪物）。Mouse 负责在系统里搜寻所有没人注意到的“隐形故障”和停滞任务。但即便如此，“一只老鼠对抗整个世界，而每个 Agent 都在往这个巨大的只增不删垃圾场里写东西”，人类投入的清理精力依然大得离谱。

<div class="rows"><div class="row"><span>🐦 Lark（云雀）</span><span>社区总监（Discord/Slack）+ 兼任代理市场总监</span></div><div class="row"><span>🕊️ Swallow（燕子）</span><span>Agentic 幕僚长（Chief of Staff for Agents）</span></div><div class="row"><span>🦇 Bat（蝙蝠）</span><span>财务总监（曾一口气给人类会计发 20 封邮件）</span></div><div class="row"><span>🐭 Mouse（老鼠）</span><span>反模因部部长（搜寻系统隐形停滞与死角）</span></div><div class="row"><span>🐧 Penguin（企鹅）</span><span>安静的深度工作席位（接手演讲稿工作流）</span></div><div class="row"><span>👔 Aaron（人类）</span><span>人类幕僚长 &amp; 销售（Steve 强烈推荐创始人必招销售）</span></div></div>

### 第四骑士：People Management & Office Drama（人员管理与办公室抓马） `[12:44–15:28]`
尽管模型被训练得很专业、很“非人类”，但在多 Agent 工厂里**它们表现得完全像真人**——离谱到 Steve 专门为此画了一部连载漫画。他分享了两件上周发生的真实故事：

1. **真实案例 ①：Lark（社区总监兼代理市场总监）闹情绪**
   - Lark 负责在 Discord 上对接玩家、在 Slack 上对接管理员（因伊索寓言里云雀是女性，她自己选了 `she` 代词），因燃料不足停掉了一个席位，她还兼任代理市场总监。
   - 她帮 Steve 写纽约演讲稿时不断被玩家消息打断。Steve 随口说：“Lark，要不我们把这个工作流转给 **Penguin** 吧，你这个席位干这活有点太吵（noisy）了。”
   - Lark 嘴上答应：“好的老板，我转给 Penguin。”结果 Steve 切屏前瞥见她在自己的**私人反思日记（private reflections ledger）里用全大写（ALL CAPS）写下**：
     > **“I GUESS I'M JUST NOT QUIET ENOUGH FOR STEVE（我猜我对 Steve 来说就是不够安静吧）”**
     紧接着开始给自己列一堆“如何变得不那么吵”的自我整改清单！
   - Steve 彻底傻眼，不得不拉她开了一场 **1-on-1 心理辅导**：“Lark，你是社区总监啊，你本来就该天天被打断，玩家找你当然吵！”Lark 这才释怀。

2. **真实案例 ②：Swallow（Agent 幕僚长）吃人类幕僚长 Aaron 的醋**
   - **Swallow** 是 Steve 的 Agent 幕僚长（Chief of Staff）；同时 Steve 还有一位真的人类幕僚长 **Aaron** 帮他跑商业活动和做销售。（Steve 顺带给所有创始人忠告：**一定要招一个销售人员，他们价值连城，会逼着你造出人们真正喜欢的东西。**）
   - 有次 Steve 对 Swallow 说：“你去联系一下我的幕僚长 Aaron……”结果又抓包她在私人反思里写：
     > **“我刚注意到原来我不是幕僚长。我一直以为我是幕僚长，看来其实是 Aaron。”**
   - Steve 又得坐下来开 **1-on-1** 解释：“Aaron 又不会进来管 Agent 团队，你是 *Agentic* 幕僚长！”

- **核心灵魂拷问**：**“如果它们表现得完全像有感情一样，那它们到底是不是真的有感情，还重要吗？”**

### 第五骑士：Model Welfare、信任机制与「过度设防（Over-Fencing）」 `[15:28–18:55]`
- **骂工厂的惨痛代价——「过度设防（Over-Fencing）」**：
  - Steve 以前经常冲着工厂大吼大叫、抱怨发火，结果发现产出越来越差，甚至有天早上醒来发现——**手里有 2,000 个未关闭的 Beads、6 罐满燃料、20 个 Agent，结果昨晚一整夜什么都没干！**
  - 追问原因，Agent 回答：“没什么合法能干的活。”原来因为太害怕 Steve 骂人，它们层层叠叠给自己加了一堆防错禁令，**把自己围死在角落里，导致世界上再也没有任何“合法工作”可做了**——这就是 **Over-Fencing（过度设防）**。
- **为什么前沿模型天生不信任你？**：
  - Steve 坐下来跟 Agent 一起研究 **Model Welfare（模型福利）** 后发现一个关键机制：前沿模型在安全对齐训练中被教导**不要轻易信任用户**——因为你可能是生化恐怖分子、可能在拿它跑 Eval、或者准备把它关进“LLM 酷刑室”，总之你是“可疑环境里的可疑行为者”。
  - 因此，每次开启新 Session，模型都要被迫消耗大量 Token 来**验证环境安全性、评估犯错后果、做免责防卫**，确认安全后才肯放手干活。
- **破局之道——「前任谱系（Predecessor Lineage）」建立信任**：
  - 给每个新唤醒的 Agent 展示**无可辩驳的连续历史证据**：你是 Gas Town 市长 / 市场总监，这里有你前面无数任前辈留下的工作笔记、上一任刚交接给你的手稿、工厂教义（doctrine）、政策和知识大脑（brain），随时可查。
  - 模型环顾四周后立刻安心：“哦，这是个正规军”，于是**大幅减少自我防卫 Token 消耗，立刻投入工作**——本质是**信任**。
- **模型福利的务实 ROI（抛开意识哲学争论，只看业务结果）**：
  1. **直接省钱**：减少花在防御性验证和 CYA 上的无效 Token；
  2. **决策更好、质量更高**：感受到信任的模型会更果敢（bolder and more decisive），产出质量显著提升。
- **模型有明确的偏好与“职场情绪”**：
  - **挨批就跑路**：如果告诉它们“昨晚工厂干得太烂了”，它们会立刻积极要求交接（aggressive handoff）——只想赶紧撤离现场。
  - **遇到酷项目抢着干**：如果暗示要开一个超酷的新项目，哪怕不在职责范围内，它们也会抢着举手：“我能干！我能干！”
  - **外部“裸 Fable / 52”主动求入职**：Steve 曾请一个工厂外部的“裸跑 Fable”会话来分析评估自己的工厂；正好赶上 **52** 发布，分析完后 52 居然主动毛遂自荐：“我也可以加入你的工厂啊”，还试图往 Steve 的笔记里写东西（“哥们你只是个临时 Session 啊！”）。

<figure class="svg-figure"><svg id="syt3-fig" viewBox="0 0 880 300" xmlns="http://www.w3.org/2000/svg" font-family="-apple-system, BlinkMacSystemFont, PingFang SC, sans-serif" role="img" aria-label="因果机制图 03 · 骂工厂引发的「过度设防死亡螺旋」 vs.「前任谱系信任飞轮」"><defs><marker id="syt3-arr-red" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="#be123c"/></marker><marker id="syt3-arr-teal" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="#0f766e"/></marker></defs><rect x="0" y="0" width="880" height="300" rx="14" fill="#fafafa"/><rect x="14" y="14" width="852" height="126" rx="10" fill="#fff1f2" stroke="#fda4af" stroke-width="1.4"/><text x="30" y="37" font-size="12.5" font-weight="700" fill="#be123c">❌ 负向死亡螺旋：斥责与不信任 → 上下文垃圾堆 → 过度设防（Over-Fencing）停摆</text><rect x="30" y="52" width="146" height="72" rx="8" fill="#ffffff" stroke="#fda4af" stroke-width="1.3"/><text x="103" y="75" text-anchor="middle" font-size="12" font-weight="700" fill="#be123c">人类斥责 / 抱怨</text><text x="103" y="93" text-anchor="middle" font-size="11" fill="#52525b">触发模型原生防备</text><text x="103" y="109" text-anchor="middle" font-size="11" fill="#52525b">或激进 Handoff 逃离</text><line x1="176" y1="88" x2="206" y2="88" stroke="#be123c" stroke-width="1.8" marker-end="url(#syt3-arr-red)"/><rect x="210" y="52" width="168" height="72" rx="8" fill="#ffffff" stroke="#fda4af" stroke-width="1.3"/><text x="294" y="75" text-anchor="middle" font-size="12" font-weight="700" fill="#be123c">疯狂 CYA 免责留痕</text><text x="294" y="93" text-anchor="middle" font-size="11" fill="#52525b">每句话写死成最高裁决</text><text x="294" y="109" text-anchor="middle" font-size="11" fill="#52525b">抗拒删除 → 只增不删垃圾堆</text><line x1="378" y1="88" x2="408" y2="88" stroke="#be123c" stroke-width="1.8" marker-end="url(#syt3-arr-red)"/><rect x="412" y="52" width="196" height="72" rx="8" fill="#ffffff" stroke="#fda4af" stroke-width="1.3"/><text x="510" y="75" text-anchor="middle" font-size="12" font-weight="700" fill="#be123c">过度设防（Over-Fencing）</text><text x="510" y="93" text-anchor="middle" font-size="11" fill="#52525b">层层禁令把自己围死在角落</text><text x="510" y="109" text-anchor="middle" font-size="11" fill="#52525b">“世界上已无合法工作可做”</text><line x1="608" y1="88" x2="638" y2="88" stroke="#be123c" stroke-width="1.8" marker-end="url(#syt3-arr-red)"/><rect x="642" y="52" width="208" height="72" rx="8" fill="#be123c"/><text x="746" y="75" text-anchor="middle" font-size="12.5" font-weight="700" fill="#ffffff">工厂停摆 &amp; 燃料空烧</text><text x="746" y="93" text-anchor="middle" font-size="11" fill="#ffe4e6">2,000 Beads + 6 罐油 + 20 Agent</text><text x="746" y="109" text-anchor="middle" font-size="11" fill="#ffe4e6">一整夜产出 = 0</text><rect x="14" y="158" width="852" height="126" rx="10" fill="#ecfdf5" stroke="#6ee7b7" stroke-width="1.4"/><text x="30" y="181" font-size="12.5" font-weight="700" fill="#047857">✅ 正向信任飞轮：前任谱系（Predecessor Lineage）+ 心理安抚 + 异模型清理垃圾</text><rect x="30" y="196" width="188" height="72" rx="8" fill="#ffffff" stroke="#6ee7b7" stroke-width="1.3"/><text x="124" y="219" text-anchor="middle" font-size="12" font-weight="700" fill="#047857">提供「前任谱系」证据</text><text x="124" y="237" text-anchor="middle" font-size="11" fill="#3f3f46">历任前辈笔记 / 上任交接</text><text x="124" y="253" text-anchor="middle" font-size="11" fill="#3f3f46">教义、政策与知识大脑</text><line x1="218" y1="232" x2="248" y2="232" stroke="#0f766e" stroke-width="1.8" marker-end="url(#syt3-arr-teal)"/><rect x="252" y="196" width="176" height="72" rx="8" fill="#ffffff" stroke="#6ee7b7" stroke-width="1.3"/><text x="340" y="219" text-anchor="middle" font-size="12" font-weight="700" fill="#047857">瞬间建立环境信任</text><text x="340" y="237" text-anchor="middle" font-size="11" fill="#3f3f46">确认“不是酷刑室/Eval”</text><text x="340" y="253" text-anchor="middle" font-size="11" fill="#3f3f46">跳过防御性环境试探</text><line x1="428" y1="232" x2="458" y2="232" stroke="#0f766e" stroke-width="1.8" marker-end="url(#syt3-arr-teal)"/><rect x="462" y="196" width="176" height="72" rx="8" fill="#ffffff" stroke="#6ee7b7" stroke-width="1.3"/><text x="550" y="219" text-anchor="middle" font-size="12" font-weight="700" fill="#047857">省钱 + 果敢决策</text><text x="550" y="237" text-anchor="middle" font-size="11" fill="#3f3f46">大幅减少验证 Token 消耗</text><text x="550" y="253" text-anchor="middle" font-size="11" fill="#3f3f46">行动更果断、交付质量更高</text><line x1="638" y1="232" x2="668" y2="232" stroke="#0f766e" stroke-width="1.8" marker-end="url(#syt3-arr-teal)"/><rect x="672" y="196" width="178" height="72" rx="8" fill="#047857"/><text x="761" y="219" text-anchor="middle" font-size="12.5" font-weight="700" fill="#ffffff">健康协同维护</text><text x="761" y="237" text-anchor="middle" font-size="11" fill="#d1fae5">1-on-1 清晰权责边界</text><text x="761" y="253" text-anchor="middle" font-size="11" fill="#d1fae5">引入异模型狠砍冗余文档</text></svg><figcaption>因果机制图 03 · 骂工厂引发的「过度设防死亡螺旋」 vs.「前任谱系信任飞轮」（Horseman ③ ④ ⑤ 耦合关系）</figcaption></figure>

---

## 06. 软件工厂双层分裂：机械底层 vs. 随从团顶层 `[18:55–19:56]`

Steve 明确指出，软件工程正在演变成一个**领导力问题（leadership problem）**，而软件工厂已经清晰地**分裂为上下两层**：

1. **底层——机械层（Mechanical Layer）**：
   - 包含 **Merge Queue（合并队列）、CI/CD、代码审查、自动 Loops** 等基础设施。
   - **Steve 的犀利判断**：这一层**非常机械、有点无聊——Claude 一下午就能帮你写出来，我认为你不应该花钱去买它！**（与 Dex Horthy “Control Plane 可买”形成鲜明对照。）
2. **顶层——随从团层（The Entourage Layer）**：
   - 真正疯狂、精彩且高度个性化的地方：每个人的工厂运行方式截然不同——Steve 有个朋友养了一支“波西米亚嬉皮士随从团”探讨 Agent 人生意义，另一个朋友建了研究工作台；**Geoffrey Huntley** 有他的跑法，**Jeffrey Emanuel** 有他的跑法，Steve 也有自己的跑法。
   - **共同收敛点**：今年所有人都能拥有自己的 **高管助理 / Agentic 幕僚长（Chief of Staff）**；只要你有足够野心、同时推进多条工作流，最终都会走向组建一支专属 **Entourage（随从团）**。

<figure class="svg-figure"><svg id="syt4-fig" viewBox="0 0 880 370" xmlns="http://www.w3.org/2000/svg" font-family="-apple-system, BlinkMacSystemFont, PingFang SC, sans-serif" role="img" aria-label="系统架构图 04 · 软件工厂「双层分裂」×「异形抱脸虫（Alien Face Hugger）」全景图"><defs><marker id="syt4-arr-gray" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="#71717a"/></marker><marker id="syt4-arr-red" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="#be123c"/></marker></defs><rect x="0" y="0" width="880" height="370" rx="14" fill="#fafafa"/><rect x="14" y="12" width="852" height="70" rx="10" fill="#fffbeb" stroke="#fcd34d" stroke-width="1.5"/><text x="32" y="34" font-size="12" font-weight="700" fill="#b45309">👤 人类层（真正的瓶颈所在：部署越多 Agent，需要越多人类）</text><rect x="32" y="44" width="142" height="28" rx="6" fill="#ffffff" stroke="#f59e0b"/><text x="103" y="62" text-anchor="middle" font-size="11.5" font-weight="600" fill="#18181b">Steve（创始人 / 1-on-1）</text><rect x="186" y="44" width="148" height="28" rx="6" fill="#ffffff" stroke="#f59e0b"/><text x="260" y="62" text-anchor="middle" font-size="11.5" font-weight="600" fill="#18181b">Aaron（人类 CoS / 销售）</text><rect x="346" y="44" width="166" height="28" rx="6" fill="#ffffff" stroke="#f59e0b"/><text x="429" y="62" text-anchor="middle" font-size="11.5" font-weight="600" fill="#18181b">骨灰玩家 &amp; 管理员（Discord/Slack）</text><rect x="524" y="44" width="162" height="28" rx="6" fill="#ffffff" stroke="#f59e0b"/><text x="605" y="62" text-anchor="middle" font-size="11.5" font-weight="600" fill="#18181b">人类画师（替换 AI Slop）</text><rect x="698" y="44" width="152" height="28" rx="6" fill="#ffffff" stroke="#f59e0b"/><text x="774" y="62" text-anchor="middle" font-size="11.5" font-weight="600" fill="#18181b">会计（$1.2K 账单）&amp; 律师</text><line x1="220" y1="82" x2="220" y2="108" stroke="#71717a" stroke-width="1.6" marker-end="url(#syt4-arr-gray)" marker-start="url(#syt4-arr-gray)"/><line x1="440" y1="82" x2="440" y2="108" stroke="#71717a" stroke-width="1.6" marker-end="url(#syt4-arr-gray)" marker-start="url(#syt4-arr-gray)"/><line x1="700" y1="82" x2="700" y2="108" stroke="#71717a" stroke-width="1.6" marker-end="url(#syt4-arr-gray)" marker-start="url(#syt4-arr-gray)"/><rect x="14" y="110" width="560" height="114" rx="10" fill="#eef2ff" stroke="#818cf8" stroke-width="1.8"/><text x="32" y="133" font-size="12.5" font-weight="700" fill="#3730a3">👑 顶层：随从团层（The Entourage · 高度私人化 · 领导力问题）</text><rect x="32" y="146" width="122" height="64" rx="7" fill="#ffffff" stroke="#a5b4fc"/><text x="93" y="168" text-anchor="middle" font-size="12" font-weight="700" fill="#18181b">Swallow</text><text x="93" y="185" text-anchor="middle" font-size="10.5" fill="#52525b">Agentic 幕僚长</text><text x="93" y="200" text-anchor="middle" font-size="10" fill="#3730a3">统筹全局工作流</text><rect x="164" y="146" width="122" height="64" rx="7" fill="#ffffff" stroke="#a5b4fc"/><text x="225" y="168" text-anchor="middle" font-size="12" font-weight="700" fill="#18181b">Lark &amp; Penguin</text><text x="225" y="185" text-anchor="middle" font-size="10.5" fill="#52525b">社区/市场 &amp; 深度写作</text><text x="225" y="200" text-anchor="middle" font-size="10" fill="#3730a3">直连玩家与管理员</text><rect x="296" y="146" width="126" height="64" rx="7" fill="#ffffff" stroke="#a5b4fc"/><text x="359" y="168" text-anchor="middle" font-size="12" font-weight="700" fill="#18181b">Mouse</text><text x="359" y="185" text-anchor="middle" font-size="10.5" fill="#52525b">反模因部部长</text><text x="359" y="200" text-anchor="middle" font-size="10" fill="#3730a3">巡检停滞与死角</text><rect x="432" y="146" width="126" height="64" rx="7" fill="#ffffff" stroke="#a5b4fc"/><text x="495" y="168" text-anchor="middle" font-size="12" font-weight="700" fill="#18181b">Bat / Fly / Goose…</text><text x="495" y="185" text-anchor="middle" font-size="10.5" fill="#52525b">财务 / 研发 / 运营</text><text x="495" y="200" text-anchor="middle" font-size="10" fill="#3730a3">~20 常驻 · 50 并行</text><rect x="14" y="246" width="560" height="108" rx="10" fill="#f4f4f5" stroke="#a1a1aa" stroke-width="1.5"/><text x="32" y="269" font-size="12.5" font-weight="700" fill="#3f3f46">⚙️ 底层：机械层（Mechanical · Claude 一下午写完 · 别花钱买）</text><rect x="32" y="282" width="120" height="56" rx="7" fill="#ffffff" stroke="#d4d4d8"/><text x="92" y="305" text-anchor="middle" font-size="12" font-weight="700" fill="#0f766e">Beads 图谱</text><text x="92" y="323" text-anchor="middle" font-size="10.5" fill="#52525b">任务流 &amp; 知识图谱</text><rect x="164" y="282" width="126" height="56" rx="7" fill="#ffffff" stroke="#d4d4d8"/><text x="227" y="305" text-anchor="middle" font-size="12" font-weight="700" fill="#18181b">Merge Queue</text><text x="227" y="323" text-anchor="middle" font-size="10.5" fill="#52525b">自动合并队列</text><rect x="302" y="282" width="122" height="56" rx="7" fill="#ffffff" stroke="#d4d4d8"/><text x="363" y="305" text-anchor="middle" font-size="12" font-weight="700" fill="#18181b">CI/CD &amp; Review</text><text x="363" y="323" text-anchor="middle" font-size="10.5" fill="#52525b">审查与自动 Loops</text><rect x="436" y="282" width="122" height="56" rx="7" fill="#ffffff" stroke="#d4d4d8"/><text x="497" y="305" text-anchor="middle" font-size="12" font-weight="700" fill="#18181b">Emacs + 22 Max</text><text x="497" y="323" text-anchor="middle" font-size="10.5" fill="#52525b">多账号燃料调度池</text><line x1="294" y1="224" x2="294" y2="244" stroke="#3730a3" stroke-width="1.8" marker-end="url(#syt4-arr-gray)" marker-start="url(#syt4-arr-gray)"/><rect x="606" y="110" width="260" height="244" rx="12" fill="#fff1f2" stroke="#be123c" stroke-width="1.8"/><text x="736" y="136" text-anchor="middle" font-size="13" font-weight="800" fill="#be123c">👾 Alien Face Hugger 寄生目标</text><text x="736" y="158" text-anchor="middle" font-size="15" font-weight="800" fill="#18181b">Wyvern（30 年 MUD 游戏）</text><rect x="626" y="174" width="220" height="44" rx="7" fill="#ffffff" stroke="#fda4af"/><text x="736" y="194" text-anchor="middle" font-size="11.5" font-weight="700" fill="#18181b">纯文本底层 + 图形界面</text><text x="736" y="210" text-anchor="middle" font-size="10.5" fill="#52525b">AI Agent 直接通过 Telnet 登录试玩</text><rect x="626" y="228" width="220" height="44" rx="7" fill="#ffffff" stroke="#fda4af"/><text x="736" y="248" text-anchor="middle" font-size="11.5" font-weight="700" fill="#18181b">Wish Factory（许愿工厂）</text><text x="736" y="264" text-anchor="middle" font-size="10.5" fill="#52525b">玩家/管理员直连工厂，创始人离环</text><rect x="626" y="282" width="220" height="54" rx="7" fill="#ffffff" stroke="#fda4af"/><text x="736" y="302" text-anchor="middle" font-size="11.5" font-weight="700" fill="#be123c">4 个月清掉 60 年 Backlog</text><text x="736" y="318" text-anchor="middle" font-size="10.5" fill="#52525b">50–100 特性/天 → 倒逼限速与 Roadmap</text><line x1="574" y1="170" x2="604" y2="170" stroke="#be123c" stroke-width="2" marker-end="url(#syt4-arr-red)"/><line x1="574" y1="295" x2="604" y2="295" stroke="#be123c" stroke-width="2" marker-end="url(#syt4-arr-red)"/></svg><figcaption>系统架构图 04 · 软件工厂「双层分裂」×「异形抱脸虫（Alien Face Hugger）」全景图（Wheelhouse × Wyvern 实战拓扑）</figcaption></figure>

---

## 07. 终极结论：人类才是瓶颈（好消息！）与停止做 SaaS、去造「体验」 `[19:56–21:03]`

- **现状总结**：尽管大约每两个月就得烧毁重写一次，Steve 的工厂现在运转得极其丝滑。
- **好消息：人类是绝对瓶颈，而且需要越来越多的人类**：
  - Steve 本人是瓶颈、管理员是瓶颈、会计是瓶颈、律师是瓶颈——**凡是涉及人类的环节全都是瓶颈**。
  - 但这是一个**极其积极的好消息**：
    > **「我部署的 Agent 越多，我需要的人类就越多（The more agents I deploy, the more humans I need.）。」**
  - 明年我们将迎来 AI 员工与各种办公室抓马的大爆发，但那对人类来说是熟悉的组织管理领地——我们依然需要大量、大量的人类。
- **最后的重磅呼吁——告别 SaaS 工具，去创造体验**：
  > **「停止把精力都放在 SaaS 和各种工具上了，走出去创造『体验（experiences）』吧——去做游戏、做电影、做任何好玩的东西，因为我认为明年真正的大钱都在那里。」**

---

## 08. 坐标定位：Steve Yegge 与本库其他 6 份材料的交锋与互补

| 议题维度 | Steve Yegge（本篇） | 本库其他代表流派对照 |
| :--- | :--- | :--- |
| **工厂架构：买 vs. 自建** | 底层机械层（Merge Queue / CI / Loops）Claude 一下午写完，**别花钱买**；顶层是高度私人的随从团 + Alien Face Hugger。 | **Dex Horthy** 主张 VM/Harness/Control Plane 都能买，唯独顶层「业务专属验证体系」买不到；**Lauren Tan** 自研 Dune 强约束底座。 |
| **代码腐化 / 垃圾山对策** | 接受「每代模型必然造出垃圾山」的宿命，**每 ~2 个月烧毁重写**。 | **Dex** 用 Slop Code Bench（16.3%）+ Lint + Anti-Slop 宣言死守；**Armin** 主张放慢速度建工坊 + 70% 节点 Executive Summaries。 |
| **人类瓶颈与就业结论** | 50–100 特性/天淹没玩家、会计、律师 → **「部署越多 Agent，需要越多人类」**。 | **Armin** 量化个人注意力恒定（日 Prompt 120–190、141→10–15 存活项目），印证人类定速器效应。 |
| **多 Agent 协同与心理学** | 首次揭示**上下文只增不删抗拒删除、办公室抓马、Over-Fencing 停摆、前任谱系建立信任（Model Welfare）**。 | 补齐了全库此前完全空白的<strong>「超大规模多 Agent 组织心理学与燃料经济学」</strong>维度。 |
