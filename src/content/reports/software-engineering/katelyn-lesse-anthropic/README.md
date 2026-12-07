# Katelyn Lesse（Anthropic）·《How Anthropic builds software in 2026》

> **来源**：*The Pragmatic Engineer* Podcast（`2026-11-25`，1:50:45）· [YouTube 原片](https://www.youtube.com/watch?v=9oNvKMd7xJo) · [原始逐字稿](./source/transcript.txt) · [HTML 深度图解报告](./index.html)  
> **受访者**：Katelyn Lesse（Anthropic 平台工程负责人，掌管承载 100% Claude Token 的核心 Messages API 与 Claude Code / Desktop 基础设施；曾任 Stripe Capital 与 Betterment 工程负责人）  
> **定位**：补齐本库第 6 大实践流派——**「前沿大厂生产级平台实践」**。

---

## 核心内容结构（详见 [index.html](./index.html) 含 4 幅架构图）

1. **平台底座与 Rust 大跃进** `[07:04–23:40]`：Messages API 承载全部内外流量；超级碗广告叠加高并发引发 CPU Crunch；对比 Betterment / Stripe 放弃 Java 的历史，在无 Rust 专家情况下 5–6 个月完成重写（75% 模型写 + 25% 反向学）；后期通过 Lint/静态分析强制跨组双写。
2. **隐私安全影子流量验证与 80/20 法则** `[23:40–31:11]`：严禁查看用户 Prompt/Completion，改为“推理前状态比对 + 返回 Token Count 校验 + Python Front Door 报错回退”；~80% Agent PR 无需逐行深读。
3. **Managed Agents 第一性原理重写** `[44:35–53:59]`：果断推倒“沙箱内起 Claude Code”的 V1，重构为 Durable Server + 独立 Session Storage + 按需临时沙箱 + Sidecar Proxy/Vault 出站 JIT 注入凭证，平均 CPU 降至 ~1/3。
4. **Anthropic 内部软件工厂闭环** `[31:11–44:35, 53:59–1:24:13]`：MCP 接通全量内部系统重塑 Onboarding；Two-Pizza 团队（5–10 人，更资深）+ Slack 单一 Claude；Claude 风险分类器取代强制人工 Code Review；CI 自动修绿、环境 QA Agent、On-call 降噪与预诊断；三层工具加速体系（中央 `Scion` → 平台加速 → 基层自发造轮子）；PM 上线缓存诊断面板但仍由小团队兜底。
5. **招聘、职级与晋升重构** `[1:24:13–1:33:21]`：产品与平台团队全面淘汰传统算法手写面试，试水 Agent 协作评估；全员 MTS 数字职级告别“工期≈复杂度”旧代理，回归硬核系统结果与跨组协调力。
6. **工程师身份危机与新心智模型** `[1:33:21–1:50:45]`：从“敲键盘写代码”转向“野心定义者 × 跨团队/Agent 协同网 × 底层安全护栏专家”；拓展至多 Agent 医药/法律协作与 MHS 硬件标准；推荐书目《Project Hail Mary》。
