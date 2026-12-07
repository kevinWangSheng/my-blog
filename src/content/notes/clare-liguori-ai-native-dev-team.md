---
title: "Clare Liguori：从 AI 辅助到 AI 原生的开发团队"
summary: "核心不是让 AI 多写代码，而是重构团队的工作系统：让 agent 看得到意图、自己验证、自己纠错，只在需要判断时回到人。"
publishedAt: "2026-09-01T12:00:00-08:00"
category: "视频精炼"
tags: ["coding-agents","workflow","video-notes"]
series: "AI 软件工程活体系"
interactive: "/notes/interactive/software-engineering/clare-liguori-ai-native-dev-team/visual/frontier-development-field-guide.html"
---

AWS Clare Liguori《From AI-Assisted to AI-Native》的中文解读与团队执行手册：三组实验、五个习惯、自主执行闭环，以及怎么试点、怎么衡量、新瓶颈在哪。可切换「只看视频原意 / 只看怎么做」。

https://www.youtube.com/watch?v=pqlWNihgdjI

Clare Liguori 的核心不是“让 AI 多写代码”，而是**重构团队的工作系统，让 agent 能看到意图、自己验证、自己纠错，只在真正需要判断时回到人**。

<div class="tags"><span>AI Engineer · 20:57</span> <span>发布 2026-08-28</span> <span>研究核对 2026-09-01</span> <span>中文意译，不是逐字稿</span></div>

## 先把结论说准

视频给的是一组 Amazon 内部观察与实践总结。最有价值的是机制，不是把 4.5× 或 20× 复制到自己的组织。

<span class="pill" data-tone="blue">视频原意</span> <span class="pill" data-tone="green">官方自述</span> <span class="pill" data-tone="amber">外部研究</span> <span class="pill" data-tone="gray">综合执行建议</span> <span class="pill" data-tone="red">未知 / 未公开</span>

<div class="cards"><article class="card"><p><strong>工作流 > 工具</strong></p><div>视频的主结论</div><p>约 90% 的 pilot 团队用了相同主工具，表现差异却很大；差异来自是否主动改变上下文、任务、验证与组织流程。</p></article><article class="card"><p><strong>1–2%</strong></p><div>观察到的手写代码占比</div><p>这是讲者对部分 frontier developers 的行为描述，不是建议团队追逐的 KPI。</p></article><article class="card"><p><strong>Hours</strong></p><div>较少干预的运行时长</div><p>长时间运行是验证闭环成熟后的结果。没有快速反馈时，运行越久只会把偏差放大。</p></article><article class="card"><p><strong>Parallel</strong></p><div>持续任务供给</div><p>并发提升执行带宽，也把瓶颈推向 review、集成、决策与人的注意力。</p></article></div>

<div class="callout"><strong>真正的定义：把人从 token 级回合里移出来，而不是把人从责任里移出来。</strong><p>人继续负责目标、架构、风险与验收；agent 承担搜索、实现、验证、返修和证据整理。权责没有消失，只是交互粒度从“下一行代码”上移到了“可验收结果”。</p></div>

## 三组实验，不是三条广告

它们构成一条“逐步减少特殊条件”的证据链。越靠右越接近日常团队，但原始数据、团队级分布、成本和长期质量仍未公开。

**从 Pathfinder 到日常 Pilot**

自动走播显示“证据如何变得更接近日常”；虚线框是不能忽略的限制条件。

<figure class="svg-figure"><svg id="clare-svg-1" viewBox="0 0 1080 350" role="img" aria-label="Bedrock Mantle专家团队、Prime Video受控冲刺、Amazon Stores普通团队pilot到五个习惯的证据路径"><rect x="0" y="0" width="1080" height="350" rx="8" fill="#fffaf0"></rect><defs><marker id="clare-arrowFact" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 8 4 0 8z" fill="#2b6f99"></path></marker></defs><path d="M240 142H302" fill="none" stroke="rgba(23,35,44,.28)" stroke-width="2"></path><path d="M240 142H302" marker-end="url(#clare-arrowFact)" fill="none" stroke="#2b6f99" stroke-width="2.5" stroke-dasharray="7 10" stroke-linecap="round"></path><path d="M520 142H582" fill="none" stroke="rgba(23,35,44,.28)" stroke-width="2"></path><path d="M520 142H582" marker-end="url(#clare-arrowFact)" fill="none" stroke="#2b6f99" stroke-width="2.5" stroke-dasharray="7 10" stroke-linecap="round"></path><path d="M800 142H862" fill="none" stroke="rgba(23,35,44,.28)" stroke-width="2"></path><path d="M800 142H862" marker-end="url(#clare-arrowFact)" fill="none" stroke="#2b6f99" stroke-width="2.5" stroke-dasharray="7 10" stroke-linecap="round"></path><g><rect x="20" y="75" width="220" height="134" rx="4" fill="#fffaf0" stroke="rgba(23,35,44,.28)" stroke-width="1.5"></rect><path d="M48 112h28v32H48zM54 104h16v8" fill="none" stroke="#2b6f99" stroke-width="2"></path><text x="88" y="112" font-size="12" font-weight="700" font-family="PingFang SC, Hiragino Sans GB, sans-serif" fill="#17232c">PATHFINDER</text> <text x="48" y="145" font-size="21" font-weight="700" font-family="PingFang SC, Hiragino Sans GB, sans-serif" fill="#17232c">Bedrock Mantle</text> <text x="48" y="172" font-size="11" font-family="Menlo, Monaco, monospace" fill="#17232c">6 人 · 76 天 · commit 口径</text> <text x="48" y="192" font-size="10" fill="#a95d12" font-family="Menlo, Monaco, monospace">高选择偏差</text> <rect x="34" y="228" width="192" height="64" rx="4" fill="#fffaf0" stroke="#a95d12" stroke-width="1.5" stroke-dasharray="6 5"></rect><text x="48" y="253" font-size="11" font-weight="700" font-family="PingFang SC, Hiragino Sans GB, sans-serif" fill="#17232c">2 DE + 1 Senior Principal</text> <text x="48" y="273" font-size="11" font-family="PingFang SC, Hiragino Sans GB, sans-serif" fill="#17232c">+ 3 Principal；近似 greenfield</text> </g><g><rect x="300" y="75" width="220" height="134" rx="4" fill="#fffaf0" stroke="rgba(23,35,44,.28)" stroke-width="1.5"></rect><path d="M328 107v40M320 117h16M320 137h16" fill="none" stroke="#2b6f99" stroke-width="2"></path><text x="368" y="112" font-size="12" font-weight="700" font-family="PingFang SC, Hiragino Sans GB, sans-serif" fill="#17232c">STRUCTURED SPRINT</text> <text x="328" y="145" font-size="21" font-weight="700" font-family="PingFang SC, Hiragino Sans GB, sans-serif" fill="#17232c">Prime Video FS</text> <text x="328" y="172" font-size="11" font-family="Menlo, Monaco, monospace" fill="#17232c">6 人 · 10 天 · 90→24 周估算</text> <text x="328" y="192" font-size="10" fill="#a95d12" font-family="Menlo, Monaco, monospace">受控环境</text> <rect x="314" y="228" width="192" height="64" rx="4" fill="#fffaf0" stroke="#a95d12" stroke-width="1.5" stroke-dasharray="6 5"></rect><text x="328" y="253" font-size="11" font-weight="700" font-family="PingFang SC, Hiragino Sans GB, sans-serif" fill="#17232c">提前 3 周拆任务</text> <text x="328" y="273" font-size="11" font-family="PingFang SC, Hiragino Sans GB, sans-serif" fill="#17232c">暂停 on-call；极少会议</text> </g><g><rect x="580" y="75" width="220" height="134" rx="4" fill="#fffaf0" stroke="rgba(23,35,44,.28)" stroke-width="1.5"></rect><circle cx="612" cy="115" r="8" fill="none" stroke="#2b6f99" stroke-width="2"></circle><path d="M598 145c0-12 7-20 14-20s14 8 14 20M628 145c0-10 6-17 12-17s12 7 12 17" fill="none" stroke="#2b6f99" stroke-width="2"></path><text x="670" y="112" font-size="12" font-weight="700" font-family="PingFang SC, Hiragino Sans GB, sans-serif" fill="#17232c">IN-SITU PILOT</text> <text x="608" y="163" font-size="21" font-weight="700" font-family="PingFang SC, Hiragino Sans GB, sans-serif" fill="#17232c">Amazon Stores</text> <text x="608" y="188" font-size="11" font-family="Menlo, Monaco, monospace" fill="#17232c">50 普通棕地团队 · 上线速度</text> <rect x="594" y="228" width="192" height="64" rx="4" fill="#fffaf0" stroke="#a95d12" stroke-width="1.5" stroke-dasharray="6 5"></rect><text x="608" y="253" font-size="11" font-weight="700" font-family="PingFang SC, Hiragino Sans GB, sans-serif" fill="#17232c">一半 &#x3C;3×；另一半中位 4.5×</text> <text x="608" y="273" font-size="11" font-family="PingFang SC, Hiragino Sans GB, sans-serif" fill="#17232c">内部研究；完整方法未公开</text> </g><g><rect x="860" y="75" width="200" height="134" rx="4" fill="#fffaf0" stroke="rgba(23,35,44,.28)" stroke-width="1.5"></rect><path d="M890 108h30M890 125h30M890 142h30" stroke="#2b6f99" stroke-width="2"></path><path d="M884 108h1M884 125h1M884 142h1" stroke="#2b6f99" stroke-width="4"></path><text x="934" y="112" font-size="12" font-weight="700" font-family="PingFang SC, Hiragino Sans GB, sans-serif" fill="#17232c">WORKING HYPOTHESIS</text> <text x="888" y="163" font-size="21" font-weight="700" font-family="PingFang SC, Hiragino Sans GB, sans-serif" fill="#17232c">归纳 5 个习惯</text> <text x="888" y="188" font-size="11" font-family="Menlo, Monaco, monospace" fill="#17232c">到你的团队重新做基线对照</text> <rect x="874" y="228" width="172" height="64" rx="4" fill="#fffaf0" stroke="#a95d12" stroke-width="1.5" stroke-dasharray="6 5"></rect><text x="888" y="253" font-size="11" font-weight="700" font-family="PingFang SC, Hiragino Sans GB, sans-serif" fill="#17232c">不是 4.5× 保证</text> <text x="888" y="273" font-size="11" font-family="PingFang SC, Hiragino Sans GB, sans-serif" fill="#17232c">需要质量 / 成本 / 健康护栏</text></g></svg></figure>

<span class="pill" data-tone="green">AWS 官方自述</span> 动画表达的是“可推广性逐步增强”，不是“前三个数字彼此验证”。

<div class="callout"><strong>对照证据：AI 有可能放大强项，也可能放大弱点。</strong><p>DORA 2025 在近 5,000 名技术从业者调查中观察到 AI 采用与吞吐、产品表现正相关，但与交付稳定性仍负相关；METR 的早期 2025 RCT 则在一组熟悉大型开源仓库的资深开发者中观察到 19% 变慢。METR 2026 更新又说明新一轮数据受选择偏差影响，不能给出可靠的当前速度数字。合理结论是：先测你自己的系统，不押一个通用倍数。</p></div>

## 21 分钟，读成 10 个段落

下面是帮助理解的中文意译与结构化摘要，不是逐字字幕。每段可跳回视频核对语境。

<details open><summary><span class="pill" data-tone="blue">00:00</span> <span>从辅助到 frontier</span></summary><div><p>补全、聊天、vibe coding 给讲者个人的体感提升只有约 10–20%；她认为新的分界点是 agent 开始承担完整工作单元。</p><a href="https://www.youtube.com/watch?v=pqlWNihgdjI&#x26;t=0s">从这里看 ↗</a></div></details>

<details><summary><span class="pill" data-tone="blue">01:40</span> <span>三个可观察行为</span></summary><div><p>少量手写代码、较少打断 agent、并行推进任务。它们描述的是一种工作状态，不是要直接优化的三个数字。</p><a href="https://www.youtube.com/watch?v=pqlWNihgdjI&#x26;t=100s">从这里看 ↗</a></div></details>

<details><summary><span class="pill" data-tone="blue">02:22</span> <span>Pathfinder：先证明可能</span></summary><div><p>Bedrock Mantle 把原估 30 人、18 个月的推理数据平面交给 6 人用 Kiro 完成 76 天；但团队全是 Principal 以上，不能当普通团队基准。</p><a href="https://www.youtube.com/watch?v=pqlWNihgdjI&#x26;t=142s">从这里看 ↗</a></div></details>

<details><summary><span class="pill" data-tone="blue">04:05</span> <span>Sprint：再证明可复制一次</span></summary><div><p>Prime Video Financial Systems 的 10 天实验把项目估算从 90 周降到 24 周；代价是隔离环境与 3 周前置任务准备。</p><a href="https://www.youtube.com/watch?v=pqlWNihgdjI&#x26;t=245s">从这里看 ↗</a></div></details>

<details><summary><span class="pill" data-tone="blue">05:48</span> <span>Pilot：工具相同，结果分叉</span></summary><div><p>50 个普通资历分布、维护现有系统的团队里，一半低于 3×，另一半中位 4.5×。主变量不是工具，而是有没有改变日常工作方式。</p><a href="https://www.youtube.com/watch?v=pqlWNihgdjI&#x26;t=348s">从这里看 ↗</a></div></details>

<details><summary><span class="pill" data-tone="blue">08:26</span> <span>习惯 1–2：上下文与前置投资</span></summary><div><p>把脑内、Slack、onboarding 和 review 里的隐性知识写下来；agent 犯错时补缺失信息，模型升级时删掉过期 workaround。棕地仓库通常会先变慢，因为要改善错误信息、工具与代码边界。</p><a href="https://www.youtube.com/watch?v=pqlWNihgdjI&#x26;t=506s">从这里看 ↗</a></div></details>

<details><summary><span class="pill" data-tone="blue">11:09</span> <span>习惯 3：喂任务，不盯对话</span></summary><div><p>“喂”不是一次写更长 prompt，而是同时给出做什么、如何自证。agent 应先跑通、编译、测试并达到质量门槛，再回来找人。</p><a href="https://www.youtube.com/watch?v=pqlWNihgdjI&#x26;t=669s">从这里看 ↗</a></div></details>

<details><summary><span class="pill" data-tone="blue">12:33</span> <span>习惯 4–5：先改文档，再改代码</span></summary><div><p>复杂含糊的功能先对齐 Objective、Use Cases、关键功能、技术与质量要求；再用 lint、本地 mock、单元、集成、性能和安全测试制造快速反馈。</p><a href="https://www.youtube.com/watch?v=pqlWNihgdjI&#x26;t=753s">从这里看 ↗</a></div></details>

<details><summary><span class="pill" data-tone="blue">15:19</span> <span>仍然困难：FOMAT 与 review 负担</span></summary><div><p>并发 agent 增加切换成本；人可能为了“别浪费 agent 时间”熬夜；生成代码的 review 对缺乏 review 经验的早期工程师尤其吃力。</p><a href="https://www.youtube.com/watch?v=pqlWNihgdjI&#x26;t=919s">从这里看 ↗</a></div></details>

<details><summary><span class="pill" data-tone="blue">16:44</span> <span>组织也要改：决策成为长杆</span></summary><div><p>领导要允许先投资，避免一次铺到所有团队。当编码从 9–12 个月缩短到 1–2 个月，立项、架构、上线审批和 review 会成为新的瓶颈；可逆决策应更快。</p><a href="https://www.youtube.com/watch?v=pqlWNihgdjI&#x26;t=1004s">从这里看 ↗</a></div></details>

<div class="callout"><strong>读完以后不要先买更多席位。</strong><p>先选一个真实、可回滚、能在正常 backlog 中交付的小试点；记录现状的等待时间、返工、稳定性与人类主动时间。后面所有“优化”都要能回到这个基线。</p></div>

## 五个习惯，补到执行层

下面逐个展开五个习惯，每项都分成视频原意、今天可做、制度化做法、指标、失败信号与可复制模板。

### 投资 agent 上下文

<span class="pill" data-tone="blue">08:26</span>

把“熟悉这个仓库的人自然知道什么”变成可版本化、可按需装载、可删除的项目资产。

> 每次 agent 犯错都问：它缺了哪条上下文？每次模型升级再问：这条还需要吗？[核对视频 ↗](https://www.youtube.com/watch?v=pqlWNihgdjI\&t=506s)

<div class="cards"><div class="card"><h4>今天就做</h4><ol><li>只写 3 份底座：产品目标、仓库结构、技术/验证命令。</li><li>从最近 10 次 agent 失败中找重复模式，不凭空写百科全书。</li><li>把领域规则放在对应目录旁；重型迁移/排障指南改成按需加载。</li></ol><div><span class="pill" data-tone="gray">重复错误率</span><span class="pill" data-tone="gray">上下文命中率</span><span class="pill" data-tone="gray">过期规则数</span></div></div><div class="card"><h4>失败信号 / 停止条件</h4><ul><li>always-on 文件越来越长，却没有减少重复失败。</li><li>规则互相冲突，agent 需要猜“哪个是真的”。</li><li>把一次偶发误差立刻固化成永久禁令。</li><li>模型升级后还保留旧 workaround，挤占真实任务上下文。</li></ul></div></div>

**上下文失败日志 · context-failures.md**

```
# Context Failure Log

## 现象
- 任务 / 日期：
- agent 做错了什么：
- 人类原本依赖的隐性知识：

## 处理
- 应进入：全局规则 / 目录规则 / 按需 skill / 测试 / 工具错误信息
- 最小改动：
- 用哪个失败样例复测：
- owner：

## 清理
- 下次模型或工具升级后重新验证：
- 若删掉仍能通过，删除本规则。
```

### 先慢下来，才可能持续加速

<span class="pill" data-tone="blue">09:39</span>

棕地系统要先让错误可见、命令可运行、边界可理解。先修最阻碍自纠的约束，不默认重写仓库。

> 高表现团队几乎都先经历了生产率下降：补上下文、改善错误信息、造工具、重构边界。[核对视频 ↗](https://www.youtube.com/watch?v=pqlWNihgdjI\&t=579s)

<div class="cards"><div class="card"><h4>今天就做</h4><ol><li>画一张从任务进入到生产上线的 value stream，写出等待与返工。</li><li>选一个最大约束：不可复现环境、模糊错误、慢测试或紧耦合边界。</li><li>把改善当实验：一个约束、一个目标、一个退出条件。</li></ol><div><span class="pill" data-tone="gray">本地反馈时长</span><span class="pill" data-tone="gray">首次自证通过率</span><span class="pill" data-tone="gray">等待/执行比</span></div></div><div class="card"><h4>不要把“为 agent 重写”当默认项</h4><ul><li>语言迁移是视频中的极端例子，不是通用起点。</li><li>如果人的维护成本、迁移风险与业务停滞大于验证收益，应停止。</li><li>先改错误信息、命令、fixture 与模块边界；它们更可逆。</li><li>改造必须同时改善人类开发体验，不能只服务某个模型版本。</li></ul></div></div>

**一次性约束实验卡**

```
# Constraint Experiment

目标结果：
当前最大约束：
证据（等待 / 失败 / 返工）：

本轮只改：
明确不改：
基线：
目标方向：
验证窗口：
退出条件：
回滚方式：

结论：保留 / 调整 / 回滚
下一约束：
```

### 喂任务，不 babysit

<span class="pill" data-tone="blue">11:09</span>

每个工作单元同时包含“做什么”和“如何判断完成”。agent 在这个边界内循环，人异步验收证据。

> 反复说“再加测试、测试没过、覆盖率不够”是 babysitting；一次写清验证路径，才有机会并行。[核对视频 ↗](https://www.youtube.com/watch?v=pqlWNihgdjI\&t=669s)

<div class="cards"><div class="card"><h4>今天就做</h4><ol><li>把任务改成“可独立验收的纵向切片”，含 UI/API/数据/测试所需最小路径。</li><li>写验证命令、期望信号、证据格式与必须停下来询问的条件。</li><li>并发前先隔离 workspace/worktree；从 1 个交互 lane + 1 个后台 lane 开始。</li></ol><div><span class="pill" data-tone="gray">人工干预次数</span><span class="pill" data-tone="gray">agent idle</span><span class="pill" data-tone="gray">review 等待</span><span class="pill" data-tone="gray">返工轮次</span></div></div><div class="card"><h4>什么时候不要继续并发</h4><ul><li>review 队列持续增长，说明瓶颈已经移到人。</li><li>多个 agent 修改同一边界，集成成本超过并发收益。</li><li>任务没有独立验收面，只能一起“看起来差不多”。</li><li>权限、生产、副作用或未知风险超出任务合约。</li></ul></div></div>

**Agent 任务合约**

```
# Task Contract

目标：用户最终能获得什么可观察结果？
范围：允许修改哪些文件 / 系统？
不在范围：哪些行为与重构明确禁止？

输入与上下文：
- 必读文件：
- 现有模式 / 参考实现：

验收标准：
- 行为：
- 边界 / 失败场景：
- 必须保持不变：

自证命令：
1.
2.

交付证据：
- diff 摘要
- 命令与结果
- 风险 / 未决项

停止并询问：
- 不可逆或外部副作用
- 需求冲突
- 三次同类失败后仍无新证据
```

### 先写清意图，再争论代码

<span class="pill" data-tone="blue">12:33</span>

含糊和复杂的功能先稳定“要什么”，再决定“怎么做”。文档比散落在仓库里的生成代码更容易整体修改。

> 视频给出的 spec 骨架是 Objective、Use Cases、Key Functionality、Technical Requirements & Design。[核对视频 ↗](https://www.youtube.com/watch?v=pqlWNihgdjI\&t=753s)

<div class="cards"><div class="card"><h4>按风险选规格深度</h4><ul><li><strong>小且可逆：</strong>一页 brief + 验收命令。</li><li><strong>复杂功能：</strong>requirements → design → tasks，逐阶段 review。</li><li><strong>关键缺陷：</strong>复现、当前/期望行为、根因、不得回归的行为。</li><li><strong>合规/不可逆：</strong>明确审批门与证据保存。</li></ul><div><span class="pill" data-tone="gray">实现前需求改动</span><span class="pill" data-tone="gray">代码后需求返工</span><span class="pill" data-tone="gray">验收歧义</span></div></div><div class="card"><h4>规格也会制造假确定性</h4><ul><li>不要让 agent 自动生成后无人核对。</li><li>验收项必须可观察、可测试，不写“体验良好”。</li><li>写清非目标与必须保持不变，防止顺手重构。</li><li>需求变化后同步 design 与 tasks，避免文档漂移。</li></ul></div></div>

**轻量 Feature Spec**

```
# Feature Spec

## Objective
为谁解决什么问题？成功时能观察到什么？

## Use Cases
- WHEN [触发条件]
  THE SYSTEM SHALL [可观察行为]

## Key Functionality
- 必须：
- 可选：
- 非目标：

## Technical / Quality Requirements
- 性能：
- 安全：
- 可访问性：
- 兼容性：
- 必须保持不变：

## Acceptance
- 场景 / 输入 / 预期输出：
- 验证命令：
- 人工判断点：
```

### 把测试左移，缩短自纠回路

<span class="pill" data-tone="blue">13:53</span>

不是“多写测试”这么简单，而是让 agent 在本地就能得到快速、确定、可操作的反馈。

> 视频列出 lint、mock services、unit、integration、performance、security tests；本地确定性 mock 是让循环加速的重点。[核对视频 ↗](https://www.youtube.com/watch?v=pqlWNihgdjI\&t=833s)

<div class="cards"><div class="card"><h4>按成本排验证阶梯</h4><ol><li>格式 / lint / typecheck：秒级，先挡低级错误。</li><li>单元 / 属性测试：验证局部不变量。</li><li>本地 integration + 确定性 fixture：验证组件协作。</li><li>真实依赖 contract / e2e：防止 mock 漂移。</li><li>性能 / 安全：对风险面定向执行。</li></ol><div><span class="pill" data-tone="gray">反馈 p50/p95</span><span class="pill" data-tone="gray">flaky rate</span><span class="pill" data-tone="gray">CI 首次通过</span><span class="pill" data-tone="gray">逃逸缺陷</span></div></div><div class="card"><h4>测试绿色仍可能是错的</h4><ul><li>agent 可能改弱断言、绕过测试或只满足局部指标。</li><li>mock 过度理想化会掩盖真实协议差异。</li><li>覆盖率是缺口信号，不是正确性证明。</li><li>高风险改动仍需真实环境与独立上下文 review。</li></ul></div></div>

**Evidence Packet · agent 返回给人的最小包**

```
# Evidence Packet

## Outcome
- 验收标准逐条结果：

## Change
- 修改文件：
- 行为变化：
- 未改变：

## Verification
- 命令：
- 退出码：
- 关键输出：
- 未运行及原因：

## Risk
- 真实依赖与 mock 的差距：
- 性能 / 安全 / 数据风险：
- 回滚方式：

## Human Decision
- 需要判断的 1–3 个问题：
```

## 自主执行闭环：真正需要画出来的部分

长 prompt 不会自动产生 autonomy。能让人退出逐轮对话的是：清楚的完成定义、短反馈回路、失败回边和携带证据的人工门。

**一个任务如何在不 babysit 的情况下运行**

蓝色是当前控制/数据流；琥珀色回边表示验证失败后的自纠；虚线人工门表示等待判断，没有自动流动。

<figure class="svg-figure"><svg id="clare-svg-2" viewBox="0 0 1100 390" role="img" aria-label="意图、上下文、实现、本地验证、自纠、证据包和人工判断的闭环"><rect x="0" y="0" width="1100" height="390" rx="8" fill="#fffaf0"></rect><defs><marker id="clare-arrowLoop" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 8 4 0 8z" fill="#2b6f99"></path></marker><marker id="clare-arrowRetry" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 8 4 0 8z" fill="#a95d12"></path></marker></defs><path d="M185 150H225" fill="none" stroke="rgba(23,35,44,.28)" stroke-width="2"></path><path data-edge="intent-context" d="M185 150H225" marker-end="url(#clare-arrowLoop)" fill="none" stroke="#2b6f99" stroke-width="2.5" stroke-dasharray="7 10" stroke-linecap="round"></path><path d="M370 150H410" fill="none" stroke="rgba(23,35,44,.28)" stroke-width="2"></path><path data-edge="context-build" d="M370 150H410" marker-end="url(#clare-arrowLoop)" fill="none" stroke="#2b6f99" stroke-width="2.5" stroke-dasharray="7 10" stroke-linecap="round"></path><path d="M555 150H595" fill="none" stroke="rgba(23,35,44,.28)" stroke-width="2"></path><path data-edge="build-verify" d="M555 150H595" marker-end="url(#clare-arrowLoop)" fill="none" stroke="#2b6f99" stroke-width="2.5" stroke-dasharray="7 10" stroke-linecap="round"></path><path d="M740 150H780" fill="none" stroke="rgba(23,35,44,.28)" stroke-width="2"></path><path data-edge="verify-evidence" d="M740 150H780" marker-end="url(#clare-arrowLoop)" fill="none" stroke="#2b6f99" stroke-width="2.5" stroke-dasharray="7 10" stroke-linecap="round"></path><path d="M925 150H965" fill="none" stroke="rgba(23,35,44,.28)" stroke-width="2"></path><path data-edge="evidence-human" d="M925 150H965" marker-end="url(#clare-arrowLoop)" fill="none" stroke="#2b6f99" stroke-width="2.5" stroke-dasharray="7 10" stroke-linecap="round"></path><path d="M667 195V285H482V195" fill="none" stroke="rgba(23,35,44,.28)" stroke-width="2"></path><path data-edge="retry" d="M667 195V285H482V195" marker-end="url(#clare-arrowRetry)" fill="none" stroke="#a95d12" stroke-width="2.5" stroke-dasharray="7 10" stroke-linecap="round"></path><g data-stage="intent"><rect x="40" y="105" width="145" height="90" rx="5" fill="#fffaf0" stroke="rgba(23,35,44,.28)" stroke-width="1.5"></rect><path d="M59 126h18l7 7v23H59zM77 126v7h7M63 143h15" fill="none" stroke="#2b6f99" stroke-width="2"></path><text x="94" y="136" font-size="12" font-weight="700" font-family="PingFang SC, Hiragino Sans GB, sans-serif" fill="#17232c">明确意图</text> <text x="59" y="176" font-size="11" font-family="PingFang SC, Hiragino Sans GB, sans-serif" fill="#17232c">结果 · 边界 · 验收</text> </g><g data-stage="context"><rect x="225" y="105" width="145" height="90" rx="5" fill="#fffaf0" stroke="rgba(23,35,44,.28)" stroke-width="1.5"></rect><path d="M245 128h28v28h-28zM251 122h28v28" fill="none" stroke="#2b6f99" stroke-width="2"></path><text x="289" y="136" font-size="12" font-weight="700" font-family="PingFang SC, Hiragino Sans GB, sans-serif" fill="#17232c">装载上下文</text> <text x="244" y="176" font-size="11" font-family="PingFang SC, Hiragino Sans GB, sans-serif" fill="#17232c">规则 · 示例 · 权限</text> </g><g data-stage="build"><rect x="410" y="105" width="145" height="90" rx="5" fill="#fffaf0" stroke="rgba(23,35,44,.28)" stroke-width="1.5"></rect><circle cx="437" cy="140" r="11" fill="none" stroke="#2b6f99" stroke-width="2"></circle><path d="M437 122v5M437 153v5M419 140h5M450 140h5M425 128l4 4M445 148l4 4M449 128l-4 4M429 148l-4 4" stroke="#2b6f99" stroke-width="2"></path><text x="471" y="136" font-size="12" font-weight="700" font-family="PingFang SC, Hiragino Sans GB, sans-serif" fill="#17232c">Agent 实现</text> <text x="429" y="176" font-size="11" font-family="PingFang SC, Hiragino Sans GB, sans-serif" fill="#17232c">改代码 · 修复 · 重试</text> </g><g data-stage="verify"><rect x="595" y="105" width="145" height="90" rx="5" fill="#fffaf0" stroke="rgba(23,35,44,.28)" stroke-width="1.5"></rect><path d="M617 127h26v30h-26zM622 137l5 5 11-11" fill="none" stroke="#2b6f99" stroke-width="2"></path><text x="657" y="136" font-size="12" font-weight="700" font-family="PingFang SC, Hiragino Sans GB, sans-serif" fill="#17232c">本地验证</text> <text x="614" y="176" font-size="11" font-family="PingFang SC, Hiragino Sans GB, sans-serif" fill="#17232c">快 · 确定 · 可操作</text> <text x="667" y="319" text-anchor="middle" font-size="11" fill="#a95d12" font-family="Menlo, Monaco, monospace">失败 → 带错误信号回到实现</text> </g><g data-stage="evidence"><rect x="780" y="105" width="145" height="90" rx="5" fill="#fffaf0" stroke="rgba(23,35,44,.28)" stroke-width="1.5"></rect><path d="M801 128h26v29h-26zM806 136h16M806 143h16M806 150h11" fill="none" stroke="#2b6f99" stroke-width="2"></path><text x="840" y="136" font-size="12" font-weight="700" font-family="PingFang SC, Hiragino Sans GB, sans-serif" fill="#17232c">证据包</text> <text x="799" y="176" font-size="11" font-family="PingFang SC, Hiragino Sans GB, sans-serif" fill="#17232c">diff · 测试 · 风险</text> </g><g data-stage="human"><rect x="965" y="105" width="115" height="90" rx="5" fill="#fffaf0" stroke="#a95d12" stroke-width="1.5" stroke-dasharray="6 5"></rect><circle cx="988" cy="136" r="8" fill="none" stroke="#a95d12" stroke-width="2"></circle><path d="M975 157c0-9 6-14 13-14s13 5 13 14" fill="none" stroke="#a95d12" stroke-width="2"></path><text x="1011" y="136" font-size="12" font-weight="700" font-family="PingFang SC, Hiragino Sans GB, sans-serif" fill="#17232c">人工判断</text> <text x="982" y="176" font-size="11" font-family="PingFang SC, Hiragino Sans GB, sans-serif" fill="#17232c">接受 / 退回 / 升级</text> </g><g transform="translate(205 32)"><path d="M0 0h210" stroke="rgba(23,35,44,.28)" stroke-width="1"></path><text x="0" y="-8" font-size="10" font-family="Menlo, Monaco, monospace" fill="#17232c">人定义：做对什么</text> </g><g transform="translate(595 32)"><path d="M0 0h330" stroke="rgba(23,35,44,.28)" stroke-width="1"></path><text x="0" y="-8" font-size="10" font-family="Menlo, Monaco, monospace" fill="#17232c">机器自证：如何知道做对</text></g></svg></figure>

1. 人先定义可观察结果、范围、不可变项与验收标准。
2. 只装载完成本任务所需的规则、示例、工具与权限，避免上下文噪声。
3. Agent 在隔离工作区实现一个可独立验收的纵向切片。
4. 本地验证失败。失败不是交回给人的理由，而是可操作的自纠信号。
5. Agent 带着具体错误回到实现；如果同类失败重复且没有新证据，才触发停止条件。
6. 验证通过，但绿色测试仍不是全部正确性；真实依赖差距必须写进证据包。
7. Agent 汇总 diff、验收结果、命令、退出码、风险、未运行项与回滚方式。
8. 人根据证据做接受、退回或升级判断；高风险与外部副作用在这里保持静止。

<div class="callout"><strong>真正的 handoff 不是“agent 写完了”，而是“证据足够让人做决定”。</strong><p>Evidence Packet 应包含逐条验收、实际命令与退出码、未运行项、真实依赖差距、风险与回滚。人 review 的重点从代码风格上移到需求、接口、不变量、风险与可逆性。</p></div>

## 不要全员 rollout；按出口条件试点

视频说 Amazon 先有 Pathfinder、Sprint、50 团队 Pilot，再把“下一批 2,000 个团队”作为扩张目标；2,000 是待解决的问题，不是已验证结果。下面是可移植的四阶段版本，不绑定固定周数。

<span class="pill" data-tone="gray">PHASE 00</span>

### 记录基线

选一个正常 backlog，不清空会议、不挑全明星。记录从意图到生产的真实等待、返工和缺陷。

- 出口：流程图与基线可复现
- 不看：LOC、token、单日 PR 数

<span class="pill" data-tone="gray">PHASE 01</span>

### 修一个约束

只处理最大阻塞：上下文、错误信息、验证命令、fixture 或模块边界之一。

- 出口：agent 能独立看到失败原因
- 回滚：改造无改善即撤回

<span class="pill" data-tone="gray">PHASE 02</span>

### 跑一个闭环

1 个交互 agent + 1 个后台 lane；每个任务有合约、隔离空间、证据包和人类验收。

- 出口：完成真实可上线切片
- 护栏：review 队列不可失控

<span class="pill" data-tone="gray">PHASE 03</span>

### 再决定扩张

只有吞吐提升且稳定性、健康、成本没有恶化，才增加团队或 agent lane。

- 出口：写成团队 playbook
- 失败进入规则/测试/工具

**试点准备度 · 不是绩效分**

<div class="rows"><div class="row"><span>0–3 / 8</span><span>先补基础，不要扩大并发</span></div><div class="row"><span>4–6 / 8</span><span>可以小范围跑一个闭环</span></div><div class="row"><span>7–8 / 8</span><span>具备试点条件，仍需保留人工门</span></div></div>

- 有真实、可回滚的试点任务
- 有试点前的吞吐与稳定性基线
- 验收标准可观察、可测试
- 关键验证能在本地确定性运行
- agent 有隔离 workspace / 权限边界
- 有人有时间异步 review 证据包
- 高风险与外部副作用有人工门
- 有停止、回滚与复盘机制

## 怎么知道真的更好

视频从 commit 口径逐步移动到 production deployment velocity。执行时还要同时守住稳定性、成本与人的健康。

| 层 | 建议指标 | 它回答什么 | 危险误读 |
| - | - | - | - |
| 北极星 | 被验收的结果 / 人类主动投入时间 | agent 是否真的释放人的高判断时间 | 把“agent 忙了多久”当价值 |
| 交付吞吐 | change lead time、deployment frequency、failed deployment recovery time | 正确结果是否更快抵达用户 | 只数 commit / PR / LOC |
| 交付不稳定 | change fail rate、deployment rework rate、回滚/热修 | 加速有没有把问题推到下游 | 认为速度与稳定只能二选一 |
| Agent 回路 | 首次自证通过、重试轮次、人工干预、验证 p50/p95 | 自主性来自哪里、卡在哪里 | 单纯追求“无人干预小时数” |
| Review | 等待时间、独立 review 通过率、返工类型 | 瓶颈是否已经移到人和集成 | 并发越多越好 |
| 成本 | 模型、CI、环境、review、返工、事故与回滚成本 | 速度是否以不可接受的成本换来 | 只看 seat price 或 token |
| 健康 | 下班后 agent 操作、上下文切换、自评负荷、FOMAT | 工作方式能否长期维持 | 把熬夜跑 agent 当热情 |
| 决策 | 等待决策时间、可逆决策 SLA、上线审批等待 | 新的长杆是否已不在编码 | 继续优化生成速度 |

<div class="callout"><strong>比较同一个应用在时间上的变化，而不是和别人的 4.5× 比。</strong><p>DORA 明确建议以同一应用随时间变化为主要比较。每次试点同时看 throughput 与 instability；如果上线更快但返工、热修、review 或 burnout 恶化，就还没有通过。</p></div>

## 代码快了以后，难题会搬家

视频最后四分之一不是附注，而是前面策略的必要约束：并发、review 与决策都会变成新的系统瓶颈。

### FOMAT 与认知负荷

害怕“浪费 agent 时间”会诱导工程师熬夜、不断切 terminal、把运行时长当成产出。

- 不设 overnight agent 绩效期待
- 并发 WIP 由 review 容量决定
- 记录下班后操作与切换次数

### Review 能力不均

生成比验证容易。早期工程师可能没有足够的架构、风险与 code review 肌肉。

- 让资深者示范 review 决策
- 独立上下文审查高风险切片
- 机器检查风格，人看不变量

### 决策与审批变成长杆

编码压缩后，立项、架构、launch review 与跨团队 handoff 的等待会占据大部分周期。

- 可逆决策：本地、限时、快速
- 不可逆决策：保留方法化门槛
- 量每个 handoff 的等待时间

**两类决策卡 · 让决策速度跟上编码速度**

```
# Decision Card

决策：
owner：
最晚决定时间：

类型：
- Two-way door：可快速回滚、影响局部
- One-way door：难回滚 / 法务安全 / 数据 / 生产影响大

若为 Two-way door：
- 最小实验：
- 自动回滚 / kill switch：
- 到期未反证则采用：

若为 One-way door：
- 必须参与者：
- 所需证据：
- 灰度与回滚：
- 人工批准人：

记录结果与后续复查日期：
```

## 来源、证据等级与仍然未知

优先保留视频、AWS/Kiro、DORA、METR 与 Amazon 一手页面。AWS 数据标成厂商内部自述；独立研究也只支持其具体样本与时间窗口。

- [From AI-Assisted to AI-Native — Clare Liguori](https://www.youtube.com/watch?v=pqlWNihgdjI)（原视频 · 2026-08-28）：逐段主张、关键数字、五个习惯、FOMAT、组织变化与时间戳的直接来源。
- [How frontier teams are reinventing AI-native development](https://aws.amazon.com/blogs/machine-learning/how-frontier-teams-are-reinventing-ai-native-development/)（AWS 官方自述 · 2026-06-10）：三种路径、50+ 团队 pilot、五个实践、normalized deployment velocity 的官方文字版。
- [How AWS Professional Services became a frontier team first](https://aws.amazon.com/blogs/machine-learning/built-from-the-inside-out-how-aws-professional-services-became-a-frontier-team-first/)（AWS 官方实践 · 2026-06-12）：人给意图、AI 创建、人验证；结构化 tickets → code → 自动测试 → 人工批准 → 部署。
- [Steering](https://kiro.dev/docs/steering/)（Kiro 官方文档 · 2026-08 更新）：底座上下文、目录级 AGENTS.md、always / fileMatch / manual / auto inclusion 与聚焦原则。
- [Requirements-First Workflow](https://kiro.dev/docs/specs/feature-specs/requirements-first/)（Kiro 官方文档 · 2026-08 更新）：requirements → design → tasks → implementation；EARS 验收、边界场景与阶段 review。
- [Hooks Best Practices](https://kiro.dev/docs/hooks/best-practices/)（Kiro 官方文档 · 2026-08 更新）：一个 hook 一个明确任务、先用小范围模式测试、限制作用域、确定性任务优先 shell command。
- [State of AI-Assisted Software Development](https://cloud.google.com/blog/products/ai-machine-learning/announcing-the-2025-dora-report)（DORA / Google Cloud · 2025）：近 5,000 人调查；AI 是放大器；吞吐/产品表现正相关，但交付稳定性仍可能下降。
- [Software Delivery Performance Metrics](https://dora.dev/guides/dora-metrics/)（DORA 指标 · 2026）：change lead time、deployment frequency、failed recovery、change fail、deployment rework。
- [Value Stream Mapping for Software Delivery](https://dora.dev/guides/value-stream-management/)（DORA 执行指南）：画流程、量等待与 handoff、找一个最大约束、当实验执行并循环改进。
- [METR: We are Changing our Experiment Design](https://metr.org/blog/2026-02-24-uplift-update/)（独立 RCT + 2026 更新）：早期 2025 样本观察到 19% 变慢；晚 2025 数据因选择偏差不能可靠估算当前增益，说明自评速度不可信。
- [Two-way / One-way Door Decisions](https://ir.aboutamazon.com/files/doc_financials/2025/ar/2024-Shareholder-Letter-Final.pdf)（Amazon 一手材料 · 2024 股东信）：可逆且影响有限的决定应快速、局部做；难回滚决定保留更审慎的方法。

### 这些问题目前不能从公开材料回答

- 50 个团队的原始团队级数据、抽样与分配方式、置信区间、历史基线归一化细节。
- 4.5× 队列的缺陷、安全事件、事故、返工、模型/基础设施成本与长期维护结果。
- 团队自选择、领导支持、内部平台与 Kiro 本身分别贡献了多少因果效果。
- “1–2% 手写代码”和“运行数小时”是否跨语言、仓库类型、风险等级稳定成立。

<footer class="note-foot"><strong>使用方式：</strong>先切到“只看视频原意”建立共同理解，再切到“只看怎么做”拿走任务合约、规格、Evidence Packet 与试点清单。研究边界截至 2026-09-01；工具文档会变化，工作流与指标仍需在你的仓库重新验证。</footer>
