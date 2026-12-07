# AI Software Engineering · 集中研究目录

本目录集中存放 **2026 年 11 月**关于「AI Agent 写软件、软件工厂、防 Slop 工程纪律、脱离回路实践、多 Agent 组织实验与前沿大厂生产平台」的核心一手材料。

> 🌐 **推荐主入口（可视化交互总览）**：直接用浏览器打开 **[index.html](./index.html)** — 内置**1 底座 × 6 流派全景图**、**8 份材料直达库（支持卡片/精简列表切换）**、**「仅看最新 Katelyn / 近一周新增」**筛选器与可折叠议题模块。

为兼顾**体系化沉淀**与**增量零重看**，本库采用**双层结构**：
1. **上层活体系 → [index.html](./index.html) / [SYNTHESIS.md](./SYNTHESIS.md)**：按 **6 大工程议题（M1–M6）**持续整合全部材料，支持精简速览与按来源过滤。
2. **下层完整归档 → 下表各独立目录**：旧目录一字不动；新增目录保持单篇完整深度展开（含定制 SVG 架构图），并在开头附带 **「30 秒增量跳读卡」**。

---

## 收录材料一览（共 9 份）

| 目录 | 日期 | 来源 / 人物 | 所属流派 | 核心增量（精简速览） | 入口文件 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **`katelyn-lesse-anthropic/`** | 2026-11-25 | **LATEST** Katelyn Lesse（Anthropic 平台负责人） | **⑥ 前沿大厂生产平台** | 核心 API Python→Rust（80% PR 免深读）、Managed Agents V2（省 2/3 CPU）、分类器审 PR、On-call 降噪、取消算法面试 | [HTML（含 4 图）](./katelyn-lesse-anthropic/index.html) · [README](./katelyn-lesse-anthropic/README.md) |
| **`steve-yegge-trash-mountain/`** | 2026-11-24 | Steve Yegge（Gas Town / Wheelhouse） | ④ 超前多 Agent 组织 | 50 Agent 日烧 50 亿 Token、抱脸虫模式、软件工厂五骑士（Beads/燃料/抓马/模型福利）、双层分裂与造体验 | [HTML（含 4 图）](./steve-yegge-trash-mountain/index.html) · [README](./steve-yegge-trash-mountain/README.md) |
| **`dex-horthy-anti-slop/`** | 2026-11-23 | Dex Horthy（Factory） | ② 反 Slop 工厂纪律 | Slop Code Bench 16.3%、前压×背压、12 规则、预期痛苦值、买不到的顶层验证层与 Anti-Slop 宣言 | [HTML](./dex-horthy-anti-slop/index.html) · [视频图解](./dex-horthy-anti-slop/software-factory-anti-slop.html) · [README](./dex-horthy-anti-slop/README.md) |
| **`armin-ronacher-workshop/`** | 2026-11-22 | Armin Ronacher（Earendil / Pi） | ⑤ 工坊优先（实证续篇） | 一年 Pi 数据（P90 14m+、141→10–15 项目）、70% 节点 HTML 摘要、Durable Agents + Code Mode | [HTML](./armin-ronacher-workshop/index.html) · [README](./armin-ronacher-workshop/README.md) |
| **`lauren-tan-poteto/`** | 2026-11-20 | Lauren Tan（`@poteto`，xAI / `pstack`） | ③ 极限高吞吐验证 | 单月 3,000+ PR / ~0.5% 回滚、米其林厨房、倒置金字塔、70% 验证算力与 `git patch-id` | [HTML](./lauren-tan-poteto/index.html) · [README](./lauren-tan-poteto/README.md) |
| **`youtube-zbtegd8duzm/`** | 2026-11-17 | Matt × Mario × Armin（Pi 圆桌） | ⑤ 工坊与老兵校准 | 批判验证幻觉、过度防御性编程与暗黑工厂迷思；分层信任与多模型对抗审查 | [HTML](./youtube-zbtegd8duzm/index.html) |
| **`youtube-vlfcjwuv4es/`** | 2026-11-13 | Lydia Hallie（Anthropic） | ① 工具层安全放权 | Claude Code 沙箱、Deny 规则、Auto Mode、沿途检查点、CI 关口与 Orchestrator 实操 | [HTML](./youtube-vlfcjwuv4es/index.html) |
| **`clare-liguori-ai-native-dev-team/`** | 2026-08-28 | Clare Liguori（AWS） | 未归入流派 | 从 AI 辅助到 AI 原生：AWS 前沿开发团队的组建与工作方式（视频图解） | [HTML](./clare-liguori-ai-native-dev-team/visual/frontier-development-field-guide.html) |
| **`software-factory/`** | 2026-11-02 | 多方一手调研（大厂 / METR / Faros） | 宏观实证底座 | 软件工厂 7 个关口、大厂内部 vs 对外产品双轨、合并权分水岭与行业质量实证 | [HTML](./software-factory/software-factory.local.html) · [README](./software-factory/README.md) |

---

## 推荐阅读动线

- **最快上手（交互总览）**：直接打开 **[index.html](./index.html)**，顶部可一键切换「仅看最新 Katelyn」或「精简速览模式」，并从材料直达库跳入任意单篇完整报告。
- **只想吸收最新 1 条（零重看）**：直接进入 **[katelyn-lesse-anthropic/index.html](./katelyn-lesse-anthropic/index.html)** 顶部的 **🟢 30 秒增量跳读卡**。
- **首次完整浏览本库**：从 **[index.html](./index.html)** 或 **[SYNTHESIS.md](./SYNTHESIS.md)** 建立「1 底座 × 6 流派 × 6 工程议题」全局观，再按兴趣下钻对应专题。
