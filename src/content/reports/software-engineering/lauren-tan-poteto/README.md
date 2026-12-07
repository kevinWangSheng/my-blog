# Lauren Tan (`@poteto`) · AI 研发工作流与代码质量体系研究（2026-11-20）

本目录汇总 **Lauren Tan（`@poteto`）**（SpaceXSI / xAI Grok Bot 核心团队 Principal Engineer、前 React Compiler 核心成员、`pstack` 作者）关于高吞吐 Agent 研发工作流、Auto-Merge 与代码质量保障的一手资料与整合报告。

在父目录的整体研究架构中，本目录补齐了**「极限高吞吐一线实战派」**象限——展示一个在真实生产环境跨过自动合并红线（单月个人 3,000+ PR / 团队 ~11,000 PR，回滚率 ~0.5%）的团队究竟依赖哪些硬性前置条件。

## 文件结构

- **`index.html`** — 整合版深度研究报告（浏览器可直接离线打开，含四方交叉张力对照）
- **`notes/aie-all-code-is-slop.md`** — AI Engineer CODE 2026 Keynote《All Code Is Slop (Except Mine)》笔记（倒置信任金字塔、米其林厨房/花园、Dune 禁 `useEffect`、TLA+/Lean）
- **`notes/matt-pocock-stream.md`** — Matt Pocock 直播访谈笔记（原子化 PR、Auto-Merge 流水线、`git patch-id` 校验、信任阶梯、社区质疑与回应）
- **`notes/yc-and-14-bots.md`** — YC *The Lightcone*《The Rise Of AI Coworkers》与 Peter Yang《14 Best Bots》笔记（Grok Bot 组织架构、Dr. Eggbot、`anti-jobs`、`/goal` `/loop` `/swarm`）
- **`notes/pstack-skills.md`** — `pstack` 技能体系（`/poteto-mode`、`/statechart`、`/interrogate`、`/unslop`）与 `noodle` / `brainmaxxing` / `how` 开源工具拆解

## 核心结论速览

1. **吞吐量是信任度的函数，而非并行度的函数**：先打磨单 Agent 确定性约束与验证闭环，再爬升信任阶梯放开并行与过夜自动合并。
2. **倒置信任金字塔**：把约束从脆弱的 `AGENTS.md` 散文下沉到 API、类型、编译器、自定义 Lint、依赖图与形式化验证（TLA+/Lean），并用 ~70% 的日常 Token 跑运行时取证与独立 Verifier Swarm。
3. **跨过合并键的前提**：权力分立（编写者禁止自签）+ `git patch-id` 等价校验 + 原子化小 PR（园艺/重构/Bug 修复为主）+ 次日清晨人工抽检与 Corrections-as-Code 复利闭环。
