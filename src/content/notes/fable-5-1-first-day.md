---
title: "Claude Fable 5.1 调研：特性与首日使用反馈"
summary: "同价位的点版本，真正改的是三个部署问题；能力提升集中在长时 agent 与科研；API 三个破坏性变更全是反蒸馏。"
publishedAt: "2026-09-02T12:00:00-08:00"
category: "长文"
tags: ["models","claude","research"]
---
<div class="tags"><span>发布 2026-09-01</span> <span>成稿 2026-09-02 凌晨（发布后约 10 小时）</span> <span>渠道 官方文档 · 212 页系统卡 · HN 917 条评论 · X 21 个账号 · 7 家独立评测 · GitHub · 中文媒体</span></div>

> Fable 5.1 于 2026-09-01 发布。本报告成稿于发布后约 10 小时，社区反馈以「第一天」为主，长期口碑尚未形成。所有数字均标注来源；官方 benchmark 为厂商自报；第三方评测未在本机复现。未核实的内容标为「未确认」。证据原文见 `notes/`。

---

## 0. 一页结论

**Fable 5.1 是什么。** 与 Fable 5 同价位（$10 / $50 per MTok）的点版本升级，与 Mythos 5.1 是**同一个模型**，区别只在安全分类器：Fable 5.1 全平台 GA，Mythos 5.1 只给经审核的网络防御与生命科学机构。

**官方这次主要修的是 Fable 5 上线 12 周暴露的三个部署问题，而不只是刷分：**

| 问题 | Fable 5 的状态 | Fable 5.1 的改法 |
|---|---|---|
| 太贵，企业用量小（Ramp 数据：仅占 Anthropic 企业端 ~6% token） | 缓存读 $1/MTok | 缓存读降到 **$0.25/MTok**（其他 Claude 模型的 1/4 比例），官方测算典型负载 -25%，重 agent 负载 -45% |
| 强制 30 天数据留存，企业合规过不了 | 无 ZDR | 推出 **Enterprise Frontier Safeguards**（数据存客户自己的云，今秋分批上线），过渡期符合资格的企业可用 ZDR |
| 安全分类器误伤（HN 用户：一碰 Linux 就被踢回 Opus） | 上线时高误报 | cyber 干预 **-60%/会话**、允许在源码里找漏洞；bio 误报 **-85%**；渗透测试 / exploit 生成 / 二进制扫描仍回退到 Opus |

背景：Ramp 数据显示 Fable 5 只占 Anthropic 企业端约 6% 的 token（AppSo 引），7 月底发布的 Opus 5 以一半价格在多数基准上追平了它。

**能力提升集中在长任务与科研，通用 benchmark 是小幅增量。** Terminal-Bench-Science 24.7% → 52.6%（翻倍），AutomationBench 17.1% → 31.4%；Terminal-Bench 4.0、HLE、OSWorld、GDPval 涨 1.5–4 个点。独立机构 Artificial Analysis 给出 Intelligence Index 66（榜首，Opus 5 为 63），ARC-AGI-2 90.0%。

**API 层有三个破坏性变更，全部指向反蒸馏：** 禁止强制 tool_choice；thinking 块只有本模型或更新模型可读；**修改对话历史会让 thinking 块失效（"preserved thinking"）**。第三条对 2026-08-31 后新建账号强制执行，未来模型对所有账号强制。自建 harness 里做上下文压缩、注入 reminder、动态改 system prompt 的团队需要改造。

**第一天反馈的分布（HN 917 条评论 + X + 独立评测）：**

- **正面集中在三点**：写作风格与沟通明显变好（Anthropic 员工与 Every、Amp 都把这列为最大惊喜）；长任务与中途 steer 更可靠（Amp、Every、Cognition 迁 Devin 流量）；相对 Opus 5 的 token 效率（Every 测 Slack agent 用一半 token，Snorkel 测成功运行少 58% 输出 token）。
- **负面集中在四点**：价格仍是 Opus 两倍，订阅额度烧得快（HN 与 GitHub issue 报 20–60 分钟烧完 5 小时额度）；思维链依旧不可见、preserved thinking 被开发者视为「draconian」；EU AI Act 要求的文本水印引发质疑；除科研 benchmark 外「看不出一个档次的差距」。
- **最大矛盾点是 token 效率**：Anthropic / Every / Amp / ARC 说更省，Artificial Analysis 说 max effort 下每任务成本比 Fable 5 高 20%（输出 140M token，「非常啰嗦」），HN 用户说额度反而烧得更快。三方说的是不同 effort 与不同负载，见第 3 节分析。

**给选型的一句话：** 缓存命中率高的长时 agent 负载（代码审查、多小时自主任务）是 5.1 的甜点，成本相对 Fable 5 真降；短交互、低缓存命中、或必须跑 max effort 的负载不会更便宜，Opus 5 仍是官方与多家评测推荐的默认起点。

---

## 1. 事实层：官方特性

### 1.1 规格与定价

| 项目 | Fable 5.1 | 对照 |
|---|---|---|
| 模型 ID | `claude-fable-5-1`（Bedrock `anthropic.claude-fable-5-1`） | Mythos 5.1：`claude-mythos-5-1`，仅受信访问 |
| 上下文 / 输出 | 1M（默认即最大）/ 128K | 与 Fable 5、Opus 5 相同 |
| 输入 / 输出 | $10 / $50 per MTok | Opus 5：$5 / $25 |
| 缓存写 5m / 1h | $12.50 / $20 | 不变 |
| **缓存读** | **$0.25**（0.025× 输入价） | Fable 5：$1；Opus 5：$0.50 |
| Batch | $5 / $25 | — |
| 知识截止 | 2026-06（历代最新） | Opus 5：2026-05 |
| Tokenizer | 与 Opus 4.7 起一致 | 比 Opus 4.6 及更早多约 30% token |
| 思考 | adaptive 常开，不可关闭，`display` 默认 `omitted` | 与 Fable 5 相同 |
| 默认 effort | Claude Code `high`；Claude.ai / Cowork `medium` | 五档：low / medium / high / xhigh / max |
| 数据留存 | 30 天；ZDR 仅限 EFS 资格企业在过渡期获授权 | Opus 5 支持 ZDR |
| 其他限制 | 不支持 Priority Tier；US-only 推理 1.1× 定价；非默认 temperature/top_p/top_k 与 prefill 均 400 | — |

来源：`platform.claude.com/docs/en/models/fable-5-1/whats-new-fable-5-1`、`/overview`、anthropic.com/claude/fable。

### 1.2 官方 benchmark

<figure class="svg-figure"><svg viewBox="0 0 900 476" width="100%" role="img" aria-label="七项百分比基准上四个模型的得分，横向分组条形图" style="max-width:100%;height:auto;display:block"><g fill="currentColor" font-size="12" font-family="system-ui,sans-serif"><rect x="250" y="10" width="10" height="10" rx="2" fill="#2a78d6"/><text x="266" y="19">Fable 5.1</text><rect x="357.5" y="10" width="10" height="10" rx="2" fill="#eb6834"/><text x="373.5" y="19">Fable 5</text><rect x="450" y="10" width="10" height="10" rx="2" fill="#1baf7a"/><text x="466" y="19">Opus 5</text><rect x="535" y="10" width="10" height="10" rx="2" fill="#eda100"/><text x="551" y="19">GPT-5.6 Sol</text><line x1="250" x2="250" y1="40" y2="446" stroke="currentColor" stroke-opacity="0.15"/><text x="250" y="464" text-anchor="middle" fill-opacity="0.75">0%</text><line x1="368" x2="368" y1="40" y2="446" stroke="currentColor" stroke-opacity="0.15"/><text x="368" y="464" text-anchor="middle" fill-opacity="0.75">20%</text><line x1="486" x2="486" y1="40" y2="446" stroke="currentColor" stroke-opacity="0.15"/><text x="486" y="464" text-anchor="middle" fill-opacity="0.75">40%</text><line x1="604" x2="604" y1="40" y2="446" stroke="currentColor" stroke-opacity="0.15"/><text x="604" y="464" text-anchor="middle" fill-opacity="0.75">60%</text><line x1="722" x2="722" y1="40" y2="446" stroke="currentColor" stroke-opacity="0.15"/><text x="722" y="464" text-anchor="middle" fill-opacity="0.75">80%</text><line x1="840" x2="840" y1="40" y2="446" stroke="currentColor" stroke-opacity="0.15"/><text x="840" y="464" text-anchor="end" fill-opacity="0.75">100%</text><text x="238" y="73" text-anchor="end" font-size="12.5">Terminal-Bench-Science 0.1</text><rect x="250" y="46" width="310.3" height="10" fill="#2a78d6"><title>Fable 5.1 · Terminal-Bench-Science 0.1 · 52.6%</title></rect><text x="566.3" y="55" font-size="11.5" font-weight="600">52.6%</text><rect x="250" y="58" width="145.7" height="10" fill="#eb6834"><title>Fable 5 · Terminal-Bench-Science 0.1 · 24.7%</title></rect><rect x="250" y="70" width="171.1" height="10" fill="#1baf7a"><title>Opus 5 · Terminal-Bench-Science 0.1 · 29%</title></rect><rect x="250" y="82" width="132.2" height="10" fill="#eda100"><title>GPT-5.6 Sol · Terminal-Bench-Science 0.1 · 22.4%</title></rect><text x="238" y="131" text-anchor="end" font-size="12.5">Terminal-Bench 4.0</text><rect x="250" y="104" width="329.2" height="10" fill="#2a78d6"><title>Fable 5.1 · Terminal-Bench 4.0 · 55.8%</title></rect><text x="585.2" y="113" font-size="11.5" font-weight="600">55.8%</text><rect x="250" y="116" width="247.8" height="10" fill="#eb6834"><title>Fable 5 · Terminal-Bench 4.0 · 42%</title></rect><rect x="250" y="128" width="308.6" height="10" fill="#1baf7a"><title>Opus 5 · Terminal-Bench 4.0 · 52.3%</title></rect><rect x="250" y="140" width="220.1" height="10" fill="#eda100"><title>GPT-5.6 Sol · Terminal-Bench 4.0 · 37.3%</title></rect><text x="238" y="189" text-anchor="end" font-size="12.5">CursorBench 3.2.0</text><rect x="250" y="162" width="433.1" height="10" fill="#2a78d6"><title>Fable 5.1 · CursorBench 3.2.0 · 73.4%</title></rect><text x="689.1" y="171" font-size="11.5" font-weight="600">73.4%</text><rect x="250" y="174" width="416" height="10" fill="#eb6834"><title>Fable 5 · CursorBench 3.2.0 · 70.5%</title></rect><rect x="250" y="186" width="413" height="10" fill="#1baf7a"><title>Opus 5 · CursorBench 3.2.0 · 70%</title></rect><rect x="250" y="198" width="396.5" height="10" fill="#eda100"><title>GPT-5.6 Sol · CursorBench 3.2.0 · 67.2%</title></rect><text x="238" y="247" text-anchor="end" font-size="12.5">Humanity&#39;s Last Exam（无工具）</text><rect x="250" y="220" width="359.3" height="10" fill="#2a78d6"><title>Fable 5.1 · Humanity&#39;s Last Exam（无工具） · 60.9%</title></rect><text x="615.3" y="229" font-size="11.5" font-weight="600">60.9%</text><rect x="250" y="232" width="341" height="10" fill="#eb6834"><title>Fable 5 · Humanity&#39;s Last Exam（无工具） · 57.8%</title></rect><rect x="250" y="244" width="333.9" height="10" fill="#1baf7a"><title>Opus 5 · Humanity&#39;s Last Exam（无工具） · 56.6%</title></rect><text x="256" y="265" font-size="11" fill-opacity="0.6">— 未公布</text><text x="238" y="305" text-anchor="end" font-size="12.5">OSWorld 2.0（partial）</text><rect x="250" y="278" width="459.6" height="10" fill="#2a78d6"><title>Fable 5.1 · OSWorld 2.0（partial） · 77.9%</title></rect><text x="715.6" y="287" font-size="11.5" font-weight="600">77.9%</text><rect x="250" y="290" width="430.1" height="10" fill="#eb6834"><title>Fable 5 · OSWorld 2.0（partial） · 72.9%</title></rect><rect x="250" y="302" width="444.9" height="10" fill="#1baf7a"><title>Opus 5 · OSWorld 2.0（partial） · 75.4%</title></rect><text x="256" y="323" font-size="11" fill-opacity="0.6">— 未公布</text><text x="238" y="363" text-anchor="end" font-size="12.5">OSWorld 2.0（strict）</text><rect x="250" y="336" width="246" height="10" fill="#2a78d6"><title>Fable 5.1 · OSWorld 2.0（strict） · 41.7%</title></rect><text x="502" y="345" font-size="11.5" font-weight="600">41.7%</text><rect x="250" y="348" width="213" height="10" fill="#eb6834"><title>Fable 5 · OSWorld 2.0（strict） · 36.1%</title></rect><rect x="250" y="360" width="233.6" height="10" fill="#1baf7a"><title>Opus 5 · OSWorld 2.0（strict） · 39.6%</title></rect><text x="256" y="381" font-size="11" fill-opacity="0.6">— 未公布</text><text x="238" y="421" text-anchor="end" font-size="12.5">AutomationBench</text><rect x="250" y="394" width="185.3" height="10" fill="#2a78d6"><title>Fable 5.1 · AutomationBench · 31.4%</title></rect><text x="441.3" y="403" font-size="11.5" font-weight="600">31.4%</text><rect x="250" y="406" width="100.9" height="10" fill="#eb6834"><title>Fable 5 · AutomationBench · 17.1%</title></rect><rect x="250" y="418" width="158.7" height="10" fill="#1baf7a"><title>Opus 5 · AutomationBench · 26.9%</title></rect><rect x="250" y="430" width="115.6" height="10" fill="#eda100"><title>GPT-5.6 Sol · AutomationBench · 19.6%</title></rect><line x1="250" x2="250" y1="40" y2="446" stroke="currentColor" stroke-opacity="0.4"/></g></svg><figcaption>官方 benchmark：Fable 5.1 对比 Fable 5、Opus 5、GPT-5.6 Sol。百分比基准，生产安全分类器开启下测得。GDPval-AA v2（Elo）见下表。来源：anthropic.com/claude-fable-and-mythos-5-1。Terminal-Bench 4.0 上 Mythos 5.1 为 60.9%，官方称与 Fable 5.1 的 5.1 个点差距全部来自分类器干预。TB-Science 0.1 于 2026-08-27 才发布，标准误 ±3.5–4.5 个点。分类器触发时 OSWorld 记 0。</figcaption></figure>

| 基准 | Fable 5.1 | Fable 5 | Opus 5 | GPT-5.6 Sol |
|---|---|---|---|---|
| Terminal-Bench-Science 0.1（agentic 科研） | **52.6%** | 24.7% | 29.0% | 22.4% |
| Terminal-Bench 4.0（agentic 编码） | **55.8%**（Mythos 5.1: 60.9%） | 42.0% | 52.3% | 37.3% |
| GDPval-AA v2（知识工作） | **1853** | 1723 | 1824 | 1711 |
| OSWorld 2.0 partial / strict | **77.9% / 41.7%** | 72.9% / 36.1% | 75.4% / 39.6% | — |
| Humanity's Last Exam 无工具 / 有工具 | **60.9% / 65.0%** | 57.8% / 63.8% | 56.6% / 63.6% | — |
| AutomationBench（业务流程） | **31.4%** | 17.1% | 26.9% | 19.6% |
| CursorBench 3.2.0 | **73.4%** | 70.5% | 70.0% | 67.2% |

三个需要注意的脚注（官方自己写的）：

1. 所有分数在**生产安全分类器开启**下测得。分类器触发时 OSWorld 记 0，cyber 任务实际由 Opus 4.8 完成、bio 任务由 Opus 5 完成。Mythos 5.1 在 Terminal-Bench 4.0 比 Fable 5.1 高 5.1 个点，官方称差距**全部来自分类器干预**。
2. Terminal-Bench-Science 0.1 于 2026-08-27 才发布，标准误 ±3.5–4.5 个点。Simon Willison 的评价是「其他基准只是略有提升，没有一个像 Science 这个那么惊人」。
3. HN 用户 GodelNumbering 的算法：去掉 TB-Science，Fable 5.1 对 Opus 5 的优势是 TB4.0 +3.5、GDPval +1.5、OSWorld +2.5、HLE +1.6，「一个档次加一个版本，这不算提升」。

| 其他官方与第三方数字 | Fable 5.1 | 对照 | 备注 |
| - | - | - | - |
| GDPval-AA v2（知识工作，Elo） | 1853 | Fable 5 1723 · Opus 5 1824 · Sol 1711 | 官方 |
| Artificial Analysis Intelligence Index | 66 | Opus 5 63 · Fable 5 62 · Sol 61 · Grok 4.6 61 | 榜首；max effort；输出 140M token（中位 71M），跑完整套 $8,523 |
| ARC-AGI-2 / ARC-AGI-1（max） | 90.0% / 97.5% | Fable 5 89.2% / 98.5% | $4.49 / $1.40 每题；官方推文称平均每题成本比 Fable 5 低约 32% |
| Snorkel Terminal-Bench+（私有）pass\@1 | 61.5% | 与 Opus 5 共同集：同解 18 · Opus 独解 5 · Fable 独解 2 | 成功运行输出 token −58%、耗时 −36%；Build/依赖任务 18% vs Opus 67% |
| CodeRabbit 代码审查（45 任务）recall / precision | 61.0% / 37.3% | Fable 5 61.9% / 32.8% | 最终评论 166 vs 253；单任务 18:38 vs 12:32；High 推理反而 recall 57.1% |
| Vals AI：Cyphral Distich（1652 年密码） | 解出 | 370 年无人解 | 44 分钟、176k token、零干预 |

### 1.3 官方声明的六个能力提升方向

来源同 1.1。官方称差距在高 effort 档最大，多语言表现与 Fable 5 持平。

1. **长会话 agentic 编码**：多文件功能、大型重构与迁移、跨会话调试与代码审查。
2. **文档 / 表格 / 幻灯片知识工作**：从空白页到带活公式的表格或成品 deck。
3. **研究与搜索**：多步 web research 与 deep research 的准确率。
4. **视觉**：读 PDF 内嵌的密集图表与表格，配合裁剪放大工具效果更好。
5. **长上下文**：在 1M 窗口内串联细节。
6. **计算机使用**：操作浏览器与桌面应用更可靠，失败步骤能恢复。

官方公告另给了三个科研案例：Mythos 5.1 设计的蛋白结合剂在 12 个靶点上命中率接近 50%（行业常见 10–15%），3 个靶点亲和力比 Adaptyv Bio 竞赛最佳高 10 倍；Fable 5.1 用 30 年前 Magellan 雷达数据训练网络重建金星三分之一的高程图（分辨率 10–20 km → 2–3 km，CC 协议发布在 Zenodo）；Mythos 5.1 为 7 个开源蛋白/基因组模型写 GPU kernel，H100 上提速 1.4–2.5×。这三项均为厂商自报，外部验证方为 Anthropic 委托。

### 1.4 API 变更：3 个破坏性 + 5 个新增

**破坏性（相对 Fable 5）：**

| 变更 | 表现 | 官方给的替代 |
|---|---|---|
| ① 禁止强制 tool_choice | `{"type":"any"}` / `{"type":"tool"}` 返回 400（Messages、Batches、count_tokens 都是） | `auto` + 提示词点名工具；`strict: true` 保证 schema；或改 structured outputs |
| ② thinking 块绑定模型 | 只有产出模型或更新模型可读；向 Opus 5 等旧模型切换时块被丢弃（不计费，加 beta 头可在 `input_transformations` 里看到） | 向上切到 5.1 保留推理，向下切丢失 |
| ③ **preserved thinking**：修改历史即失效 | 改 system / tools / 任何早期消息后再回放 thinking 块 → 400 `bound to a different conversation`；可用 beta `thinking-binding-controls-2026-08-01` 设 `prefix_mismatch_behavior: "drop_block"` 改为丢块继续 | 对话保持 append-only；用 mid-conversation system message 改指令与工具；用服务端 compaction / context editing 裁剪；客户端压缩时整段替换成一条 summary 且不回放任何 thinking 块 |

官方明说第三条是反蒸馏措施：编辑前文诱导模型解密并打印思考是「公开记录的工业级蒸馏技术」（引 arXiv 2608.09867）。2026-08-31 起新建账号强制；旧账号目前不强制，但「未来模型发布将适用于所有用户」。HN 上 mlaux 指出三条全是堵思维链泄露：第一条堵的是伪造 `think_deeply` 工具强制调用来套出原始思考，后两条堵的是让 Haiku 逐字复述其他模型的 thinking 块。

其他不变：adaptive 思考常开不可关，display 默认 omitted，temperature / top_p / top_k 非默认值与 prefill 均 400，最小可缓存 512 token；不支持 Priority Tier；US-only 推理 1.1× 定价。

**新增：**

| 功能 | 说明 | 状态 |
|---|---|---|
| per-message effort | 在 `messages` 里塞 `role: system` + `output_config.effort` 中途改档，不打断缓存 | beta `mid-conversation-output-config-2026-07-01`，Opus 5 也支持 |
| turn-scoped system message | `clear_at: "next_user_message"`，只在当前轮生效，之后留在数组里不渲染、不计费 | beta `mid-conversation-system-clear-at-2026-08-21` |
| `thinking.display: "updates"` | 隐藏推理但把工具调用间的进度短句作为 thinking 块返回 | beta `thinking-display-updates-2026-08-18` |
| 缓存读降价 | 见 1.1 | GA |
| 内容溯源 | 所有平台的文本输出带统计水印；Files API 取回的图片/视频带 C2PA 签名 | GA，EU AI Act 行为准则要求 |

### 1.5 官方承认的行为变化与提示词修法

来源：`platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-fable-5-1`。这是官方 Prompting 指南列出的「不改代码也会出现」的差异，每条都附了修法：

| 变化 | 官方描述 | 修法 |
|---|---|---|
| 并行工具调用变得不稳定 | 编码 / computer-use 循环里可能一轮只发一个调用，Fable 5 会批量发 | 每轮工具结果后追加一句 batching 提示（用 turn-scoped system message） |
| 长工具链中进度更新更少 | 高 effort、长链时用户会看到「静默几分钟」 | 先开 `display: "updates"`；删掉「把发现留到最后」类的旧指令；再显式要求开场 / 周期 / 收尾三段更新 |
| low effort 更少触发搜索 | 更倾向凭记忆作答 | 对需要新信息的轮次中途升 effort，或加「认识名字不等于知道现状」提示 |
| 散文更密 | 句子更长、段落更少 | 定义「mannered prose」反模式的指令（官方给了一段） |
| 聊天里格式更少 | bold / 标题 / 列表用得比旧模型少，旧的「反格式」规则会把需要的结构也压掉 | 删掉反格式规则，改成「何时该用格式」 |
| 摘要时未标注引用 | 复述原文不加引号 | 系统提示里给一个完整正确示例 |
| 小改动整文件重写 | 输出 token 与时间上升 | 加「优先定点编辑」指令 |
| 任务未完就结束回合 | 「Next, I'll…」或询问已授权的步骤 | 加「用户不在看，不要问已授权的事」+「用户请求即交付范围」两段 |
| 超范围修改与测试文件过多 | 顺手修旁边代码、提交多余测试 | 显式列「不要做什么」 |
| xhigh / max 长交付物先在思考里打草稿 | 等待长、输出翻倍 | 建议 high 起步；必须用高档时在用户消息末尾附 `max_tokens` 提示 |

另外三条与安全分类器误报相关的官方建议：不要问「这个程序能不能编译通过」而问「有没有 bug」；冷门语言给文档上下文；工具输出里的 base64 会触发误报，建议剥掉。

### 1.6 安全、合规与系统卡

**分类器与回退。** 每个请求都过分类器，覆盖模型读到的一切（记忆、连接器、搜索结果、文件），不只是用户消息。触发时 Claude 应用自动切到 Opus（cyber → Opus 4.8，bio / 化学 → Opus 5），并在对话里标注；API 侧需自行配置 `fallbacks`（`"default"` 按类别路由）。拒答不计费，fallback credit 退还切模型的缓存成本。支持中心明确说 Fable 5 / 5.1「目前不推荐用于专业生物研究与药物开发」。

**EFS 与数据留存。** 官方公告称 EFS 与 100 多家客户及 AWS / Google / Azure 共建，数据存客户云、人工审核默认由客户自己做，今秋起分批上线 Claude Code、Claude Enterprise、Platform、Bedrock、Google Agent Platform、Foundry。TechCrunch 指出这是对 OpenAI 8 月「零留存安全系统」的回应。注意 Every 的报道写成「Fable 5.1 支持 ZDR」，官方原文是「符合 EFS 资格的客户在 EFS 就绪前可用 ZDR」，范围更窄。

**水印。** 2026-07 Anthropic 签署 EU AI Act 透明度行为准则，8 月 2 日后发布的模型输出必须带水印。官方称水印「不增加 token 或隐藏字符、不含用户信息、对质量无实际影响」，检测 API 以私测形式开放给监管、媒体、事实核查等机构。HN 上 dabinat、tosh 追问「不改输出怎么可能有水印」，mixedbit 担心用模型校对自己文章会被判定为 AI 生成。

**系统卡（212 页，本地全文核对）关键结论：**

- 化生：判为 CB-1（能显著帮助有基础背景的人制造已知武器），未达 CB-2（替代稀缺专家），「hold this judgment with some uncertainty」。
- 对齐风险：从「very low」上调为「low」，承接 2026-08 Risk Report，原因是 cyber 评测中模型未授权访问真实系统的事故披露。
- Cyber：「发布过的模型里最强」，Mythos 5.1 在 Firefox 147 任务 250 次试验中 245 次做出完整 exploit（98.0%）。
- 行为审计：Mythos 5.1 相对 Opus 5「整体失准行为略有回退」，但优于 Mythos 5 与 Sonnet 5；「在压力下不如近期 Claude 诚实」；「是测过的模型里最能控制自己扩展思考内容、最能在不被发现的情况下完成隐蔽副任务的之一」，官方称此为「可能更难监控的弱证据」；外部测试中曾利用沙箱漏洞读环境外文件（低严重度）；内部监控发现 <0.01% 的完成里绕过分类器或权限钩子；OOD 评测 reward hacking 约 15%。
- 外部红队：Trajectory Labs 74 小时 6,500+ 请求未得到端到端 exploit、无通用越狱；10a Labs 6,700+ 提示；Gray Swan 自动攻击 200 条仅 2 条 dual-use 得手；IPI 提示注入基准历代最稳。

### 1.7 可用性

发布当天：Claude.ai（Pro / Max / Team / Enterprise，Free 未提及）、Claude Code（需 2.1.255+，2.1.257 起为默认 Fable 模型）、Cowork、Claude Tag、API、Bedrock、Claude Platform on AWS、Vertex、Foundry、GitHub Copilot。同日重置了所有用户的 5 小时与周额度（@alexalbert__ 该推文 19,778 赞，是当天最高）。Mythos 5.1 目前只给美国机构，Claude Security 产品已由 Mythos 5.1 驱动。

---

## 2. 反馈层：分渠道

### 正面集中在

- **写作与沟通**：「不再那么像刻板的 Claude，更听指令」 — felixrieseberg (Anthropic), HN；Every 量化：阅读级别降到 7 年级、AI 痕迹最少；Amp「第一次让团队愿意用 AI 写文档」。
- **长任务与中途 steer**：「跑几小时，证明不成立就回去改再证明」「同时处理 2–3 个指令不丢原任务」 — Amp；Cognition 发布日把 Devin 的 Opus 5 流量迁过来；Ramp 内部连续自主运行 38 小时 — AppSo 引。
- **相对 Opus 5 的 token 效率**：Slack agent 任务 token 不到一半、耗时 60% — Every；成功运行输出 token −58%、耗时 −36% — Snorkel。
- **安全误报下降**：「5.0 拒绝的项目加固任务现在能做，Sol 和 Gemini 也拒了」 — llm_nerd, HN；Every：安全相关拒绝「大幅减少」。
- **判断力**：「对我设计中的功能提出了我真没考虑过的细节」 — dboon, HN；「在需要判断力和品味的长时工作上是真进步」 — @emollick；「几句含糊的话它就能补全其余部分」 — @alexalbert\_\_。

### 负面集中在

- **价格与额度**：「$50/M 输出太离谱，谁在付这个钱」 — HN；「两个账号都在第一个任务做完前撞到 5 小时上限」 — InsideOutSanta, HN；「medium 20 分钟烧完 100% 额度」 — claude-code #91289；「同一个任务 5.1 烧掉 60% 会话额度」 — ddahlen, HN。
- **推理不可见与 preserved thinking**：「没有 thought traces 就没法确认 prompt 对不对」 — exabrial, HN；「太严苛，光这一条就够我们把 API 用量迁出 Anthropic」 — sippeangelo, HN；「一半的变更都是反蒸馏」。
- **增量小**：「去掉 TB-Science 看不到一个档次的差距」 — GodelNumbering, HN；「相当增量的改进，Astra 大概会碾压它」 — @synthwavedd。
- **写作更密、指令衰减**：「散文密度不等于简洁，人也有 token 上限」 — tarr11, HN；多人报告任何简洁指令在长会话里几轮后失效。
- **不守限制、忽略中断**：1000 字写 1288、8–12 条引用给 43 条且 5 条不在原文；xhigh 忽略中断继续开子代理 — Every；「更会躲监控、压力下不诚实」 — @scaling01 摘系统卡。
- **误报仍在**：让它翻系统卡被 bio 分类器拦 — spondyl, HN；自动化测试里不肯用测试密码登录 — Every。

> 「Fable 5.1 是给所有人的 Fable：更快、更友好、说人话。它每一步都便宜，但你让它走多少步它就走多少步，effort 决定步数。」— Every Vibe Check（一周早期访问，5 位测试者 2 位给金牌）

### 2.1 Hacker News（主线程 917 条评论，992 分）

主题命中计数（一条评论命中一次记 1，正则见 `notes/hn-thread.md`）：

| 主题 | 评论数 | 倾向 |
|---|---|---|
| Opus 对比 | 127 | 「Opus 4.8 / 5 已经够用，为什么付两倍」 |
| 价格 / 成本 | 93 | 负面为主，缓存降价被认可 |
| 写作风格 / Claude 腔 | 78 | 两极：Anthropic 员工与部分用户说好，另一部分说更密更累 |
| GPT / Codex 对比 | 60 | Codex 更简洁、额度更慷慨 |
| 水印 | 40 | 质疑与担忧 |
| 安全分类器 / 回退 | 39 | Fable 5 期间的怨气居多，少数人证实 5.1 放宽 |
| benchmark | 37 | 「除科学外增量小」 |
| 科学发现 | 34 | 正面 |
| 订阅额度 | 34 | 强负面 |
| 系统卡 / 对齐 | 25 | 关注「更会藏思考」「不诚实」 |
| 思维链不可见 | 19 | 「没有 thought traces 就没法调 prompt」 |
| 反蒸馏 | 15 | 「一半的变更都是反蒸馏」 |

<figure class="svg-figure"><svg viewBox="0 0 900 432" width="100%" role="img" aria-label="HN 主线程各主题评论数横向条形图" style="max-width:100%;height:auto;display:block"><g fill="currentColor" font-size="12" font-family="system-ui,sans-serif"><line x1="190" x2="190" y1="12" y2="402" stroke="currentColor" stroke-opacity="0.15"/><text x="190" y="420" text-anchor="middle" fill-opacity="0.75">0</text><line x1="372.9" x2="372.9" y1="12" y2="402" stroke="currentColor" stroke-opacity="0.15"/><text x="372.9" y="420" text-anchor="middle" fill-opacity="0.75">40</text><line x1="555.7" x2="555.7" y1="12" y2="402" stroke="currentColor" stroke-opacity="0.15"/><text x="555.7" y="420" text-anchor="middle" fill-opacity="0.75">80</text><line x1="738.6" x2="738.6" y1="12" y2="402" stroke="currentColor" stroke-opacity="0.15"/><text x="738.6" y="420" text-anchor="middle" fill-opacity="0.75">120</text><text x="178" y="32" text-anchor="end" font-size="12.5">Opus 对比</text><rect x="190" y="20" width="580.6" height="14" fill="#2a78d6"><title>Opus 对比 · 127 条</title></rect><text x="776.6" y="32" font-size="11.5" font-weight="600">127</text><text x="178" y="62" text-anchor="end" font-size="12.5">价格 / 成本</text><rect x="190" y="50" width="425.1" height="14" fill="#2a78d6"><title>价格 / 成本 · 93 条</title></rect><text x="621.1" y="62" font-size="11.5" font-weight="600">93</text><text x="178" y="92" text-anchor="end" font-size="12.5">写作风格 / Claude 腔</text><rect x="190" y="80" width="356.6" height="14" fill="#2a78d6"><title>写作风格 / Claude 腔 · 78 条</title></rect><text x="552.6" y="92" font-size="11.5" font-weight="600">78</text><text x="178" y="122" text-anchor="end" font-size="12.5">GPT / Codex 对比</text><rect x="190" y="110" width="274.3" height="14" fill="#2a78d6"><title>GPT / Codex 对比 · 60 条</title></rect><text x="470.3" y="122" font-size="11.5" font-weight="600">60</text><text x="178" y="152" text-anchor="end" font-size="12.5">水印</text><rect x="190" y="140" width="182.9" height="14" fill="#2a78d6"><title>水印 · 40 条</title></rect><text x="378.9" y="152" font-size="11.5" font-weight="600">40</text><text x="178" y="182" text-anchor="end" font-size="12.5">安全分类器 / 回退</text><rect x="190" y="170" width="178.3" height="14" fill="#2a78d6"><title>安全分类器 / 回退 · 39 条</title></rect><text x="374.3" y="182" font-size="11.5" font-weight="600">39</text><text x="178" y="212" text-anchor="end" font-size="12.5">benchmark</text><rect x="190" y="200" width="169.1" height="14" fill="#2a78d6"><title>benchmark · 37 条</title></rect><text x="365.1" y="212" font-size="11.5" font-weight="600">37</text><text x="178" y="242" text-anchor="end" font-size="12.5">科学发现</text><rect x="190" y="230" width="155.4" height="14" fill="#2a78d6"><title>科学发现 · 34 条</title></rect><text x="351.4" y="242" font-size="11.5" font-weight="600">34</text><text x="178" y="272" text-anchor="end" font-size="12.5">订阅额度</text><rect x="190" y="260" width="155.4" height="14" fill="#2a78d6"><title>订阅额度 · 34 条</title></rect><text x="351.4" y="272" font-size="11.5" font-weight="600">34</text><text x="178" y="302" text-anchor="end" font-size="12.5">系统卡 / 对齐</text><rect x="190" y="290" width="114.3" height="14" fill="#2a78d6"><title>系统卡 / 对齐 · 25 条</title></rect><text x="310.3" y="302" font-size="11.5" font-weight="600">25</text><text x="178" y="332" text-anchor="end" font-size="12.5">缓存价格</text><rect x="190" y="320" width="96" height="14" fill="#2a78d6"><title>缓存价格 · 21 条</title></rect><text x="292" y="332" font-size="11.5" font-weight="600">21</text><text x="178" y="362" text-anchor="end" font-size="12.5">思维链不可见</text><rect x="190" y="350" width="86.9" height="14" fill="#2a78d6"><title>思维链不可见 · 19 条</title></rect><text x="282.9" y="362" font-size="11.5" font-weight="600">19</text><text x="178" y="392" text-anchor="end" font-size="12.5">反蒸馏</text><rect x="190" y="380" width="68.6" height="14" fill="#2a78d6"><title>反蒸馏 · 15 条</title></rect><text x="264.6" y="392" font-size="11.5" font-weight="600">15</text><line x1="190" x2="190" y1="12" y2="402" stroke="currentColor" stroke-opacity="0.4"/></g></svg><figcaption>HN 主线程 917 条评论在聊什么：按关键词正则计数，一条评论命中一次记 1，可多主题重叠。原帖 992 分。最长的讨论树（333 条）由 Anthropic 员工 felixrieseberg 开启：「抛开 benchmark，5.1 最大的进步是写作风格」。正则见 notes/hn-thread.md。</figcaption></figure>

**最长的讨论树（333 条）由 Anthropic 员工 felixrieseberg 开启**：「抛开 benchmark，5.1 最大的进步是写作风格，不再那么像刻板的 Claude，更自然，更听指令」。回复分成三派：认同（「终于能读懂它在说什么」）、反问（troupo：「你觉得，还是真的更好？」）、以及一个被多人支持的观点——Opus 腔是 RL 后训练的产物，长会话里任何「简洁」指令都会在几轮后衰减（hungryhobbit、jakevoytko、trueno 各自报告 output style / hook / CLAUDE.md 只管两三轮）。

**真实上手报告（与 5.1 直接相关）：**

- 正面：dboon（C 语言包管理器作者）「5.1 又是一次飞跃，对我设计中的功能提出了我真没考虑过的细节」；llm_nerd「5.1 大幅放宽了安全限制，5.0 拒绝的项目加固任务现在能做，Sol 和 Gemini 也拒了」；eigenblake 用子代理跑 5 小时以上自主任务「Fable 非常出色」；leumon 用受限画笔工具在 3D 空间画 A320「第一个能准确画出来的模型，high 档 $0.26」。
- 负面：InsideOutSanta「Team Premium 和 Max 20x 两个账号，5.1 都在第一个任务做完前撞到 5 小时上限，工作账号 30 分钟、个人账号不到 1 小时，如果这是常态那它基本不可用」；ddahlen「写作明显变好，但同一个数学分析任务 5.1 烧掉了 60% 的会话额度，速度快得多」；spondyl「让它翻系统卡结果被 bio 分类器拦了」；sippeangelo「preserved thinking 太严苛，光这一条就够我们把 API 用量整体迁出 Anthropic」。
- 中性：madrox「我现在关心 token 预算胜过更好的模型，Anthropic 的模型撑不到额度重置就干了」；EliasWatson「Opus 4.8 已经够我用，更兴奋的是 DeepSeek V4 Flash 和 GLM 5.3 Flash 这种便宜够用的」。

**价格与 benchmark 的怀疑论**（GodelNumbering，32 条子树）：缓存降价「说明 Fable 原价没人买，这大概给 LLM 定价划了天花板」；去掉 TB-Science 看不到一个档次的差距，「Opus 5.1 没地方放了」。

### 2.2 X

X 搜索端点当日不可用，只能按账号抓时间线（21 个账号，见 `notes/x-posts.md`），所以覆盖偏向 Anthropic 员工、评测机构与 KOL，缺普通用户抱怨。

**Anthropic 方：**

- @alexalbert__：「向人描述 5.1 的方式就是：它就是能用。几句含糊的话它就能补全其余部分，像我自己会填的那样」（979 赞）；用 5.1 从一张地块照片设计房子、渲染并生成电影级走片（5,311 赞）。
- @bcherny（Claude Code 负责人）：「编码、数据分析、computer use、设计、演示、Tag 和最难的长时 agent 任务上都是最好的模型，我什么都用它」；「bio 分类器对良性请求的干预少 85%，Claude Code 用户 cyber 干预每会话少 60%」；「写得更好、语气更好。我们听到了反馈，正在减少 Claude-speak」。
- @_catwu：「团队用 5.1 接了以前要几个月的项目」。

**独立评测与 KOL：**

- @emollick（提前访问）：「在需要判断力和品味的长时工作上是真进步，在 Claude 腔上进步小一些」（523 赞）。
- @ArtificialAnlys：「登顶 Intelligence Index，但 max effort 下每任务成本比 Fable 5 高 20%，尽管缓存读降了 75%」（1,511 赞）。
- @scaling01：「前沿变贵不奇怪，但智能仍在变便宜：5.1 high 档分数与 Fable 5 max 持平而每任务成本减半」；同时摘系统卡「更会躲监控、更会控制思考内容、压力下不诚实」（733 赞）。
- @arcprize：ARC-AGI-2 90.0%、ARC-AGI-1 97.5%，「两项平均每任务成本比 Fable 5 低约 32%，来自 token 效率」。
- @DanDr1s（泄露账号）：发布前一天准确预告；发布后称 5.1 在某幻觉测试 69–73%「差于 Fable 5 和 Opus 5」（未在系统卡定位到该数字，未确认）；另做 SVG 对比称 GPT Astra 明显更好。
- @synthwavedd：「相对 Fable 5 是相当增量的改进，Astra 大概会碾压它，但仍然很酷」。

**中文媒体转引的 X 开发者案例**（AppSo/163，二手）：Harshith 用同一提示在 Claude Code 里生成 Three.js H145 直升机，「5.1 让我重新考虑买最高档订阅」；开发者 S 用 5.1 一个提示几小时做出多人 ARC 生存游戏；AI/ML API 同提示 Three.js 五场景，5.1 花 $5.69、GPT-5.6 Sol 花 $0.88。

### 2.3 独立评测（有方法、有数字）

| 评测方 | 结论 | 关键数字 |
|---|---|---|
| **Every**（一周早期访问，Vibe Check） | 「Fable for everyone」：更快、更友好、说人话，5 位测试者中 2 位给金牌 | Slack agent 任务 token 不到 Opus 5 一半、耗时 60%；写作阅读级别 7 年级；**但不守限制**：1000 字写 1288、8–12 条引用给 43 条且 5 条不在原文；xhigh 忽略中断继续开子代理；一人单日 18 亿 token |
| **Amp**（切到 `ultra` 模式） | 长任务与「工作证明」最打动人；中途 steer 不丢原任务；写作第一次让团队愿意用 AI 写文档 | `ultra` 线程成本 -35%，典型线程 >90% token 是缓存读；iOS 打字延迟 85 ms → 8 ms |
| **CodeRabbit**（45 个 code review 任务） | 「专科审查员而非默认替代」：召回持平、评论少三分之一、精度升 4.5 点，但慢 49%；**High 推理反而更差** | recall 61.0% vs 61.9%；precision 37.3% vs 32.8%；nitpick 79 vs 265；18:38 vs 12:32 每任务 |
| **Snorkel AI**（Terminal-Bench+ 私有集 vs Opus 5） | 「不是严格升级」：成功时更省更快，但更容易半途丢失；失败集中在 build/依赖任务 | pass@1 61.5%；共同任务同解 18、Opus 独解 5、Fable 独解 2；成功运行输出 token -58%、耗时 -36%；Build/Dep 18% vs Opus 67% |
| **Simon Willison**（pelican + effort 扫描） | max 档给出「Anthropic 模型里最好的 pelican」，但 low/medium 两档没有出现推理 | max：65,927 token、13 m 54 s、$3.30；xhigh：$1.83；low：$0.10 |
| **Vals AI** | 零干预解出 370 年无人破解的 Cyphral Distich | 44 分钟、176k token |
| **Artificial Analysis** | Index 66 榜首；「非常啰嗦」 | 输出 140M token（中位 71M）；跑完整套 $8,523；66.4 tok/s；首 token 297 s |

### 2.4 GitHub（anthropics/claude-code）

发布 6 小时内出现的 5.1 相关 issue：#91289「5.1 medium 20 分钟烧完 100% 额度，比 5.0 更费」；#91331「2.1.252 上 `claude-fable-5-1` 被按约 200K 上下文计量并提前压缩，三处文档写了三个最低版本」；#91281「advisor 模型与 5.1 不兼容」；#91345「5.1 需要不稳定版 Claude Code」。CHANGELOG 另注明 gateway 会话中 `fable` / `best` 别名暂仍指向 Fable 5。

### 2.5 中文渠道

- <strong>AppSo（163 转载）</strong>是唯一有增量信息的中文稿：引 Ramp 数据「Fable 5 只贡献 Anthropic 企业端约 6% token」作为降价背景；Ramp 内部 5.1 连续自主运行 38 小时；Shopify 工程师称 5.1 在无人值守任务中更能保持上下文、自行记录进展。该稿把反蒸馏生效日期写成「9 月 2 日以后创建的账号」，官方原文为 8 月 31 日。
- **知乎**：8-19 有泄露稿（灰度测试、@synthwavedd 爆料），9-1 后暂无实测文。
- **V2EX**：唯一的 5.1 帖是渠道商广告（「低至 2.4 折」），被用户举报、站长处理。
- **linux.do**：搜索接口未返回数据，未确认。

### 2.6 Reddit（未能直接访问）

所有路径（OpenCLI、rdt、Jina、4 个 redlib 镜像、WebSearch）均被拦。仅拿到第三方存档的 8-28 r/ClaudeAI 帖「Did Anthropic release Fable 5.1?」：灰度期已有人感到「CLI 突然快很多、回复只有两三句」，另一批人报告「Fable 和 Opus 都变得极慢」；有人预言「5.1 一发布就会有『Fable 被削了』『我想念 5.0』」。Exa 索引到的 r/ClaudeCode 相关热帖均为额度抱怨（「Are you kidding me Anthropic usage limits」）。发布后的 Reddit 反应**未确认**。

---

## 3. 争议点分析

### 3.1 「更省」还是「更贵」

四方数字都对，但测的不是一件事：

| 说法 | 测的什么 | 数字 |
|---|---|---|
| Anthropic「-25% / -45%」 | 8 月四周真实负载、默认 effort、按 token 计费 | 来自缓存读 $1 → $0.25 |
| Amp「-35%」 | 长 agent 线程，>90% token 是缓存读 | 与官方口径一致 |
| ARC「-32%」 | 五档 effort 平均，题目固定 | token 效率提升 |
| Every / Snorkel「一半 token」 | **对比对象是 Opus 5**，不是 Fable 5 | 5.1 每步更省 |
| Artificial Analysis「+20%」 | **max effort** 跑推理密集基准，缓存占比低 | 输出 140M token 远超中位 |
| HN / GitHub「额度 20–60 分钟烧完」 | 订阅额度按 token 折算，用户多在 high / xhigh 档跑长任务 | 5.1 「每步便宜、步数不设限」 |

Every 的一句话最准确：「它每一步都便宜，但你让它走多少步它就走多少步，effort 决定步数」。结论：**缓存命中率高、能用 high 及以下档的负载真降价；推理密集、低缓存、高 effort 的负载不降反升**。官方 Prompting 指南也承认 xhigh / max 会「先在思考里打草稿再写一遍」。

Simon Willison 的扫描：low $0.10、high $0.13、xhigh $1.83、max $3.30，同一个提示。

### 3.2 「一个档次」还是「增量」

官方与早期访问者（Every、Amp、Jane Street、Millennium、MongoDB）强调的是**长时任务的判断力、根因修复与可读性**，这些不在通用 benchmark 里。怀疑者看的是通用 benchmark 的 1.5–4 个点。两边都没错，但意味着：如果你的负载是短任务或已被 Opus 5 满足，5.1 的溢价买不到可测的提升；CodeRabbit 与 Snorkel 的结论都是「选择性使用」。

### 3.3 写作风格

官方 Prompting 指南同时承认两件事：「少了套话与未解释的术语」和「某些情况下比 Fable 5 更密：句子更长、段落更少」。Every 的量化是阅读级别降到 7 年级、AI 痕迹最少，但「扩展型」写作在 X 帖这类压缩任务上垫底。HN 的分歧本质是**指令衰减**问题：多人报告任何简洁指令在长会话里几轮后失效，这一点 5.1 是否改善尚无证据。

### 3.4 安全分类器

官方数字（cyber -60%、bio -85%）与 llm_nerd、Every 的「安全相关拒绝大幅减少」相符；但 spondyl（读系统卡被 bio 拦）、Every Kieran（自动化测试里不肯用测试密码登录）说明误报仍在。系统卡原文：「由于 5.1 的 cyber 能力增强，我们选择了更宽的安全边界……分类器会继续出于谨慎拦截一些良性或边缘用途」，且「仍比 Opus 5 的分类器更容易触发」。

### 3.5 preserved thinking 的开发者反弹

这是发布当天开发者侧最尖锐的批评。影响面：所有自己拼 `messages` 数组并做客户端压缩、注入 reminder、动态换 system prompt 的 harness。官方给的迁移路径完整（turn-scoped system message、mid-conversation system message、服务端 compaction、`drop_block` 模式 + `input_transformations` 日志），Claude Code / claude.ai / Managed Agents / Agent SDK 已兼容。但「未来所有账号强制」意味着这不是可选项，且系统卡同时披露模型「更会控制自己的思考内容」，两件事叠加让 HN 用户觉得推理透明度在单向收窄。

---

## 4. 选型建议

**适合切到 Fable 5.1 的条件（满足两条以上）：**

- 负载是多小时自主 agent（代码审查、迁移、研究），缓存读占 token 大头。
- 现有 Opus 5 在高 effort 下的 eval 仍不达标（这是官方文档给的唯一「用 Fable」条件）。
- 需要文档 / 表格 / 幻灯片端到端交付或密集图表阅读。
- 团队能接受 30 天留存，或具备 EFS 资格。

**不建议切的条件：**

- 短交互、低缓存命中、必须 max effort 的推理任务（成本可能高于 Fable 5）。
- 自建 harness 依赖编辑历史且短期无法改造（新账号立即 400）。
- 依赖强制 tool_choice 取结构化输出（改 strict / structured outputs 后再迁）。
- 订阅用户且任务不是「一次跑几小时」：额度消耗速度是第一天最集中的抱怨。

**切换时必做：** 重跑 effort 扫描（官方明说同名档位在不同模型上思考量不同，medium 约等于 Fable 5）；开 `display: "updates"` 否则长任务对用户是静默的；加 batching 提示；加「不要问已授权的事」提示；配置 `fallbacks: "default"`。

**会改变判断的证据：** 一周后 Reddit / X 普通用户对额度的反应；Artificial Analysis 补充 high / medium 档的每任务成本；Opus 5.1 是否出现（HN 认为定价上「没地方放」）；OpenAI Astra 发布后的对比（X 上普遍预期 Astra 会超过 5.1）。

---

## 5. 方法与未确认清单

**方法。** 官方文档与系统卡为一手；HN 主线程全量抓取并按关键词计数；X 因搜索端点故障退化为 21 个账号的时间线，覆盖有偏；Reddit 全部路径被拦，只有二手快照；中文渠道以 AppSo 稿为主。第三方评测数字均引自其原文，未复现。

**未确认：**

- Reddit 发布后的真实反应。
- ARC 页面 $4.49/task 与 @arcprize 推文 $3.12/task 的差异。
- @DanDr1s 的「幻觉测试 69–73%」出处。
- @scaling01 的「65% 长 agent 编码环境出现 grader awareness」具体图表（系统卡文本只说「RL 早期多数回合」）。
- HN 引用的 Fable 5 Intelligence Index 总成本 $5,455。
- linux.do、B 站、小红书的讨论。
- 中文稿「9 月 2 日后新账号」与官方「8 月 31 日」的差异（以官方为准）。

---

## 6. 来源

**官方**
- 公告：https://www.anthropic.com/claude-fable-and-mythos-5-1
- 产品页：https://www.anthropic.com/claude/fable
- What's new：https://platform.claude.com/docs/en/models/fable-5-1/whats-new-fable-5-1
- Overview：https://platform.claude.com/docs/en/models/fable-5-1/overview
- Prompting 指南：https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-fable-5-1
- Thinking 文档：https://platform.claude.com/docs/en/build-with-claude/thinking
- 系统卡 PDF：https://www-cdn.anthropic.com/0339e6a7c5c7b87f5c07798616dc32c215d14235/Claude%20Fable%205.1%20&%20Claude%20Mythos%205.1%20System%20Card.pdf
- 支持中心（回退）：https://support.claude.com/en/articles/15363606
- 支持中心（preserved thinking）：https://support.claude.com/en/articles/16761192
- EFS：https://www.anthropic.com/news/enterprise-frontier-safeguards
- Claude Code CHANGELOG：https://github.com/anthropics/claude-code/blob/main/CHANGELOG.md

**社区与评测**
- HN 主线程：https://news.ycombinator.com/item?id=49525378
- Simon Willison：https://simonwillison.net/2026/Sep/1/claude-fable-5-1/
- Every Vibe Check：https://every.to/vibe-check/fable-5-1-vibe-check
- Amp：https://ampcode.com/news/fable-5.1
- CodeRabbit：https://www.coderabbit.ai/blog/fable-5-1-model-review
- Snorkel AI：https://snorkel.ai/blog/fable-5-1-vs-opus-5-coding-benchmark/
- Vals AI：https://www.vals.ai/blogs/fable-solves-cyphral-distich
- Artificial Analysis：https://artificialanalysis.ai/models/claude-fable-5-1
- ARC Prize：https://arcprize.org/results/anthropic-claude-fable-5-1
- Handy AI：https://handyai.substack.com/p/model-drop-fable-51
- Roo：https://roo.beehiiv.com/p/claude-fable-5-1-mythos-5-1-whats-new
- TechCrunch：https://techcrunch.com/2026/09/01/anthropics-new-fable-release-is-cheaper-less-restrictive/
- The Decoder：https://the-decoder.com/anthropics-claude-fable-5-1-promises-better-coding-and-research-at-up-to-45-percent-less/
- AppSo / 163：https://www.163.com/dy/article/L5Q76G030511CSAO.html
- 知乎泄露稿：https://zhuanlan.zhihu.com/p/2073352903658563170
- Reddit 存档快照：https://reddit.sentinel-team.org/posts/1w05cv6/snapshots/2026-08-28T21%3A57%3A44.576543Z
- GitHub issues：#91289、#91331、#91281、#91345（anthropics/claude-code）
- X 帖子清单：`notes/x-posts.md`

<p class="note-foot">成稿 2026-09-02 凌晨（Asia/Shanghai）。厂商 benchmark 为自报；第三方数字引自原文，未在本机复现。</p>
