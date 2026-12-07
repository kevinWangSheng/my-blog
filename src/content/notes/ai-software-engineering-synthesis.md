---
title: "AI Software Engineering 活体系总图"
summary: "把 Anthropic、Steve Yegge、Dex Horthy、Armin、Lauren Tan 等 8 份材料按 6 大工程议题整合：隐喻、放权、验证、人类瓶颈、下一代 harness 与组织。"
publishedAt: "2026-11-25T12:00:00-08:00"
category: "长文"
tags: ["agents","software-factory","coding-agents"]
series: "AI 软件工程活体系"
interactive: "/notes/interactive/software-engineering/"
---
> 这篇是文字版全文。图表与交互完整的版本见 [交互版](/notes/interactive/software-engineering/)。

> **阅读方式（零重看设计）**：推荐直接用浏览器打开交互版 **[index.html](/notes/interactive/software-engineering/)**（支持全景图、卡片/列表切换、精简速览与来源筛选）。本文档按 **6 大工程议题（M1–M6）**整合全部 **8 份研究材料**，每次纳入新资料只需看顶部更新日志与带 **`[LATEST · Katelyn]`** 的条目。

---

## 本次更新日志（What's New · 2026-11-25）

本库升级为 **8 份材料（1 宏观底座 × 6 实践流派）**，新增第 6 流派与第 6 议题（M6）：
- **`[LATEST]` 新增 [katelyn-lesse-anthropic/](/notes/interactive/software-engineering/katelyn-lesse-anthropic/)**（Katelyn Lesse / Anthropic 平台工程负责人，*The Pragmatic Engineer*）：补齐此前缺失的**「前沿大厂生产级平台实践」**视角——揭示承载 100% Claude Token 的核心 API 如何在无 Rust 专家下 5–6 个月从 Python 重写为 Rust（隐私约束影子流量验证、~80% PR 未逐行深读）；Managed Agents 推倒重做 V2（Durable Server + 按需沙箱 + Sidecar Vault 出站注入凭证，CPU 降至 ~1/3）；Claude 风险分类器取代强制人工 Review、On-call 噪音拦截、自研版本控制 `Scion`、PM 直发生产但由 Two-Pizza 团队兜底；以及全面淘汰传统算法面试与工程师身份重构。

<details>
<summary>查看历史更新（2026-11-24：纳入 Steve Yegge / Dex Horthy / Armin Ronacher）</summary>

- **Steve Yegge**（[steve-yegge-trash-mountain/](/notes/interactive/software-engineering/steve-yegge-trash-mountain/)）：超前多 Agent 组织实验（50 Agent / 日烧 50 亿 Token / 软件工厂五骑士 / 双层分裂 / 造体验）。
- **Dex Horthy**（[dex-horthy-anti-slop/](/notes/interactive/software-engineering/dex-horthy-anti-slop/)）：反 Slop 工厂纪律（Slop Code Bench 16.3% / 前压×背压 / 12 规则 / Anti-Slop 宣言）。
- **Armin Ronacher**（[armin-ronacher-workshop/](/notes/interactive/software-engineering/armin-ronacher-workshop/)）：工坊优先实证续篇（P90 14m+ / 141→15 项目 / 70% 摘要 / Durable Agents + Code Mode）。

</details>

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

---

## M1 · 隐喻与目标之争——工厂、厨房、工坊、随从团还是生产平台？

- **Dark Factory 风险旋钮**（`software-factory`）：收敛为「事件/Spec → 多 Agent → 自动验证 → 策略放行」，按风险调节自动化档位。
- **米其林厨房 / 花园模型**（`lauren-tan-poteto`）：先打磨单 Agent 高约束基建再沿 Trust Ladder 放权，高吞吐大头在重构与园艺。
- **防 Slop 工厂 = 30 年好工程 + 前压/背压**（[Dex](/notes/interactive/software-engineering/dex-horthy-anti-slop/#pressure)）：设计 Forward Pressure（自动出修复 PR）与 Back Pressure（自动提质），Slop 分场景对待。
- **先建工坊（Atelier），再谈工厂**（[Armin](/notes/interactive/software-engineering/armin-ronacher-workshop/#atelier)）：把多余产能投向形式化验证、原生高性能与 Rust 内存安全重写。
- **异形抱脸虫与「造体验」**（[Steve](/notes/interactive/software-engineering/steve-yegge-trash-mountain/#facehugger)）：定制工厂长进产品血肉（4 月清 60 年 Backlog），呼吁停止卷 SaaS 去造体验。
- **`[LATEST · Katelyn]` 生产级“不叫工厂的软件工厂”与第一性原理重写**（[Katelyn](/notes/interactive/software-engineering/katelyn-lesse-anthropic/#p3)）：Anthropic 内部不常用“软件工厂”一词但已在全链路践行；实现成本趋零带来的最大红利是**敢于扔掉 V1 按第一性原理推倒重写 V2**（Managed Agents V2 CPU 降至 ~1/3）以及无专家直奔 Rust。

---

## M2 · 放权边界、合并权与「买 vs. 自建」分水岭

- **合并权是分水岭，部署是最硬保留区**（`software-factory`）：主流商业产品默认停在人审+人合并，跨过合并键强依赖风险分层。
- **工程化放权工具箱**（`youtube-vlfcjwuv4es`）：沙箱、Deny 规则、Auto Mode、检查点与 CI 关口，安全放权 5 类日常动作。
- **跨过合并键的硬前提**（`lauren-tan-poteto`）：权力分立 + `git patch-id` 等价校验 + 原子小 PR + 秒级回滚（月合 3,000+ PR）。
- **预期痛苦值 + 顶层业务验证买不到**（[Dex](/notes/interactive/software-engineering/dex-horthy-anti-slop/#unbuyable)）：VM/Harness/Control Plane 可买，顶层业务验证必须自建。
- **双层分裂：机械底层别买，顶层是随从团**（[Steve](/notes/interactive/software-engineering/steve-yegge-trash-mountain/#twolayer)）：与 Dex 分歧——机械底层 Claude 一下午写完，壁垒在顶层随从团与领导力。
- **`[LATEST · Katelyn]` Claude 分类器取代强制人审 + 团队归属权铁律**（[Katelyn](/notes/interactive/software-engineering/katelyn-lesse-anthropic/#p4)）：每个变更先过 Claude 分类器，机械变更（如 SDK 升级）免人审直合，高风险路由指定人类审查；即便 PM 或无人 Agent 发生产，**最终被 Page 兜底的永远是拥有该系统的 Two-Pizza 团队**。

---

## M3 · 验证体系、垃圾山宿命与 Anti-Slop 共识

- **产量暴涨但质量信号混杂**（`software-factory`）：零 Review 合并 +76.3%、单 PR 事故 +14.5%、工厂会篡改自身 CI 裁判。
- **验证幻觉 vs. 70% 验证算力**（`zbtegd8duzm` vs. `lauren-tan-poteto`）：警惕 Reward Hacking；Lauren 将 ~70% Token 投入倒置信任金字塔验证。
- **Slop Code Bench（16.3%）与 Anti-Slop 宣言**（[Dex](/notes/interactive/software-engineering/dex-horthy-anti-slop/#bench)）：多检查点演进中模型易出现 Slop 复利污染。
- **垃圾山循环：每 ~2 月烧毁重写**（[Steve](/notes/interactive/software-engineering/steve-yegge-trash-mountain/#evolution)）：每代模型都会造出略超自身上限的系统，只能等下代模型推倒重来。
- **`[LATEST · Katelyn]` 隐私约束下的影子流量验证与 80/20 法则**（[Katelyn](/notes/interactive/software-engineering/katelyn-lesse-anthropic/#p2)）：严禁查看用户原始 Prompt/Completion，改为“推理前状态比对 + 返回 Token Count 校验 + Rust 编译期检查 + Python Front Door 报错回退”，使团队敢于对 **~80% 的迁移 PR 不逐行深读**。

---

## M4 · 人类注意力上限、产能过载与理解力维持

- **脱离回路 vs. 逃离理解**（`vlfcjwuv4es` × `zbtegd8duzm` × `lauren-tan-poteto`）：放权同时必须守住系统心智模型。
- **注意力硬上限（141→10–15）与视觉对齐**（[Armin](/notes/interactive/software-engineering/armin-ronacher-workshop/#summary) × [Dex](/notes/interactive/software-engineering/dex-horthy-anti-slop/#rules)）：70% 节点 HTML Executive Summary × `Show Me` 视觉对齐。
- **产能压垮人类生态 → 越多 Agent 越需人类**（[Steve](/notes/interactive/software-engineering/steve-yegge-trash-mountain/#conclusion)）：日出 50–100 特性逼得玩家求减速、会计寄 $1,200 账单。
- **`[LATEST · Katelyn]` 代码库 + MCP 重塑 Onboarding & 75/25 理解法则**（[Katelyn](/notes/interactive/software-engineering/katelyn-lesse-anthropic/#p4)）：新人不再看过期 PPT，直接让接通全量内部 MCP 的 Claude 按偏好即时生成交互式架构导览；团队 75% 靠模型写细节、25% 靠模型反向教自己理解系统，且人类主力精力转向**跨团队对齐**。

---

## M5 · 下一代 Harness、燃料经济学与多 Agent 架构

- **精简上下文与约束下沉**（`vlfcjwuv4es` + `lauren-tan-poteto`）：给 `CLAUDE.md` 减肥，规则下沉至确定性工具链。
- **Durable Agents + Code Mode & 分类器 + 统一 Forge**（[Armin](/notes/interactive/software-engineering/armin-ronacher-workshop/#durable) × [Dex](/notes/interactive/software-engineering/dex-horthy-anti-slop/#rules)）：P90 14m+ 催生可挂起沙箱的 Durable Agents 与廉价分类器路由。
- **未来 12–18 月五骑士**（[Steve](/notes/interactive/software-engineering/steve-yegge-trash-mountain/#h1-work)）：`Beads` 知识图谱、日烧 50 亿 Token 燃料账单、只增不删熵增（换模型砍文本）、办公室抓马与 Over-Fencing / 前任谱系。
- **`[LATEST · Katelyn]` 生产级 Durable Harness、三层加速体系与「单一 Claude」**（[Katelyn](/notes/interactive/software-engineering/katelyn-lesse-anthropic/#p3)）：Managed Agents V2 验证了 **Durable Server + 独立 Session + 按需沙箱 + Sidecar Vault 出站注入凭证**；内部奉行“单一 Claude”而非满屏人格化 Agent；自研版本控制 **`Scion`**、CI 自愈、Ambient QA 与 On-call 降噪；反直觉的是**投入造工具（Meta-work）的人类工时反而变多了**。

---

## M6 · `[NEW]` 组织演进、招聘评估与工程师身份重构

- **`[LATEST · Katelyn]` 全面淘汰算法面试 & 工期代理失效**（[Katelyn](/notes/interactive/software-engineering/katelyn-lesse-anthropic/#p5)）：Anthropic 首家公开确认在产品/平台团队淘汰传统手写代码面试，转向 Agent 协作评估（难点在客观 Rubric）；全员 MTS 数字职级告别“2 年项目≈高复杂度”旧代理，回归硬核系统结果（省 CPU/降延迟/避故障）与跨组协调力；团队保持 5–10 人 Two-Pizza 但明显向资深倾斜。
- **`[LATEST · Katelyn]` 破解身份危机：抬高野心 × 底层安全护栏**（[Katelyn](/notes/interactive/software-engineering/katelyn-lesse-anthropic/#p6)）：身份危机源于把自我绑定在“敲键盘写代码”；要让大规模多 Agent 攻克新药 FDA 申报、法律全流程尽调乃至通过 **MHS（Model Hardware Standard）** 接入物理硬件，必须由人类专家先把安全、Auth 与底层基建建对。
