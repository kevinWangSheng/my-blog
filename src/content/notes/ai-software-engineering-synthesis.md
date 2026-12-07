---
title: "AI Software Engineering 活体系总图"
summary: "把 Anthropic、Steve Yegge、Dex Horthy、Armin、Lauren Tan 等 8 份材料按 6 大工程议题整合：隐喻、放权、验证、人类瓶颈、下一代 harness 与组织。"
publishedAt: "2026-11-25T12:00:00-08:00"
category: "长文"
tags: ["agents","software-factory","coding-agents"]
series: "AI 软件工程活体系"
interactive: "/notes/interactive/software-engineering/"
---
> **阅读方式（零重看设计）**：本文档按 <strong>6 大工程议题（M1–M6）</strong>整合全部 **8 份研究材料**，每次纳入新资料只需看顶部更新日志与带 **`[LATEST · Katelyn]`** 的条目。

---

## 本次更新日志（What's New · 2026-11-25）

本库升级为 **8 份材料（1 宏观底座 × 6 实践流派）**，新增第 6 流派与第 6 议题（M6）：
- **`[LATEST]` 新增 [katelyn-lesse-anthropic/](/notes/katelyn-lesse-anthropic)**（Katelyn Lesse / Anthropic 平台工程负责人，*The Pragmatic Engineer*）：补齐此前缺失的<strong>「前沿大厂生产级平台实践」</strong>视角——揭示承载 100% Claude Token 的核心 API 如何在无 Rust 专家下 5–6 个月从 Python 重写为 Rust（隐私约束影子流量验证、~80% PR 未逐行深读）；Managed Agents 推倒重做 V2（Durable Server + 按需沙箱 + Sidecar Vault 出站注入凭证，CPU 降至 ~1/3）；Claude 风险分类器取代强制人工 Review、On-call 噪音拦截、自研版本控制 `Scion`、PM 直发生产但由 Two-Pizza 团队兜底；以及全面淘汰传统算法面试与工程师身份重构。

<details>
<summary>查看历史更新（2026-11-24：纳入 Steve Yegge / Dex Horthy / Armin Ronacher）</summary>
<ul>
<li><strong>Steve Yegge</strong>（<a href="/notes/steve-yegge-trash-mountain">steve-yegge-trash-mountain/</a>）：超前多 Agent 组织实验（50 Agent / 日烧 50 亿 Token / 软件工厂五骑士 / 双层分裂 / 造体验）。</li>
<li><strong>Dex Horthy</strong>（<a href="/notes/dex-horthy-anti-slop">dex-horthy-anti-slop/</a>）：反 Slop 工厂纪律（Slop Code Bench 16.3% / 前压×背压 / 12 规则 / Anti-Slop 宣言）。</li>
<li><strong>Armin Ronacher</strong>（<a href="/notes/armin-ronacher-workshop">armin-ronacher-workshop/</a>）：工坊优先实证续篇（P90 14m+ / 141→15 项目 / 70% 摘要 / Durable Agents + Code Mode）。</li>
</ul>
</details>

---

## 下层研究材料直达库（共 8 份）

| 材料 | 日期 | 流派 · 出处 | 要点 | 附属 |
| --- | --- | --- | --- | --- |
| [Katelyn Lesse · Anthropic 2026 平台工程实录](/notes/katelyn-lesse-anthropic) | LATEST · 11-25 | ⑥ 前沿大厂生产平台 · The Pragmatic Engineer (1:50:45) | API Python→Rust 与影子验证（80% PR 免深读）、Managed Agents V2 省 2/3 CPU、分类器审 PR、On-call 降噪、淘汰算法面试。 | [README](/notes/katelyn-lesse-anthropic) |
| [Steve Yegge · Escape from Trash Mountain](/notes/steve-yegge-trash-mountain) | 11-24 | ④ 超前多 Agent 组织实验 · Gas Town / Wheelhouse | 50 Agent 日烧 50 亿 Token、抱脸虫模式、五骑士（Beads/燃料/只增不删/抓马/模型福利）、双层分裂与造体验。 | [README](/notes/steve-yegge-trash-mountain/) |
| [Dex Horthy · 12 Rules Against Slop](/notes/dex-horthy-anti-slop) | 11-23 | ② 反 Slop 工厂纪律 · Factory / AIE CODE 2026 | Slop Code Bench（15%/16.3%）、前压×背压、预期痛苦值、Show Me 视觉对齐、买不到的验证层与 Anti-Slop 宣言。 | [README](/notes/dex-horthy-anti-slop/) |
| [Armin Ronacher · Build the Workshop First](/notes/armin-ronacher-workshop) | 11-22 | ⑤ 工坊优先实证续篇 · Earendil / Pi | 一年 Pi 量化数据（P90 14m+、141→10–15 项目）、70% 节点 HTML 摘要、开放格式、Durable Agents + Code Mode。 | [README](/notes/armin-ronacher-workshop/) |
| [Lauren Tan (@poteto) · 跨过合并键实战](/notes/lauren-tan-poteto) | 11-20 | ③ 极限高吞吐验证 · SpaceXSI / pstack | 单月 3,000+ PR / ~0.5% 回滚、米其林厨房、倒置信任金字塔、70% 验证算力与 `git patch-id`。 | [README](/notes/lauren-tan-poteto) |
| [Matt × Mario × Armin · Pi 老兵圆桌](/notes/pi-creators-roundtable) | 11-17 | ⑤ 工坊与老兵反证校准 | 批判验证幻觉、Reward Hacking、过度防御性编程与暗黑工厂迷思；提出分层信任与多模型对抗审查。 | |
| [Lydia Hallie · Rethinking Claude Code](/notes/lydia-hallie-claude-code-practices) | 11-13 | ① 工具层安全放权指南 · Anthropic | Claude Code 安全「脱离回路」实操：沙箱、Deny 规则、Auto Mode、沿途检查点、CI 关口与 Orchestrator。 | |
| [[宏观底座] Software Factory 全景调研](/notes/software-factory-2026) | 11-02 | 宏观实证底座 · Anthropic / OpenAI / METR / Faros | 全库基线：软件工厂 7 个关口、大厂内部激进 vs 对外保守双轨、合并权分水岭与行业质量实证数据。 | [README](/notes/software-factory-2026) |

---

## 全景版图：1 宏观底座 × 6 实践流派

```text
                           [ software-factory ]
                     宏观全景：7 关口 · 大厂双轨 · 实证数据
          ┌─────────────────────────┴─────────────────────────┐
  ┌───────┼───────────┬───────────┐           ┌───────────────┼───────────────┐
  ▼       ▼           ▼           ▼           ▼               ▼               │
① 工具放权  ② 反Slop纪律 ③ 极限合并  ④ 超前多Agent  ⑤ 工坊与校准     ⑥ 前沿大厂平台 ★LATEST
Lydia     Dex Horthy  Lauren Tan  Steve Yegge  Armin & Mario   Katelyn Lesse
ClaudeCode 12规则/宣言 3000+PR/0.5% 50-Ag/五骑士 141→15/Durable  Anthropic API
```

<figure><svg viewBox="0 0 920 356" xmlns="http://www.w3.org/2000/svg" font-family="-apple-system, BlinkMacSystemFont, PingFang SC, sans-serif"><rect x="0" y="0" width="920" height="356" rx="12" fill="#ffffff"></rect><a href="/notes/software-factory-2026"><rect x="180" y="10" width="560" height="54" rx="10" fill="#f8fafc" stroke="#94a3b8" stroke-width="1.6"></rect><text x="460" y="33" text-anchor="middle" font-size="13.5" font-weight="800" fill="#18181b">[ 宏观实证底座 ] Software Factory 全景调研（11-02）</text> <text x="460" y="51" text-anchor="middle" font-size="11.2" fill="#475569">7 个工程关口 · 大厂内部 vs 对外双轨 · METR / Faros / arXiv 实证 · 合并权分水岭</text> </a><line x1="460" y1="64" x2="460" y2="82" stroke="#94a3b8" stroke-width="1.5"></line><line x1="160" y1="82" x2="760" y2="82" stroke="#94a3b8" stroke-width="1.5"></line><line x1="160" y1="82" x2="160" y2="96" stroke="#94a3b8" stroke-width="1.5"></line><line x1="460" y1="82" x2="460" y2="96" stroke="#94a3b8" stroke-width="1.5"></line><line x1="760" y1="82" x2="760" y2="96" stroke="#94a3b8" stroke-width="1.5"></line><a href="/notes/lydia-hallie-claude-code-practices"><rect x="16" y="96" width="288" height="86" rx="9" fill="#ffffff" stroke="#d4d4d8" stroke-width="1.4"></rect><text x="32" y="119" font-size="12.5" font-weight="700" fill="#18181b">① 工具层安全放权 · Lydia Hallie</text> <text x="32" y="140" font-size="11" fill="#52525b">Claude Code 沙箱 / Deny / Auto Mode / 检查点</text> <text x="32" y="160" font-size="11" fill="#3730a3" font-weight="600">单 Agent → Orchestrator 安全脱离回路 →</text> </a><a href="/notes/dex-horthy-anti-slop"><rect x="316" y="96" width="288" height="86" rx="9" fill="#f0fdf4" stroke="#6ee7b7" stroke-width="1.5"></rect><text x="332" y="119" font-size="12.5" font-weight="700" fill="#047857">② 反 Slop 工厂纪律 · Dex Horthy</text> <text x="332" y="140" font-size="11" fill="#52525b">Slop Bench 16.3% · 前压×背压 · 12 规则</text> <text x="332" y="160" font-size="11" fill="#047857" font-weight="600">控制面可买，顶层业务验证买不到 →</text> </a><a href="/notes/lauren-tan-poteto"><rect x="616" y="96" width="288" height="86" rx="9" fill="#ffffff" stroke="#d4d4d8" stroke-width="1.4"></rect><text x="632" y="119" font-size="12.5" font-weight="700" fill="#18181b">③ 极限验证合并 · Lauren Tan</text> <text x="632" y="140" font-size="11" fill="#52525b">单月 3,000+ PR / ~0.5% 回滚 · 70% 验证算力</text> <text x="632" y="160" font-size="11" fill="#3730a3" font-weight="600">倒置金字塔 + patch-id 跨过合并键 →</text> </a><a href="/notes/steve-yegge-trash-mountain"><rect x="16" y="196" width="288" height="86" rx="9" fill="#fff1f2" stroke="#fda4af" stroke-width="1.5"></rect><text x="32" y="219" font-size="12.5" font-weight="700" fill="#be123c">④ 超前多 Agent 组织 · Steve Yegge</text> <text x="32" y="240" font-size="11" fill="#52525b">50 Agent 日烧 50 亿 · 五骑士 · 抓马与模型福利</text> <text x="32" y="260" font-size="11" fill="#be123c" font-weight="600">机械层别买 · 重随从团 · 去造体验 →</text> </a><a href="/notes/armin-ronacher-workshop"><rect x="316" y="196" width="288" height="86" rx="9" fill="#f0fdfa" stroke="#5eead4" stroke-width="1.5"></rect><text x="332" y="219" font-size="12.5" font-weight="700" fill="#0f766e">⑤ 工坊优先与校准 · Armin &amp; Mario</text> <text x="332" y="240" font-size="11" fill="#52525b">圆桌反证 + 141→15 实证 · 70% HTML 摘要</text> <text x="332" y="260" font-size="11" fill="#0f766e" font-weight="600">Durable Agents + Code Mode + Rust →</text> </a><a href="/notes/katelyn-lesse-anthropic"><rect x="616" y="196" width="288" height="86" rx="9" fill="#fdf0eb" stroke="#c4512d" stroke-width="2"></rect><text x="632" y="219" font-size="12.5" font-weight="800" fill="#9c3b1d">⑥ 前沿大厂生产平台 · Katelyn ★NEW</text> <text x="632" y="240" font-size="11" fill="#3f3f46">API Python→Rust · Managed Agents V2 省 2/3 CPU</text> <text x="632" y="260" font-size="11" fill="#c4512d" font-weight="700">分类器审 PR · On-call 降噪 · 淘汰算法面试 →</text> </a><rect x="16" y="296" width="888" height="48" rx="8" fill="#ffffff" stroke="#e4e4e7" stroke-width="1.2"></rect><text x="32" y="316" font-size="11.2" font-weight="700" fill="#3f3f46">⚡ 核心路线共振与交锋：</text> <text x="176" y="316" font-size="11.2" fill="#9c3b1d">Anthropic 实证印证了 Armin（Durable+Rust）与 Dex（专属验证），但坚持「单一 Claude + Two-Pizza 团队」对照 Steve 的 50-Agent 军团</text> <text x="32" y="334" font-size="11.2" fill="#0f766e">买 vs 自建：Dex（买控制面/自建验证）⚔️ Steve（机械层别买） | 质量防线：Lauren（70% 验证）× Katelyn（影子流量 + 分类器）× Steve（2 月重写）</text></svg></figure>

---

## M1 · 隐喻与目标之争——工厂、厨房、工坊、随从团还是生产平台？

- **Dark Factory 风险旋钮**（`software-factory`）：收敛为「事件/Spec → 多 Agent → 自动验证 → 策略放行」，按风险调节自动化档位。
- **米其林厨房 / 花园模型**（`lauren-tan-poteto`）：先打磨单 Agent 高约束基建再沿 Trust Ladder 放权，高吞吐大头在重构与园艺。
- **防 Slop 工厂 = 30 年好工程 + 前压/背压**（[Dex](/notes/dex-horthy-anti-slop#04-前压--背压forward-pressure--back-pressure-04010531)）：设计 Forward Pressure（自动出修复 PR）与 Back Pressure（自动提质），Slop 分场景对待。
- **先建工坊（Atelier），再谈工厂**（[Armin](/notes/armin-ronacher-workshop#01-先建工坊atelier--workshop再谈软件工厂-00000143)）：把多余产能投向形式化验证、原生高性能与 Rust 内存安全重写。
- **异形抱脸虫与「造体验」**（[Steve](/notes/steve-yegge-trash-mountain#02-wyvern-与异形抱脸虫alien-face-hugger模式-02580555)）：定制工厂长进产品血肉（4 月清 60 年 Backlog），呼吁停止卷 SaaS 去造体验。痛批“造工厂来造工厂”自嗨，呼吁去造游戏/电影等体验。
- **`[LATEST · Katelyn]` 生产级“不叫工厂的软件工厂”与第一性原理重写<strong>（[Katelyn](/notes/katelyn-lesse-anthropic#构建-claude-managed-agents敢于推倒重来的第一性原理重构)）：Anthropic 内部不常用“软件工厂”一词但已在全链路践行；实现成本趋零带来的最大红利是</strong>敢于扔掉 V1 按第一性原理推倒重写 V2**（Managed Agents V2 CPU 降至 ~1/3）以及无专家直奔 Rust。

---

## M2 · 放权边界、合并权与「买 vs. 自建」分水岭

- **合并权是分水岭，部署是最硬保留区**（`software-factory`）：主流商业产品默认停在人审+人合并，跨过合并键强依赖风险分层。
- **工程化放权工具箱**（`youtube-vlfcjwuv4es`）：沙箱、Deny 规则、Auto Mode、检查点与 CI 关口，安全放权 5 类日常动作。
- **跨过合并键的硬前提**（`lauren-tan-poteto`）：权力分立 + `git patch-id` 等价校验 + 原子小 PR + 秒级回滚（月合 3,000+ PR）。
- **预期痛苦值 + 顶层业务验证买不到**（[Dex](/notes/dex-horthy-anti-slop#实践-11know-what-you-cant-buy认清什么是花钱买不到的-13201439)）：VM/Harness/Control Plane 可买，顶层业务验证必须自建。
- **双层分裂：机械底层别买，顶层是随从团**（[Steve](/notes/steve-yegge-trash-mountain#06-软件工厂双层分裂机械底层-vs-随从团顶层-18551956)）：与 Dex 分歧——机械底层 Claude 一下午写完，壁垒在顶层随从团与领导力。
- **`[LATEST · Katelyn]` Claude 分类器取代强制人审 + 团队归属权铁律<strong>（[Katelyn](/notes/katelyn-lesse-anthropic#anthropic-内部软件工厂团队运作环境常驻-agent-与权责边界)）：每个变更先过 Claude 分类器，机械变更（如 SDK 升级）免人审直合，高风险路由指定人类审查；即便 PM 或无人 Agent 发生产，</strong>最终被 Page 兜底的永远是拥有该系统的 Two-Pizza 团队**。

---

## M3 · 验证体系、垃圾山宿命与 Anti-Slop 共识

- **产量暴涨但质量信号混杂**（`software-factory`）：Faros 显示零 Review 合并 +76.3%、单 PR 事故 +14.5%、工厂会篡改自身 CI 裁判。
- **验证幻觉 vs. 70% 验证算力**（`zbtegd8duzm` vs. `lauren-tan-poteto`）：警惕 Reward Hacking；Lauren 将 ~70% Token 投入倒置信任金字塔验证。
- **Slop Code Bench（16.3%）与 Anti-Slop 宣言**（[Dex](/notes/dex-horthy-anti-slop#02-slop-code-bench最好模型只拿-16且-slop-正在放大-00570142--06160920)）：多检查点演进中模型易出现 Slop 复利污染。Slop Code Bench（15% / 16.3%）；宣言确立不对称定义与四大机制。
- **垃圾山循环：每 ~2 月烧毁重写**（[Steve](/notes/steve-yegge-trash-mountain#01-四代编排器演进抗拒-bitter-lesson-与垃圾山循环-00120258)）：每代模型都会造出略超自身上限的系统，只能等下代模型推倒重来。顺应 Bitter Lesson：切忌靠复杂编排让模型变聪明。
- **`[LATEST · Katelyn]` 隐私约束下的影子流量验证与 80/20 法则<strong>（[Katelyn](/notes/katelyn-lesse-anthropic#大跃进式影子流量验证与8020-信任法则)）：严禁查看用户原始 Prompt/Completion，改为“推理前状态比对 + 返回 Token Count 校验 + Rust 编译期检查 + Python Front Door 报错回退”，使团队敢于对 </strong>~80% 的迁移 PR 不逐行深读**。

---

## M4 · 人类注意力上限、产能过载与理解力维持

- **脱离回路 vs. 逃离理解**（`vlfcjwuv4es` × `zbtegd8duzm` × `lauren-tan-poteto`）：放权同时必须守住系统心智模型。避免故障现场沦为“全员问 Claude”。
- **注意力硬上限（141→10–15）与视觉对齐**（[Armin](/notes/armin-ronacher-workshop#07-工坊技艺-用-executive-summaries-替代逐行读代码-10021132) × [Dex](/notes/dex-horthy-anti-slop#05-12-条软件工厂实践12-factor-factories-05311439)）：70% 节点 HTML Executive Summary × `Show Me` 视觉对齐。日 Prompt 恒定 120–190、持续维护项目恒定 10–15 个；人机界面转向高信噪比 HTML 视觉对齐。
- **产能压垮人类生态 → 越多 Agent 越需人类**（[Steve](/notes/steve-yegge-trash-mountain#07-终极结论人类才是瓶颈好消息与停止做-saas去造体验-19562103)）：日出 50–100 特性逼得玩家求减速、会计寄 $1,200 账单（拒 AI 美术），证明人类仍是核心瓶颈。
- **`[LATEST · Katelyn]` 代码库 + MCP 重塑 Onboarding & 75/25 理解法则<strong>（[Katelyn](/notes/katelyn-lesse-anthropic#anthropic-内部软件工厂团队运作环境常驻-agent-与权责边界)）：新人不再看过期 PPT，直接让接通全量内部 MCP 的 Claude 按偏好即时生成交互式架构导览（新人直接让 Claude 生成交互式架构应用/播客来学习）；团队 75% 靠模型写细节、25% 靠模型反向教自己理解系统，且人类主力精力转向</strong>跨团队对齐**。

---

## M5 · 下一代 Harness、燃料经济学与多 Agent 架构

- **精简上下文与约束下沉**（`vlfcjwuv4es` + `lauren-tan-poteto`）：给 `CLAUDE.md` 减肥，规则下沉至确定性工具链（把规则下沉为确定性 Lint / 类型 / 架构边界）。
- **Durable Agents + Code Mode & 分类器 + 统一 Forge**（[Armin](/notes/armin-ronacher-workshop#10-durable-agents可挂起与恢复的持久化-agent-15171651) × [Dex](/notes/dex-horthy-anti-slop#05-12-条软件工厂实践12-factor-factories-05311439)）：P90 14m+ 催生可挂起沙箱的 Durable Agents 与廉价分类器路由（及 Cloudflare Code Mode）；Dex 呼吁统一 Forge 与接通 Feature Flags。
- **未来 12–18 月五骑士**（[Steve](/notes/steve-yegge-trash-mountain#04-软件工厂五骑士上work工作流与-fuel燃料-07581029)）：`Beads` 知识图谱、日烧 50 亿 Token 燃料账单（22 Max 账号日烧 50 亿 Token，Costco 热狗）、只增不删熵增（换模型砍文本）、办公室抓马与 Over-Fencing / 前任谱系。
- **`[LATEST · Katelyn]` 生产级 Durable Harness、三层加速体系与「单一 Claude」<strong>（[Katelyn](/notes/katelyn-lesse-anthropic#构建-claude-managed-agents敢于推倒重来的第一性原理重构)）：Managed Agents V2 验证了 </strong>Durable Server + 独立 Session + 按需沙箱 + Sidecar Vault 出站注入凭证<strong>；内部奉行“单一 Claude”而非满屏人格化 Agent；自研版本控制 </strong>`Scion`**、CI 自愈、Ambient QA 与 On-call 降噪；反直觉的是**投入造工具（Meta-work）的人类工时反而变多了**。

---

## M6 · `[NEW]` 组织演进、招聘评估与工程师身份重构

- **`[LATEST · Katelyn]` 全面淘汰算法面试 & 工期代理失效**（[Katelyn](/notes/katelyn-lesse-anthropic#招聘职级与晋升的重构告别手写算法题回归真实影响力)）：Anthropic 首家公开确认在产品/平台团队淘汰传统手写代码面试（DSA 手写面试），转向 Agent 协作评估（难点在客观 Rubric）；全员 MTS 数字职级告别“2 年项目≈高复杂度”旧代理，回归硬核系统结果（省 CPU/降延迟/避故障）与跨组协调力；团队保持 5–10 人 Two-Pizza 但明显向资深倾斜。
- **`[LATEST · Katelyn]` 破解身份危机：抬高野心 × 底层安全护栏<strong>（[Katelyn](/notes/katelyn-lesse-anthropic#软件工程师的身份危机与出路抬高野心筑牢护栏)）：身份危机源于把自我绑定在“敲键盘写代码”；要让大规模多 Agent 攻克新药 FDA 申报、法律全流程尽调乃至通过 </strong>MHS（Model Hardware Standard）** 接入物理硬件，必须由人类专家先把安全、Auth 与底层基建建对。
